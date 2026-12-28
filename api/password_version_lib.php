<?php
declare(strict_types=1);

/**
 * A session remembers the password version it was opened with and ends once the password changes.
 * Sessions from before this feature count as version 0, so they last until the first change.
 */

/** The account's password version, or -1 when the account no longer exists, which no session matches. */
function password_version(PDO $pdo, string $table, int $id): int
{
    try {
        $stmt = $pdo->prepare("SELECT password_version FROM $table WHERE id = ?");
        $stmt->execute([$id]);
        $version = $stmt->fetchColumn();
        return $version === false ? -1 : (int) $version;
    } catch (PDOException $error) {
        // Column not created yet, so no change has been recorded.
        if ($error->getCode() !== '42S22') {
            throw $error;
        }
        return 0;
    }
}

/** Ends every session of this account. Call after changing its password. */
function end_password_sessions(PDO $pdo, string $table, int $id): void
{
    try {
        $pdo->prepare("UPDATE $table SET password_version = password_version + 1 WHERE id = ?")->execute([$id]);
    } catch (PDOException $error) {
        if ($error->getCode() !== '42S22') {
            throw $error;
        }
        error_log("Sessions not ended: $table.password_version is missing.");
    }
}

/** Marks the current session as opened with the current password. */
function remember_password_version(PDO $pdo, string $table, int $id): void
{
    $_SESSION[$table . '_password_version'] = password_version($pdo, $table, $id);
}

function password_version_is_current(PDO $pdo, string $table, int $id): bool
{
    return (int) ($_SESSION[$table . '_password_version'] ?? 0) === password_version($pdo, $table, $id);
}
