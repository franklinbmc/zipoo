<?php
declare(strict_types=1);
// Everything a business has done with one customer, across every module it uses.
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/realestate_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload + ['ok' => $status < 400]);
    exit;
}

try {
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'enabled' => $enabled, 'canLaundry' => $canLaundry] = module_context();
    $allowed = $owner ? null : user_permissions_for_business($pdo, $bid, $uid);
    if (!$canLaundry) require_any_permission($pdo, $bid, $uid, 'customers.view', 'sales.view', 'real_estate.view');
    $find = $pdo->prepare('SELECT currency FROM tbl_businesses WHERE id=?');
    $find->execute([$bid]);
    $currency = (string) ($find->fetchColumn() ?: 'TZS');

    // The main app asks by customer id; the laundry knows customers by phone, or by name without one.
    $id = (int) ($_GET['id'] ?? 0);
    $phone = trim((string) ($_GET['phone'] ?? ''));
    $name = trim((string) ($_GET['name'] ?? ''));
    $find = $pdo->prepare('SELECT id, full_name, phone FROM tbl_customers WHERE business_id=? AND '
        . ($id ? 'id=?' : ($phone !== '' ? 'phone=?' : 'full_name=? AND COALESCE(phone,"")=""')) . ' LIMIT 1');
    $find->execute([$bid, $id ?: ($phone !== '' ? $phone : $name)]);
    if ($customer = $find->fetch(PDO::FETCH_ASSOC)) {
        $id = (int) $customer['id'];
        $phone = trim((string) $customer['phone']);
        $name = (string) $customer['full_name'];
    } elseif ($id || ($phone === '' && $name === '')) {
        respond(404, ['message' => 'Customer not found.']);
    }

    $sections = $history = $wallet = $bought = [];
    $totals = ['count' => 0, 'business' => 0.0, 'paid' => 0.0, 'owing' => 0.0, 'open' => 0, 'cancelled' => 0];
    $walletBalance = $walletAdded = $walletUsed = 0.0;
    $first = $last = null;
    $walletShown = false;
    $record = function (string $source, array $row, float $business, float $paid, float $owing) use (&$sections, &$totals, &$history, &$first, &$last): void {
        $sections[$source] ??= ['key' => $source, 'count' => 0, 'business' => 0.0, 'paid' => 0.0, 'owing' => 0.0];
        foreach (['business' => $business, 'paid' => $paid, 'owing' => $owing] as $key => $amount) {
            $sections[$source][$key] += $amount;
            $totals[$key] += $amount;
        }
        $sections[$source]['count']++;
        $totals['count']++;
        $day = substr($row['date'], 0, 10);
        if ($first === null || $day < $first) $first = $day;
        if ($last === null || $day > $last) $last = $day;
        $history[] = ['source' => $source, 'amount' => $business, 'owing' => $owing] + $row;
    };
    // A module that has never been opened has no tables yet: there is simply nothing from it.
    $section = function (callable $read): void {
        try {
            $read();
        } catch (PDOException $e) {
            if (!in_array($e->getCode(), ['42S02', '42S22'], true)) throw $e;
        }
    };

    if (in_array('trade', $enabled, true) && ($allowed === null || in_array('sales.view', $allowed, true))) {
        $section(function () use ($pdo, $bid, $id, $name, $record, &$totals, &$bought) {
            // Counter sales may carry only the typed name.
            $stmt = $pdo->prepare('SELECT id, invoice_number, sale_type, status, total_amount, amount_paid, payment_method, created_at
                FROM tbl_sales WHERE business_id=? AND (customer_id=? OR (customer_id IS NULL AND customer_name=?)) ORDER BY id');
            $stmt->execute([$bid, $id ?: -1, $name]);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $sale) {
                if ($sale['status'] === 'draft') continue;
                if ($sale['status'] === 'cancelled') { $totals['cancelled']++; continue; }
                $total = (float) $sale['total_amount'];
                $paid = $sale['status'] === 'paid' ? $total : min($total, (float) $sale['amount_paid']);
                $record('sales', ['title' => $sale['invoice_number'], 'date' => $sale['created_at'],
                    'status' => $total - $paid > 0 ? 'owing' : 'paid'], $total, $paid, $total - $paid);
                $lines = $pdo->prepare('SELECT COALESCE(NULLIF(s.item_name,""), i.name) AS name, s.line_total FROM tbl_sale_items s
                    LEFT JOIN tbl_items i ON i.id=s.item_id WHERE s.sale_id=?');
                $lines->execute([$sale['id']]);
                foreach ($lines->fetchAll(PDO::FETCH_ASSOC) as $line) {
                    $bought[(string) $line['name']] = ($bought[(string) $line['name']] ?? 0) + (float) $line['line_total'];
                }
            }
        });
    }

    if (in_array('laundry', $enabled, true) && $canLaundry) {
        $section(function () use ($pdo, $bid, $id, $phone, $name, $currency, $record, &$totals, &$bought) {
            $stmt = $pdo->prepare('SELECT ref, stage, total, paid, items, created_at FROM tbl_laundry_orders
                WHERE business_id=? AND currency=? AND (customer_id=? OR ' . ($phone !== '' ? 'phone=?' : '(customer=? AND COALESCE(phone,"")="")') . ') ORDER BY id');
            $stmt->execute([$bid, $currency, $id ?: -1, $phone !== '' ? $phone : $name]);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $order) {
                $stage = (int) $order['stage'];
                if ($stage === 4) { $totals['cancelled']++; continue; }
                if ($stage < 3) $totals['open']++;
                $total = (float) $order['total'];
                $paid = (float) $order['paid'];
                $record('laundry', ['title' => (string) $order['ref'], 'date' => $order['created_at'],
                    'status' => ['received', 'cleaning', 'ready', 'collected'][$stage]], $total, $paid, $stage < 3 ? max(0, $total - $paid) : 0);
                foreach (json_decode((string) $order['items'], true) ?: [] as $line) {
                    $bought[$line['service']] = ($bought[$line['service']] ?? 0) + (float) $line['amount'];
                }
            }
        });
    }

    // The wallet belongs to the customer, whatever the business sells.
    $section(function () use ($pdo, $bid, $id, $currency, &$wallet, &$walletBalance, &$walletAdded, &$walletUsed, &$walletShown) {
        $setup = $pdo->prepare('SELECT data FROM tbl_laundry_setup WHERE business_id=?');
        $setup->execute([$bid]);
        $on = (bool) (json_decode((string) $setup->fetchColumn(), true)['wallet'] ?? true);
        $stmt = $pdo->prepare('SELECT COALESCE(SUM(amount),0) AS balance, COALESCE(SUM(IF(txn_id IS NULL,0,amount)),0) AS added,
            COALESCE(-SUM(IF(txn_id IS NULL,amount,0)),0) AS used, COUNT(*) AS moves FROM tbl_laundry_wallet
            WHERE business_id=? AND customer_id=? AND currency=?');
        $stmt->execute([$bid, $id ?: -1, $currency]);
        $sum = $stmt->fetch(PDO::FETCH_ASSOC);
        $walletBalance = (float) $sum['balance'];
        $walletAdded = (float) $sum['added'];
        $walletUsed = (float) $sum['used'];
        $walletShown = $id && ($on || (int) $sum['moves'] > 0);
        $stmt = $pdo->prepare('SELECT amount, description, created_at AS date FROM tbl_laundry_wallet
            WHERE business_id=? AND customer_id=? AND currency=? ORDER BY id DESC LIMIT 30');
        $stmt->execute([$bid, $id ?: -1, $currency]);
        $wallet = $stmt->fetchAll(PDO::FETCH_ASSOC);
    });

    $rentals = [];
    if (in_array('property', $enabled, true) && $id && ($allowed === null || in_array('real_estate.view', $allowed, true))) {
        $section(function () use ($pdo, $bid, $id, $record, &$rentals) {
            $stmt = $pdo->prepare('SELECT t.id, t.status, t.rate, t.charge_type, t.start_date, u.name AS unit,
                    (SELECT COALESCE(SUM(amount),0) FROM tbl_rent_payments r WHERE r.tenancy_id=t.id) AS total_paid,
                    (SELECT MAX(period_end) FROM tbl_rent_payments r WHERE r.tenancy_id=t.id) AS paid_until
                FROM tbl_tenancies t JOIN tbl_property_units u ON u.id=t.unit_id WHERE t.business_id=? AND t.customer_id=? ORDER BY t.id DESC');
            $stmt->execute([$bid, $id]);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $t) {
                $math = compute_tenancy_rent_math((string) $t['start_date'], (float) $t['rate'], (string) $t['charge_type'],
                    (float) $t['total_paid'], $t['paid_until']);
                $rentals[] = ['unit' => $t['unit'], 'rate' => (float) $t['rate'], 'charge_type' => $t['charge_type'],
                    'active' => $t['status'] === 'active', 'due' => $math['expected_date'], 'late' => $t['status'] === 'active' && $math['days_diff'] < 0];
            }
            $stmt = $pdo->prepare('SELECT r.amount, r.created_at, u.name AS unit FROM tbl_rent_payments r
                LEFT JOIN tbl_property_units u ON u.id=r.unit_id WHERE r.business_id=? AND r.customer_id=? ORDER BY r.id');
            $stmt->execute([$bid, $id]);
            foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $payment) {
                $amount = (float) $payment['amount'];
                $record('rent', ['title' => (string) $payment['unit'], 'date' => $payment['created_at'], 'status' => 'paid'], $amount, $amount, 0);
            }
        });
    }

    usort($history, fn($a, $b) => strcmp((string) $b['date'], (string) $a['date']));
    arsort($bought);
    $top = [];
    foreach (array_slice($bought, 0, 3, true) as $item => $amount) $top[] = ['name' => (string) $item, 'amount' => $amount];
    respond(200, [
        'currency' => $currency,
        'totals' => $totals + ['average' => $totals['count'] ? round($totals['business'] / $totals['count']) : 0],
        'sections' => array_values($sections),
        'wallet' => $walletShown ? ['balance' => $walletBalance, 'added' => $walletAdded, 'used' => $walletUsed, 'history' => $wallet] : null,
        'rentals' => $rentals, 'top' => $top, 'first' => $first, 'last' => $last,
        'history' => array_slice($history, 0, 30),
    ]);
} catch (Throwable $e) {
    error_log('Customer summary: ' . $e->getMessage());
    respond(500, ['message' => 'Could not load this customer.']);
}
