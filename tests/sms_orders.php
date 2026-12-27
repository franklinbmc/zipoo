<?php
declare(strict_types=1);

// Needs a disposable local MariaDB: ZIPOO_TEST_MARIADB_PORT=<port> php tests/sms_orders.php
$port = (int) getenv('ZIPOO_TEST_MARIADB_PORT');
if (!$port) { echo "SMS order checks skipped: set ZIPOO_TEST_MARIADB_PORT.\n"; exit; }
if ($port < 1024 || $port > 65535 || $port === 3306) throw new RuntimeException('Use a temporary test server.');

require __DIR__ . '/../api/billing_lib.php';

$pdo = new PDO("mysql:host=127.0.0.1;port=$port;charset=utf8mb4", 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
$db = 'test_sms_orders_' . bin2hex(random_bytes(4));
$pdo->exec("CREATE DATABASE $db");
$pdo->exec("USE $db");
ensure_billing_tables($pdo);
$pdo->exec("INSERT INTO tbl_billing_accounts (id, owner_user_id, account_name) VALUES (1,1,'One'), (2,2,'Two');
    INSERT INTO tbl_sms_bundles (id, name, sms_count, price) VALUES (1,'Small',100,5000)");

function check(bool $ok, string $what): void { if (!$ok) throw new RuntimeException($what); }
function refused(PDO $pdo, callable $run): bool
{
    try { $run(); } catch (DomainException $e) { if ($pdo->inTransaction()) $pdo->rollBack(); return true; }
    return false;
}
$value = fn (string $sql) => $pdo->query($sql)->fetchColumn();
$received = fn (string $ref, int $amount) => $pdo->exec("INSERT INTO tbl_lipa_transactions (message_hash, sender, body, reference, amount)
    VALUES (SHA2('$ref',256), 'M-PESA', 'test', '$ref', $amount)");

// Order, pay, and the wallet is credited once.
check(refused($pdo, fn () => sms_order_create($pdo, 1, 1, '1')), 'A changed price must be refused.');
sms_order_create($pdo, 1, 1, '5000');
check(refused($pdo, fn () => sms_order_create($pdo, 1, 1, null)), 'Only one open order.');
check(refused($pdo, fn () => sms_order_submit_reference($pdo, 2, 1, 'REF0001')), 'Another account cannot pay it.');
sms_order_submit_reference($pdo, 1, 1, 'REF0001');
check(lipa_reconcile_reference($pdo, 'REF0001')['outcome'] === 'awaiting_sms', 'Waits for the payment SMS.');
check(refused($pdo, fn () => sms_order_cancel($pdo, 1, 1)), 'A reported payment cannot be cancelled by the customer.');
$received('REF0001', 5000);
check(lipa_reconcile_reference($pdo, 'REF0001')['outcome'] === 'approved', 'Matching payment is approved.');
check(lipa_reconcile_reference($pdo, 'REF0001')['outcome'] === 'used', 'A reference settles once.');
check((int) $value('SELECT balance FROM tbl_account_sms_wallets WHERE account_id = 1') === 100, 'Wallet credited once.');

// A used reference cannot pay a second order.
sms_order_create($pdo, 2, 1, null);
check(refused($pdo, fn () => sms_order_submit_reference($pdo, 2, 2, 'REF0001')), 'Reference reuse refused.');

// Underpayment waits for review, then an admin confirms.
sms_order_submit_reference($pdo, 2, 2, 'REF0002');
$received('REF0002', 100);
check(lipa_reconcile_reference($pdo, 'REF0002')['outcome'] === 'review', 'Underpayment goes to review.');
check((int) $value('SELECT COUNT(*) FROM tbl_account_sms_wallets WHERE account_id = 2') === 0, 'No SMS before review.');
sms_order_confirm($pdo, 2, 9);
check((int) $value('SELECT balance FROM tbl_account_sms_wallets WHERE account_id = 2') === 100, 'Admin confirmation credits SMS.');
check(refused($pdo, fn () => sms_order_confirm($pdo, 2, 9)), 'Cannot confirm twice.');

// Admin cancellation frees the reference.
sms_order_create($pdo, 1, 1, null);
sms_order_submit_reference($pdo, 1, 3, 'REF0003');
sms_order_cancel($pdo, 3);
check((int) $value("SELECT COUNT(*) FROM tbl_billing_claims WHERE payment_reference = 'REF0003'") === 0, 'Claim released.');

sms_bundles_save($pdo, "Big | 1000 | 40000\nTiny | 50 | 3000");
check((int) $value('SELECT COUNT(*) FROM tbl_sms_bundles WHERE status = "active"') === 2, 'Bundles replaced.');
check(refused($pdo, fn () => sms_bundles_save($pdo, 'Broken | x | 1')), 'Bad bundle line refused.');

$pdo->exec("DROP DATABASE $db");
echo "SMS order checks passed.\n";
