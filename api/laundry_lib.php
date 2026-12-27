<?php
declare(strict_types=1);

require_once __DIR__ . '/accounts_lib.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/customers_lib.php';
require_once __DIR__ . '/laundry_sms_lib.php';
require_once __DIR__ . '/laundry_track_lib.php';

const LAUNDRY_STAGES = ['Received', 'Cleaning', 'Ready', 'Collected', 'Cancelled'];

function laundry_schema(PDO $pdo): void
{
    ensure_customers_table($pdo);
    laundry_sms_schema($pdo);
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_orders (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, business_id BIGINT UNSIGNED NOT NULL,
        customer VARCHAR(120) NOT NULL, garments VARCHAR(255) NOT NULL, due_date DATE NOT NULL,
        stage TINYINT UNSIGNED NOT NULL DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX queue (business_id, stage, due_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    // Existing queue tickets keep their number and stage. Null items denotes a legacy ticket.
    $columns = array_column($pdo->query('SHOW COLUMNS FROM tbl_laundry_orders')->fetchAll(), 'Field');
    $changes = [];
    foreach ([
        'sms_enabled' => 'TINYINT NOT NULL DEFAULT 1',
        'customer_id' => 'BIGINT UNSIGNED NULL', 'phone' => 'VARCHAR(50) NULL',
        'pickup_time' => 'TIME NULL', 'rack' => 'VARCHAR(50) NULL', 'notes' => 'TEXT NULL',
        'items' => 'TEXT NULL', 'discount' => 'DECIMAL(14,2) NOT NULL DEFAULT 0',
        'total' => 'DECIMAL(14,2) NOT NULL DEFAULT 0', 'paid' => 'DECIMAL(14,2) NOT NULL DEFAULT 0',
        'revision' => 'INT UNSIGNED NOT NULL DEFAULT 0', 'currency' => 'VARCHAR(10) NOT NULL DEFAULT "TZS"',
    ] as $key => $definition) {
        if (!in_array($key, $columns, true)) $changes[] = "ADD COLUMN $key $definition";
    }
    if ($changes) $pdo->exec('ALTER TABLE tbl_laundry_orders ' . implode(', ', $changes));
    // The number printed for the customer, counted separately for each business.
    if (!in_array('ref', $columns, true)) {
        $pdo->exec('ALTER TABLE tbl_laundry_orders ADD COLUMN ref VARCHAR(30) NULL, ADD INDEX ref_lookup (business_id, ref)');
        $pdo->exec('UPDATE tbl_laundry_orders SET ref=CONCAT("L-", LPAD(id, GREATEST(5, CHAR_LENGTH(id)), "0")), updated_at=updated_at WHERE ref IS NULL');
    }
    // The secret in the public status link. Filled in when a receipt or SMS first needs it.
    if (!in_array('public_token', $columns, true)) {
        $pdo->exec('ALTER TABLE tbl_laundry_orders ADD COLUMN public_token VARCHAR(16) NULL, ADD UNIQUE KEY public_token (public_token)');
    }
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_numbers (
        business_id BIGINT UNSIGNED PRIMARY KEY, next_number BIGINT UNSIGNED NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    // Customers added from the laundry screen, so they are listed before their first order.
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_customers (
        business_id BIGINT UNSIGNED NOT NULL, customer_id BIGINT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (business_id, customer_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    // Quick setup: the values a new order starts with.
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_setup (
        business_id BIGINT UNSIGNED PRIMARY KEY, data TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_rates (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, business_id BIGINT UNSIGNED NOT NULL,
        garment VARCHAR(80) NOT NULL, service VARCHAR(80) NOT NULL, unit VARCHAR(8) NOT NULL,
        price DECIMAL(14,2) NOT NULL, active TINYINT NOT NULL DEFAULT 1,
        UNIQUE KEY rate (business_id, garment, service, unit)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_events (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, business_id BIGINT UNSIGNED NOT NULL,
        order_id BIGINT UNSIGNED NOT NULL, user_id BIGINT UNSIGNED NOT NULL,
        request_key VARCHAR(64) NOT NULL, description VARCHAR(500) NOT NULL,
        amount DECIMAL(14,2) NOT NULL DEFAULT 0, txn_id BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY request_once (business_id,request_key), KEY history (business_id,order_id),
        KEY activity (business_id,created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    // Money a customer left with the business: plus when they overpay, minus when it pays an order.
    // txn_id is set only where cash actually changed hands.
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_wallet (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, business_id BIGINT UNSIGNED NOT NULL,
        customer_id BIGINT UNSIGNED NOT NULL, order_id BIGINT UNSIGNED NOT NULL, user_id BIGINT UNSIGNED NOT NULL,
        amount DECIMAL(14,2) NOT NULL, currency VARCHAR(10) NOT NULL, description VARCHAR(160) NOT NULL,
        txn_id BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        KEY balance (business_id,customer_id,currency), KEY by_order (business_id,order_id), KEY activity (business_id,created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    // Money added without an order carries its request key, so a repeat is not counted twice.
    if (!$pdo->query("SHOW COLUMNS FROM tbl_laundry_wallet LIKE 'request_key'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_laundry_wallet ADD COLUMN request_key VARCHAR(64) NULL, ADD UNIQUE KEY request_once (business_id,request_key)');
    }
    // The wallet now pays sales and rent too: "ref" says which one, "source" keeps those out of laundry takings.
    if (!$pdo->query("SHOW COLUMNS FROM tbl_laundry_wallet LIKE 'ref'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_laundry_wallet ADD COLUMN ref VARCHAR(40) NULL, ADD COLUMN source VARCHAR(10) NOT NULL DEFAULT "laundry", ADD KEY by_ref (business_id,ref)');
    }
}

/** What is in a customer's wallet, in cents. */
function laundry_wallet_balance(PDO $pdo, int $bid, int $customerId, string $currency): int
{
    $stmt = $pdo->prepare('SELECT COALESCE(SUM(amount),0) FROM tbl_laundry_wallet WHERE business_id=? AND customer_id=? AND currency=?');
    $stmt->execute([$bid, $customerId, $currency]);
    return (int) round((float) $stmt->fetchColumn() * 100);
}

function laundry_wallet_add(PDO $pdo, int $bid, int $uid, int $customerId, int $orderId, int $cents, string $currency,
    string $description, ?int $txn = null, ?string $key = null): void
{
    $pdo->prepare('INSERT INTO tbl_laundry_wallet (business_id,customer_id,order_id,user_id,amount,currency,description,txn_id,request_key)
        VALUES (?,?,?,?,?,?,?,?,?)')->execute([$bid, $customerId, $orderId, $uid,
        ($cents < 0 ? '-' : '') . billing_money(abs($cents)), $currency, mb_substr($description, 0, 160), $txn, $key]);
}

/** How much business one customer has done. Found by phone; without one, by name. */
function laundry_customer_stats(PDO $pdo, int $bid, string $name, string $phone, string $currency): array
{
    $stmt = $pdo->prepare('SELECT stage, total, paid, items, DATE(created_at) AS day FROM tbl_laundry_orders
        WHERE business_id=? AND currency=? AND ' . ($phone !== '' ? 'phone=?' : 'customer=? AND COALESCE(phone,"")=""') . ' ORDER BY created_at, id');
    $stmt->execute([$bid, $currency, $phone !== '' ? $phone : $name]);
    $orders = $open = $cancelled = $value = $paid = $owing = 0;
    $first = $last = null;
    $services = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ((int) $row['stage'] === 4) { $cancelled++; continue; }
        $orders++;
        $value += billing_cents($row['total']);
        $paid += billing_cents($row['paid']);
        if ((int) $row['stage'] < 3) {
            $open++;
            $owing += billing_cents($row['total']) - billing_cents($row['paid']);
        }
        $first ??= $row['day'];
        $last = $row['day'];
        foreach (json_decode((string) $row['items'], true) ?: [] as $line) {
            $services[$line['service']] = ($services[$line['service']] ?? 0) + billing_cents($line['amount']);
        }
    }
    arsort($services);
    $added = $used = $balance = 0;
    if ($phone !== '') {
        $stmt = $pdo->prepare('SELECT COALESCE(SUM(IF(w.txn_id IS NULL,0,w.amount)),0) AS added,
            COALESCE(-SUM(IF(w.txn_id IS NULL,w.amount,0)),0) AS used FROM tbl_laundry_wallet w
            JOIN tbl_customers c ON c.id=w.customer_id AND c.business_id=w.business_id
            WHERE w.business_id=? AND w.currency=? AND c.phone=?');
        $stmt->execute([$bid, $currency, $phone]);
        $wallet = $stmt->fetch(PDO::FETCH_ASSOC);
        $added = (int) round((float) $wallet['added'] * 100);
        $used = (int) round((float) $wallet['used'] * 100);
        $balance = $added - $used;
    }
    $top = [];
    foreach (array_slice($services, 0, 3, true) as $service => $amount) $top[] = ['name' => (string) $service, 'amount' => $amount / 100];
    return ['currency' => $currency, 'orders' => $orders, 'open' => $open, 'cancelled' => $cancelled,
        'value' => $value / 100, 'paid' => $paid / 100, 'owing' => $owing / 100, 'average' => $orders ? round($value / $orders) / 100 : 0,
        'first' => $first, 'last' => $last, 'services' => $top,
        'wallet' => $balance / 100, 'walletAdded' => $added / 100, 'walletUsed' => $used / 100];
}

/** An admin can switch the customer wallet off in Quick setup. It is on until then. */
function laundry_wallet_on(PDO $pdo, int $bid): bool
{
    $stmt = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
    $stmt->execute([$bid]);
    return (bool) (json_decode((string) $stmt->fetchColumn(), true)['wallet'] ?? true);
}

/** Money a customer leaves in their wallet without an order. */
function laundry_wallet_topup(PDO $pdo, int $bid, int $uid, array $data, string $currency): void
{
    $key = $data['key'] ?? '';
    if (!is_string($key) || !preg_match('/^[A-Za-z0-9-]{16,64}$/D', $key)) throw new DomainException('Please refresh the page.');
    if (!laundry_wallet_on($pdo, $bid)) throw new DomainException('The customer wallet is turned off.');
    $phone = laundry_text($data['phone'] ?? '', 50, true);
    $amount = laundry_number($data['amount'] ?? '', true);
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('SELECT id FROM tbl_customers WHERE business_id=? AND phone=? LIMIT 1 FOR UPDATE');
    $stmt->execute([$bid, $phone]);
    $customerId = (int) $stmt->fetchColumn();
    if (!$customerId) throw new DomainException('Customer not found. Add them under Customers first.');
    $stmt = $pdo->prepare('SELECT 1 FROM tbl_laundry_wallet WHERE business_id=? AND request_key=?');
    $stmt->execute([$bid, $key]);
    if (!$stmt->fetchColumn()) {
        $txn = laundry_payment($pdo, $bid, $uid, 0, $amount, $data, 'Laundry wallet deposit');
        laundry_wallet_add($pdo, $bid, $uid, $customerId, 0, $amount, $currency, 'Money added', $txn, $key);
        $pdo->prepare('INSERT IGNORE INTO tbl_laundry_customers (business_id,customer_id) VALUES (?,?)')->execute([$bid, $customerId]);
    }
    $pdo->commit();
}

/** A customer's wallet as shown on screen: the balance and the latest movements. */
function laundry_wallet(PDO $pdo, int $bid, string $phone, string $currency): array
{
    $stmt = $pdo->prepare('SELECT id FROM tbl_customers WHERE business_id=? AND phone=? LIMIT 1');
    $stmt->execute([$bid, $phone]);
    $customerId = $phone === '' ? 0 : (int) $stmt->fetchColumn();
    if (!$customerId) return ['balance' => '0.00', 'currency' => $currency, 'history' => []];
    $stmt = $pdo->prepare('SELECT order_id, amount, description, created_at FROM tbl_laundry_wallet
        WHERE business_id=? AND customer_id=? AND currency=? ORDER BY id DESC LIMIT 50');
    $stmt->execute([$bid, $customerId, $currency]);
    return ['balance' => number_format(laundry_wallet_balance($pdo, $bid, $customerId, $currency) / 100, 2, '.', ''),
        'currency' => $currency, 'history' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
}

function laundry_text($input, int $limit, bool $required = false): string
{
    if (!is_string($input)) throw new DomainException('Invalid text field.');
    $value = trim($input);
    if (($required && $value === '') || mb_strlen($value) > $limit) {
        throw new DomainException("Check required fields and text length (maximum $limit characters).");
    }
    return $value;
}

function laundry_number($input, bool $positive = false): int
{
    if (!is_scalar($input) || !preg_match('/^\d{1,10}(?:\.\d{1,2})?$/D', (string) $input)) {
        throw new DomainException('Enter a non-negative number with up to two decimal places.');
    }
    $amount = billing_cents((string) $input);
    if ($positive && !$amount) throw new DomainException('Quantity and unit price must be positive.');
    return $amount;
}

function laundry_format_ref(string $prefix, int $number): string
{
    return $prefix . str_pad((string) $number, 5, '0', STR_PAD_LEFT);
}

function laundry_ref(PDO $pdo, int $bid, int $id): string
{
    $stmt = $pdo->prepare('SELECT ref FROM tbl_laundry_orders WHERE business_id=? AND id=?');
    $stmt->execute([$bid, $id]);
    return (string) ($stmt->fetchColumn() ?: laundry_format_ref('L-', $id));
}

/** The number the next order will get. A business with older orders carries on after them. */
function laundry_next_number(PDO $pdo, int $bid, bool $lock = false): int
{
    $stmt = $pdo->prepare('SELECT next_number FROM tbl_laundry_numbers WHERE business_id=?' . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$bid]);
    if ($next = (int) $stmt->fetchColumn()) return $next;
    $stmt = $pdo->prepare('SELECT COALESCE(MAX(id),0)+1 FROM tbl_laundry_orders WHERE business_id=?');
    $stmt->execute([$bid]);
    return (int) $stmt->fetchColumn();
}

function laundry_set_next_number(PDO $pdo, int $bid, int $next): void
{
    $pdo->prepare('INSERT INTO tbl_laundry_numbers (business_id,next_number) VALUES (?,?) ON DUPLICATE KEY UPDATE next_number=VALUES(next_number)')
        ->execute([$bid, $next]);
}

/** Takes the next free order number; call inside the transaction that creates the order. */
function laundry_new_ref(PDO $pdo, int $bid): string
{
    $stmt = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
    $stmt->execute([$bid]);
    $prefix = (string) (json_decode((string) $stmt->fetchColumn(), true)['prefix'] ?? 'L-');
    $pdo->prepare('INSERT IGNORE INTO tbl_laundry_numbers (business_id,next_number) VALUES (?,?)')
        ->execute([$bid, laundry_next_number($pdo, $bid)]);
    $number = laundry_next_number($pdo, $bid, true);
    // Never repeat a number, even after the counter is set back in Quick setup.
    $used = $pdo->prepare('SELECT 1 FROM tbl_laundry_orders WHERE business_id=? AND ref=? LIMIT 1');
    for (;; $number++) {
        $ref = laundry_format_ref($prefix, $number);
        $used->execute([$bid, $ref]);
        if (!$used->fetchColumn()) break;
    }
    laundry_set_next_number($pdo, $bid, $number + 1);
    return $ref;
}

/** Checks Quick setup values; called without input it returns the defaults. */
function laundry_setup(array $data = []): array
{
    $number = function ($value, int $max, string $message): int {
        if (!is_scalar($value) || !preg_match('/^\d{1,3}$/D', (string) $value) || (int) $value > $max) throw new DomainException($message);
        return (int) $value;
    };
    $discount = laundry_number($data['discount'] ?? '0');
    if ($discount >= 10000) throw new DomainException('The discount must be below 100%.');
    $time = laundry_text($data['time'] ?? '17:00', 5, true);
    if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D', $time)) throw new DomainException('Check the pickup time.');
    $days = 'Pickup days must be a whole number from 0 to 90.';
    $services = [];
    $list = $data['services'] ?? [];
    if (!is_array($list) || count($list) > 100) throw new DomainException('Too many services.');
    foreach ($list as $name => $value) {
        if ($value === '' || $value === null) continue;
        $services[mb_strtolower(laundry_text((string) $name, 80, true))] = $number($value, 90, $days);
    }
    $prefix = laundry_text($data['prefix'] ?? 'L-', 10);
    if (!preg_match('~^[A-Za-z0-9 ./#-]*$~D', $prefix)) {
        throw new DomainException('Use letters, numbers, spaces or - . / # in the order prefix.');
    }
    return [
        'prefix' => $prefix, 'discount' => $discount / 100, 'days' => $number($data['days'] ?? 1, 90, $days), 'time' => $time,
        'services' => $services, 'account' => (int) ($data['account'] ?? 0), 'sms' => (bool) ($data['sms'] ?? true),
        'wallet' => (bool) ($data['wallet'] ?? true),
    ];
}

/** The most a discount may be, in cents. Shillings and francs are not paid in fractions. */
function laundry_discount_limit(int $subtotal, float $percent, string $currency): int
{
    $step = in_array($currency, ['TZS','UGX','RWF','BIF'], true) ? 100 : 1;
    return (int) round($subtotal * $percent / 100 / $step) * $step;
}

function laundry_items(array $data): array
{
    $items = $data['items'] ?? [];
    if (!is_array($items) || !$items || count($items) > 50) throw new DomainException('Enter 1 to 50 order lines.');
    $lines = [];
    $subtotal = 0;
    foreach ($items as $item) {
        $unit = $item['unit'] ?? '';
        $qty = laundry_number($item['qty'] ?? '', true);
        $price = laundry_number($item['price'] ?? '', true);
        if (!in_array($unit, ['pc','kg'], true) || $qty > 100000 || ($unit === 'pc' && $qty % 100)) {
            throw new DomainException('Use whole pieces or a weight in kg, up to 1,000 per line.');
        }
        $amount = intdiv($price * $qty + 50, 100);
        if (!$amount) throw new DomainException('Line total is too small.');
        $subtotal += $amount;
        $lines[] = [
            'garment' => laundry_text($item['garment'] ?? '', 80, true),
            'service' => laundry_text($item['service'] ?? '', 80, true),
            'details' => laundry_text($item['details'] ?? '', 160),
            'unit' => $unit, 'qty' => billing_money($qty), 'price' => billing_money($price),
            'amount' => billing_money($amount),
        ];
    }
    $discount = laundry_number($data['discount'] ?? '0');
    if ($discount >= $subtotal || $subtotal > 999999999999) throw new DomainException('Check the total and discount.');
    return [$lines, billing_money($discount), billing_money($subtotal - $discount)];
}

function laundry_payment(PDO $pdo, int $bid, int $uid, int $id, int $amount, array $data, ?string $note = null): int
{
    $stmt = $pdo->prepare('SELECT id FROM tbl_accounts WHERE business_id = ? AND id = ? AND status = "active" FOR UPDATE');
    $stmt->execute([$bid, $data['account'] ?? 0]);
    $account = (int) $stmt->fetchColumn();
    if (!$account) throw new DomainException('Select an active receiving account.');
    $ref = laundry_text($data['reference'] ?? '', 100);
    return post_account_txn($pdo, $bid, $account, 'in', 'invoice_payment', $amount / 100, 'LAUNDRY',
        (string) $id, trim(($note ?? 'Laundry ' . laundry_ref($pdo, $bid, $id)) . " $ref"), $uid);
}

function laundry_order(PDO $pdo, int $bid, int $id, bool $lock = false): array
{
    $stmt = $pdo->prepare('SELECT * FROM tbl_laundry_orders WHERE business_id = ? AND id = ?' . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$bid, $id]);
    $order = $stmt->fetch();
    if (!$order) throw new DomainException('Order not found in this business.');
    $order['items'] = json_decode($order['items'] ?? '[]', true, 512, JSON_THROW_ON_ERROR);
    if (!$lock) {
        $stmt = $pdo->prepare('SELECT e.description, e.amount, e.created_at, u.full_name, a.name AS account, t.notes AS reference
            FROM tbl_laundry_events e LEFT JOIN tbl_users u ON u.id=e.user_id
            LEFT JOIN tbl_account_transactions t ON t.id=e.txn_id AND t.business_id=e.business_id
            LEFT JOIN tbl_accounts a ON a.id=t.account_id AND a.business_id=e.business_id
            WHERE e.business_id=? AND e.order_id=? ORDER BY e.id');
        $stmt->execute([$bid, $id]);
        $order['events'] = $stmt->fetchAll();
        $stmt = $pdo->prepare('SELECT id, milestone, status, attempts, recipient, message, provider_id, updated_at
            FROM tbl_laundry_sms WHERE business_id=? AND order_id=? ORDER BY id DESC');
        $stmt->execute([$bid, $id]);
        $order['sms'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $order['public_token'] = laundry_track_token($pdo, $bid, $id);
        $order['track'] = laundry_track_url($order['public_token']);
        $order['qr'] = qr_data_uri($order['track']);
        $order['whatsapp'] = laundry_whatsapp_url($pdo, $bid, $order);
    }
    return $order;
}

/** Shares one discount over several orders, in proportion to their subtotals (all in cents). */
function laundry_share_discount(array $subtotals, int $discount, string $currency): array
{
    $total = array_sum($subtotals);
    if ($discount >= $total) throw new DomainException('Check the total and discount.');
    $step = in_array($currency, ['TZS','UGX','RWF','BIF'], true) ? 100 : 1;
    $shares = array_map(fn($subtotal) => intdiv(intdiv($discount * $subtotal, $total), $step) * $step, $subtotals);
    // Hand out what rounding left over, without discounting any order to nothing.
    for ($left = $discount - array_sum($shares), $moved = true; $left > 0 && $moved;) {
        $moved = false;
        foreach ($shares as $n => $share) {
            $extra = min($step, $left);
            if ($extra > 0 && $share + $extra < $subtotals[$n]) {
                $shares[$n] += $extra;
                $left -= $extra;
                $moved = true;
            }
        }
    }
    return $shares;
}

/**
 * One order form, several orders: one per service when their pickup dates differ.
 * All are saved together or not at all. A deposit goes to the earliest pickup first.
 */
function laundry_split_orders(PDO $pdo, int $bid, int $uid, array $data, string $currency, ?callable $send = null): array
{
    $key = $data['key'] ?? '';
    $parts = $data['parts'] ?? null;
    if (!is_string($key) || !preg_match('/^[A-Za-z0-9-]{16,58}$/D', $key)) throw new DomainException('Please refresh the page.');
    if (!is_array($parts) || count($parts) < 2 || count($parts) > 20) throw new DomainException('Check the services on this order.');
    $parts = array_values($parts);
    $subtotals = [];
    foreach ($parts as $part) {
        if (!is_array($part)) throw new DomainException('Check the services on this order.');
        $subtotals[] = billing_cents(laundry_items(['items' => $part['items'] ?? []])[2]);
    }
    $discount = laundry_number($data['discount'] ?? '0');
    $find = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
    $find->execute([$bid]);
    $percent = (float) (json_decode((string) $find->fetchColumn(), true)['discount'] ?? 0);
    // The limit applies to the order as the customer sees it, before it is shared out.
    if ($percent > 0 && $discount > laundry_discount_limit(array_sum($subtotals), $percent, $currency)) {
        throw new DomainException("The highest discount allowed is $percent% of the order.");
    }
    $shares = laundry_share_discount($subtotals, $discount, $currency);
    $deposit = laundry_number($data['amount'] ?? '0');
    $earliest = array_keys($parts);
    usort($earliest, fn($a, $b) => [$parts[$a]['due'] ?? '', $parts[$a]['time'] ?? ''] <=> [$parts[$b]['due'] ?? '', $parts[$b]['time'] ?? '']);
    $paid = [];
    foreach ($earliest as $n) {
        $paid[$n] = min($deposit, $subtotals[$n] - $shares[$n]);
        $deposit -= $paid[$n];
    }
    $paid[$earliest[0]] += $deposit;
    $pdo->beginTransaction();
    $ids = $queued = [];
    foreach ($parts as $n => $part) {
        $ids[] = laundry_ticket($pdo, $bid, $uid, array_replace($data, [
            'action' => 'create', 'key' => "$key-p$n", 'items' => $part['items'] ?? [], 'due' => $part['due'] ?? '',
            'time' => $part['time'] ?? '', 'discount' => billing_money($shares[$n]), 'amount' => billing_money($paid[$n]),
        ]), $currency, $send, false, $queued);
    }
    $pdo->commit();
    foreach ($queued as $smsId) laundry_sms_dispatch($pdo, $bid, $smsId, null, $send);
    return $ids;
}

/** Inside a caller's transaction, text messages are added to $queued for the caller to send after committing. */
function laundry_ticket(PDO $pdo, int $bid, int $uid, array $data, string $currency, ?callable $send = null,
    bool $capDiscount = true, array &$queued = []): int
{
    $key = $data['key'] ?? '';
    if (!is_string($key) || !preg_match('/^[A-Za-z0-9-]{16,64}$/D', $key)) throw new DomainException('Please refresh the page.');
    $own = !$pdo->inTransaction();
    if ($own) $pdo->beginTransaction();
    $stmt = $pdo->prepare('SELECT order_id FROM tbl_laundry_events WHERE business_id=? AND request_key=? AND user_id=?');
    $stmt->execute([$bid, $key, $uid]);
    if ($existing = $stmt->fetchColumn()) {
        if ($own) $pdo->commit();
        return (int) $existing;
    }
    $action = $data['action'];
    $id = (int) ($data['id'] ?? 0);
    $amount = $extra = $fromWallet = $walletCustomer = 0;
    $txn = null;
    $stage = 0;
    $paid = 0;
    if ($action !== 'create') {
        $order = laundry_order($pdo, $bid, $id, true);
        $stage = (int) $order['stage'];
        $paid = billing_cents($order['paid']);
        if ((int) ($data['revision'] ?? -1) !== (int) $order['revision']) {
            throw new DomainException('This order has changed. Reopen it to see the latest details.');
        }
        if ($stage >= 3) throw new DomainException('This order is already closed.');
    }
    if (in_array($action, ['create','edit'], true)) {
        [$lines, $discount, $total] = laundry_items($data);
        // Quick setup may cap the discount. An older, larger one may stay while the order does not shrink.
        $find = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
        $find->execute([$bid]);
        $percent = (float) (json_decode((string) $find->fetchColumn(), true)['discount'] ?? 0);
        $given = billing_cents($discount);
        $subtotal = billing_cents($total) + $given;
        $kept = $action === 'edit' && $given <= billing_cents($order['discount'])
            && $subtotal >= billing_cents($order['total']) + billing_cents($order['discount']);
        if ($capDiscount && $percent > 0 && !$kept && $given > laundry_discount_limit($subtotal, $percent, $action === 'edit' ? $order['currency'] : $currency)) {
            throw new DomainException("The highest discount allowed is $percent% of the order.");
        }
        $customer = laundry_text($data['customer'] ?? '', 120, true);
        $phone = laundry_text($data['phone'] ?? '', 50);
        if ($phone !== '' && !preg_match('/^\+?[0-9 ()-]{6,30}$/D', $phone)) throw new DomainException('Check the phone number.');
        $due = laundry_text($data['due'] ?? '', 10, true);
        $time = laundry_text($data['time'] ?? '', 5, true);
        $date = DateTimeImmutable::createFromFormat('!Y-m-d H:i', "$due $time");
        if (!$date || $date->format('Y-m-d H:i') !== "$due $time" || (int) $date->format('Y') < 1000) {
            throw new DomainException('Select a valid pickup date and time.');
        }
        $customerId = null;
        if ($phone !== '') {
            $find = $pdo->prepare('SELECT id FROM tbl_customers WHERE business_id=? AND phone=? LIMIT 1');
            $find->execute([$bid, $phone]);
            $customerId = $find->fetchColumn();
            if (!$customerId) {
                $pdo->prepare('INSERT INTO tbl_customers (business_id,full_name,phone) VALUES (?,?,?)')
                    ->execute([$bid, $customer, $phone]);
                $customerId = $pdo->lastInsertId();
            }
        }
        $summary = mb_substr(implode(', ', array_map(fn($l) => (float) $l['qty'] . ' ' . $l['unit'] . ' ' . $l['garment'], $lines)), 0, 255);
        $smsEnabled = (int) (bool) ($data['sms_enabled'] ?? $order['sms_enabled'] ?? true);
        $fields = [$smsEnabled, $customerId, $customer, $phone, $summary, $due, $time, laundry_text($data['rack'] ?? '', 50),
            laundry_text($data['notes'] ?? '', 600), json_encode($lines, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), $discount, $total];
        $set = 'sms_enabled=?,customer_id=?,customer=?,phone=?,garments=?,due_date=?,pickup_time=?,rack=?,notes=?,items=?,discount=?,total=?';
        if ($action === 'create') {
            $pdo->prepare("INSERT INTO tbl_laundry_orders SET $set, business_id=?, currency=?, ref=?")
                ->execute([...$fields,$bid,$currency,laundry_new_ref($pdo,$bid)]);
            $id = (int) $pdo->lastInsertId();
            $amount = laundry_number($data['amount'] ?? '0');
            $event = 'Order received';
            $owing = billing_cents($total);
            $orderCurrency = $currency;
            $walletCustomer = (int) $customerId;
        } else {
            $pdo->prepare("UPDATE tbl_laundry_orders SET $set WHERE business_id=? AND id=?")->execute([...$fields,$bid,$id]);
            $event = 'Order updated from ' . $order['total'] . ' to ' . $total;
        }
        if ($action === 'edit' && $paid > billing_cents($total)) throw new DomainException('Total cannot be lower than payments.');
    } elseif ($action === 'pay') {
        $amount = laundry_number($data['amount'] ?? '0');
        $event = 'Payment received';
        $owing = billing_cents($order['total']) - $paid;
        $orderCurrency = $order['currency'];
        $walletCustomer = (int) $order['customer_id'];
    } elseif ($action === 'advance') {
        if ($stage === 2 && $paid !== billing_cents($order['total'])) throw new DomainException('Settle the balance before collection.');
        ++$stage;
        $event = LAUNDRY_STAGES[$stage];
        if ($stage === 3) $event .= ' by ' . laundry_text($data['collector'] ?? '', 120, true);
    } elseif ($action === 'cancel') {
        $stage = 4;
        $event = 'Cancelled: ' . laundry_text($data['reason'] ?? '', 180, true);
        if ($paid) {
            // Money received goes back out of the accounts it went into.
            $find = $pdo->prepare('SELECT t.account_id, SUM(e.amount) AS amount FROM tbl_laundry_events e
                JOIN tbl_account_transactions t ON t.id=e.txn_id AND t.business_id=e.business_id
                WHERE e.business_id=? AND e.order_id=? GROUP BY t.account_id HAVING SUM(e.amount)>0');
            $find->execute([$bid, $id]);
            $refunds = $find->fetchAll(PDO::FETCH_ASSOC);
            $find = $pdo->prepare('SELECT customer_id, currency, -SUM(amount) AS amount FROM tbl_laundry_wallet
                WHERE business_id=? AND order_id=? AND txn_id IS NULL GROUP BY customer_id, currency HAVING SUM(amount)<0');
            $find->execute([$bid, $id]);
            $returns = $find->fetchAll(PDO::FETCH_ASSOC);
            if (array_sum(array_map(fn($row) => billing_cents($row['amount']), [...$refunds, ...$returns])) !== $paid) {
                throw new DomainException('The payments on this order do not match the accounts. It cannot be cancelled here.');
            }
        }
    } else {
        throw new DomainException('Unknown order action.');
    }
    if (isset($owing)) {
        // Money beyond what is owed is kept for the customer. The wallet covers only what cash does not.
        $extra = max(0, $amount - $owing);
        $amount -= $extra;
        $walletOn = laundry_wallet_on($pdo, $bid);
        if (!$walletOn && $extra) throw new DomainException('The amount is more than what is owed.');
        if (!$walletOn && !empty($data['wallet'])) throw new DomainException('The customer wallet is turned off.');
        if ($extra && !$walletCustomer) throw new DomainException('Add the phone number of the customer to keep the extra money in their wallet.');
        if ($walletCustomer && ($extra || !empty($data['wallet']))) {
            // One change to a wallet at a time, so it can never be spent twice.
            $pdo->prepare('SELECT id FROM tbl_customers WHERE business_id=? AND id=? FOR UPDATE')->execute([$bid, $walletCustomer]);
            if (!empty($data['wallet'])) $fromWallet = max(0, min(laundry_wallet_balance($pdo, $bid, $walletCustomer, $orderCurrency), $owing - $amount));
        }
        if ($action === 'pay' && !$amount && !$extra && !$fromWallet) throw new DomainException('Enter the amount received.');
    }
    if ($amount) $txn = laundry_payment($pdo, $bid, $uid, $id, $amount, $data);
    $pdo->prepare('UPDATE tbl_laundry_orders SET paid=?, stage=?, revision=revision+1 WHERE business_id=? AND id=?')
        ->execute([billing_money(isset($refunds) ? 0 : $paid + $amount + $fromWallet), $stage, $bid, $id]);
    if ($extra) $event .= ' · ' . $orderCurrency . ' ' . number_format($extra / 100, 2) . ' kept in wallet';
    $pdo->prepare('INSERT INTO tbl_laundry_events (business_id, order_id, user_id, request_key, description, amount, txn_id)
        VALUES (?,?,?,?,?,?,?)')->execute([$bid,$id,$uid,$key,$event,billing_money($amount),$txn]);
    $eventId = (int) $pdo->lastInsertId();
    if ($extra) {
        $top = laundry_payment($pdo, $bid, $uid, $id, $extra, $data);
        laundry_wallet_add($pdo, $bid, $uid, $walletCustomer, $id, $extra, $orderCurrency,
            'Overpaid on ' . laundry_ref($pdo, $bid, $id), $top);
        // Listed among laundry customers even if this order is later cancelled.
        $pdo->prepare('INSERT IGNORE INTO tbl_laundry_customers (business_id,customer_id) VALUES (?,?)')->execute([$bid,$walletCustomer]);
    }
    if ($fromWallet) {
        laundry_wallet_add($pdo, $bid, $uid, $walletCustomer, $id, -$fromWallet, $orderCurrency, 'Used for ' . laundry_ref($pdo, $bid, $id));
        $pdo->prepare('INSERT INTO tbl_laundry_events (business_id, order_id, user_id, request_key, description, amount, txn_id)
            VALUES (?,?,?,?,?,?,NULL)')->execute([$bid,$id,$uid,substr(hash('sha256', $key), 0, 56) . '-w','Paid from wallet',billing_money($fromWallet)]);
    }
    foreach ($returns ?? [] as $n => $return) {
        $back = billing_cents($return['amount']);
        laundry_wallet_add($pdo, $bid, $uid, (int) $return['customer_id'], $id, $back, $return['currency'],
            'Returned from cancelled ' . laundry_ref($pdo, $bid, $id));
        $pdo->prepare('INSERT INTO tbl_laundry_events (business_id, order_id, user_id, request_key, description, amount, txn_id)
            VALUES (?,?,?,?,?,?,NULL)')->execute([$bid,$id,$uid,substr(hash('sha256', $key), 0, 56) . "-v$n",'Returned to wallet','-' . billing_money($back)]);
    }
    foreach ($refunds ?? [] as $n => $refund) {
        $back = billing_cents($refund['amount']);
        $out = post_account_txn($pdo, $bid, (int) $refund['account_id'], 'out', 'adjustment', $back / 100, 'LAUNDRY',
            (string) $id, 'Laundry ' . laundry_ref($pdo, $bid, $id) . ' refund', $uid);
        $pdo->prepare('INSERT INTO tbl_laundry_events (business_id, order_id, user_id, request_key, description, amount, txn_id)
            VALUES (?,?,?,?,?,?,?)')->execute([$bid,$id,$uid,substr($key, 0, 56) . "-r$n",'Refunded','-' . billing_money($back),$out]);
    }
    $smsId = null;
    if ($action === 'create' || ($action === 'advance' && in_array($stage, [2,3], true))) {
        $notify = (bool) ($smsEnabled ?? $order['sms_enabled']);
        $pdo->prepare('INSERT INTO tbl_laundry_sms (business_id,order_id,event_id,milestone,status)
            VALUES (?,?,?,?,?)')->execute([$bid,$id,$eventId,$stage,$notify ? 'queued' : 'opted_out']);
        if ($notify) $smsId = (int) $pdo->lastInsertId();
    }
    if (!$own) {
        if ($smsId !== null) $queued[] = $smsId;
        return $id;
    }
    $pdo->commit();
    if ($smsId !== null) laundry_sms_dispatch($pdo,$bid,$smsId,null,$send);
    return $id;
}
