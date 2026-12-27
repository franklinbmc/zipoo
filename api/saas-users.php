<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/account_status_lib.php';
require_once __DIR__ . '/audit_lib.php';

$adminId = saas_require_admin();

try {
    $pdo = db();
    ensure_deactivation_column($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (($_POST['action'] ?? '') !== 'reactivate') {
            saas_respond(422, ['ok' => false, 'message' => 'Unknown action.']);
        }
        $userId = (int) ($_POST['user_id'] ?? 0);
        $pdo->prepare('UPDATE tbl_users SET deactivated_at = NULL WHERE id = ?')->execute([$userId]);
        $business = $pdo->prepare('SELECT business_id FROM tbl_users WHERE id = ?');
        $business->execute([$userId]);
        if ($businessId = (int) $business->fetchColumn()) {
            ensure_audit_logs_table($pdo);
            audit_log($pdo, $businessId, $userId, 'saas_user_reactivated', 'user', (string) $userId, null,
                ['saas_admin_id' => $adminId, 'saas_admin_name' => $_SESSION['saas_admin_name'] ?? null]);
        }
        saas_respond(200, ['ok' => true, 'message' => 'Account reactivated.']);
    }

    $where = [];
    $params = [];
    $query = saas_param($_GET, 'q', 80);
    if ($query !== '') {
        $where[] = '(u.full_name LIKE ? OR u.phone LIKE ? OR u.email LIKE ? OR b.business_name LIKE ?)';
        array_push($params, saas_like($query), saas_like($query), saas_like($query), saas_like($query));
    }
    $status = saas_param($_GET, 'status');
    if ($status === 'deactivated') {
        $where[] = 'u.deactivated_at IS NOT NULL';
    } elseif (in_array($status, ['active', 'inactive'], true)) {
        $where[] = 'u.deactivated_at IS NULL AND u.status = ?';
        $params[] = $status;
    }
    $from = ' FROM tbl_users u LEFT JOIN tbl_businesses b ON b.id = u.business_id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '');

    $total = $pdo->prepare('SELECT COUNT(*)' . $from);
    $total->execute($params);
    $total = (int) $total->fetchColumn();

    $perPage = 25;
    $page = max(1, min((int) ($_GET['page'] ?? 1), max(1, (int) ceil($total / $perPage))));
    $stmt = $pdo->prepare('SELECT u.id, u.full_name, u.phone, u.email, u.role, u.status, u.created_at, u.deactivated_at,
            u.business_id, b.business_name' . $from
        . ' ORDER BY u.created_at DESC, u.id DESC LIMIT ' . $perPage . ' OFFSET ' . (($page - 1) * $perPage));
    $stmt->execute($params);

    saas_respond(200, ['ok' => true, 'users' => $stmt->fetchAll(), 'total' => $total, 'page' => $page, 'perPage' => $perPage]);
} catch (Throwable $error) {
    error_log('SaaS users: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to complete the request.']);
}
