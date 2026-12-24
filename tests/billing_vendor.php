<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/../api/billing_lib.php';

$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE tbl_saas_settings (setting_group TEXT, setting_key TEXT, setting_value TEXT,
    PRIMARY KEY (setting_group, setting_key))');
if (!billing_enforcement_paused($pdo) || !billing_enforcement_paused($pdo, 1)) {
    throw new RuntimeException('Billing must start paused.');
}
$pdo->exec("INSERT INTO tbl_saas_settings VALUES ('billing_vendor', '1', 'enabled'), ('billing_vendor', '2', 'disabled')");
$setDefault = $pdo->prepare("INSERT OR REPLACE INTO tbl_saas_settings VALUES ('billing', 'enforcement_enabled', ?)");
foreach (['0', '1', '0'] as $value) {
    $setDefault->execute([$value]);
    $paused = $value === '0';
    if (billing_enforcement_paused($pdo) !== $paused || billing_enforcement_paused($pdo, 3) !== $paused
        || billing_enforcement_paused($pdo, 1) || !billing_enforcement_paused($pdo, 2)) {
        throw new RuntimeException('Vendor settings must override the platform independently.');
    }
}
$pdo->exec("DELETE FROM tbl_saas_settings WHERE setting_group = 'billing_vendor' AND setting_key = '1'");
if (!billing_enforcement_paused($pdo, 1)) {
    throw new RuntimeException('Removing the override must restore the platform setting.');
}

echo "Vendor billing settings passed.\n";
