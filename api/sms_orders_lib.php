<?php
declare(strict_types=1);

// SMS bundles are bought separately from the subscription: their own orders, payment and balance.
// An SMS order never blocks a plan change, suspends an account or renews a subscription.

function ensure_sms_order_tables(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_sms_orders (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        account_id BIGINT UNSIGNED NOT NULL,
        order_number VARCHAR(40) NOT NULL UNIQUE,
        bundle_name VARCHAR(120) NOT NULL,
        sms_count INT UNSIGNED NOT NULL,
        amount DECIMAL(14,2) NOT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT "TZS",
        payment_reference VARCHAR(80) NULL,
        status ENUM("pending_payment","pending_review","paid","cancelled") NOT NULL DEFAULT "pending_payment",
        paid_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY idx_account_status (account_id, status),
        KEY idx_reference (payment_reference)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
    // A claim with no invoice_id belongs to an SMS order, so one reference pays for one thing only.
    $column = $pdo->query("SHOW COLUMNS FROM tbl_billing_claims LIKE 'invoice_id'")->fetch(PDO::FETCH_ASSOC);
    if ($column && $column['Null'] === 'NO') {
        $pdo->exec('ALTER TABLE tbl_billing_claims MODIFY invoice_id BIGINT UNSIGNED NULL');
    }
}

function sms_order_create(PDO $pdo, int $accountId, int $bundleId, ?string $expected): void
{
    $pdo->beginTransaction();
    $lock = $pdo->prepare('SELECT status FROM tbl_billing_accounts WHERE id = ? FOR UPDATE');
    $lock->execute([$accountId]);
    if (in_array($lock->fetchColumn(), [false, 'cancelled'], true)) {
        throw new DomainException('This account requires administrator assistance.');
    }
    $open = $pdo->prepare('SELECT order_number FROM tbl_sms_orders
        WHERE account_id = ? AND status IN ("pending_payment","pending_review") LIMIT 1 FOR UPDATE');
    $open->execute([$accountId]);
    if ($number = $open->fetchColumn()) {
        throw new DomainException("SMS order $number is still open. Pay or cancel it first.");
    }
    $stmt = $pdo->prepare('SELECT * FROM tbl_sms_bundles WHERE id = ? AND status = "active" AND price > 0 AND sms_count > 0');
    $stmt->execute([$bundleId]);
    $bundle = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$bundle) throw new DomainException('Choose an available SMS bundle.');
    if ($expected !== null && billing_cents($expected) !== billing_cents($bundle['price'])) {
        throw new DomainException('The price has changed. Reload billing to review it.');
    }
    $pdo->prepare('INSERT INTO tbl_sms_orders (account_id, order_number, bundle_name, sms_count, amount) VALUES (?, ?, ?, ?, ?)')
        ->execute([$accountId, 'SMS-' . date('Ym') . '-' . strtoupper(bin2hex(random_bytes(4))),
            $bundle['name'], $bundle['sms_count'], $bundle['price']]);
    $pdo->commit();
}

function sms_order_locked(PDO $pdo, int $orderId): array
{
    $stmt = $pdo->prepare('SELECT * FROM tbl_sms_orders WHERE id = ? FOR UPDATE');
    $stmt->execute([$orderId]);
    $order = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$order || !in_array($order['status'], ['pending_payment', 'pending_review'], true)) {
        throw new DomainException('Only an open SMS order can be changed.');
    }
    return $order;
}

