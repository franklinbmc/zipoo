<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/laundry_lib.php';
require_once __DIR__ . '/audit_lib.php';
require_once __DIR__ . '/account_status_lib.php';

$adminId = saas_require_admin();

try {
    $pdo = db();
    ensure_billing_tables($pdo);
    laundry_sms_schema($pdo);
    ensure_saas_support_tables($pdo);

    $count = static fn (string $sql): int => (int) $pdo->query($sql)->fetchColumn();

    $summary = [
        'totalBusinesses' => $count('SELECT COUNT(*) FROM tbl_businesses'),
        'activeBusinesses' => $count('SELECT COUNT(*) FROM tbl_businesses WHERE account_status = "active"'),
        'inactiveBusinesses' => $count('SELECT COUNT(*) FROM tbl_businesses WHERE account_status = "inactive"'),
        'totalUsers' => $count('SELECT COUNT(*) FROM tbl_users'),
        'newRegistrations' => $count('SELECT COUNT(*) FROM tbl_businesses WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'),
        'previousRegistrations' => $count('SELECT COUNT(*) FROM tbl_businesses
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY) AND created_at < DATE_SUB(NOW(), INTERVAL 7 DAY)'),
        'sellingBusinesses' => $count('SELECT COUNT(DISTINCT business_id) FROM tbl_sales WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'),
        'collectedThisMonth' => (float) $pdo->query('SELECT COALESCE(SUM(amount), 0) FROM tbl_account_payments
            WHERE status = "confirmed" AND received_at >= DATE_FORMAT(CURDATE(), "%Y-%m-01")')->fetchColumn(),
    ];

    // Work waiting on an admin, most urgent kind first.
    $queues = [
        ['key' => 'invoice_review', 'label' => 'Payments to confirm', 'href' => '/saas/billing?tab=invoices',
            'count' => $count('SELECT COUNT(*) FROM tbl_account_subscription_invoices WHERE status = "pending_review"')],
        ['key' => 'sms_orders', 'label' => 'SMS orders to confirm', 'href' => '/saas/billing?tab=invoices',
            'count' => $count('SELECT COUNT(*) FROM tbl_sms_orders WHERE status = "pending_review"')],
        ['key' => 'lipa', 'label' => 'Lipa payments not matched', 'href' => '/saas/billing?tab=transactions',
            'count' => $count('SELECT COUNT(*) FROM tbl_lipa_transactions WHERE status IN ("unmatched","review")')],
        ['key' => 'sms_review', 'label' => 'Laundry SMS to check', 'href' => '/saas/billing?tab=accounts',
            'count' => $count('SELECT COUNT(*) FROM tbl_laundry_sms
                WHERE status = "unknown" OR (status = "sending" AND updated_at < NOW() - INTERVAL 5 MINUTE)')],
        ['key' => 'follow_ups', 'label' => 'Support follow-ups due', 'href' => '/saas/support?status=due',
            'count' => $count('SELECT COUNT(*) FROM tbl_saas_support_cases WHERE status <> "resolved" AND follow_up_on <= CURDATE()')],
        ['key' => 'overdue', 'label' => 'Accounts in grace or suspended', 'href' => '/saas/businesses?billing=overdue',
            'count' => $count('SELECT COUNT(*) FROM tbl_account_subscriptions WHERE status IN ("grace","suspended")')],
    ];

    // Signups per day, with the quiet days filled in.
    $byDay = $pdo->query('SELECT DATE(created_at), COUNT(*) FROM tbl_businesses
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY) GROUP BY DATE(created_at)')->fetchAll(PDO::FETCH_KEY_PAIR);
    $today = new DateTimeImmutable((string) $pdo->query('SELECT CURDATE()')->fetchColumn());
    $signups = [];
    for ($offset = 29; $offset >= 0; $offset--) {
        $day = $today->modify("-{$offset} days")->format('Y-m-d');
        $signups[] = ['date' => $day, 'count' => (int) ($byDay[$day] ?? 0)];
    }

    $businesses = $pdo->query(
        'SELECT b.id, b.business_name, b.plan_name, b.account_status, b.created_at, u.full_name AS owner_name, u.phone,
                (SELECT COUNT(*) FROM tbl_items i WHERE i.business_id = b.id) AS item_count,
                (SELECT COUNT(*) FROM tbl_sales s WHERE s.business_id = b.id) AS sale_count
         FROM tbl_businesses b
         LEFT JOIN tbl_users u ON u.id = b.owner_user_id
         ORDER BY b.created_at DESC
         LIMIT 8'
    )->fetchAll();

    $cases = $pdo->query(
        'SELECT c.id, c.business_id, c.subject, c.priority, c.status, c.follow_up_on, c.updated_at, b.business_name
         FROM tbl_saas_support_cases c LEFT JOIN tbl_businesses b ON b.id = c.business_id
         WHERE c.status <> "resolved"
         ORDER BY FIELD(c.priority, "urgent", "high", "normal", "low"), c.updated_at DESC LIMIT 6'
    )->fetchAll();

    saas_respond(200, [
        'ok' => true,
        'adminName' => $_SESSION['saas_admin_name'] ?? 'Admin',
        'summary' => $summary,
        'queues' => $queues,
        'openCases' => $count('SELECT COUNT(*) FROM tbl_saas_support_cases WHERE status <> "resolved"'),
        'cases' => $cases,
        'signups' => $signups,
        'businesses' => $businesses,
    ]);
} catch (Throwable $error) {
    error_log('SaaS dashboard: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to load SaaS dashboard.']);
}
