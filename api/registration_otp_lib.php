<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

function load_group_settings(PDO $pdo, string $group): array
{
    try {
        $stmt = $pdo->prepare('SELECT setting_key, setting_value FROM tbl_saas_settings WHERE setting_group = :setting_group');
        $stmt->execute([':setting_group' => $group]);
    } catch (Throwable) {
        return [];
    }

    $settings = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    return $settings;
}

function send_otp_email(PDO $pdo, string $email, string $name, string $otp): bool
{
    if ($email === '') {
        return false;
    }

    $settings = load_group_settings($pdo, 'smtp');
    if (empty($settings['smtp_host']) || empty($settings['smtp_port']) || empty($settings['from_email'])) {
        return @mail(
            $email,
            'Your Zipoo verification code',
            "Hi {$name},\n\nYour Zipoo verification code is {$otp}. It expires in 10 minutes.\n\nZipoo",
            'From: no-reply@localhost'
        );
    }

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = $settings['smtp_host'];
        $mail->Port = (int) $settings['smtp_port'];
        $mail->CharSet = 'UTF-8';
        $mail->Timeout = 20;
        $encryption = $settings['smtp_encryption'] ?? 'tls';
        if ($encryption === 'ssl') {
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        } elseif ($encryption === 'tls') {
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        } else {
            $mail->SMTPSecure = false;
            $mail->SMTPAutoTLS = false;
        }
        if (!empty($settings['smtp_username'])) {
            $mail->SMTPAuth = true;
            $mail->Username = $settings['smtp_username'];
            $mail->Password = $settings['smtp_password'] ?? '';
        }
        $mail->setFrom($settings['from_email'], 'Zipoo');
        $mail->addAddress($email, $name);
        $mail->Subject = 'Your Zipoo verification code';
        $mail->Body = "Hi {$name},\n\nYour Zipoo verification code is {$otp}. It expires in 10 minutes.\n\nZipoo";
        $mail->send();
        return true;
    } catch (MailException) {
        return false;
    }
}

function send_otp_sms(PDO $pdo, string $phone, string $otp, ?string &$requestId): bool
{
    $settings = load_group_settings($pdo, 'sms');
    if (empty($settings['api_url']) || empty($settings['api_key'])) {
        return false;
    }

    $baseUrl = rtrim($settings['api_url'], '/');
    $content = json_encode([
        'to' => preg_replace('/^0(?=[0-9]{9}$)/', '255', $phone),
        'sender_id' => trim($settings['sender_id'] ?? '') ?: 'MEGASMS',
        'message' => "Your Zipoo verification code is {$otp}. It expires in 10 minutes.",
    ]);
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => implode("\r\n", [
                'Authorization: Bearer ' . $settings['api_key'],
                'Content-Type: application/json',
                'Accept: application/json',
            ]),
            'content' => $content,
            'timeout' => 20,
            'ignore_errors' => true,
            'follow_location' => 0,
        ],
    ]);

    $result = @file_get_contents($baseUrl . '/messages', false, $context);
    $body = json_decode((string) $result, true);
    $data = $body['data'] ?? [];
    $requestId = $data['request_id'] ?? null;
    $status = strtolower($data['messages'][0]['status'] ?? $data['status'] ?? '');
    return preg_match('/^HTTP\/\S+\s+2\d\d/', $http_response_header[0] ?? '') === 1
        && ($body['success'] ?? false) === true
        && !empty($requestId)
        && empty($data['failed'])
        && !in_array($status, ['failed', 'rejected', 'cancelled', 'undelivered'], true);
}

function dispatch_registration_code(PDO $pdo, string $email, string $name, string $phone, string $otp): array
{
    $requestId = null;
    try {
        $sms = send_otp_sms($pdo, $phone, $otp, $requestId);
    } catch (Throwable) {
        $sms = false;
    }
    try {
        $mail = send_otp_email($pdo, $email, $name, $otp);
    } catch (Throwable) {
        $mail = false;
    }
    if (!$sms) {
        $reference = preg_match('/^[a-f0-9-]{36}$/i', (string) $requestId) ? $requestId : 'unavailable';
        error_log("Registration SMS not confirmed. Provider reference $reference");
    }
    if ($email !== '' && !$mail) error_log('Registration email was not accepted.');
    $channel = $sms && $mail ? 'phone and email' : ($sms ? 'phone' : 'email');
    return [
        'ok' => $sms || $mail,
        'requires_otp' => true,
        'message' => ($sms || $mail)
            ? "Check your $channel for the verification code. It expires in 10 minutes."
                . (!$sms ? ' SMS delivery was not confirmed.' : (!$mail && $email !== '' ? ' Email delivery was not confirmed.' : ''))
            : 'We could not send a code. Try again in one minute or contact support.',
        'delivery' => ['sms' => $sms, 'email' => $mail],
        'retry_after' => 60,
        'request_id' => $requestId,
    ];
}

function resend_registration_code(PDO $pdo, int $userId): array
{
    $pdo->beginTransaction();
    try {
        // Serialize verification and resends for this code, including across sessions.
        $stmt = $pdo->prepare('SELECT id, otp_hash, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS age
            FROM tbl_user_otps WHERE user_id = ? AND verified_at IS NULL ORDER BY id DESC LIMIT 1 FOR UPDATE');
        $stmt->execute([$userId]);
        $pending = $stmt->fetch();
        if (!$pending || $pending['age'] < 60) {
            $pdo->rollBack();
            return $pending
                ? [429, ['ok' => false, 'message' => 'Please wait before requesting another code.', 'retry_after' => 60 - (int) $pending['age']]]
                : [401, ['ok' => false, 'message' => 'Sign in again to continue.']];
        }
        $stmt = $pdo->prepare('SELECT email, full_name, phone FROM tbl_users WHERE id = ?');
        $stmt->execute([$userId]);
        $user = $stmt->fetch();
        if (!$user) throw new RuntimeException('Missing registration.');
        do {
            $otp = (string) random_int(100000, 999999);
        } while (password_verify($otp, $pending['otp_hash']));
        $result = dispatch_registration_code($pdo, (string) $user['email'], $user['full_name'], $user['phone'], $otp);
        if ($result['ok']) {
            $pdo->prepare('UPDATE tbl_user_otps SET otp_hash = ?, expires_at = DATE_ADD(NOW(), INTERVAL 10 MINUTE),
                created_at = NOW() WHERE id = ?')->execute([password_hash($otp, PASSWORD_DEFAULT), $pending['id']]);
        } else {
            // Throttle failed attempts too, without replacing an unexpired code.
            $pdo->prepare('UPDATE tbl_user_otps SET created_at = NOW() WHERE id = ?')->execute([$pending['id']]);
        }
        $pdo->commit();
        return [$result['ok'] ? 200 : 502, $result];
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $error;
    }
}
