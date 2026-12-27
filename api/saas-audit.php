<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';
require_once __DIR__ . '/audit_lib.php';

saas_require_admin();

try {
    $pdo = db();
    ensure_audit_logs_table($pdo);

    $where = [];
    $params = [];
    if (saas_param($_GET, 'scope') === 'admin') {
        $where[] = 'a.action LIKE "saas\\_%"';
    }
    $query = saas_param($_GET, 'q', 80);
    if ($query !== '') {
        $where[] = '(a.action LIKE ? OR b.business_name LIKE ? OR u.full_name LIKE ?)';
        array_push($params, saas_like($query), saas_like($query), saas_like($query));
    }
    $from = ' FROM tbl_audit_logs a
        LEFT JOIN tbl_businesses b ON b.id = a.business_id
        LEFT JOIN tbl_users u ON u.id = a.user_id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '');

    $total = $pdo->prepare('SELECT COUNT(*)' . $from);
    $total->execute($params);
    $total = (int) $total->fetchColumn();
    $perPage = 40;
    $page = max(1, min((int) ($_GET['page'] ?? 1), max(1, (int) ceil($total / $perPage))));

    $stmt = $pdo->prepare('SELECT a.id, a.business_id, a.action, a.entity_type, a.entity_id, a.before_json, a.after_json,
            a.ip_address, a.created_at, b.business_name, u.full_name AS user_name' . $from
        . ' ORDER BY a.id DESC LIMIT ' . $perPage . ' OFFSET ' . (($page - 1) * $perPage));
    $stmt->execute($params);

    saas_respond(200, ['ok' => true, 'entries' => $stmt->fetchAll(), 'total' => $total, 'page' => $page, 'perPage' => $perPage]);
} catch (Throwable $error) {
    error_log('SaaS audit: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to load the audit log.']);
}
