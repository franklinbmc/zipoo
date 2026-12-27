<?php
declare(strict_types=1);

/** One search box for businesses, people and payment references. */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/billing_lib.php';

saas_require_admin();

try {
    $pdo = db();
    $query = saas_param($_GET, 'q', 80);
    if (mb_strlen($query) < 2) {
        saas_respond(200, ['ok' => true, 'results' => []]);
    }
    ensure_billing_tables($pdo);

    // Support often reads a phone number as +255 7..., stored as 07...
    $digits = preg_replace('/[\s\-+]/', '', $query);
    if (preg_match('/^255(\d{2,9})$/', $digits, $match)) {
        $query = '0' . $match[1];
    } elseif (preg_match('/^0\d{2,9}$/', $digits)) {
        $query = $digits;
    }
    $like = saas_like($query);
    $results = [];
    $search = static function (string $type, string $sql, int $slots) use ($pdo, $like, &$results): void {
        $stmt = $pdo->prepare($sql);
        $stmt->execute(array_fill(0, $slots, $like));
        foreach ($stmt->fetchAll() as $row) {
            $results[] = ['type' => $type] + $row;
        }
    };

    $search('Business', 'SELECT b.business_name AS title, CONCAT_WS(" · ", u.full_name, u.phone) AS detail, b.id AS business_id
        FROM tbl_businesses b LEFT JOIN tbl_users u ON u.id = b.owner_user_id
        WHERE b.business_name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? OR b.tin LIKE ? ORDER BY b.business_name LIMIT 6', 4);
    $search('Person', 'SELECT u.full_name AS title, CONCAT_WS(" · ", u.phone, b.business_name) AS detail, u.business_id
        FROM tbl_users u LEFT JOIN tbl_businesses b ON b.id = u.business_id
        WHERE u.full_name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? ORDER BY u.full_name LIMIT 6', 3);
    $search('Invoice', 'SELECT i.invoice_number AS title, CONCAT_WS(" · ", a.account_name, i.status, i.payment_reference) AS detail,
            (SELECT MIN(ab.business_id) FROM tbl_account_businesses ab WHERE ab.account_id = i.account_id) AS business_id
        FROM tbl_account_subscription_invoices i LEFT JOIN tbl_billing_accounts a ON a.id = i.account_id
        WHERE i.invoice_number LIKE ? OR i.payment_reference LIKE ? ORDER BY i.id DESC LIMIT 5', 2);
    $search('Lipa payment', 'SELECT reference AS title, CONCAT_WS(" · ", sender, amount, status, payer_phone) AS detail, NULL AS business_id
        FROM tbl_lipa_transactions WHERE reference LIKE ? OR payer_phone LIKE ? ORDER BY id DESC LIMIT 5', 2);

    saas_respond(200, ['ok' => true, 'results' => $results]);
} catch (Throwable $error) {
    error_log('SaaS search: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Search is unavailable.']);
}
