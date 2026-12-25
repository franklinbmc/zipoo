<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/account_status_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$userId = (int) ($_SESSION['zipoo_user_id'] ?? 0);
if ($userId <= 0) {
    respond(401, ['ok' => false, 'message' => 'Please login first.']);
}
if (!empty($_SESSION['zipoo_impersonating'])) {
    respond(403, ['ok' => false, 'message' => 'Support sessions cannot deactivate an account.']);
}
if ((int) ($_SESSION['zipoo_deactivate_failures'] ?? 0) >= 5) {
    respond(429, ['ok' => false, 'message' => 'Too many attempts. Log out and try again.']);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT password_hash FROM tbl_users WHERE id = ?');
    $stmt->execute([$userId]);
    if (!password_verify((string) ($_POST['password'] ?? ''), (string) $stmt->fetchColumn())) {
        $_SESSION['zipoo_deactivate_failures'] = (int) ($_SESSION['zipoo_deactivate_failures'] ?? 0) + 1;
        respond(422, ['ok' => false, 'message' => 'Password is incorrect.']);
    }

    ensure_deactivation_column($pdo);
    $pdo->prepare('UPDATE tbl_users SET deactivated_at = NOW() WHERE id = ?')->execute([$userId]);

    $_SESSION = [];
    session_destroy();
    respond(200, ['ok' => true, 'message' => 'Account deactivated.']);
} catch (Throwable) {
    respond(500, ['ok' => false, 'message' => 'Unable to deactivate the account right now.']);
}
