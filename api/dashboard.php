<?php
declare(strict_types=1);
// What the dashboard shows beyond counter sales: laundry and rent takings, and anything needing attention.
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/realestate_lib.php';
require_once __DIR__ . '/other_sales_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload + ['ok' => $status < 400]);
    exit;
}

try {
    $context = module_context();
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'enabled' => $enabled, 'canLaundry' => $canLaundry] = $context;
    $allowed = $owner ? null : user_permissions_for_business($pdo, $bid, $uid);
    $can = fn(string $permission): bool => $allowed === null || in_array($permission, $allowed, true);
    $items = $alerts = [];
    // Sales History asks for every laundry order and rent payment of a period, not just the latest.
    $history = isset($_GET['history']);
    $date = fn(string $key, string $fallback): string => preg_match('/^\d{4}-\d{2}-\d{2}$/D', (string) ($_GET[$key] ?? '')) ? $_GET[$key] : $fallback;
    // The sales report asks for the laundry orders and rent of a period.
    if (isset($_GET['report'])) {
        respond(200, ['rows' => other_sales_rows($context, $date('from', '1000-01-01'), $date('to', '9999-12-31'))]);
    }
    // The debts list asks for unpaid laundry orders and rent.
    if (isset($_GET['debts'])) {
        ['laundry' => $laundry, 'rent' => $rent] = other_sales_access($context);
        respond(200, ['rows' => other_debt_rows($pdo, $bid, $laundry, $rent)]);
    }
    $range = [$bid, $history ? $date('from', '1000-01-01') : '1000-01-01', $history ? $date('to', '9999-12-31') : '9999-12-31'];
    $limit = $history ? 500 : 20;
    $today = ['total' => 0.0, 'count' => 0];
    $month = ['total' => 0.0, 'count' => 0];
    $due = ['total' => 0.0, 'count' => 0];
    $rentDue = 0.0;
    $rentDueCount = 0;
    // Goods received this month at cost. Stays null for people who may not see purchases.
    $bought = null;
    // This month and what is owed, for each kind of business this person may see.
    $types = array_map(fn() => ['total' => 0.0, 'count' => 0, 'due' => 0.0, 'due_count' => 0], array_filter(other_sales_access($context)));
    $alert = function (string $type, int $count, string $url, float $amount = 0) use (&$alerts): void {
        if ($count > 0) $alerts[] = compact('type', 'count', 'url', 'amount');
    };
    $one = function (string $sql, array $params = []) use ($pdo, $bid): array {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params ?: [$bid]);
        return $stmt->fetch(PDO::FETCH_ASSOC) ?: [];
    };
    // A module that has never been opened has no tables yet: that is nothing to report, not an error.
    $section = function (callable $read): void {
        try {
            $read();
        } catch (PDOException $e) {
            if (!in_array($e->getCode(), ['42S02', '42S22'], true)) throw $e;
        }
    };

    if ($canLaundry && in_array('laundry', $enabled, true)) $section(function () use ($pdo, $bid, $range, $limit, $history, $one, $alert, &$items, &$today, &$month, &$due, &$types) {
        $row = $one('SELECT COALESCE(SUM(total),0) AS total, COUNT(*) AS count FROM tbl_laundry_orders
            WHERE business_id=? AND stage<>4 AND created_at>=CURDATE()');
        $today['total'] += (float) $row['total'];
        $today['count'] += (int) $row['count'];
        $row = $one('SELECT COALESCE(SUM(total),0) AS total, COUNT(*) AS count FROM tbl_laundry_orders
            WHERE business_id=? AND stage<>4 AND created_at>=DATE_FORMAT(CURDATE(),"%Y-%m-01")');
        $month['total'] += (float) $row['total'];
        $month['count'] += (int) $row['count'];
        $types['laundry']['total'] = (float) $row['total'];
        $types['laundry']['count'] = (int) $row['count'];
        $row = $one('SELECT COALESCE(SUM(total-paid),0) AS total, COUNT(*) AS count FROM tbl_laundry_orders
            WHERE business_id=? AND stage<4 AND paid<total');
        $due['total'] += (float) $row['total'];
        $due['count'] += (int) $row['count'];
        $types['laundry']['due'] = (float) $row['total'];
        $types['laundry']['due_count'] = (int) $row['count'];
        $row = $one('SELECT COALESCE(SUM(stage=2),0) AS ready,
            COALESCE(SUM(TIMESTAMP(due_date,COALESCE(pickup_time,"23:59:59")) < NOW()),0) AS late,
            COALESCE(SUM(stage<2 AND due_date=CURDATE() AND TIMESTAMP(due_date,COALESCE(pickup_time,"23:59:59")) >= NOW()),0) AS today
            FROM tbl_laundry_orders WHERE business_id=? AND stage<3');
        $alert('laundry_late', (int) $row['late'], 'laundry#orders');
        $alert('laundry_today', (int) $row['today'], 'laundry#orders');
        $alert('laundry_ready', (int) $row['ready'], 'laundry#orders');
        // Sales History lists the money itself: each payment on the day it was made, not the order's price.
        if ($history) {
            $stmt = $pdo->prepare('SELECT e.amount, e.created_at, o.ref, o.customer, a.name AS account FROM tbl_laundry_events e
                JOIN tbl_laundry_orders o ON o.id=e.order_id AND o.business_id=e.business_id
                LEFT JOIN tbl_account_transactions t ON t.id=e.txn_id AND t.business_id=e.business_id
                LEFT JOIN tbl_accounts a ON a.id=t.account_id
                WHERE e.business_id=? AND e.amount<>0 AND DATE(e.created_at) BETWEEN ? AND ? ORDER BY e.id DESC LIMIT ' . $limit);
            $stmt->execute($range);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $payment) {
                $items[] = ['title' => trim($payment['ref'] . ' · ' . $payment['customer'], ' ·'), 'source' => 'laundry',
                    'total_amount' => (float) $payment['amount'], 'created_at' => $payment['created_at'], 'url' => 'laundry#orders',
                    'method' => (string) ($payment['account'] ?? 'Wallet')];
            }
            return;
        }
        $stmt = $pdo->prepare('SELECT ref, customer, total, stage, created_at FROM tbl_laundry_orders
            WHERE business_id=? AND stage<>4 AND DATE(created_at) BETWEEN ? AND ? ORDER BY id DESC LIMIT ' . $limit);
        $stmt->execute($range);
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $order) {
            $items[] = ['title' => trim($order['ref'] . ' · ' . $order['customer'], ' ·'), 'source' => 'laundry',
                'total_amount' => (float) $order['total'], 'created_at' => $order['created_at'], 'url' => 'laundry#orders'];
        }
    });

    if (in_array('property', $enabled, true) && $can('real_estate.view')) $section(function () use ($pdo, $bid, $range, $limit, $history, $one, $alert, &$items, &$today, &$month, &$rentDue, &$rentDueCount, &$types) {
        $day = RENT_DAY_SQL;
        $row = $one("SELECT COALESCE(SUM(amount),0) AS total, COUNT(*) AS count FROM tbl_rent_payments r
            WHERE r.business_id=? AND $day>=CURDATE()");
        $today['total'] += (float) $row['total'];
        $today['count'] += (int) $row['count'];
        $row = $one("SELECT COALESCE(SUM(amount),0) AS total, COUNT(*) AS count FROM tbl_rent_payments r
            WHERE r.business_id=? AND $day>=DATE_FORMAT(CURDATE(),'%Y-%m-01')");
        $month['total'] += (float) $row['total'];
        $month['count'] += (int) $row['count'];
        $types['rent']['total'] = (float) $row['total'];
        $types['rent']['count'] = (int) $row['count'];
        $stmt = $pdo->prepare('SELECT t.*,
                (SELECT COALESCE(SUM(amount),0) FROM tbl_rent_payments r WHERE r.tenancy_id=t.id) AS total_paid
            FROM tbl_tenancies t WHERE t.business_id=? AND t.status="active"');
        $stmt->execute([$bid]);
        $late = $soon = $ending = 0;
        $now = new DateTimeImmutable('today');
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $tenancy) {
            $math = compute_tenancy_rent_math((string) $tenancy['start_date'], rent_rates($tenancy),
                (string) $tenancy['charge_type'], (float) $tenancy['total_paid']);
            $days = $math['days_diff'];
            $rentDue += (float) $math['balance'];
            if ($math['balance'] > 0) $rentDueCount++;
            if ($days < 0) $late++;
            elseif ($days <= 7) $soon++;
            if ($tenancy['end_date'] && $tenancy['end_date'] <= $now->modify('+30 days')->format('Y-m-d')) $ending++;
        }
        $types['rent']['due'] = $rentDue;
        $types['rent']['due_count'] = $rentDueCount;
        $alert('rent_late', $late, 'realestate');
        $alert('rent_soon', $soon, 'realestate');
        $alert('lease_ending', $ending, 'realestate');
        $stmt = $pdo->prepare("SELECT r.*, $day AS day, a.name AS account, c.full_name, u.name AS unit FROM tbl_rent_payments r
            LEFT JOIN tbl_accounts a ON a.id=r.account_id
            LEFT JOIN tbl_customers c ON c.id=r.customer_id LEFT JOIN tbl_property_units u ON u.id=r.unit_id
            WHERE r.business_id=? AND $day BETWEEN ? AND ? ORDER BY r.id DESC LIMIT $limit");
        $stmt->execute($range);
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $payment) {
            $items[] = ['title' => trim($payment['unit'] . ' · ' . $payment['full_name'], ' ·'), 'source' => 'rent',
                'total_amount' => (float) $payment['amount'], 'created_at' => $payment['day'] . substr($payment['created_at'], 10), 'url' => 'realestate',
                'paid_date' => $payment['paid_date'] !== $payment['day'] ? $payment['paid_date'] : null,
                'method' => !empty($payment['from_deposit']) ? 'Deposit' : ($payment['account_id'] === null ? 'Wallet' : (string) $payment['account'])];
        }
    });

    if (in_array('trade', $enabled, true)) {
        if ($can('purchasing.view')) $section(function () use ($one, &$bought) {
            $bought = 0.0;
            $row = $one('SELECT COALESCE(SUM(i.quantity_received*i.unit_cost),0) AS total FROM tbl_goods_received g
                JOIN tbl_goods_received_items i ON i.goods_received_id=g.id
                WHERE g.business_id=? AND g.received_date BETWEEN DATE_FORMAT(CURDATE(),"%Y-%m-01") AND LAST_DAY(CURDATE())');
            $bought = (float) $row['total'];
        });
        if ($can('stock.view')) $section(function () use ($one, $alert) {
            $row = $one('SELECT COUNT(*) AS count FROM tbl_items WHERE business_id=? AND type="product" AND current_stock<=min_stock_alert');
            $alert('low_stock', (int) $row['count'], 'stock?workspace=items&filter=low_stock');
        });
        if ($can('sales.view')) $section(function () use ($one, $alert) {
            $row = $one('SELECT COUNT(*) AS count, COALESCE(SUM(total_amount-amount_paid),0) AS total FROM tbl_sales
                WHERE business_id=? AND sale_type="invoice" AND status="sent" AND due_date<CURDATE() AND amount_paid<total_amount');
            $alert('invoice_late', (int) $row['count'], 'sales?workspace=debts', (float) $row['total']);
        });
    }

    // Customer messages stop when the SMS wallet runs out. Only the people who can top it up are told.
    $admin = $owner || in_array(user_role_for_business($pdo, $bid, $uid), ['superAdmin', 'admin'], true);
    if ($admin && array_intersect(['laundry', 'property'], $enabled)) $section(function () use ($one, &$alerts) {
        $row = $one('SELECT w.balance FROM tbl_account_businesses b JOIN tbl_account_sms_wallets w ON w.account_id=b.account_id WHERE b.business_id=?');
        $balance = (int) ($row['balance'] ?? 0);
        if ($balance < 10) $alerts[] = ['type' => 'sms_low', 'count' => $balance, 'url' => 'billing#sms', 'amount' => 0];
    });

    usort($items, fn($a, $b) => strcmp((string) $b['created_at'], (string) $a['created_at']));
    respond(200, ['today' => $today, 'month' => $month, 'due' => $due, 'rent_due' => $rentDue, 'rent_due_count' => $rentDueCount, 'types' => (object) $types, 'trade' => in_array('trade', $enabled, true), 'bought' => $bought, 'items' => $history ? $items : array_slice($items, 0, 20), 'alerts' => $alerts]);
} catch (Throwable $e) {
    error_log('Dashboard: ' . $e->getMessage());
    respond(500, ['message' => 'Could not load business updates.']);
}
