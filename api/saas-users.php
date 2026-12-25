<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/account_status_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if (empty($_SESSION['saas_admin_id'])) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'message' => 'Admin login required.']);
    exit;
}

try {
    $pdo = db();
    ensure_deactivation_column($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (($_POST['action'] ?? '') !== 'reactivate') {
            http_response_code(422);
            echo json_encode(['ok' => false, 'message' => 'Unknown action.']);
            exit;
        }
        $pdo->prepare('UPDATE tbl_users SET deactivated_at = NULL WHERE id = ?')
            ->execute([(int) ($_POST['user_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
        exit;
    }

    $query = trim((string) ($_GET['q'] ?? ''));
    $sql = 'SELECT u.id, u.full_name, u.phone, u.email, u.created_at, u.deactivated_at, b.business_name, b.account_status
            FROM tbl_users u
            LEFT JOIN tbl_businesses b ON b.id = u.business_id';
    $params = [];
    if ($query !== '') {
        $sql .= ' WHERE u.full_name LIKE :q OR u.phone LIKE :q OR u.email LIKE :q OR b.business_name LIKE :q';
        $params[':q'] = '%' . $query . '%';
    }
    $sql .= ' ORDER BY u.created_at DESC LIMIT 100';
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['ok' => true, 'users' => $stmt->fetchAll()]);
} catch (Throwable $error) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'message' => 'Unable to complete the request.']);
}
