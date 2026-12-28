<?php
declare(strict_types=1);

/** The signed-in admin's own password. */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';

$adminId = saas_require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    saas_respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

try {
    $pdo = db();
    $current = (string) ($_POST['current_password'] ?? '');
    $new = (string) ($_POST['new_password'] ?? '');
    if (strlen($new) < 10) {
        saas_respond(422, ['ok' => false, 'message' => 'Use at least 10 characters for the new password.']);
    }
    $stmt = $pdo->prepare('SELECT password_hash FROM tbl_saas_admins WHERE id = ?');
    $stmt->execute([$adminId]);
    if (!password_verify($current, (string) $stmt->fetchColumn())) {
        saas_respond(422, ['ok' => false, 'message' => 'Your current password is not correct.']);
    }
    $pdo->prepare('UPDATE tbl_saas_admins SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($new, PASSWORD_DEFAULT), $adminId]);
    end_password_sessions($pdo, 'tbl_saas_admins', $adminId);
    // This device stays signed in; the others do not.
    remember_password_version($pdo, 'tbl_saas_admins', $adminId);
    session_regenerate_id(true);
    saas_respond(200, ['ok' => true, 'message' => 'Password changed.']);
} catch (Throwable $error) {
    error_log('SaaS account: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to change the password.']);
}
