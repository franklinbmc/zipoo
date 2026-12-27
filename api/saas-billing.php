<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/billing_lib.php';
require_once __DIR__ . '/revenue_lib.php';
require_once __DIR__ . '/laundry_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if (empty($_SESSION['saas_admin_id'])) {
    respond(401, ['ok' => false, 'message' => 'Admin login required.']);
}

function load_billing_admin(PDO $pdo): array
{
    $current = $pdo->query('SELECT DATE_FORMAT(CURDATE(), "%Y-%m")')->fetchColumn();
    $month = $_GET['month'] ?? $current;
    $accounts = $pdo->query(
        'SELECT a.*, u.full_name AS owner_name, u.phone AS owner_phone,
                s.status AS subscription_status, s.billing_hold, s.grace_until, s.next_due_date, p.plan_name,
                s.plan_id, COALESCE(w.balance, 0) AS sms_balance,
                (SELECT COUNT(*) FROM tbl_account_businesses ab WHERE ab.account_id = a.id) AS business_count,
                (SELECT COUNT(*) FROM tbl_account_subscription_invoices i WHERE i.account_id = a.id AND i.status IN ("pending_payment","pending_review")) AS open_invoices
         FROM tbl_billing_accounts a
         LEFT JOIN tbl_users u ON u.id = a.owner_user_id
         LEFT JOIN tbl_account_subscriptions s ON s.account_id = a.id
         LEFT JOIN tbl_saas_plans p ON p.id = s.plan_id
         LEFT JOIN tbl_account_sms_wallets w ON w.account_id = a.id
         ORDER BY a.id DESC'
    )->fetchAll(PDO::FETCH_ASSOC);

    $platformEnabled = !billing_enforcement_paused($pdo);
    $overrides = $pdo->query('SELECT setting_key, setting_value FROM tbl_saas_settings
        WHERE setting_group = "billing_vendor"')->fetchAll(PDO::FETCH_KEY_PAIR);
    $customPrices = [];
    foreach ($pdo->query('SELECT account_id, module_key, monthly_price FROM tbl_account_module_prices') as $price) {
        if (isset(BUSINESS_MODULES[$price['module_key']])) {
            $customPrices[$price['account_id']][$price['module_key']] = $price['monthly_price'];
        }
    }
    $moduleAccess = [];
    foreach ($pdo->query('SELECT account_id, module_key, access_mode FROM tbl_account_module_access') as $rule) {
        if (isset(BUSINESS_MODULES[$rule['module_key']])) {
            $moduleAccess[$rule['account_id']][$rule['module_key']] = $rule['access_mode'];
        }
    }
    $plans = array_column($pdo->query('SELECT * FROM tbl_saas_plans')->fetchAll(PDO::FETCH_ASSOC), null, 'id');
    $catalog = module_catalog($pdo);
    $businesses = $ownerCounts = [];
    foreach (billing_business_rows($pdo) as $business) {
        $id = $business['account_id'];
        $businesses[$id][] = $business;
        foreach (decoded_modules($business['enabled']) as $key) {
            $ownerCounts[$id][$key] = ($ownerCounts[$id][$key] ?? 0) + 1;
        }
    }
    foreach ($accounts as &$account) {
        $account['module_access'] = $moduleAccess[$account['id']] ?? [];
        $account['owner_module_counts'] = $ownerCounts[$account['id']] ?? [];
        $account['module_prices'] = $customPrices[$account['id']] ?? [];
        $rates = $catalog;
        foreach ($account['module_prices'] as $key => $price) {
            $rates[$key]['monthly_price'] = $price;
        }
        $account['monthly_quote'] = null;
        $plan = $plans[$account['plan_id']] ?? null;
        if ($plan && isset($businesses[$account['id']])) {
            try {
                $usage = billing_usage_from_rows($businesses[$account['id']], $rates, $account['module_access']);
                $account['monthly_quote'] = billing_quote($usage, $plan);
            } catch (DomainException $e) {
                $account['quote_error'] = $e->getMessage();
            }
        }
        $account['billing_mode'] = $overrides[$account['id']] ?? 'inherit';
        $account['billing_enabled'] = billing_vendor_enabled($account['billing_mode'], $platformEnabled);
        $account['administrative_hold'] = billing_admin_hold([
            'account_status' => $account['status'], 'status' => $account['subscription_status'],
            'billing_hold' => $account['billing_hold'],
        ]);
    }
    unset($account);

    $transactions = $pdo->query(
        'SELECT * FROM tbl_lipa_transactions ORDER BY id DESC LIMIT 100'
    )->fetchAll(PDO::FETCH_ASSOC);

    $invoices = $pdo->query(
        'SELECT i.*, a.account_name, u.full_name AS owner_name, u.phone AS owner_phone
         FROM tbl_account_subscription_invoices i
         LEFT JOIN tbl_billing_accounts a ON a.id = i.account_id
         LEFT JOIN tbl_users u ON u.id = a.owner_user_id
         ORDER BY i.id DESC LIMIT 100'
    )->fetchAll(PDO::FETCH_ASSOC);

    $settings = [];
    $stmt = $pdo->prepare('SELECT setting_key, setting_value FROM tbl_saas_settings WHERE setting_group = "lipa"');
    $stmt->execute();
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }

    $devices = $pdo->query(
        'SELECT id, uuid AS device_uuid, name AS device_name, status, last_seen_at, created_at
         FROM tbl_lipa_devices
         ORDER BY id DESC'
    )->fetchAll(PDO::FETCH_ASSOC);

    return [
        'enforcement_enabled' => $platformEnabled,
        'enforcement_token' => $_SESSION['enforcement_token'] ??= bin2hex(random_bytes(24)),
        'sms_review_token' => $_SESSION['sms_review_token'] ??= bin2hex(random_bytes(24)),
        'sms_review' => $pdo->query('SELECT n.id,n.order_id,n.updated_at,n.attempts,n.recipient,n.provider_id,n.milestone,b.business_name
            FROM tbl_laundry_sms n LEFT JOIN tbl_businesses b ON b.id=n.business_id
            WHERE n.status="unknown" OR (n.status="sending" AND n.updated_at < NOW() - INTERVAL 5 MINUTE)
            ORDER BY n.id LIMIT 100')->fetchAll(PDO::FETCH_ASSOC),
        'accounts' => $accounts,
        'monthly_revenue' => billing_monthly_revenue($accounts),
        'collections' => revenue_report($pdo, $accounts, $month, $current),
        'modules' => $catalog,
        'invoices' => $invoices,
        'sms_orders' => $pdo->query('SELECT o.*, a.account_name, u.full_name AS owner_name
            FROM tbl_sms_orders o LEFT JOIN tbl_billing_accounts a ON a.id = o.account_id
            LEFT JOIN tbl_users u ON u.id = a.owner_user_id
            ORDER BY o.status IN ("pending_payment","pending_review") DESC, o.id DESC LIMIT 100')->fetchAll(PDO::FETCH_ASSOC),
        'sms_bundles' => $pdo->query('SELECT name, sms_count, price FROM tbl_sms_bundles WHERE status = "active" ORDER BY price, sms_count')->fetchAll(PDO::FETCH_ASSOC),
        'lipa_transactions' => $transactions,
        'lipa_settings' => $settings,
        'lipa_devices' => $devices,
    ];
}

function begin_vendor_module_update(PDO $pdo, int $accountId, array $values): void
{
    if (array_diff_key(BUSINESS_MODULES, $values) || array_diff_key($values, BUSINESS_MODULES)) {
        throw new DomainException('Refresh Billing to review all available modules.');
    }
    $pdo->beginTransaction();
    $lock = $pdo->prepare('SELECT id FROM tbl_billing_accounts WHERE id = ? FOR UPDATE');
    $lock->execute([$accountId]);
    if (!$lock->fetchColumn()) throw new DomainException('Billing account not found.');
}

function save_vendor_module_access(PDO $pdo, int $accountId, int $adminId, array $access, array $previous): void
{
    begin_vendor_module_update($pdo, $accountId, $access);
    $current = account_module_access($pdo, $accountId);
    $remove = $pdo->prepare('DELETE FROM tbl_account_module_access WHERE account_id = ? AND module_key = ?');
    $save = $pdo->prepare('INSERT INTO tbl_account_module_access (account_id, module_key, access_mode, updated_by)
        VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE access_mode = VALUES(access_mode), updated_by = VALUES(updated_by)');
    foreach ($access as $key => $mode) {
        $old = $current[$key] ?? 'inherit';
        if (($previous[$key] ?? null) !== $old) {
            throw new DomainException('Module access changed. Refresh Billing and review the latest settings.');
        }
        if (!in_array($mode, ['enabled', 'disabled', 'inherit'], true)) {
            throw new DomainException('Choose a valid access setting for each module.');
        }
        if ($mode === $old) continue;
        if ($mode === 'inherit') {
            $remove->execute([$accountId, $key]);
        } else {
            $save->execute([$accountId, $key, $mode, $adminId]);
        }
    }
    $pdo->commit();
}

function save_vendor_module_prices(PDO $pdo, int $accountId, int $adminId, array $prices, array $previous): void
{
    begin_vendor_module_update($pdo, $accountId, $prices);
    $current = account_module_prices($pdo, $accountId);
    $remove = $pdo->prepare('DELETE FROM tbl_account_module_prices WHERE account_id = ? AND module_key = ?');
    $save = $pdo->prepare('INSERT INTO tbl_account_module_prices (account_id, module_key, monthly_price, updated_by)
        VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE monthly_price = VALUES(monthly_price), updated_by = VALUES(updated_by)');
    foreach ($prices as $key => $price) {
        if (($previous[$key] ?? null) !== ($current[$key] ?? '')) {
            throw new DomainException('These prices changed since you opened Billing. Refresh and review them before saving.');
        }
        if (!is_string($price)) throw new DomainException('Enter a valid monthly price.');
        $value = trim($price);
        $amount = $value === '' ? null : billing_money(billing_cents($value));
        if ($amount === ($current[$key] ?? null)) continue;
        if ($amount === null) {
            $remove->execute([$accountId, $key]);
        } else {
            $save->execute([$accountId, $key, $amount, $adminId]);
        }
    }
    $pdo->commit();
}

function save_lipa_setting(PDO $pdo, string $key, string $value): void
{
    $stmt = $pdo->prepare(
        'INSERT INTO tbl_saas_settings (setting_group, setting_key, setting_value, updated_at)
         VALUES ("lipa", :setting_key, :setting_value, NOW())
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()'
    );
    $stmt->execute([':setting_key' => $key, ':setting_value' => $value]);
}

// Each row keeps its image unless a new one is uploaded or the admin removes it.
function parse_lipa_numbers(array $rows, array $files): string
{
    $allowed = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];
    $numbers = $uploads = [];
    // Check every row before writing any file, so a rejected save leaves nothing behind.
    foreach ($rows as $index => $row) {
        $text = static fn (string $key): string => is_string($row[$key] ?? null) ? trim($row[$key]) : '';
        $error = $files['error'][$index] ?? UPLOAD_ERR_NO_FILE;
        if ($text('network') === '' && $text('number') === '' && $error === UPLOAD_ERR_NO_FILE) continue;
        if ($text('network') === '' || $text('number') === '') {
            throw new DomainException('Give each Lipa number a network and a number.');
        }
        if ($error !== UPLOAD_ERR_NO_FILE) {
            $tmp = $files['tmp_name'][$index] ?? '';
            if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($tmp) || filesize($tmp) > 2 * 1024 * 1024) {
                throw new DomainException('Each Lipa image must be 2 MB or smaller.');
            }
            $mime = mime_content_type($tmp);
            if (!isset($allowed[$mime]) || !getimagesize($tmp)) {
                throw new DomainException('Only PNG, JPG and WEBP images are allowed.');
            }
            $uploads[count($numbers)] = [$tmp, $allowed[$mime]];
        }
        $numbers[] = [
            'network' => $text('network'), 'number' => $text('number'), 'name' => $text('name'),
            'qr_url' => empty($row['remove']) ? $text('qr_url') : '',
        ];
    }
    $directory = dirname(__DIR__) . '/uploads/platform';
    if ($uploads && !is_dir($directory)) mkdir($directory, 0775, true);
    foreach ($uploads as $position => [$tmp, $extension]) {
        $name = 'lipa-' . bin2hex(random_bytes(8)) . '.' . $extension;
        if (!move_uploaded_file($tmp, "$directory/$name")) throw new RuntimeException('Unable to save the Lipa image.');
        $numbers[$position]['qr_url'] = '/uploads/platform/' . $name;
    }
    return json_encode($numbers, JSON_UNESCAPED_SLASHES);
}

try {
    $pdo = db();
    if (isset($_GET['month']) && (!is_string($_GET['month']) || !preg_match('/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/D', $_GET['month'])
        || $_GET['month'] > $pdo->query('SELECT DATE_FORMAT(CURDATE(), "%Y-%m")')->fetchColumn())) {
        respond(422, ['ok'=>false, 'message'=>'Choose a valid current or previous month.']);
    }
    ensure_billing_tables($pdo);
    laundry_sms_schema($pdo);

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        respond(200, ['ok' => true] + load_billing_admin($pdo));
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
    }

    $action = trim((string) ($_POST['action'] ?? ''));
    if (in_array($action, ['set_billing_enforcement', 'set_vendor_billing', 'save_vendor_module_prices', 'save_vendor_module_access'], true)) {
        if (empty($_SESSION['enforcement_token']) || !hash_equals($_SESSION['enforcement_token'], (string) ($_POST['token'] ?? ''))) {
            respond(403, ['ok' => false, 'message' => 'Refresh Billing and try again.']);
        }
    }
    if ($action === 'save_vendor_module_access') {
        $accountId = filter_var($_POST['account_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (!$accountId || !is_array($_POST['access'] ?? null) || !is_array($_POST['previous'] ?? null)) {
            respond(422, ['ok' => false, 'message' => 'Select a vendor and review module access.']);
        }
        save_vendor_module_access($pdo, $accountId, (int) $_SESSION['saas_admin_id'], $_POST['access'], $_POST['previous']);
        respond(200, ['ok' => true, 'message' => 'Module access saved for all linked businesses.'] + load_billing_admin($pdo));
    }
    if ($action === 'save_vendor_module_prices') {
        $accountId = filter_var($_POST['account_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (!$accountId || !is_array($_POST['prices'] ?? null) || !is_array($_POST['previous'] ?? null)) {
            respond(422, ['ok' => false, 'message' => 'Select a vendor and review the module prices.']);
        }
        save_vendor_module_prices($pdo, $accountId, (int) $_SESSION['saas_admin_id'], $_POST['prices'], $_POST['previous']);
        respond(200, ['ok' => true, 'message' => 'Module prices saved for future invoices.'] + load_billing_admin($pdo));
    }
    if ($action === 'set_vendor_billing') {
        $accountId = filter_var($_POST['account_id'] ?? '', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $mode = $_POST['mode'] ?? '';
        if (!$accountId || !in_array($mode, ['inherit', 'enabled', 'disabled'], true)) {
            respond(422, ['ok' => false, 'message' => 'Choose a vendor and a valid billing setting.']);
        }
        $account = $pdo->prepare('SELECT id FROM tbl_billing_accounts WHERE id = ?');
        $account->execute([$accountId]);
        if (!$account->fetchColumn()) {
            respond(404, ['ok' => false, 'message' => 'Billing account not found.']);
        }
        if ($mode === 'inherit') {
            $pdo->prepare('DELETE FROM tbl_saas_settings WHERE setting_group = "billing_vendor" AND setting_key = ?')
                ->execute([(string) $accountId]);
        } else {
            $pdo->prepare('INSERT INTO tbl_saas_settings (setting_group, setting_key, setting_value)
                VALUES ("billing_vendor", ?, ?)
                ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=NOW()')
                ->execute([(string) $accountId, $mode]);
        }
        respond(200, ['ok' => true, 'message' => 'Vendor billing setting saved.'] + load_billing_admin($pdo));
    }
    if ($action === 'set_billing_enforcement') {
        $enabled = $_POST['enabled'] ?? '';
        if (!in_array($enabled, ['0', '1'], true)) {
            respond(422, ['ok' => false, 'message' => 'Select a valid billing setting.']);
        }
        $pdo->prepare('INSERT INTO tbl_saas_settings (setting_group, setting_key, setting_value)
            VALUES ("billing", "enforcement_enabled", ?)
            ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=NOW()')->execute([$enabled]);
        respond(200, ['ok' => true, 'message' => $enabled === '1'
            ? 'Automatic billing enabled for vendors following the platform setting.'
            : 'Automatic billing paused for vendors following the platform setting.'] + load_billing_admin($pdo));
    }
    if ($action === 'review_laundry_sms') {
        $decision = $_POST['decision'] ?? '';
        if (empty($_SESSION['sms_review_token']) || !hash_equals($_SESSION['sms_review_token'], (string) ($_POST['token'] ?? ''))
            || !in_array($decision, ['accepted','rejected'], true)) {
            respond(403, ['ok'=>false, 'message'=>'Refresh Billing and confirm the gateway result.']);
        }
        laundry_sms_finish($pdo,(int) ($_POST['sms_id'] ?? 0),(int) ($_POST['attempts'] ?? 0),
            $decision,'',(int) $_SESSION['saas_admin_id']);
        respond(200, ['ok'=>true,'message'=>'SMS review saved.'] + load_billing_admin($pdo));
    }
    if ($action === 'create_invoice') {
        $accountId = (int) ($_POST['account_id'] ?? 0);
        if ($accountId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Choose an account.']);
        }
        $exists = $pdo->prepare('SELECT id FROM tbl_billing_accounts WHERE id = ?');
        $exists->execute([$accountId]);
        if (!$exists->fetchColumn()) throw new DomainException('Billing account not found.');
        ensure_account_subscription($pdo, $accountId);
        billing_issue_current_plan($pdo, $accountId);
        respond(201, ['ok' => true, 'message' => 'Invoice created.'] + load_billing_admin($pdo));
    }

    if ($action === 'confirm_invoice') {
        $invoiceId = (int) ($_POST['invoice_id'] ?? 0);
        if ($invoiceId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Choose an invoice.']);
        }
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT * FROM tbl_account_subscription_invoices WHERE id = :id FOR UPDATE');
        $stmt->execute([':id' => $invoiceId]);
        $invoice = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$invoice || !in_array($invoice['status'], ['pending_payment','pending_review'], true)) {
            throw new DomainException('Only an open invoice can be changed.');
        }
        $pdo->prepare('UPDATE tbl_account_subscription_invoices SET status = "paid", paid_at = NOW(), updated_at = NOW() WHERE id = :id')
            ->execute([':id' => $invoiceId]);
        $pdo->prepare(
            'INSERT INTO tbl_account_payments (account_id, invoice_id, amount, currency, payment_method, reference, status, received_at, recorded_by)
             VALUES (:aid, :iid, :amount, :currency, COALESCE(:method, "manual"), :ref, "confirmed", NOW(), :admin)'
        )->execute([
            ':aid' => $invoice['account_id'],
            ':iid' => $invoiceId,
            ':amount' => $invoice['amount'],
            ':currency' => $invoice['currency'],
            ':method' => $invoice['payment_method'] ?: 'manual',
            ':ref' => $invoice['payment_reference'],
            ':admin' => (int) $_SESSION['saas_admin_id'],
        ]);
        if ($invoice['payment_reference']) {
            $check = $pdo->prepare('SELECT id FROM tbl_account_subscription_invoices WHERE payment_reference = ? AND status = "paid" AND id <> ? FOR UPDATE');
            $check->execute([$invoice['payment_reference'], $invoiceId]);
            if ($check->fetchColumn()) throw new DomainException('Reference already paid.');
            $pdo->prepare('UPDATE tbl_lipa_transactions SET status = "matched", invoice_id = ?, matched_at = NOW() WHERE reference = ? AND status IN ("review","unmatched")')
                ->execute([$invoiceId, $invoice['payment_reference']]);
        }
        billing_renew($pdo, $invoice);
        $pdo->commit();
        respond(200, ['ok' => true, 'message' => 'Invoice confirmed.'] + load_billing_admin($pdo));
    }

    if ($action === 'delete_invoice') {
        $invoiceId = (int) ($_POST['invoice_id'] ?? 0);
        if ($invoiceId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Choose an invoice.']);
        }
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT * FROM tbl_account_subscription_invoices WHERE id = :id FOR UPDATE');
        $stmt->execute([':id' => $invoiceId]);
        $invoice = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$invoice || !in_array($invoice['status'], ['pending_payment','pending_review'], true)) {
            throw new DomainException('Only an open invoice can be changed.');
        }
        $pdo->prepare('UPDATE tbl_lipa_transactions SET invoice_id = NULL WHERE invoice_id = ? AND status = "review"')->execute([$invoiceId]);
        $pdo->prepare('DELETE FROM tbl_billing_claims WHERE invoice_id = ?')->execute([$invoiceId]);
        $pdo->prepare('UPDATE tbl_account_subscription_invoices SET status = "cancelled" WHERE id = ?')->execute([$invoiceId]);
        $pdo->commit();
        respond(200, ['ok' => true, 'message' => 'Invoice cancelled.'] + load_billing_admin($pdo));
    }

    if ($action === 'confirm_sms_order') {
        sms_order_confirm($pdo, (int) ($_POST['order_id'] ?? 0), (int) $_SESSION['saas_admin_id']);
        respond(200, ['ok' => true, 'message' => 'SMS added to the wallet.'] + load_billing_admin($pdo));
    }

    if ($action === 'cancel_sms_order') {
        sms_order_cancel($pdo, (int) ($_POST['order_id'] ?? 0));
        respond(200, ['ok' => true, 'message' => 'SMS order cancelled.'] + load_billing_admin($pdo));
    }

    if ($action === 'save_sms_bundles') {
        sms_bundles_save($pdo, (string) ($_POST['bundles'] ?? ''));
        respond(200, ['ok' => true, 'message' => 'SMS bundles saved.'] + load_billing_admin($pdo));
    }

    if ($action === 'adjust_sms') {
        $accountId = (int) ($_POST['account_id'] ?? 0);
        $count = (int) ($_POST['sms_count'] ?? 0);
        $reference = trim((string) ($_POST['reference'] ?? 'SaaS adjustment'));
        if ($accountId <= 0 || $count === 0) {
            respond(422, ['ok' => false, 'message' => 'Choose account and SMS count.']);
        }
        $pdo->prepare('INSERT INTO tbl_account_sms_wallets (account_id, balance) VALUES (:aid, 0) ON DUPLICATE KEY UPDATE balance = balance')
            ->execute([':aid' => $accountId]);
        $pdo->prepare('UPDATE tbl_account_sms_wallets SET balance = balance + :count WHERE account_id = :aid')
            ->execute([':count' => $count, ':aid' => $accountId]);
        $balanceStmt = $pdo->prepare('SELECT balance FROM tbl_account_sms_wallets WHERE account_id = :aid');
        $balanceStmt->execute([':aid' => $accountId]);
        $balance = (int) $balanceStmt->fetchColumn();
        $pdo->prepare('INSERT INTO tbl_account_sms_transactions (account_id, type, sms_count, balance_after, reference) VALUES (:aid, "adjustment", :count, :balance, :ref)')
            ->execute([':aid' => $accountId, ':count' => $count, ':balance' => $balance, ':ref' => $reference]);
        respond(200, ['ok' => true, 'message' => 'SMS wallet adjusted.'] + load_billing_admin($pdo));
    }

    if ($action === 'save_lipa_settings') {
        $numbers = parse_lipa_numbers(is_array($_POST['numbers'] ?? null) ? $_POST['numbers'] : [], $_FILES['qr'] ?? []);
        save_lipa_setting($pdo, 'lipa_payment_enabled', !empty($_POST['enabled']) ? '1' : '0');
        save_lipa_setting($pdo, 'lipa_auto_approve', !empty($_POST['auto_approve']) ? '1' : '0');
        save_lipa_setting($pdo, 'lipa_auto_approve_max', (string) max(0, (float) ($_POST['auto_approve_max'] ?? 0)));
        save_lipa_setting($pdo, 'lipa_allowed_senders', trim((string) ($_POST['allowed_senders'] ?? '')));
        save_lipa_setting($pdo, 'lipa_numbers', $numbers);
        respond(200, ['ok' => true, 'message' => 'Lipa settings saved.'] + load_billing_admin($pdo));
    }

    if ($action === 'create_lipa_device') {
        $name = trim((string) ($_POST['device_name'] ?? 'Lipa SMS device'));
        $uuid = bin2hex(random_bytes(16));
        $token = bin2hex(random_bytes(32));
        $pdo->prepare(
            'INSERT INTO tbl_lipa_devices (uuid, name, token_hash, status)
             VALUES (:uuid, :name, :token_hash, "active")'
        )->execute([
            ':uuid' => $uuid,
            ':name' => $name !== '' ? $name : 'Lipa SMS device',
            ':token_hash' => password_hash($token, PASSWORD_DEFAULT),
        ]);
        respond(201, ['ok' => true, 'message' => 'Device created. Copy this token now; it will not be shown again.', 'device_token' => $token] + load_billing_admin($pdo));
    }

    if ($action === 'revoke_lipa_device') {
        $deviceId = (int) ($_POST['device_id'] ?? 0);
        if ($deviceId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Choose a device.']);
        }
        $pdo->prepare('UPDATE tbl_lipa_devices SET status = "revoked", updated_at = NOW() WHERE id = :id')
            ->execute([':id' => $deviceId]);
        respond(200, ['ok' => true, 'message' => 'Device revoked.'] + load_billing_admin($pdo));
    }

    if ($action === 'ignore_lipa_transaction') {
        $transactionId = (int) ($_POST['transaction_id'] ?? 0);
        if ($transactionId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Choose a transaction.']);
        }
        $pdo->prepare('UPDATE tbl_lipa_transactions SET status = "ignored", note = COALESCE(NULLIF(note, ""), "Ignored by SaaS admin"), updated_at = NOW() WHERE id = :id AND status IN ("unmatched","review")')
            ->execute([':id' => $transactionId]);
        respond(200, ['ok' => true, 'message' => 'Transaction ignored.'] + load_billing_admin($pdo));
    }

    respond(400, ['ok' => false, 'message' => 'Unsupported billing action.']);
} catch (DomainException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(409, ['ok' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(500, ['ok' => false, 'message' => $e->getMessage()]);
}

