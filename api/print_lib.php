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

/** The business logo as a PNG data URI, or '' when none was uploaded. */
function business_logo(PDO $pdo, int $businessId): string
{
    print_settings_table($pdo);
    $stmt = $pdo->prepare('SELECT setting_value FROM tbl_business_settings WHERE business_id=? AND setting_group="printing" AND setting_key="logo"');
    $stmt->execute([$businessId]);
    return (string) $stmt->fetchColumn();
}

/**
 * Keeps an uploaded picture, shrunk to print size, in the database so it survives deployments.
 * An empty string removes the logo.
 */
function save_business_logo(PDO $pdo, int $businessId, string $upload): void
{
    print_settings_table($pdo);
    if ($upload === '') {
        $pdo->prepare('DELETE FROM tbl_business_settings WHERE business_id=? AND setting_group="printing" AND setting_key="logo"')->execute([$businessId]);
        return;
    }
    $problem = 'Choose a PNG or JPG picture of up to 2 MB.';
    if (strlen($upload) > 2800000 || !preg_match('~^data:image/(?:png|jpeg|webp);base64,~', $upload)) throw new DomainException($problem);
    $bytes = base64_decode(substr($upload, strpos($upload, ',') + 1), true);
    $size = $bytes ? @getimagesizefromstring($bytes) : false;
    if (!$size || $size[0] < 1 || $size[1] < 1 || $size[0] * $size[1] > 16000000) throw new DomainException($problem);
    $source = @imagecreatefromstring($bytes);
    if (!$source) throw new DomainException($problem);
    $scale = min(1, 600 / $size[0], 240 / $size[1]);
    $width = max(1, (int) round($size[0] * $scale));
    $height = max(1, (int) round($size[1] * $scale));
    $logo = imagecreatetruecolor($width, $height);
    // The paper is white, so see-through parts become white.
    imagefill($logo, 0, 0, imagecolorallocate($logo, 255, 255, 255));
    imagecopyresampled($logo, $source, 0, 0, 0, 0, $width, $height, $size[0], $size[1]);
    ob_start();
    imagepng($logo);
    $value = 'data:image/png;base64,' . base64_encode((string) ob_get_clean());
    $pdo->prepare('INSERT INTO tbl_business_settings (business_id,setting_group,setting_key,setting_value) VALUES (?,"printing","logo",?)
        ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)')->execute([$businessId, $value]);
}
