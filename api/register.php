<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/rate_limit_lib.php';

require_once __DIR__ . '/registration_otp_lib.php';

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

function ensure_otp_table(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_user_otps (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            user_id BIGINT UNSIGNED NOT NULL,
            otp_hash VARCHAR(255) NOT NULL,
            expires_at DATETIME NOT NULL,
            verified_at DATETIME NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY user_id (user_id),
            KEY expires_at (expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    respond(503, ['ok' => false, 'message' => 'Unable to start a registration session. Please try again later.']);
}

if (input('action') === 'resend') {
    $userId = (int) ($_SESSION['zipoo_pending_user_id'] ?? 0);
    if (!$userId) {
        respond(401, ['ok' => false, 'message' => 'Sign in again to continue verification.']);
    }
    try {
        [$status, $result] = resend_registration_code(db(), $userId);
        unset($result['request_id']);
        respond($status, $result);
    } catch (Throwable) {
        respond(500, ['ok' => false, 'message' => 'Unable to resend the code. Please try again.']);
    }
}

$fullName = input('full_name');
$phone = input('phone');
$email = strtolower(input('email'));
$businessName = input('business_name');
$businessType = input('business_type');
try {
    [$enabled, $suggestion] = registration_modules($_POST);
} catch (InvalidArgumentException $e) {
    respond(422, ['ok' => false, 'message' => $e->getMessage()]);
}
$region = input('region');
$district = input('district');
$password = (string) ($_POST['password'] ?? '');
$confirmPassword = (string) ($_POST['confirm_password'] ?? '');

if ($fullName === '' || $phone === '' || $businessName === '' || $businessType === '' || $region === '' || $district === '') {
    respond(422, ['ok' => false, 'code' => 'required', 'message' => 'Please complete all required fields.']);
}

if (!preg_match('/^0\d{1,9}$/', $phone)) {
    respond(422, ['ok' => false, 'code' => 'phone', 'message' => 'Phone must start with 0 and be no more than 10 digits.']);
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, ['ok' => false, 'code' => 'email', 'message' => 'Enter a valid email address.']);
}

$missing = [];
if (mb_strlen($password, 'UTF-8') < 8) {
    $missing[] = 'at least 8 characters';
}
if (!preg_match('/[A-Z]/', $password)) {
    $missing[] = 'an uppercase letter (A-Z)';
}
if (!preg_match('/[0-9]/', $password)) {
    $missing[] = 'a number';
}
if (!preg_match('/[\p{P}\p{S}]/u', $password)) {
    $missing[] = 'a symbol (such as ! or @)';
}
if ($missing || strlen($password) > 72 || preg_match('/[\x00\r\n]/', $password)) {
    respond(422, [
        'ok' => false,
        'code' => 'password',
        'message' => $missing ? 'Your password needs: ' . implode(', ', $missing) . '.'
            : 'Use up to 72 bytes without line breaks or null characters.',
    ]);
}
if ($password !== $confirmPassword) {
    respond(422, ['ok' => false, 'code' => 'password_match', 'message' => 'Passwords must match.']);
}

try {
    $pdo = db();
    ensure_otp_table($pdo);

    $location = $pdo->prepare(
        'SELECT COUNT(*) FROM tbl_tanzania_locations WHERE region_code = :region AND district_code = :district'
    );
    $location->execute([':region' => $region, ':district' => $district]);
    if ((int) $location->fetchColumn() === 0) {
        respond(422, ['ok' => false, 'code' => 'location', 'message' => 'Choose a valid region and district.']);
    }

    $duplicate = $pdo->prepare(
        'SELECT id, full_name, email FROM tbl_users WHERE phone = :phone OR (:email <> "" AND email = :email) LIMIT 1'
    );
    $duplicate->execute([':phone' => $phone, ':email' => $email]);
    $existing = $duplicate->fetch();

    if ($existing) {
        // This answer reveals an account and emails its owner, so it is limited like the lookup.
        if ($wait = registration_lookup_wait($pdo)) {
            respond_rate_limited($wait, 'Too many attempts. Try again ' . wait_text($wait) . '.');
        }
        if (!empty($existing['email'])) {
            $subject = 'Zipoo account notice';
            $body = "Hi {$existing['full_name']},\n\nSomeone tried to create a Zipoo account using your phone number or email. If this was you, please use the login page or reset your password.\n\nZipoo";
            @mail($existing['email'], $subject, $body, 'From: no-reply@localhost');
        }

        respond(409, [
            'ok' => false,
            'code' => 'existing',
            'message' => 'This phone or email is already registered. Sign in to continue.',
        ]);
    }

    ensure_rbac_tables($pdo);
    ensure_billing_tables($pdo);
    $pdo->beginTransaction();

    $business = $pdo->prepare(
        'INSERT INTO tbl_businesses
            (business_name, business_type, region_code, district_code)
         VALUES
            (:business_name, :business_type, :region_code, :district_code)'
    );
    $business->execute([
        ':business_name' => $businessName,
        ':business_type' => $businessType,
        ':region_code' => $region,
        ':district_code' => $district,
    ]);
    $businessId = (int) $pdo->lastInsertId();

    $insert = $pdo->prepare(
        'INSERT INTO tbl_users
            (business_id, full_name, phone, email, business_name, business_type, region_code, district_code, password_hash)
         VALUES
            (:business_id, :full_name, :phone, :email, :business_name, :business_type, :region_code, :district_code, :password_hash)'
    );
    $insert->execute([
        ':business_id' => $businessId,
        ':full_name' => $fullName,
        ':phone' => $phone,
        ':email' => $email !== '' ? $email : null,
        ':business_name' => $businessName,
        ':business_type' => $businessType,
        ':region_code' => $region,
        ':district_code' => $district,
        ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ]);
    $userId = (int) $pdo->lastInsertId();
    $pdo->prepare('UPDATE tbl_businesses SET owner_user_id = :owner_user_id WHERE id = :id')
        ->execute([':owner_user_id' => $userId, ':id' => $businessId]);
    ensure_business_rbac($pdo, $businessId);
    ensure_business_account($pdo, $businessId);
    $pdo->prepare('INSERT INTO tbl_business_modules (business_id, enabled, updated_by) VALUES (?, ?, ?)')
        ->execute([$businessId, json_encode($enabled), $userId]);
    if ($suggestion !== null) {
        $pdo->prepare('INSERT INTO tbl_module_requests (business_id, suggestion) VALUES (?, ?)')
            ->execute([$businessId, $suggestion]);
    }

    $otp = (string) random_int(100000, 999999);
    $otpStmt = $pdo->prepare(
        'INSERT INTO tbl_user_otps (user_id, otp_hash, expires_at)
         VALUES (:user_id, :otp_hash, DATE_ADD(NOW(), INTERVAL 10 MINUTE))'
    );
    $otpStmt->execute([
        ':user_id' => $userId,
        ':otp_hash' => password_hash($otp, PASSWORD_DEFAULT),
    ]);
    $pdo->commit();

    $_SESSION['zipoo_pending_user_id'] = $userId;

    $result = dispatch_registration_code($pdo, $email, $fullName, $phone, $otp);
    unset($result['request_id']);
    // The account exists even when neither provider accepted the initial send.
    $result['ok'] = true;
    respond(201, $result);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Registration failed: ' . $error->getCode());
    respond(500, [
        'ok' => false,
        'code' => 'server',
        'message' => 'Unable to create the account right now.',
    ]);
}
