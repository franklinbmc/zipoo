<?php
declare(strict_types=1);
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/laundry_lib.php';
require_once __DIR__ . '/print_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload + ['ok' => $status < 400], JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

try {
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'business' => $business, 'owner' => $owner,
        'enabled' => $enabled, 'canLaundry' => $canLaundry, 'token' => $token] = module_context();
    if (!in_array('laundry', $enabled, true)) respond(403, ['message' => 'Dry Cleaning & Laundry is disabled for this business.']);
    if (!$canLaundry) respond(403, ['message' => 'Ask the owner for permission to manage laundry orders.']);
    $stmt = $pdo->prepare('SELECT * FROM tbl_businesses WHERE id=?');
    $stmt->execute([$bid]);
    $business = $stmt->fetch();
    $currency = $business['currency'] ?? 'TZS';
    $zone = $business['timezone'] ?? '';
    $local = new DateTimeZone(in_array($zone, timezone_identifiers_list(), true) ? $zone : 'Africa/Dar_es_Salaam');
    $now = new DateTimeImmutable('now', $local);
    $pdo->exec('SET time_zone = ' . $pdo->quote($now->format('P')));
    laundry_schema($pdo);
    $admin = $owner || in_array(user_role_for_business($pdo, $bid, $uid), ['superAdmin', 'admin'], true);
    if (isset($_GET['summary']) && $_SERVER['REQUEST_METHOD'] === 'GET') {
        if ((int) ($_GET['business'] ?? 0) !== $bid) respond(409, ['message' => 'Business changed.']);
        $summary = $pdo->prepare('SELECT COUNT(*) AS pending, COALESCE(SUM(stage=2),0) AS ready,
            COALESCE(SUM(TIMESTAMP(due_date,COALESCE(pickup_time,"23:59:59")) < NOW()),0) AS late
            FROM tbl_laundry_orders WHERE business_id=? AND stage<3');
        $summary->execute([$bid]);
        respond(200, $summary->fetch());
    }
    ensure_default_account($pdo, $bid);

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data) || !hash_equals($token, (string) ($data['token'] ?? '')) || (int) ($data['business'] ?? 0) !== $bid) {
            respond(403, ['message' => 'Refresh the workspace and check your active business.']);
        }
        $action = $data['action'] ?? '';
        if ($action === 'retry_sms') {
            $id = (int) ($data['id'] ?? 0);
            $smsId = (int) ($data['sms_id'] ?? 0);
            $stmt = $pdo->prepare('SELECT id FROM tbl_laundry_sms WHERE business_id=? AND order_id=? AND id=?');
            $stmt->execute([$bid,$id,$smsId]);
            if (!$stmt->fetchColumn()) throw new DomainException('Unknown notification.');
            laundry_sms_dispatch($pdo,$bid,$smsId,(int) ($data['attempts'] ?? -1));
            respond(200, ['id'=>$id]);
        }
        if ($action === 'add_customer') {
            $name = laundry_text($data['customer'] ?? '', 120, true);
            $phone = laundry_text($data['phone'] ?? '', 50, true);
            if (!preg_match('/^\+?[0-9 ()-]{6,30}$/D', $phone)) throw new DomainException('Check the phone number.');
            // Customers are shared with the rest of the business and matched by phone.
            $find = $pdo->prepare('SELECT id, full_name FROM tbl_customers WHERE business_id=? AND phone=? LIMIT 1');
            $find->execute([$bid, $phone]);
            $existing = $find->fetch();
            if ($existing) {
                $customerId = $existing['id'];
                $name = $existing['full_name'];
            } else {
                $pdo->prepare('INSERT INTO tbl_customers (business_id,full_name,phone) VALUES (?,?,?)')->execute([$bid,$name,$phone]);
                $customerId = $pdo->lastInsertId();
            }
            $pdo->prepare('INSERT IGNORE INTO tbl_laundry_customers (business_id,customer_id) VALUES (?,?)')->execute([$bid,$customerId]);
            respond(200, ['customer' => $name]);
        }
        if ($action === 'topup') {
            laundry_wallet_topup($pdo, $bid, $uid, $data, $currency);
            respond(200, []);
        }
        if ($action === 'setup') {
            if (!$admin) respond(403, ['message' => 'Only an admin can change Quick setup.']);
            $setup = laundry_setup($data);
            if ($setup['account']) {
                $find = $pdo->prepare('SELECT id FROM tbl_accounts WHERE business_id=? AND id=? AND status="active"');
                $find->execute([$bid, $setup['account']]);
                if (!$find->fetchColumn()) throw new DomainException('Select an active receiving account.');
            }
            $next = $data['next'] ?? '';
            if ($next !== '') {
                if (!is_scalar($next) || !preg_match('/^\d{1,9}$/D', (string) $next) || !(int) $next) {
                    throw new DomainException('The next order number must be 1 or more.');
                }
                laundry_set_next_number($pdo, $bid, (int) $next);
            }
            $setup['services'] = (object) $setup['services'];
            $pdo->prepare('INSERT INTO tbl_laundry_setup (business_id,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)')
                ->execute([$bid, json_encode($setup, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)]);
            respond(200, []);
        }
        if (in_array($action, ['rate','archive'], true)) {
            if (!$owner) respond(403, ['message' => 'Only the owner can change the price list.']);
            if ($action === 'archive') {
                $pdo->prepare('UPDATE tbl_laundry_rates SET active=0 WHERE business_id=? AND id=?')->execute([$bid,$data['id'] ?? 0]);
            } else {
                $unit = $data['unit'] ?? '';
                if (!in_array($unit, ['pc','kg'], true)) throw new DomainException('Choose pieces or kilograms.');
                $pdo->prepare('INSERT INTO tbl_laundry_rates (business_id, garment, service, unit, price)
                    VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE price=VALUES(price), active=1')
                    ->execute([$bid, laundry_text($data['garment'] ?? '', 80, true),
                        laundry_text($data['service'] ?? '', 80, true), $unit,
                        billing_money(laundry_number($data['price'] ?? '', true))]);
            }
            respond(200, []);
        }
        if (!in_array($action, ['create','edit','pay','advance','cancel'], true)) throw new DomainException('Unknown action.');
        if ($action === 'cancel' && !$admin) respond(403, ['message' => 'Only an admin can cancel an order.']);
        if ($action === 'create' && isset($data['parts'])) {
            $ids = laundry_split_orders($pdo, $bid, $uid, $data, $currency);
            respond(200, ['id' => $ids[0], 'ids' => $ids]);
        }
        $id = laundry_ticket($pdo, $bid, $uid, $data, $currency);
        respond(200, ['id' => $id]);
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') respond(405, ['message' => 'Use GET or POST.']);
    if (isset($_GET['business']) && (int) $_GET['business'] !== $bid) respond(409, ['message' => 'Business changed. Reload this page.']);
    if (isset($_GET['document'])) {
        require_once __DIR__ . '/laundry_print_lib.php';
        $html = laundry_print_html(laundry_order($pdo, $bid, (int) $_GET['document']),
            $business + ['logo' => business_logo($pdo, $bid)], !empty($_GET['tags']));
        if (($_GET['format'] ?? '') === 'pdf') {
            $pdf = laundry_print_pdf($html);
            header('Content-Type: application/pdf');
            header('Content-Disposition: inline; filename="laundry-' . (int) $_GET['document'] . '.pdf"');
        }
        else header('Content-Type: text/html; charset=utf-8');
        echo $pdf ?? $html;
        exit;
    }
    if (isset($_GET['id'])) respond(200, ['order' => laundry_order($pdo, $bid, (int) $_GET['id'])]);
    if (isset($_GET['customers'])) {
        $q = '%' . trim((string) $_GET['customers']) . '%';
        $stmt = $pdo->prepare('SELECT full_name, phone FROM tbl_customers WHERE business_id=? AND (full_name LIKE ? OR phone LIKE ?)
            ORDER BY full_name LIMIT 50');
        $stmt->execute([$bid,$q,$q]);
        respond(200, ['customers' => $stmt->fetchAll()]);
    }

    if (isset($_GET['stats'])) {
        respond(200, laundry_customer_stats($pdo, $bid, trim((string) ($_GET['name'] ?? '')), trim((string) $_GET['stats']), $currency));
    }
    if (isset($_GET['history'])) {
        // One customer's orders, found the same way as their stats: by phone, or by name without one.
        $phone = trim((string) $_GET['history']);
        $stmt = $pdo->prepare('SELECT id,ref,garments,stage,due_date,pickup_time,total,paid,currency FROM tbl_laundry_orders
            WHERE business_id=? AND ' . ($phone !== '' ? 'phone=?' : 'customer=? AND COALESCE(phone,"")=""') . ' ORDER BY created_at DESC,id DESC LIMIT 200');
        $stmt->execute([$bid, $phone !== '' ? $phone : trim((string) ($_GET['name'] ?? ''))]);
        respond(200, ['orders' => $stmt->fetchAll()]);
    }
    if (isset($_GET['wallet'])) respond(200, laundry_wallet($pdo, $bid, trim((string) $_GET['wallet']), $currency));

    if (isset($_GET['directory'])) {
        $q = '%' . trim((string) $_GET['directory']) . '%';
        // Customers as they appear on laundry orders, so the module keeps its own directory.
        $stmt = $pdo->prepare('SELECT customer, COALESCE(phone,"") AS phone, COUNT(*) AS orders, SUM(stage<3) AS open_orders,
            SUM(IF(stage<3,total-paid,0)) AS balance, SUM(paid) AS paid, DATE(MAX(created_at)) AS last_visit
            FROM tbl_laundry_orders WHERE business_id=? AND stage<4 AND (customer LIKE ? OR phone LIKE ?)
            GROUP BY customer, COALESCE(phone,"") ORDER BY MAX(created_at) DESC LIMIT 200');
        $stmt->execute([$bid,$q,$q]);
        $customers = $stmt->fetchAll();
        // Added from this screen but with no order yet: list them first.
        $stmt = $pdo->prepare('SELECT c.full_name AS customer, COALESCE(c.phone,"") AS phone FROM tbl_laundry_customers l
            JOIN tbl_customers c ON c.id=l.customer_id AND c.business_id=l.business_id
            WHERE l.business_id=? AND (c.full_name LIKE ? OR c.phone LIKE ?)
            ORDER BY l.created_at DESC, c.id DESC LIMIT 200');
        $stmt->execute([$bid,$q,$q]);
        $added = $stmt->fetchAll();
        // Compared here rather than in SQL: the two tables can use different collations.
        $stmt = $pdo->prepare('SELECT DISTINCT phone FROM tbl_laundry_orders WHERE business_id=? AND stage<4');
        $stmt->execute([$bid]);
        $ordered = array_flip(array_filter($stmt->fetchAll(PDO::FETCH_COLUMN)));
        $added = array_values(array_filter($added, fn($row) => !isset($ordered[$row['phone']])));
        $added = array_map(fn($row) => $row + ['orders' => 0, 'open_orders' => 0, 'balance' => 0, 'paid' => 0, 'last_visit' => null], $added);
        $stmt = $pdo->prepare('SELECT c.phone, SUM(w.amount) AS wallet FROM tbl_laundry_wallet w
            JOIN tbl_customers c ON c.id=w.customer_id AND c.business_id=w.business_id
            WHERE w.business_id=? AND w.currency=? GROUP BY c.phone');
        $stmt->execute([$bid, $currency]);
        $wallets = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        $customers = array_map(fn($row) => $row + ['wallet' => $wallets[$row['phone']] ?? 0], [...$added, ...$customers]);
        respond(200, ['customers' => $customers, 'currency' => $currency]);
    }
    if (isset($_GET['report'])) {
        $date = function (string $key, string $fallback): string {
            $value = (string) ($_GET[$key] ?? '');
            return preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value) ? $value : $fallback;
        };
        $from = $date('from', $now->format('Y-m-01'));
        $to = $date('to', $now->format('Y-m-d'));
        $range = [$bid, "$from 00:00:00", "$to 23:59:59"];
        $stmt = $pdo->prepare('SELECT items, total, stage FROM tbl_laundry_orders WHERE business_id=? AND created_at BETWEEN ? AND ?');
        $stmt->execute($range);
        $count = $cancelled = 0;
        $value = 0.0;
        $services = [];
        foreach ($stmt->fetchAll() as $row) {
            if ((int) $row['stage'] === 4) { $cancelled++; continue; }
            $count++;
            $value += (float) $row['total'];
            foreach (json_decode((string) $row['items'], true) ?: [] as $line) {
                $services[$line['service']] = ($services[$line['service']] ?? 0) + (float) $line['amount'];
            }
        }
        arsort($services);
        $stmt = $pdo->prepare('SELECT COALESCE(a.name,"Other") AS name, SUM(m.amount) AS amount FROM (
                SELECT business_id, txn_id, amount, created_at FROM tbl_laundry_events WHERE business_id=? AND created_at BETWEEN ? AND ?
                UNION ALL SELECT business_id, txn_id, amount, created_at FROM tbl_laundry_wallet WHERE business_id=? AND source="laundry" AND created_at BETWEEN ? AND ?
            ) m LEFT JOIN tbl_account_transactions t ON t.id=m.txn_id AND t.business_id=m.business_id
            LEFT JOIN tbl_accounts a ON a.id=t.account_id
            WHERE m.txn_id IS NOT NULL AND m.amount<>0 GROUP BY a.name ORDER BY amount DESC');
        $stmt->execute([...$range, ...$range]);
        $accounts = $stmt->fetchAll();
        $lines = [];
        foreach ($services as $name => $amount) $lines[] = ['name' => (string) $name, 'amount' => $amount];
        respond(200, ['from' => $from, 'to' => $to, 'currency' => $currency, 'orders' => $count, 'cancelled' => $cancelled,
            'value' => $value, 'collected' => array_sum(array_column($accounts, 'amount')), 'accounts' => $accounts, 'services' => $lines]);
    }

    $stmt = $pdo->prepare('SELECT id, name, type FROM tbl_accounts WHERE business_id=? AND status="active" ORDER BY is_default DESC,name');
    $stmt->execute([$bid]);
    $accounts = $stmt->fetchAll();
    $stmt = $pdo->prepare('SELECT id, garment, service, unit, price FROM tbl_laundry_rates WHERE business_id=? AND active=1 ORDER BY garment, service');
    $stmt->execute([$bid]);
    $rates = $stmt->fetchAll();
    $late = 'stage < 3 AND TIMESTAMP(due_date,COALESCE(pickup_time,"23:59:59")) < NOW()';
    $stmt = $pdo->prepare("SELECT COUNT(*) AS open_count, COALESCE(SUM(stage=2),0) AS ready_count,
        COALESCE(SUM($late),0) AS late_count, COALESCE(SUM(total-paid),0) AS balance
        FROM tbl_laundry_orders WHERE business_id=? AND stage<3");
    $stmt->execute([$bid]);
    $stats = $stmt->fetch();
    $stmt = $pdo->prepare('SELECT COALESCE(SUM(amount),0) FROM (
        SELECT amount FROM tbl_laundry_events WHERE business_id=? AND txn_id IS NOT NULL AND created_at>=CURDATE()
        UNION ALL SELECT amount FROM tbl_laundry_wallet WHERE business_id=? AND source="laundry" AND txn_id IS NOT NULL AND created_at>=CURDATE()) m');
    $stmt->execute([$bid, $bid]);
    $stats['received'] = $stmt->fetchColumn();
    $filters = ['open'=>'stage<3', 'received'=>'stage=0', 'cleaning'=>'stage=1', 'ready'=>'stage=2',
        'late'=>$late, 'unpaid'=>'stage<3 AND paid<total', 'collected'=>'stage=3', 'cancelled'=>'stage=4', 'all'=>'1=1'];
    $where = $filters[$_GET['filter'] ?? 'open'] ?? 'stage<3';
    $params = [$bid];
    $q = trim((string) ($_GET['q'] ?? ''));
    if ($q !== '') {
        $where .= ' AND (customer LIKE ? OR phone LIKE ? OR ref LIKE ? OR rack LIKE ? OR garments LIKE ?';
        $like = "%$q%";
        array_push($params, $like, $like, $like, $like, $like);
        // "12" or "#12" also finds order 00012.
        if (preg_match('/^#?0*(\d{1,9})$/D', $q, $m)) {
            $where .= ' OR ref REGEXP ?';
            $params[] = "(^|[^0-9])0*{$m[1]}$";
        }
        $where .= ')';
    }
    $offset = max(0, (int) ($_GET['offset'] ?? 0));
    $stmt = $pdo->prepare("SELECT id,ref,customer,phone,garments,rack,stage,due_date,pickup_time,total,paid,currency,($late) AS overdue
        FROM tbl_laundry_orders WHERE business_id=? AND $where
        ORDER BY stage>=3, IF(stage<3,due_date,NULL), IF(stage<3,pickup_time,NULL), updated_at DESC,id DESC LIMIT 31 OFFSET $offset");
    $stmt->execute($params);
    $orders = $stmt->fetchAll();
    $more = count($orders) > 30;
    if ($more) array_pop($orders);
    $stmt = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
    $stmt->execute([$bid]);
    $setup = (json_decode((string) $stmt->fetchColumn(), true) ?: []) + laundry_setup();
    $next_number = laundry_next_number($pdo, $bid);
    $setup['services'] = (object) $setup['services'];
    respond(200, ['printer'=>business_printer($pdo,$bid)] + compact('setup','next_number','accounts','rates','stats','orders','more','token','bid','owner','admin','currency') +
        ['sms_balance'=>laundry_sms_wallet($pdo,$bid), 'name'=>$business['business_name'], 'today'=>$now->format('Y-m-d'), 'tomorrow'=>$now->modify('+1 day')->format('Y-m-d')]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    if ($e instanceof DomainException) respond(422, ['message' => $e->getMessage()]);
    error_log('Laundry: ' . $e->getMessage());
    respond(500, ['message' => 'Could not complete this request. Refresh to check the order before retrying.']);
}
