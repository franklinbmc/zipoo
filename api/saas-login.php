<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/rate_limit_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function column_exists(PDO $pdo, string $table, string $column): bool
{
    $stmt = $pdo->prepare("SHOW COLUMNS FROM {$table} LIKE :column_name");
    $stmt->execute([':column_name' => $column]);
    return (bool) $stmt->fetch();
}

function saas_admin_active_sql(PDO $pdo): string
{
    if (column_exists($pdo, 'tbl_saas_admins', 'is_active')) {
        return 'is_active = 1';
    }
    return 'status = "active"';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
$password = (string) ($_POST['password'] ?? '');

if ($email === '' || $password === '') {
    respond(422, ['ok' => false, 'message' => 'Email and password are required.']);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash FROM tbl_saas_admins WHERE email = :email AND ' . saas_admin_active_sql($pdo) . ' LIMIT 1');
    $stmt->execute([':email' => $email]);
    $admin = $stmt->fetch();

    $limits = login_limits('saas-login', $email);
    if ($wait = rate_limit_hit($pdo, $limits)) {
        respond_rate_limited($wait, 'Too many login attempts. Try again ' . wait_text($wait) . '.');
    }

    if (!$admin || !password_verify($password, $admin['password_hash'])) {
        respond(401, ['ok' => false, 'message' => 'Invalid admin credentials.']);
    }
    login_limits_success($pdo, $limits);

    session_regenerate_id(true);
    $_SESSION['saas_admin_id'] = (int) $admin['id'];
    remember_password_version($pdo, 'tbl_saas_admins', (int) $admin['id']);
    $_SESSION['saas_login_at'] = $_SESSION['saas_seen_at'] = time();
    $_SESSION['saas_admin_name'] = $admin['full_name'];
    $pdo->prepare('UPDATE tbl_saas_admins SET last_login_at = NOW() WHERE id = :id')->execute([':id' => $admin['id']]);

    respond(200, ['ok' => true, 'name' => $admin['full_name']]);
} catch (Throwable $error) {
    respond(500, ['ok' => false, 'message' => 'Unable to login right now.']);
}
