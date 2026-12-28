<?php
declare(strict_types=1);

require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/realestate_lib.php';

/**
 * The day a rent payment (r) counts on: the day it was recorded, like sales and the cash account, even when dated earlier.
 * A paid date one day ahead means the server's clock is behind the user's: then the user's day is right.
 */
const RENT_DAY_SQL = 'IF(r.paid_date=DATE(r.created_at)+INTERVAL 1 DAY, r.paid_date, DATE(r.created_at))';

/** Whether this person may see laundry and rent figures. Needs the result of module_context(). */
function other_sales_access(array $context): array
{
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'enabled' => $enabled, 'canLaundry' => $canLaundry] = $context;
    return ['laundry' => $canLaundry, 'rent' => in_array('property', $enabled, true)
        && ($owner || in_array('real_estate.view', user_permissions_for_business($pdo, $bid, $uid), true))];
}

/** Runs a query on a module's tables. A module that has never been opened has none yet: that is no rows, not an error. */
function other_sales_query(PDO $pdo, string $sql, array $params): array
{
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        if (!in_array($e->getCode(), ['42S02', '42S22'], true)) throw $e;
        return [];
    }
}

/**
 * Unpaid laundry orders and rent owed by current tenants, oldest first.
 * With a period, only what was charged in it: orders taken and rent that fell due between the two days.
 */
function other_debt_rows(PDO $pdo, int $bid, bool $laundry, bool $rent, string $from = '1000-01-01', string $to = '9999-12-31'): array
{
    $rows = [];
    if ($laundry) {
        foreach (other_sales_query($pdo, 'SELECT ref, customer, total-paid AS owed, created_at FROM tbl_laundry_orders
            WHERE business_id=? AND stage<4 AND paid<total AND DATE(created_at) BETWEEN ? AND ?', [$bid, $from, $to]) as $order) {
            $rows[] = ['type' => 'Laundry', 'number' => (string) $order['ref'], 'customer' => (string) $order['customer'],
                'date' => (string) $order['created_at'], 'amount' => (float) $order['owed'], 'url' => 'laundry#orders'];
        }
    }
    if ($rent) {
        $before = $from > '1000-01-01' ? (new DateTimeImmutable($from))->modify('-1 day')->format('Y-m-d') : null;
        foreach (other_sales_query($pdo, 'SELECT t.*, c.full_name, u.name AS unit,
                (SELECT COALESCE(SUM(amount),0) FROM tbl_rent_payments r WHERE r.tenancy_id=t.id) AS total_paid
            FROM tbl_tenancies t LEFT JOIN tbl_customers c ON c.id=t.customer_id LEFT JOIN tbl_property_units u ON u.id=t.unit_id
            WHERE t.business_id=? AND t.status="active"', [$bid]) as $tenancy) {
            $math = fn(?string $day): array => compute_tenancy_rent_math((string) $tenancy['start_date'], rent_rates($tenancy),
                (string) $tenancy['charge_type'], (float) $tenancy['total_paid'], null, $day);
            $now = $math(null);
            // Payments settle the oldest rent first, so what was already owed before the period is not part of it.
            $owed = round((float) $now['balance'] - ($before === null ? 0 : (float) $math($before)['balance']), 2);
            if ($owed <= 0) continue;
            $rows[] = ['type' => 'Rent', 'number' => (string) $tenancy['unit'], 'customer' => (string) $tenancy['full_name'],
                'date' => (string) $now['expected_date'], 'amount' => $owed, 'url' => 'realestate'];
        }
    }
    usort($rows, static fn($a, $b) => strcmp($a['date'], $b['date']));
    return $rows;
}

/**
 * Laundry and rent for the reconciliation of a period, whatever modules are on now: their money is in the accounts either way.
 * not_cash is what was collected without money reaching an account (wallet, deposit), less money customers added to a wallet.
 */
function other_reconciliation(PDO $pdo, int $bid, string $from, string $to): array
{
    $from = $from !== '' ? $from : '1000-01-01';
    $to = $to !== '' ? $to : '9999-12-31';
    $sum = static fn(string $sql): float => (float) (other_sales_query($pdo, $sql, [$bid, $from, $to])[0]['total'] ?? 0);
    $billed = $sum('SELECT SUM(total) AS total FROM tbl_laundry_orders WHERE business_id=? AND stage<>4 AND DATE(created_at) BETWEEN ? AND ?');
    // Refunds are recorded as negative payments.
    $paid = $sum('SELECT SUM(amount) AS total FROM tbl_laundry_events WHERE business_id=? AND DATE(created_at) BETWEEN ? AND ?');
    $rent = $sum('SELECT SUM(amount) AS total FROM tbl_rent_payments WHERE business_id=? AND DATE(created_at) BETWEEN ? AND ?');
    $deposit = $sum('SELECT SUM(amount) AS total FROM tbl_rent_payments WHERE business_id=? AND from_deposit=1 AND DATE(created_at) BETWEEN ? AND ?');
    $wallet = $sum('SELECT SUM(amount) AS total FROM tbl_laundry_wallet WHERE business_id=? AND DATE(created_at) BETWEEN ? AND ?');
    return ['laundry_billed' => $billed, 'laundry_collected' => $paid, 'rent' => $rent, 'not_cash' => $deposit - $wallet,
        'owed' => array_sum(array_column(other_debt_rows($pdo, $bid, true, true, $from, $to), 'amount'))];
}

/** Laundry orders and rent payments of a period, as sales report rows. Needs the result of module_context(). */
function other_sales_rows(array $context, string $from, string $to): array
{
    ['pdo' => $pdo, 'bid' => $bid] = $context;
    ['laundry' => $canLaundry, 'rent' => $canRent] = other_sales_access($context);
    $queries = [];
    if ($canLaundry) $queries['Laundry'] = ['laundry#orders', 'SELECT ref AS number, customer, total AS amount, created_at AS date
        FROM tbl_laundry_orders WHERE business_id=? AND stage<>4 AND DATE(created_at) BETWEEN ? AND ? ORDER BY id DESC'];
    if ($canRent) $queries['Rent'] = ['realestate', 'SELECT u.name AS number, c.full_name AS customer, r.amount,
        CONCAT(' . RENT_DAY_SQL . ', " ", TIME(r.created_at)) AS date FROM tbl_rent_payments r
        LEFT JOIN tbl_customers c ON c.id=r.customer_id LEFT JOIN tbl_property_units u ON u.id=r.unit_id
        WHERE r.business_id=? AND ' . RENT_DAY_SQL . ' BETWEEN ? AND ? ORDER BY r.id DESC'];
    $rows = [];
    foreach ($queries as $type => [$url, $sql]) {
        foreach (other_sales_query($pdo, $sql, [$bid, $from, $to]) as $row) {
            $rows[] = ['type' => $type, 'number' => (string) $row['number'], 'customer' => (string) $row['customer'],
                'date' => (string) $row['date'], 'items' => 0, 'amount' => (float) $row['amount'], 'url' => $url];
        }
    }
    return $rows;
}
