<?php
declare(strict_types=1);

/**
 * Self-service account deactivation. Kept separate from tbl_users.status,
 * which business owners edit for their staff.
 */
function ensure_deactivation_column(PDO $pdo): void
{
    if (!$pdo->query("SHOW COLUMNS FROM tbl_users LIKE 'deactivated_at'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_users ADD COLUMN deactivated_at DATETIME NULL DEFAULT NULL');
    }
}

function account_is_deactivated(PDO $pdo, int $userId): bool
{
    try {
        $stmt = $pdo->prepare('SELECT deactivated_at FROM tbl_users WHERE id = ?');
        $stmt->execute([$userId]);
        return (bool) $stmt->fetchColumn();
    } catch (PDOException $error) {
        // Column not created yet, so nobody has been deactivated.
        if ($error->getCode() !== '42S22') {
            throw $error;
        }
        return false;
    }
}

/**
 * Staff switched off by their business (tbl_users.status). Someone who owns
 * the business they are in is never locked out by this flag.
 */
function staff_is_inactive(PDO $pdo, int $userId): bool
{
    try {
        $stmt = $pdo->prepare(
            "SELECT COUNT(*) FROM tbl_users u
             LEFT JOIN tbl_businesses b ON b.id = u.business_id
             WHERE u.id = ? AND u.status = 'inactive'
               AND (b.owner_user_id IS NULL OR b.owner_user_id <> u.id)"
        );
        $stmt->execute([$userId]);
        return (bool) $stmt->fetchColumn();
    } catch (PDOException $error) {
        // No status column yet, so nobody has been switched off.
        if ($error->getCode() !== '42S22') {
            throw $error;
        }
        return false;
    }
}
