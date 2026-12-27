<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/audit_lib.php';

$adminId = saas_require_admin();

try {
    $pdo = db();
    ensure_billing_tables($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $businessId = (int) ($_POST['business_id'] ?? 0);
        if ($businessId <= 0 || saas_param($_POST, 'action') !== 'update_business') {
            saas_respond(422, ['ok' => false, 'message' => 'Select a valid business.']);
        }
        $plan = saas_param($_POST, 'plan_name', 80);
        $status = saas_param($_POST, 'account_status');
        if ($plan === '' || !in_array($status, ['active', 'inactive'], true)) {
            saas_respond(422, ['ok' => false, 'message' => 'Choose a plan and a status.']);
        }

        $current = $pdo->prepare('SELECT plan_name, account_status FROM tbl_businesses WHERE id = ?');
        $current->execute([$businessId]);
        $before = $current->fetch();
        if (!$before) {
            saas_respond(404, ['ok' => false, 'message' => 'Business not found.']);
        }

        $pdo->prepare('UPDATE tbl_businesses SET plan_name = ?, account_status = ? WHERE id = ?')
            ->execute([$plan, $status, $businessId]);
        ensure_audit_logs_table($pdo);
        audit_log($pdo, $businessId, null, 'saas_business_updated', 'business', (string) $businessId, $before,
            ['plan_name' => $plan, 'account_status' => $status, 'saas_admin_id' => $adminId,
             'saas_admin_name' => $_SESSION['saas_admin_name'] ?? null]);
        saas_respond(200, ['ok' => true, 'message' => 'Business updated.']);
    }

    $where = [];
    $params = [];
    $query = saas_param($_GET, 'q', 80);
    if ($query !== '') {
        $where[] = '(b.business_name LIKE ? OR u.full_name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? OR b.id = ?)';
        array_push($params, saas_like($query), saas_like($query), saas_like($query), saas_like($query), (int) ltrim($query, '#'));
    }
    $status = saas_param($_GET, 'status');
    if (in_array($status, ['active', 'inactive'], true)) {
        $where[] = 'b.account_status = ?';
        $params[] = $status;
    }
    $billing = saas_param($_GET, 'billing');
    if ($billing === 'overdue') {
        $where[] = 's.status IN ("grace","suspended")';
    } elseif (in_array($billing, ['trial', 'active', 'grace', 'suspended', 'cancelled'], true)) {
        $where[] = 's.status = ?';
        $params[] = $billing;
    }

    $from = ' FROM tbl_businesses b
        LEFT JOIN tbl_users u ON u.id = b.owner_user_id
        LEFT JOIN tbl_tanzania_locations l ON l.region_code = b.region_code AND l.district_code = b.district_code
        LEFT JOIN tbl_account_businesses ab ON ab.business_id = b.id
        LEFT JOIN tbl_account_subscriptions s ON s.account_id = ab.account_id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '');

    $total = $pdo->prepare('SELECT COUNT(DISTINCT b.id)' . $from);
    $total->execute($params);
    $total = (int) $total->fetchColumn();

    $perPage = 25;
    $page = max(1, min((int) ($_GET['page'] ?? 1), max(1, (int) ceil($total / $perPage))));
    $order = ['newest' => 'b.created_at DESC', 'oldest' => 'b.created_at ASC', 'name' => 'b.business_name ASC',
        'activity' => 'last_sale_at DESC'][saas_param($_GET, 'sort')] ?? 'b.created_at DESC';

    $stmt = $pdo->prepare(
        'SELECT b.id, b.business_name, b.business_type, b.plan_name, b.account_status, b.created_at,
                u.full_name AS owner_name, u.phone, u.email, l.region_name, l.district_name,
                s.status AS billing_status,
                (SELECT MAX(x.created_at) FROM tbl_sales x WHERE x.business_id = b.id) AS last_sale_at'
        . $from . ' GROUP BY b.id ORDER BY ' . $order . ', b.id DESC LIMIT ' . $perPage . ' OFFSET ' . (($page - 1) * $perPage)
    );
    $stmt->execute($params);

    saas_respond(200, ['ok' => true, 'businesses' => $stmt->fetchAll(), 'total' => $total, 'page' => $page, 'perPage' => $perPage]);
} catch (Throwable $error) {
    error_log('SaaS businesses: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to load businesses.']);
}
