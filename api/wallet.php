<?php
declare(strict_types=1);
// A customer's wallet balance, and money added to it from the Customers screen.
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/wallet_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload + ['ok' => $status < 400]);
    exit;
}

try {
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'enabled' => $enabled, 'canLaundry' => $canLaundry, 'token' => $token] = module_context();
    if (!$owner && !$canLaundry && !in_array('sales.view', user_permissions_for_business($pdo, $bid, $uid), true)) {
        respond(403, ['message' => 'You are not allowed to handle customer money.']);
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && !$canLaundry) require_any_permission($pdo, $bid, $uid, 'sales.receive_payment');
    wallet_ready($pdo);
    $currency = wallet_currency($pdo, $bid);
    $data = $_SERVER['REQUEST_METHOD'] === 'POST' ? (json_decode((string) file_get_contents('php://input'), true) ?: []) : $_GET;
    $find = $pdo->prepare('SELECT id, full_name FROM tbl_customers WHERE business_id=? AND id=?');
    $find->execute([$bid, (int) ($data['customer_id'] ?? 0)]);
    $customer = $find->fetch(PDO::FETCH_ASSOC);
    if (!$customer) respond(404, ['message' => 'Customer not found.']);
    $id = (int) $customer['id'];

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!hash_equals($token, (string) ($data['token'] ?? ''))) respond(419, ['message' => 'Please refresh the page.']);
        if (!laundry_wallet_on($pdo, $bid)) throw new DomainException('The customer wallet is turned off.');
        $key = (string) ($data['key'] ?? '');
        if (!preg_match('/^[A-Za-z0-9-]{16,64}$/D', $key)) throw new DomainException('Please refresh the page.');
        $amount = laundry_number($data['amount'] ?? '', true);
        $pdo->beginTransaction();
        $pdo->prepare('SELECT id FROM tbl_customers WHERE id=? FOR UPDATE')->execute([$id]);
        $find = $pdo->prepare('SELECT 1 FROM tbl_laundry_wallet WHERE business_id=? AND request_key=?');
        $find->execute([$bid, $key]);
        if (!$find->fetchColumn()) {
            $find = $pdo->prepare('SELECT id FROM tbl_accounts WHERE business_id=? AND id=? AND status="active"');
            $find->execute([$bid, (int) ($data['account'] ?? 0)]);
            $account = (int) $find->fetchColumn();
            if (!$account) throw new DomainException('Select an active receiving account.');
            $txn = post_account_txn($pdo, $bid, $account, 'in', 'deposit', $amount / 100, 'WALLET', (string) $id,
                'Wallet deposit · ' . $customer['full_name'], $uid);
            laundry_wallet_add($pdo, $bid, $uid, $id, 0, $amount, $currency, 'Money added', $txn, $key);
            // The laundry's takings show this money only where the laundry is the whole business.
            if ($enabled !== ['laundry']) {
                $pdo->prepare('UPDATE tbl_laundry_wallet SET source="general" WHERE id=?')->execute([$pdo->lastInsertId()]);
            }
        }
        $pdo->commit();
    }

    ensure_default_account($pdo, $bid); // A new business has nowhere to receive into yet.
    $stmt = $pdo->prepare('SELECT id, name, type FROM tbl_accounts WHERE business_id=? AND status="active" ORDER BY is_default DESC, name');
    $stmt->execute([$bid]);
    respond(200, ['on' => laundry_wallet_on($pdo, $bid), 'currency' => $currency, 'token' => $token,
        'balance' => laundry_wallet_balance($pdo, $bid, $id, $currency) / 100, 'accounts' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (DomainException $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    respond(422, ['message' => $e->getMessage()]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('wallet: ' . $e->getMessage());
    respond(500, ['message' => 'Could not load the wallet.']);
}
