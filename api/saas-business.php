<?php
declare(strict_types=1);

/** Everything support needs about one business, in one response. */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/audit_lib.php';
require_once __DIR__ . '/account_status_lib.php';

saas_require_admin();

try {
    $pdo = db();
    ensure_billing_tables($pdo);
    ensure_audit_logs_table($pdo);
    ensure_saas_support_tables($pdo);
    ensure_deactivation_column($pdo);

    $id = (int) ($_GET['id'] ?? 0);
    $rows = static function (string $sql, array $params) use ($pdo): array {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    };

    $business = $rows(
        'SELECT b.id, b.owner_user_id, b.business_name, b.business_type, b.plan_name, b.account_status, b.created_at,
                b.currency, b.tin, b.vrn, u.full_name AS owner_name, u.phone, u.email, l.region_name, l.district_name
         FROM tbl_businesses b
         LEFT JOIN tbl_users u ON u.id = b.owner_user_id
         LEFT JOIN tbl_tanzania_locations l ON l.region_code = b.region_code AND l.district_code = b.district_code
         WHERE b.id = ? LIMIT 1',
        [$id]
    )[0] ?? null;
    if (!$business) {
        saas_respond(404, ['ok' => false, 'message' => 'Business not found.']);
    }

    $stats = $rows(
        'SELECT (SELECT COUNT(*) FROM tbl_items WHERE business_id = ?) AS items,
                (SELECT COUNT(*) FROM tbl_customers WHERE business_id = ?) AS customers,
                (SELECT COUNT(*) FROM tbl_sales WHERE business_id = ?) AS sales_count,
                (SELECT COALESCE(SUM(total_amount), 0) FROM tbl_sales WHERE business_id = ?) AS sales_total,
                (SELECT MAX(created_at) FROM tbl_sales WHERE business_id = ?) AS last_sale_at',
        [$id, $id, $id, $id, $id]
    )[0];

    $users = $rows(
        'SELECT u.id, u.full_name, u.phone, u.email, u.role, u.status, u.deactivated_at
         FROM tbl_users u
         WHERE u.business_id = ? OR u.id = ?
            OR u.id IN (SELECT user_id FROM tbl_user_roles WHERE business_id = ?)
         ORDER BY u.id = ? DESC, u.full_name LIMIT 100',
        [$id, $business['owner_user_id'], $id, $business['owner_user_id']]
    );

    $account = $rows(
        'SELECT a.id, a.account_name, s.status AS subscription_status, s.next_due_date, s.grace_until, s.billing_hold,
                p.plan_name, COALESCE(w.balance, 0) AS sms_balance
         FROM tbl_account_businesses ab
         JOIN tbl_billing_accounts a ON a.id = ab.account_id
         LEFT JOIN tbl_account_subscriptions s ON s.account_id = a.id
         LEFT JOIN tbl_saas_plans p ON p.id = s.plan_id
         LEFT JOIN tbl_account_sms_wallets w ON w.account_id = a.id
         WHERE ab.business_id = ? LIMIT 1',
        [$id]
    )[0] ?? null;

    $invoices = $payments = $siblings = [];
    if ($account) {
        $invoices = $rows('SELECT invoice_number, amount, status, due_date, paid_at, payment_reference, created_at
            FROM tbl_account_subscription_invoices WHERE account_id = ? ORDER BY id DESC LIMIT 12', [$account['id']]);
        $payments = $rows('SELECT amount, payment_method, reference, status, received_at
            FROM tbl_account_payments WHERE account_id = ? ORDER BY id DESC LIMIT 12', [$account['id']]);
        $siblings = $rows('SELECT b.id, b.business_name FROM tbl_account_businesses ab
            JOIN tbl_businesses b ON b.id = ab.business_id WHERE ab.account_id = ? AND b.id <> ? ORDER BY b.business_name',
            [$account['id'], $id]);
    }

    $enabled = $rows('SELECT enabled FROM tbl_business_modules WHERE business_id = ?', [$id])[0]['enabled'] ?? null;
    $modules = array_values(array_map(
        static fn (string $key): string => BUSINESS_MODULES[$key]['label'] ?? $key,
        array_filter(decoded_modules($enabled), static fn ($key): bool => isset(BUSINESS_MODULES[$key]))
    ));

    saas_respond(200, [
        'ok' => true,
        'business' => $business,
        'stats' => $stats,
        'users' => $users,
        'account' => $account,
        'invoices' => $invoices,
        'payments' => $payments,
        'siblings' => $siblings,
        'modules' => $modules,
        'plans' => $pdo->query('SELECT plan_name FROM tbl_saas_plans ORDER BY monthly_price, plan_name')->fetchAll(PDO::FETCH_COLUMN),
        'cases' => $rows('SELECT id, subject, priority, status, follow_up_on, updated_at
            FROM tbl_saas_support_cases WHERE business_id = ? ORDER BY status = "resolved", updated_at DESC LIMIT 20', [$id]),
        'notes' => $rows('SELECT n.id, n.case_id, n.body, n.created_at, a.full_name AS admin_name, c.subject
            FROM tbl_saas_support_notes n
            LEFT JOIN tbl_saas_admins a ON a.id = n.admin_id
            LEFT JOIN tbl_saas_support_cases c ON c.id = n.case_id
            WHERE n.business_id = ? ORDER BY n.id DESC LIMIT 50', [$id]),
        'activity' => $rows('SELECT a.action, a.entity_type, a.entity_id, a.created_at, u.full_name AS user_name, a.after_json
            FROM tbl_audit_logs a LEFT JOIN tbl_users u ON u.id = a.user_id
            WHERE a.business_id = ? ORDER BY a.id DESC LIMIT 25', [$id]),
    ]);
} catch (Throwable $error) {
    error_log('SaaS business profile: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to load this business.']);
}
