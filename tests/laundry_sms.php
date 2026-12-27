<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/../api/laundry_lib.php';

function verify_sms(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

foreach (['0712345678', '712345678', '+255 712 345 678', '255712345678'] as $number) {
    verify_sms(laundry_sms_phone($number) === '255712345678', 'Phone normalization failed.');
}
foreach (['', '0701', '+2556123', '123456789', '0712345678,0711111111'] as $number) {
    verify_sms(laundry_sms_phone($number) === null, 'Invalid phone accepted.');
}
foreach ([0,2,3] as $stage) {
    $message = laundry_sms_message([
        'business_name'=>str_repeat('Laundry & Co ',20), 'currency'=>'TZS', 'id'=>PHP_INT_MAX,
        'due_date'=>'2028-03-01', 'pickup_time'=>'17:30:00', 'stage'=>$stage,
        'total'=>'9999999999.99', 'paid'=>'100',
    ]);
    verify_sms(strlen($message) <= 160 && str_contains($message, (string) PHP_INT_MAX), 'SMS too long or ticket omitted.');
}
$received = laundry_sms_message([
    'business_name'=>str_repeat('Laundry & Co ',20), 'currency'=>'TZS', 'id'=>PHP_INT_MAX, 'due_date'=>'2028-03-01',
    'pickup_time'=>'17:30:00', 'stage'=>0, 'total'=>'9999999999.99', 'paid'=>'100', 'public_token'=>'abcdefghjk',
]);
verify_sms(strlen($received) <= 160 && str_ends_with($received, 'https://app.zipoo.co.tz/t/abcdefghjk'), 'Status link missing or SMS too long.');
$success = ['success'=>true, 'data'=>['request_id'=>'abc','messages'=>[['status'=>'queued']]]];
verify_sms(laundry_sms_result(202,$success) === ['accepted','abc'], 'Queued response.');
verify_sms(laundry_sms_result(200,['success'=>false])[0] === 'rejected', 'Explicit rejection.');
verify_sms(laundry_sms_result(200,['success'=>true,'data'=>['failed'=>1]])[0] === 'rejected', 'Rejected recipient.');
verify_sms(laundry_sms_result(0,[])[0] === 'unknown', 'Timeout classification.');
verify_sms(laundry_sms_result(502,[])[0] === 'unknown', 'Gateway failure classification.');
echo "SMS formatting and gateway checks passed.\n";

// Optional integration run against a disposable local MariaDB instance. All sends use test doubles.
$port = (int) getenv('ZIPOO_TEST_MARIADB_PORT');
if (!$port) exit;
if ($port < 1024 || $port > 65535 || $port === 3306) throw new RuntimeException('Use a temporary test server.');
$pdo = new PDO("mysql:host=127.0.0.1;port=$port;charset=utf8mb4",'root','',[
    PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,
]);
$db = 'test_laundry_' . bin2hex(random_bytes(5));
$pdo->exec("CREATE DATABASE $db");
$pdo->exec("USE $db");
ensure_billing_tables($pdo);
laundry_schema($pdo);
$pdo->exec("CREATE TABLE tbl_businesses(id INT, business_name VARCHAR(190));
    INSERT INTO tbl_businesses VALUES(1,'Clean Works'),(2,'Other shop');
    CREATE TABLE tbl_users(id INT, full_name VARCHAR(50));
    INSERT INTO tbl_users VALUES(9,'Staff');
    INSERT INTO tbl_account_businesses(account_id,business_id) VALUES(51,1),(52,2);
    INSERT INTO tbl_account_sms_wallets(account_id,balance) VALUES(51,3),(52,11);
    INSERT INTO tbl_saas_settings(setting_group,setting_key,setting_value) VALUES('sms','api_key','dummy'),
        ('sms','api_url','https://example.invalid'),('sms','sender_id','TEST')");
$cash = ensure_default_account($pdo,1);
$sent = [];
$gateway = function ($config, $number, $message) use (&$sent, $pdo): array {
    $sent[] = [$config['sender'], $number, $message, $pdo->inTransaction()];
    return ['accepted','test-' . count($sent)];
};
$create = [
    'action'=>'create', 'key'=>bin2hex(random_bytes(12)), 'customer'=>'Sample', 'phone'=>'0712345678',
    'due'=>'2028-03-01', 'time'=>'17:30', 'amount'=>'500', 'account'=>$cash,
    'items'=>[['garment'=>'Shirt','service'=>'Wash','unit'=>'pc','price'=>'1500','qty'=>1]],
];
$id = laundry_ticket($pdo,1,9,$create,'TZS',$gateway);
laundry_ticket($pdo,1,9,$create,'TZS',$gateway);
verify_sms(count($sent)===1 && $sent[0][0]==='TEST' && $sent[0][1]==='255712345678'
    && !$sent[0][3] && str_contains($sent[0][2],'received') && str_contains($sent[0][2],'1,000'), 'Receipt or replay.');
$advance = ['action'=>'advance','id'=>$id];
foreach ([1,2] as $rev) {
    laundry_ticket($pdo,1,9,$advance+['revision'=>$rev, 'key'=>bin2hex(random_bytes(12))],'TZS',$gateway);
    verify_sms(count($sent)===$rev, 'Unexpected stage notification.');
}
verify_sms(str_contains($sent[1][2],'ready for collection'), 'Ready SMS missing.');
try {
    laundry_ticket($pdo,1,9,$advance+['revision'=>3,'key'=>bin2hex(random_bytes(12)),'collector'=>'Customer'],'TZS',$gateway);
    throw new RuntimeException('Unpaid collection allowed.');
} catch (DomainException $e) {
    $pdo->rollBack();
}
laundry_ticket($pdo,1,9,['action'=>'pay','account'=>$cash,'amount'=>'1000','id'=>$id,'revision'=>3,
    'key'=>bin2hex(random_bytes(12))],'TZS',$gateway);
laundry_ticket($pdo,1,9,$advance+['revision'=>4,'key'=>bin2hex(random_bytes(12)),'collector'=>'Customer'],'TZS',$gateway);
verify_sms(count($sent)===3 && str_contains($sent[2][2],'has been collected'), 'Collection SMS missing.');
verify_sms(laundry_sms_wallet($pdo,1)===0 && laundry_sms_wallet($pdo,2)===11, 'Vendor wallet mismatch.');
verify_sms(count(laundry_order($pdo,1,$id)['sms'])===3, 'Ticket history.');
$another = function (array $overrides = []) use ($pdo,$create,$gateway): array {
    $id = laundry_ticket($pdo,1,9,$overrides+['key'=>bin2hex(random_bytes(12))]+$create,'TZS',$gateway);
    return laundry_order($pdo,1,$id)['sms'][0];
};
$failed = $another();
verify_sms($failed['status']==='no_credit' && count($sent)===3, 'Empty wallet.');
$pdo->exec('UPDATE tbl_account_sms_wallets SET balance=1 WHERE account_id=51');
$job = (int) $failed['id'];
laundry_sms_dispatch($pdo,2,$job,1,$gateway);
verify_sms(count($sent)===3, 'Cross-tenant retry.');
laundry_sms_dispatch($pdo,1,$job,1,fn()=>['rejected','test-reject']);
verify_sms(laundry_sms_wallet($pdo,1)===1, 'Rejected message refund.');
laundry_sms_dispatch($pdo,1,$job,2,fn()=>throw new RuntimeException('Timeout'));
laundry_sms_dispatch($pdo,1,$job,3,$gateway);
verify_sms(count($sent)===3 && laundry_sms_wallet($pdo,1)===0, 'Unknown result should hold credit and block retry.');
laundry_sms_finish($pdo,$job,3,'rejected','',7);
try {
    laundry_sms_finish($pdo,$job,3,'rejected','',7);
    throw new RuntimeException('Double review accepted.');
} catch (DomainException $e) {}
verify_sms(laundry_sms_wallet($pdo,1)===1, 'Incorrect review credit.');
laundry_sms_dispatch($pdo,1,$job,3,$gateway);
laundry_sms_dispatch($pdo,1,$job,3,$gateway);
verify_sms(count($sent)===4 && laundry_sms_wallet($pdo,1)===0, 'Idempotent retry.');
verify_sms($another(['sms_enabled'=>false])['status']==='opted_out', 'Opt-out ignored.');
verify_sms($another(['phone'=>''])['status']==='no_phone', 'Missing phone.');
$pdo->exec('DELETE FROM tbl_saas_settings WHERE setting_group="sms"');
verify_sms($another()['status']==='no_gateway', 'Missing gateway.');
verify_sms((int) $pdo->query('SELECT SUM(sms_count) FROM tbl_account_sms_transactions WHERE account_id=51 AND business_id=1')->fetchColumn()===-4,
    'Wallet journal mismatch.');
echo "Laundry SMS integration passed. No live messages sent.\n";
