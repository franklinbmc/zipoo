<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/account_status_lib.php';
require_once __DIR__ . '/rate_limit_lib.php';


header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function input(string $key): string
{
    return trim((string) ($_POST[$key] ?? ''));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$login = input('login');
$password = (string) ($_POST['password'] ?? '');

if ($login === '' || $password === '') {
    respond(422, ['ok' => false, 'message' => 'Phone/email and password are required.']);
}

try {
    $pdo = db();

    $normalizedLogin = strtolower($login);
    $stmt = $pdo->prepare(
        'SELECT id, business_id, full_name, phone, email, password_hash
         FROM tbl_users
         WHERE phone = :login OR LOWER(email) = :login
         LIMIT 1'
    );
    $stmt->execute([':login' => $normalizedLogin]);
    $user = $stmt->fetch();

    // By user when known, so phone and email share one limit.
    $limits = login_limits('login', $user ? 'user-' . $user['id'] : $normalizedLogin);
    if ($wait = rate_limit_hit($pdo, $limits)) {
        respond_rate_limited($wait, 'Too many login attempts. Try again ' . wait_text($wait) . ' or reset your password.');
    }

    if (!$user || !password_verify($password, $user['password_hash'])) {
        respond(401, ['ok' => false, 'message' => 'Invalid phone/email or password.']);
    }
    login_limits_success($pdo, $limits);

    if (account_is_deactivated($pdo, (int) $user['id'])) {
        respond(403, ['ok' => false, 'message' => 'This account is deactivated. Contact Zipoo support to reactivate it.']);
    }

    if (staff_is_inactive($pdo, (int) $user['id'])) {
        respond(403, ['ok' => false, 'message' => 'Your access has been turned off. Ask the business owner to reactivate it.']);
    }

    // Older installations may not have run the OTP migration yet.
    try {
        $pending = $pdo->prepare('SELECT verified_at FROM tbl_user_otps WHERE user_id = ? ORDER BY id DESC LIMIT 1');
        $pending->execute([$user['id']]);
        $registration = $pending->fetch();
        if ($registration && $registration['verified_at'] === null) {
            $_SESSION['zipoo_pending_user_id'] = (int) $user['id'];
            respond(403, ['ok' => false, 'requires_otp' => true, 'message' => 'Verify your account to continue.']);
        }
    } catch (PDOException $error) {
        if ($error->getCode() !== '42S02') {
            throw $error;
        }
    }

    ensure_rbac_tables($pdo);
    $businessesStmt = $pdo->prepare(
        'SELECT id, business_name, business_type
         FROM tbl_businesses
         WHERE owner_user_id = :user_id OR id = :business_id
            OR id IN (SELECT business_id FROM tbl_user_roles WHERE user_id = :member_id)
         ORDER BY id ASC'
    );
    $businessesStmt->execute([
        ':user_id' => (int) $user['id'],
        ':member_id' => (int) $user['id'],
        ':business_id' => $user['business_id'] !== null ? (int) $user['business_id'] : 0,
    ]);
    $businesses = array_map(static function (array $business): array {
        return [
            'id' => (int) $business['id'],
            'business_name' => $business['business_name'],
            'business_type' => $business['business_type'],
        ];
    }, $businessesStmt->fetchAll());

    $currentBusiness = null;
    foreach ($businesses as $business) {
        if ($user['business_id'] !== null && (int) $business['id'] === (int) $user['business_id']) {
            $currentBusiness = $business;
            break;
        }
    }
    $currentBusiness ??= $businesses[0] ?? null;

    session_regenerate_id(true);
    $_SESSION['zipoo_user_id'] = (int) $user['id'];
    remember_password_version($pdo, 'tbl_users', (int) $user['id']);
    $_SESSION['zipoo_business_id'] = $currentBusiness !== null ? (int) $currentBusiness['id'] : null;
    $currentBusinessId = $currentBusiness !== null ? (int) $currentBusiness['id'] : 0;
    $role = $currentBusinessId > 0 ? user_role_for_business($pdo, $currentBusinessId, (int) $user['id']) : 'viewer';
    $permissions = $currentBusinessId > 0 ? user_permissions_for_business($pdo, $currentBusinessId, (int) $user['id']) : [];

    respond(200, [
        'ok' => true,
        'message' => 'Login successful.',
        'user' => [
            'id' => (int) $user['id'],
            'business_id' => $currentBusiness !== null ? (int) $currentBusiness['id'] : null,
            'business_name' => $currentBusiness['business_name'] ?? null,
            'full_name' => $user['full_name'],
            'phone' => $user['phone'],
            'email' => $user['email'],
            'role' => $role,
            'permissions' => $permissions,
        ],
        'businesses' => $businesses,
    ]);
} catch (Throwable $error) {
    respond(500, [
        'ok' => false,
        'message' => 'Unable to login right now.',
    ]);
}
