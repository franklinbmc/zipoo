<?php
declare(strict_types=1);

/** Public platform name, logo and icon, so the sign-in pages can show them. */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $rows = db()->query('SELECT setting_key, setting_value FROM tbl_saas_settings
        WHERE setting_group = "platform" AND setting_key IN ("platform_name", "platform_logo", "platform_icon")')
        ->fetchAll(PDO::FETCH_KEY_PAIR);
    saas_respond(200, ['ok' => true, 'platform' => array_map('saas_asset_path', $rows)]);
} catch (Throwable) {
    saas_respond(500, ['ok' => false]);
}
