<?php
declare(strict_types=1);

/** How a business prints. One setting for the whole application, chosen in Settings. */
const PRINTERS = ['thermal', 'a4'];

function print_settings_table(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_business_settings (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, business_id BIGINT UNSIGNED NOT NULL,
        setting_group VARCHAR(50) NOT NULL, setting_key VARCHAR(100) NOT NULL, setting_value LONGTEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_business_group_key (business_id, setting_group, setting_key),
        KEY idx_business_group (business_id, setting_group)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
}

/** Thermal until an admin chooses otherwise. */
function business_printer(PDO $pdo, int $businessId): string
{
    print_settings_table($pdo);
    $stmt = $pdo->prepare('SELECT setting_value FROM tbl_business_settings WHERE business_id=? AND setting_group="printing" AND setting_key="printer"');
    $stmt->execute([$businessId]);
    $value = (string) $stmt->fetchColumn();
    return in_array($value, PRINTERS, true) ? $value : PRINTERS[0];
}

function save_business_printer(PDO $pdo, int $businessId, string $printer): void
{
    if (!in_array($printer, PRINTERS, true)) throw new DomainException('Choose a printer type.');
    print_settings_table($pdo);
    $pdo->prepare('INSERT INTO tbl_business_settings (business_id,setting_group,setting_key,setting_value) VALUES (?,"printing","printer",?)
        ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)')->execute([$businessId, $printer]);
}
