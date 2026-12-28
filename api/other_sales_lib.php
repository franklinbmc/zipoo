<?php
declare(strict_types=1);

require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';

/**
 * The day a rent payment (r) counts on: the day it was recorded, like sales and the cash account, even when dated earlier.
 * A paid date one day ahead means the server's clock is behind the user's: then the user's day is right.
 */
const RENT_DAY_SQL = 'IF(r.paid_date=DATE(r.created_at)+INTERVAL 1 DAY, r.paid_date, DATE(r.created_at))';

/** Laundry orders and rent payments of a period, as sales report rows. Needs the result of module_context(). */
function other_sales_rows(array $context, string $from, string $to): array
{
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'enabled' => $enabled, 'canLaundry' => $canLaundry] = $context;
    $canRent = in_array('property', $enabled, true)
        && ($owner || in_array('real_estate.view', user_permissions_for_business($pdo, $bid, $uid), true));
    $queries = [];
    if ($canLaundry) $queries['Laundry'] = ['laundry#orders', 'SELECT ref AS number, customer, total AS amount, created_at AS date
        FROM tbl_laundry_orders WHERE business_id=? AND stage<>4 AND DATE(created_at) BETWEEN ? AND ? ORDER BY id DESC'];
    if ($canRent) $queries['Rent'] = ['realestate', 'SELECT u.name AS number, c.full_name AS customer, r.amount,
        CONCAT(' . RENT_DAY_SQL . ', " ", TIME(r.created_at)) AS date FROM tbl_rent_payments r
        LEFT JOIN tbl_customers c ON c.id=r.customer_id LEFT JOIN tbl_property_units u ON u.id=r.unit_id
        WHERE r.business_id=? AND ' . RENT_DAY_SQL . ' BETWEEN ? AND ? ORDER BY r.id DESC'];
    $rows = [];
    foreach ($queries as $type => [$url, $sql]) {
        try {
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$bid, $from, $to]);
        } catch (PDOException $e) {
            // A module that has never been opened has no tables yet.
            if (!in_array($e->getCode(), ['42S02', '42S22'], true)) throw $e;
            continue;
        }
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $rows[] = ['type' => $type, 'number' => (string) $row['number'], 'customer' => (string) $row['customer'],
                'date' => (string) $row['date'], 'items' => 0, 'amount' => (float) $row['amount'], 'url' => $url];
        }
    }
    return $rows;
}
