<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/billing_lib.php';

$apply = $argc === 2 && $argv[1] === '--apply';
$pdo = db();
if ($apply) ensure_billing_tables($pdo);
if ($apply && billing_enforcement_paused($pdo)) {
    echo "Automatic billing is paused in SaaS Admin. No renewals processed.\n";
    exit;
}
$ids = $pdo->query('SELECT s.account_id FROM tbl_account_subscriptions s
    JOIN tbl_billing_accounts a ON a.id = s.account_id
    WHERE s.next_due_date <= CURDATE() AND s.status IN ("active","grace","trial")
      AND a.status IN ("active","grace") ORDER BY s.account_id')->fetchAll(PDO::FETCH_COLUMN);
echo ($apply ? "Applying" : "Dry run") . " for " . count($ids) . " due accounts.\n";
$failed = 0;
foreach ($ids as $id) {
    try {
        $result = billing_process_due($pdo, (int) $id, $apply);
        $action = isset($result['invoice_amount']) ? 'invoice TZS ' . $result['invoice_amount'] . ', ' : '';
        echo "Account $id: " . $action . $result['state'] . PHP_EOL;
    } catch (Throwable $e) {
        fwrite(STDERR, "Account $id skipped: " . $e->getMessage() . PHP_EOL);
        $failed++;
    }
}
exit($failed ? 1 : 0);
