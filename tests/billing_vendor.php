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

$pdo->exec("CREATE TABLE tbl_module_prices (module_key TEXT PRIMARY KEY, monthly_price TEXT);
    CREATE TABLE tbl_account_module_prices (account_id INTEGER, module_key TEXT, monthly_price TEXT);
    CREATE TABLE tbl_account_module_access (account_id INTEGER, module_key TEXT, access_mode TEXT);
    CREATE TABLE tbl_billing_accounts (id INTEGER);
    INSERT INTO tbl_billing_accounts VALUES (1),(2);
    INSERT INTO tbl_module_prices VALUES ('trade','5000.00'),('property','7500.00'),('laundry','3000.00');
    INSERT INTO tbl_account_module_prices VALUES (1,'trade','1250.50'),(1,'property','0.00');
    CREATE TABLE tbl_businesses (id INTEGER, business_name TEXT, owner_user_id INTEGER);
    CREATE TABLE tbl_users (id INTEGER, business_id INTEGER);
    CREATE TABLE tbl_account_businesses (account_id INTEGER, business_id INTEGER);
    CREATE TABLE tbl_business_modules (business_id INTEGER, enabled TEXT);
    INSERT INTO tbl_businesses VALUES (1,'Shop',1),(2,'Branch',1),(3,'Other',2);
    INSERT INTO tbl_account_businesses VALUES (1,1),(1,2),(2,3);
    INSERT INTO tbl_business_modules VALUES (1,'[\"trade\",\"property\"]'),(2,'[\"trade\",\"laundry\"]'),(3,'[\"trade\",\"property\"]')");
$usage = billing_usage($pdo, 1);
if ($usage['module_total'] !== '5501.00' || array_column($usage['modules'], 'price') !== ['1250.50','0.00','1250.50','3000.00']
    || billing_usage($pdo, 2)['module_total'] !== '12500.00' || module_catalog($pdo)['trade']['monthly_price'] !== '5000.00') {
    throw new RuntimeException('Custom module prices must apply per enabled business and only to the selected vendor.');
}
$pdo->exec("UPDATE tbl_module_prices SET monthly_price = '6000.00' WHERE module_key IN ('trade', 'laundry')");
if (billing_usage($pdo, 1)['module_total'] !== '8501.00') {
    throw new RuntimeException('Only inherited rates should follow platform price changes.');
}
$pdo->exec("DELETE FROM tbl_account_module_prices WHERE account_id = 1 AND module_key = 'trade'");
if (billing_usage($pdo, 1)['module_total'] !== '18000.00') {
    throw new RuntimeException('Removing a custom rate must restore the current platform price.');
}
echo "Vendor module prices passed.\n";

$pdo->exec("INSERT INTO tbl_account_module_access VALUES (1,'trade','disabled'),(1,'laundry','enabled')");
if (business_module_state($pdo, 1)['enabled'] !== ['property', 'laundry']
    || business_module_state($pdo, 2)['enabled'] !== ['laundry']
    || business_module_state($pdo, 3)['enabled'] !== ['trade', 'property']
    || billing_usage($pdo, 1)['module_total'] !== '12000.00') {
    throw new RuntimeException('Access and billing must agree across linked businesses and stay isolated by vendor.');
}
$pdo->exec("UPDATE tbl_account_module_access SET access_mode = 'disabled';
    INSERT INTO tbl_account_module_access VALUES (1, 'property', 'disabled')");
if (business_module_state($pdo, 1)['enabled'] !== [] || billing_usage($pdo, 1)['module_total'] !== '0.00') {
    throw new RuntimeException('A vendor with all modules disabled must have no module charges.');
}
$pdo->exec("DELETE FROM tbl_account_module_access");
if (business_module_state($pdo, 1)['enabled'] !== ['trade', 'property']
    || business_module_state($pdo, 2)['enabled'] !== ['trade', 'laundry']) {
    throw new RuntimeException('Removing module overrides must restore each business selection.');
}
echo "Vendor module access passed.\n";

$groups = [];
foreach (billing_business_rows($pdo) as $row) {
    $groups[$row['account_id']][] = $row;
}
$plan = ['plan_name'=>'Test', 'monthly_price'=>'10000.00', 'business_limit'=>1, 'user_limit'=>1,
    'extra_business_price'=>'500.00', 'extra_user_price'=>'250.00', 'included_sms'=>0];
foreach ($groups as $id => $rows) {
    $usage = billing_usage_from_rows($rows, module_catalog($pdo, $id), account_module_access($pdo, $id));
    if (billing_quote($usage, $plan) !== billing_quote(billing_usage($pdo, $id), $plan)) {
        throw new RuntimeException('Batch estimates must match individual invoice quotes.');
    }
}
echo "Monthly estimate comparison passed.\n";

$active = ['monthly_quote'=>billing_quote(billing_usage($pdo, 1), $plan),
    'billing_enabled'=>true, 'administrative_hold'=>false, 'subscription_status'=>'active'];
$summary = billing_monthly_revenue([$active, ['subscription_status'=>'grace'] + $active,
    ['billing_enabled'=>false] + $active, ['administrative_hold'=>true] + $active,
    ['subscription_status'=>'trial'] + $active, ['subscription_status'=>'suspended'] + $active,
    ['monthly_quote'=>null]]);
if ($summary['all']['total'] !== '171000.00' || $summary['expected']['total'] !== '57000.00'
    || $summary['expected']['modules']['trade'] !== '24000.00'
    || $summary['expected']['modules']['laundry'] !== '12000.00'
    || $summary['expected']['modules']['property'] !== '0.00'
    || $summary['expected']['business_fee'] !== '1000.00' || $summary['unavailable'] !== 1
    || billing_monthly_revenue([])['all']['total'] !== '0.00') {
    throw new RuntimeException('Monthly revenue must reconcile across vendors, modules and fees.');
}
echo "Monthly revenue passed.\n";

require_once __DIR__ . '/../api/revenue_lib.php';
$pdo->exec("CREATE TABLE tbl_account_subscription_invoices (id INTEGER, account_id INTEGER, amount TEXT, status TEXT,
    price_snapshot TEXT, due_date TEXT, paid_at TEXT, created_at TEXT, currency TEXT DEFAULT 'TZS');
    CREATE TABLE tbl_account_payments (account_id INTEGER, invoice_id INTEGER, amount INTEGER, status TEXT,
    received_at TEXT, created_at TEXT, currency TEXT DEFAULT 'TZS');
    INSERT INTO tbl_account_payments (account_id,invoice_id,amount,status,received_at) VALUES
    (1,1,28000,'confirmed','2026-02-01'),(1,1,600,'confirmed','2026-02-28'),(1,1,200,'rejected','2026-02-12'),
    (2,2,35,'pending','2026-02-12')");
$insert = $pdo->prepare('INSERT INTO tbl_account_subscription_invoices
    (id,account_id,amount,status,price_snapshot,due_date,paid_at) VALUES (?,?,?,?,?,?,?)');
$insert->execute([1,1,'28500.00','paid',json_encode($active['monthly_quote']),'2026-01-20','2026-02-01']);
$insert->execute([2,2,'35.50','pending_review',null,'2026-02-12',null]);
$insert->execute([3,2,'70.00','pending_payment',null,'2026-01-10',null]);
$insert->execute([4,1,'100.00','cancelled',null,'2026-02-10',null]);
$insert->execute([5,2,'8.50','paid',null,'2026-02-10','2026-02-14']);
$insert->execute([6,2,'9.00','paid',null,'2026-02-10','2026-03-01']);
$report = revenue_report($pdo, [['id'=>1] + $active], '2026-02', '2026-02');
if ($report['total']['expected'] !== 2850000 || $report['total']['invoiced'] !== 5300
    || $report['total']['collected'] !== 2860850 || $report['total']['open'] !== 3550
    || $report['total']['prior'] !== 7000 || $report['sources']['excess']['collected'] !== 10000
    || $report['vendors'][1]['sources']['module:trade']['collected'] !== 1200000
    || $report['vendors'][2]['sources']['unallocated']['collected'] !== 850) {
    throw new RuntimeException('Monthly receipts, charges and remaining balances must reconcile.');
}
$prior = revenue_report($pdo, [], '2026-01', '2026-02');
if ($prior['total']['expected'] !== 2857000 || isset($prior['total']['collected'])) {
    throw new RuntimeException('Historical monthly invoices and late receipts must stay separate.');
}
echo "Monthly collections passed.\n";