function sms_order_submit_reference(PDO $pdo, int $accountId, int $orderId, string $reference): void
{
    $pdo->beginTransaction();
    $order = sms_order_locked($pdo, $orderId);
    if ((int) $order['account_id'] !== $accountId || $order['status'] !== 'pending_payment' ||
        ($order['payment_reference'] && $order['payment_reference'] !== $reference)) {
        throw new DomainException('Order unavailable or reference already submitted.');
    }
    if ($order['payment_reference'] !== $reference) {
        $used = $pdo->prepare('SELECT 1 FROM tbl_account_subscription_invoices WHERE payment_reference = ? AND status <> "cancelled"
            UNION ALL SELECT 1 FROM tbl_sms_orders WHERE payment_reference = ? AND status <> "cancelled" AND id <> ?
            UNION ALL SELECT 1 FROM tbl_billing_claims WHERE payment_reference = ? LIMIT 1');
        $used->execute([$reference, $reference, $orderId, $reference]);
        if ($used->fetchColumn()) throw new DomainException('Reference already claimed.');
        // The primary key settles two accounts claiming the same reference at once.
        $pdo->prepare('INSERT INTO tbl_billing_claims (payment_reference, invoice_id) VALUES (?, NULL)')->execute([$reference]);
        $pdo->prepare('UPDATE tbl_sms_orders SET payment_reference = ? WHERE id = ?')->execute([$reference, $orderId]);
    }
    $pdo->commit();
}

// The caller holds a transaction and the order row lock.
function sms_order_credit(PDO $pdo, array $order, float $paid, ?int $adminId = null): void
{
    $pdo->prepare('UPDATE tbl_sms_orders SET status = "paid", paid_at = NOW() WHERE id = ?')->execute([$order['id']]);
    $pdo->prepare('INSERT INTO tbl_account_payments (account_id, invoice_id, amount, currency, payment_method, reference, status, received_at, recorded_by)
        VALUES (?, NULL, ?, ?, ?, ?, "confirmed", NOW(), ?)')
        ->execute([$order['account_id'], $paid, $order['currency'],
            $order['payment_reference'] ? 'lipa_namba' : 'manual', $order['payment_reference'], $adminId]);
    billing_credit_sms($pdo, (int) $order['account_id'], (int) $order['sms_count'], $order['order_number']);
}

function sms_order_cancel(PDO $pdo, int $orderId, ?int $accountId = null): void
{
    $pdo->beginTransaction();
    $order = sms_order_locked($pdo, $orderId);
    // A customer may drop only an order they have not reported paying.
    if ($accountId !== null && ((int) $order['account_id'] !== $accountId || $order['payment_reference'])) {
        throw new DomainException('Contact support to cancel this order.');
    }
    if ($order['payment_reference']) {
        $pdo->prepare('DELETE FROM tbl_billing_claims WHERE payment_reference = ? AND invoice_id IS NULL')
            ->execute([$order['payment_reference']]);
    }
    $pdo->prepare('UPDATE tbl_sms_orders SET status = "cancelled" WHERE id = ?')->execute([$orderId]);
    $pdo->commit();
}

function sms_order_confirm(PDO $pdo, int $orderId, int $adminId): void
{
    $pdo->beginTransaction();
    $order = sms_order_locked($pdo, $orderId);
    if ($order['payment_reference']) {
        $pdo->prepare('UPDATE tbl_lipa_transactions SET status = "matched", matched_at = NOW() WHERE reference = ? AND status IN ("review","unmatched")')
            ->execute([$order['payment_reference']]);
    }
    sms_order_credit($pdo, $order, (float) $order['amount'], $adminId);
    $pdo->commit();
}

// One bundle per line: name | SMS count | price. Open orders keep what they were quoted.
function sms_bundles_save(PDO $pdo, string $text): void
{
    $bundles = [];
    foreach (preg_split('/\R/', trim($text)) ?: [] as $line) {
        if (trim($line) === '') continue;
        $parts = array_map('trim', explode('|', $line));
        if (count($parts) !== 3 || $parts[0] === '' || !ctype_digit($parts[1]) || (int) $parts[1] < 1
            || !is_numeric($parts[2]) || (float) $parts[2] <= 0) {
            throw new DomainException('Write each bundle as: Name | SMS count | Price');
        }
        $bundles[] = [mb_substr($parts[0], 0, 120), (int) $parts[1], billing_money(billing_cents($parts[2]))];
    }
    $pdo->beginTransaction();
    $pdo->exec('UPDATE tbl_sms_bundles SET status = "inactive"');
    $insert = $pdo->prepare('INSERT INTO tbl_sms_bundles (name, sms_count, price, status) VALUES (?, ?, ?, "active")');
    foreach ($bundles as $bundle) $insert->execute($bundle);
    $pdo->commit();
}
