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

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

$userId = (int) ($_SESSION['zipoo_pending_user_id'] ?? 0);
$otp = preg_replace('/\D+/', '', (string) ($_POST['otp'] ?? ''));

if ($userId <= 0) {
    respond(401, ['ok' => false, 'message' => 'Registration session expired. Sign in again to continue.']);
}

if (strlen($otp) !== 6) {
    respond(422, ['ok' => false, 'message' => 'Enter the 6 digit OTP.']);
}

try {
    $pdo = db();

    // Counted before the transaction, because a wrong code rolls it back.
    // A resend reuses the row with a new hash, so the hash identifies the code.
    $codeStmt = $pdo->prepare('SELECT otp_hash FROM tbl_user_otps
        WHERE user_id = ? AND verified_at IS NULL ORDER BY id DESC LIMIT 1');
    $codeStmt->execute([$userId]);
    $dayLimit = 'registration-code-day:' . $userId;
    $codeLimit = 'registration-code:' . $userId . ':' . $codeStmt->fetchColumn();
    if ($wait = rate_limit_hit($pdo, [$dayLimit => [30, 86400]])) {
        respond_rate_limited($wait, 'Too many wrong codes. Try again ' . wait_text($wait) . ' or contact Zipoo support.');
    }
    if ($wait = rate_limit_hit($pdo, [$codeLimit => [5, 900]])) {
        respond_rate_limited($wait, 'Too many wrong codes. Please request a new code.');
    }

    $pdo->beginTransaction();
    $stmt = $pdo->prepare(
        'SELECT id, otp_hash
         FROM tbl_user_otps
         WHERE user_id = :user_id
           AND verified_at IS NULL
           AND expires_at > NOW()
         ORDER BY id DESC
         LIMIT 1 FOR UPDATE'
    );
    $stmt->execute([':user_id' => $userId]);
    $record = $stmt->fetch();

    if (!$record || !password_verify($otp, $record['otp_hash'])) {
        $pdo->rollBack();
        respond(422, ['ok' => false, 'message' => 'Invalid or expired OTP.']);
    }

    $pdo->prepare('UPDATE tbl_user_otps SET verified_at = NOW() WHERE id = :id')
        ->execute([':id' => $record['id']]);

    $userStmt = $pdo->prepare(
        'SELECT id, business_id, full_name, phone, email, business_name
         FROM tbl_users
         WHERE id = :id
         LIMIT 1'
    );
    $userStmt->execute([':id' => $userId]);
    $user = $userStmt->fetch();

    $businessId = $user && $user['business_id'] ? (int) $user['business_id'] : null;

    $businesses = [];
    if ($businessId !== null) {
        $businessesStmt = $pdo->prepare(
            'SELECT id, business_name, business_type
             FROM tbl_businesses
             WHERE owner_user_id = :user_id OR id = :business_id
             ORDER BY id ASC'
        );
        $businessesStmt->execute([':user_id' => $userId, ':business_id' => $businessId]);
        $businesses = array_map(static function (array $b): array {
            return [
                'id' => (int) $b['id'],
                'business_name' => $b['business_name'],
                'business_type' => $b['business_type'],
            ];
        }, $businessesStmt->fetchAll());
    }

    if (!$user || !$businessId) {
        throw new RuntimeException('Registration incomplete.');
    }
    $pdo->commit();
    rate_limit_success($pdo, [$dayLimit, $codeLimit]);
    session_regenerate_id(true);
    $_SESSION['zipoo_user_id'] = $userId;
    remember_password_version($pdo, 'tbl_users', $userId);
    $_SESSION['zipoo_business_id'] = $businessId;
    unset($_SESSION['zipoo_pending_user_id']);
    respond(200, [
        'ok' => true,
        'message' => 'OTP verified.',
        'user' => $user ? [
            'id' => (int) $user['id'],
            'business_id' => $businessId,
            'business_name' => $user['business_name'] ?? null,
            'full_name' => $user['full_name'],
            'phone' => $user['phone'],
            'email' => $user['email'],
        ] : null,
        'businesses' => $businesses,
    ]);
} catch (Throwable) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    respond(500, ['ok' => false, 'message' => 'Unable to verify OTP right now.']);
}
