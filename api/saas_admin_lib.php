<?php
declare(strict_types=1);

/** Shared helpers for the SaaS admin endpoints. */

const SUPPORT_STATUSES = ['open', 'waiting', 'resolved'];
const SUPPORT_PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const SUPPORT_CHANNELS = ['phone', 'whatsapp', 'email', 'visit', 'other'];

function saas_respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function saas_require_admin(): int
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    if (empty($_SESSION['saas_admin_id'])) {
        saas_respond(401, ['ok' => false, 'message' => 'Admin login required.']);
    }
    return (int) $_SESSION['saas_admin_id'];
}

/** A trimmed string from the request; arrays are treated as empty. */
function saas_param(array $source, string $key, int $max = 190): string
{
    $value = $source[$key] ?? '';
    return is_string($value) ? mb_substr(trim($value), 0, $max) : '';
}

/** A LIKE pattern that treats the admin's % and _ literally. */
function saas_like(string $query): string
{
    return '%' . addcslashes($query, '%_\\') . '%';
}

/**
 * Saved logo paths can carry the folder the app was installed in when they were
 * uploaded (/zipoo/uploads/...). The app is served from the web root.
 */
function saas_asset_path(string $path): string
{
    return preg_match('#/uploads/platform/[^/?\#]+$#', $path, $match) ? $match[0] : $path;
}

function ensure_saas_support_tables(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_saas_support_cases (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id BIGINT UNSIGNED NOT NULL,
            subject VARCHAR(190) NOT NULL,
            channel VARCHAR(20) NOT NULL DEFAULT "phone",
            priority VARCHAR(20) NOT NULL DEFAULT "normal",
            status VARCHAR(20) NOT NULL DEFAULT "open",
            follow_up_on DATE NULL,
            created_by BIGINT UNSIGNED NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_status (status, priority),
            KEY idx_business (business_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    // case_id is NULL for a general note pinned to the business.
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_saas_support_notes (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id BIGINT UNSIGNED NOT NULL,
            case_id BIGINT UNSIGNED NULL,
            admin_id BIGINT UNSIGNED NOT NULL,
            body TEXT NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            KEY idx_business (business_id, created_at),
            KEY idx_case (case_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}
