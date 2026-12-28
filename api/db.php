<?php
declare(strict_types=1);

function db_config(): array
{
    $configPath = __DIR__ . '/config.php';
    if (is_file($configPath)) {
        $config = require $configPath;
        if (is_array($config)) {
            return $config;
        }
    }

    return [
        'host' => $_SERVER['ZIPO_DB_HOST'] ?? getenv('ZIPO_DB_HOST') ?: 'localhost',
        'name' => $_SERVER['ZIPO_DB_NAME'] ?? getenv('ZIPO_DB_NAME') ?: 'zipoo',
        'user' => $_SERVER['ZIPO_DB_USER'] ?? getenv('ZIPO_DB_USER') ?: 'root',
        'pass' => $_SERVER['ZIPO_DB_PASS'] ?? getenv('ZIPO_DB_PASS') ?: '',
    ];
}

function db(): PDO
{
    $config = db_config();
    $host = (string) ($config['host'] ?? 'localhost');
    $name = (string) ($config['name'] ?? 'zipoo');
    $user = (string) ($config['user'] ?? 'root');
    $pass = (string) ($config['pass'] ?? '');

    return new PDO(
        "mysql:host={$host};dbname={$name};charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
}

function safe_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    if (headers_sent()) {
        @session_start();
        return;
    }

    // 1 year in seconds = 31536000
    $lifetime = 31536000;

    // Isolate session files to prevent shared /tmp garbage collection from purging sessions after 24m
    $sessionsDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'sessions';
    if (!is_dir($sessionsDir)) {
        @mkdir($sessionsDir, 0700, true);
    }
    if (is_dir($sessionsDir) && is_writable($sessionsDir)) {
        @ini_set('session.save_path', $sessionsDir);
    }

    @ini_set('session.gc_maxlifetime', (string) $lifetime);
    @ini_set('session.cookie_lifetime', (string) $lifetime);

    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443)
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');

    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path' => '/',
        'domain' => '',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    @session_start();
}

require_once __DIR__ . '/password_version_lib.php';

const SAAS_IDLE_SECONDS = 2 * 3600;
const SAAS_MAX_SECONDS = 12 * 3600;

/**
 * Signs out an admin, with any support session they opened, after two idle hours, twelve hours in all,
 * or a password change. Sessions from before these limits have no times and end at once.
 */
function drop_stale_admin_session(): void
{
    $adminId = (int) ($_SESSION['saas_admin_id'] ?? 0);
    if ($adminId <= 0) {
        return;
    }
    $now = time();
    $expired = $now - (int) ($_SESSION['saas_seen_at'] ?? 0) > SAAS_IDLE_SECONDS
        || $now - (int) ($_SESSION['saas_login_at'] ?? 0) > SAAS_MAX_SECONDS;
    $_SESSION['saas_seen_at'] = $now;
    try {
        if ($expired || !password_version_is_current(db(), 'tbl_saas_admins', $adminId)) {
            unset($_SESSION['saas_admin_id'], $_SESSION['saas_admin_name']);
            if (!empty($_SESSION['zipoo_impersonating'])) {
                $_SESSION = [];
            }
        }
    } catch (PDOException) {
        // The endpoint reports database failures itself.
    }
}

/** Signs out sessions (including other devices) of deleted, deactivated or inactive users, and after a password change. */
function drop_blocked_session(): void
{
    $userId = (int) ($_SESSION['zipoo_user_id'] ?? 0);
    if ($userId <= 0 || !empty($_SESSION['zipoo_impersonating'])) {
        return;
    }
    require_once __DIR__ . '/account_status_lib.php';
    try {
        $pdo = db();
        if (account_is_deactivated($pdo, $userId) || staff_is_inactive($pdo, $userId)
            || !password_version_is_current($pdo, 'tbl_users', $userId)) {
            unset($_SESSION['zipoo_user_id'], $_SESSION['zipoo_business_id']);
            return;
        }
        // Removed from an employer while signed in: fall back to the user's own business.
        $businessId = (int) ($_SESSION['zipoo_business_id'] ?? 0);
        if ($businessId > 0) {
            $stmt = $pdo->prepare('SELECT u.business_id FROM tbl_users u
                LEFT JOIN tbl_businesses b ON b.id = ? AND b.owner_user_id = u.id
                LEFT JOIN tbl_user_roles r ON r.user_id = u.id AND r.business_id = ?
                WHERE u.id = ? AND b.id IS NULL AND r.user_id IS NULL AND COALESCE(u.business_id, 0) <> ?');
            $stmt->execute([$businessId, $businessId, $userId, $businessId]);
            $fallback = $stmt->fetchColumn();
            if ($fallback !== false) {
                $_SESSION['zipoo_business_id'] = (int) $fallback ?: null;
            }
        }
    } catch (PDOException) {
        // The endpoint reports database failures itself.
    }
}

// Auto-start or configure session with long-lived persistence whenever db.php is included
safe_session_start();
require_once __DIR__ . '/auto_migrate.php';
if (PHP_SAPI !== 'cli') {
    auto_migrate();
}
drop_stale_admin_session();
drop_blocked_session();