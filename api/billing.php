<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/billing_lib.php';


header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function require_user(): int
{
    $userId = (int) ($_SESSION['zipoo_user_id'] ?? 0);
    if ($userId <= 0) {
        respond(401, ['ok' => false, 'message' => 'Please login first.']);
    }
    return $userId;
}

function current_business_id(PDO $pdo, int $userId): int
{
    $businessId = (int) ($_SESSION['zipoo_business_id'] ?? 0);
    if ($businessId > 0) {
        return $businessId;
    }
    $stmt = $pdo->prepare('SELECT business_id FROM tbl_users WHERE id = :uid LIMIT 1');
    $stmt->execute([':uid' => $userId]);
    $businessId = (int) ($stmt->fetchColumn() ?: 0);
    if ($businessId > 0) {
        $_SESSION['zipoo_business_id'] = $businessId;
    }
    return $businessId;
}

function lipa_numbers(PDO $pdo): array
{
    $raw = saas_setting($pdo, 'lipa', 'lipa_numbers', '[]');
    $rows = json_decode($raw, true);
    if (!is_array($rows)) {
        $rows = [];
        foreach (preg_split('/\R/', $raw) ?: [] as $line) {
            $parts = array_map('trim', explode('|', $line));
            if (($parts[0] ?? '') !== '' || ($parts[1] ?? '') !== '') {
                $rows[] = ['network' => $parts[0] ?? '', 'number' => $parts[1] ?? '', 'name' => $parts[2] ?? ''];
            }
        }
    }
    return array_values(array_filter(array_map(static function ($row): array {
        return [
            'network' => trim((string) ($row['network'] ?? '')),
            'number' => trim((string) ($row['number'] ?? '')),
            'name' => trim((string) ($row['name'] ?? '')),
            'qr_url' => trim((string) ($row['qr_url'] ?? '')),
        ];
    }, $rows), static fn(array $row): bool => $row['network'] !== '' && $row['number'] !== ''));
}

function billing_payload(PDO $pdo, int $accountId): array
{
    $subStmt = $pdo->prepare(
        'SELECT s.*, a.status AS account_status, s.status AS billing_state, p.plan_name, p.monthly_price, p.business_limit, p.extra_business_price, p.user_limit, p.extra_user_price, p.included_sms
         FROM tbl_account_subscriptions s
         JOIN tbl_billing_accounts a ON a.id = s.account_id
         LEFT JOIN tbl_saas_plans p ON p.id = s.plan_id
         WHERE s.account_id = :aid
         LIMIT 1'
    );
    $subStmt->execute([':aid' => $accountId]);
    $subscription = $subStmt->fetch(PDO::FETCH_ASSOC) ?: [];
    if ($subscription && !billing_admin_hold($subscription) && billing_enforcement_paused($pdo, $accountId)) {
        $subscription['billing_state'] = 'billing paused';
    }

    $usage = billing_usage($pdo, $accountId);
    $quote = isset($subscription['plan_name']) ? billing_quote($usage, $subscription) : null;

    $invoiceStmt = $pdo->prepare(
        'SELECT * FROM tbl_account_subscription_invoices
         WHERE account_id = :aid
         ORDER BY status IN ("pending_payment","pending_review") DESC, id DESC'
    );
    $invoiceStmt->execute([':aid' => $accountId]);
    $invoices = $invoiceStmt->fetchAll(PDO::FETCH_ASSOC);

    $walletStmt = $pdo->prepare('SELECT balance FROM tbl_account_sms_wallets WHERE account_id = :aid LIMIT 1');
    $walletStmt->execute([':aid' => $accountId]);
    $smsBalance = (int) ($walletStmt->fetchColumn() ?: 0);

    $orderStmt = $pdo->prepare('SELECT * FROM tbl_sms_orders WHERE account_id = ?
        ORDER BY status IN ("pending_payment","pending_review") DESC, id DESC LIMIT 30');
    $orderStmt->execute([$accountId]);

    $bundles = $pdo->query('SELECT id, name, sms_count, price FROM tbl_sms_bundles WHERE status = "active" AND price > 0 ORDER BY price ASC, sms_count ASC')->fetchAll(PDO::FETCH_ASSOC);
    $plans = $pdo->query(
        'SELECT id, plan_name, monthly_price, user_limit, business_limit, extra_business_price, extra_user_price, included_sms, notes
         FROM tbl_saas_plans
         WHERE status = "active"
         ORDER BY monthly_price ASC, id ASC'
    )->fetchAll(PDO::FETCH_ASSOC);

    foreach ($plans as &$plan) {
        $plan['estimate'] = billing_quote($usage, $plan)['total'];
    }
    unset($plan);

    return [
        'quote' => $quote,
        'subscription' => $subscription,
        'plans' => $plans,
        'business_count' => $usage['businesses'],
        'paid_businesses_count' => $usage['businesses'],
        'included_businesses' => $subscription['business_limit'] ?? 0,
        'extra_businesses' => $quote['extra_businesses'] ?? 0,
        'estimated_monthly_total' => $quote['total'] ?? 0,
        'invoices' => $invoices,
        'sms_balance' => $smsBalance,
        'sms_bundles' => $bundles,
        'sms_orders' => $orderStmt->fetchAll(PDO::FETCH_ASSOC),
        'today' => $pdo->query('SELECT CURDATE()')->fetchColumn(),
        'lipa_enabled' => saas_setting($pdo, 'lipa', 'lipa_payment_enabled', '1') === '1',
        'lipa_numbers' => lipa_numbers($pdo),
    ];
}

try {
    $userId = require_user();
    $pdo = db();
    ensure_billing_tables($pdo);
    $businessId = current_business_id($pdo, $userId);
    if ($businessId <= 0) {
        respond(400, ['ok' => false, 'message' => 'No active business selected.']);
    }

    $accountId = ensure_business_account($pdo, $businessId);
    if ($accountId <= 0) {
        respond(400, ['ok' => false, 'message' => 'No billing account found.']);
    }

    $ownerStmt = $pdo->prepare('SELECT owner_user_id FROM tbl_billing_accounts WHERE id = :aid LIMIT 1');
    $ownerStmt->execute([':aid' => $accountId]);
    $ownerId = (int) ($ownerStmt->fetchColumn() ?: 0);
    if ($ownerId !== $userId) {
        respond(403, ['ok' => false, 'message' => 'Only the account owner can manage billing.']);
    }

    ensure_account_subscription($pdo, $accountId);
    billing_process_due($pdo, $accountId);
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        respond(200, ['ok' => true] + billing_payload($pdo, $accountId));
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
    }

    $action = trim((string) ($_POST['action'] ?? ''));
    if ($action === 'choose_plan') {
        $planId = (int) ($_POST['plan_id'] ?? 0);
        if ($planId <= 0) respond(422, ['ok' => false, 'message' => 'Choose an active plan.']);
        billing_issue_current_plan($pdo, $accountId, $planId, $_POST['expected_total'] ?? null);
        respond(200, ['ok' => true, 'message' => 'Invoice issued. Plan activates after payment.'] + billing_payload($pdo, $accountId));
    }

    $lipaEnabled = saas_setting($pdo, 'lipa', 'lipa_payment_enabled', '1') === '1';
    if ($action === 'buy_sms') {
        if (!$lipaEnabled) throw new DomainException('Lipa payments are not available now.');
        sms_order_create($pdo, $accountId, (int) ($_POST['bundle_id'] ?? 0), $_POST['expected_total'] ?? null);
        respond(200, ['ok' => true, 'message' => 'Order created. Pay it to receive your SMS.'] + billing_payload($pdo, $accountId));
    }

    if ($action === 'cancel_sms_order') {
        sms_order_cancel($pdo, (int) ($_POST['order_id'] ?? 0), $accountId);
        respond(200, ['ok' => true, 'message' => 'SMS order cancelled.'] + billing_payload($pdo, $accountId));
    }

    if ($action === 'submit_sms_reference') {
        $orderId = (int) ($_POST['order_id'] ?? 0);
        $reference = lipa_normalize_reference((string) ($_POST['reference'] ?? ''));
        if ($orderId <= 0 || $reference === '' || strlen($reference) > 80 || !$lipaEnabled) {
            throw new DomainException('Check the reference and Lipa payment availability.');
        }
        sms_order_submit_reference($pdo, $accountId, $orderId, $reference);
        $outcome = lipa_reconcile_reference($pdo, $reference);
        respond(200, ['ok' => true, 'message' => $outcome['message'], 'outcome' => $outcome] + billing_payload($pdo, $accountId));
    }

    if ($action === 'submit_lipa_reference') {
        $invoiceId = (int) ($_POST['invoice_id'] ?? 0);
        $reference = lipa_normalize_reference((string) ($_POST['reference'] ?? ''));
        if ($invoiceId <= 0 || $reference === '') {
            respond(422, ['ok' => false, 'message' => 'Choose an invoice and enter the payment reference.']);
        }
        if (strlen($reference) > 80 || saas_setting($pdo, 'lipa', 'lipa_payment_enabled', '1') !== '1') {
            throw new DomainException('Check the reference and Lipa payment availability.');
        }
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT * FROM tbl_account_subscription_invoices WHERE id = :id AND account_id = :aid FOR UPDATE');
        $stmt->execute([':id' => $invoiceId, ':aid' => $accountId]);
        $invoice = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$invoice || $invoice['status'] !== 'pending_payment' ||
            ($invoice['payment_reference'] && $invoice['payment_reference'] !== $reference)) {
            throw new DomainException('Invoice unavailable or reference already submitted.');
        }
        $check = $pdo->prepare('SELECT id FROM tbl_account_subscription_invoices WHERE payment_reference = ? AND id <> ? AND status <> "cancelled"');
        $check->execute([$reference, $invoiceId]);
        if ($check->fetchColumn()) throw new DomainException('Reference already claimed.');
        $check = $pdo->prepare('SELECT id FROM tbl_sms_orders WHERE payment_reference = ? AND status <> "cancelled"');
        $check->execute([$reference]);
        if ($check->fetchColumn()) throw new DomainException('Reference already claimed.');
        $pdo->prepare('INSERT INTO tbl_billing_claims VALUES (?, ?) ON DUPLICATE KEY UPDATE invoice_id = invoice_id')
            ->execute([$reference, $invoiceId]);
        $check = $pdo->prepare('SELECT invoice_id FROM tbl_billing_claims WHERE payment_reference = ? FOR UPDATE');
        $check->execute([$reference]);
        if ((int) $check->fetchColumn() !== $invoiceId) throw new DomainException('Reference already claimed.');
        $pdo->prepare('UPDATE tbl_account_subscription_invoices SET payment_method = "lipa_namba", payment_reference = :ref, status = "pending_payment", updated_at = NOW() WHERE id = :id AND account_id = :aid')
            ->execute([':ref' => $reference, ':id' => $invoiceId, ':aid' => $accountId]);
        $pdo->commit();
        $outcome = lipa_reconcile_reference($pdo, $reference);
        respond(200, ['ok' => true, 'message' => $outcome['message'], 'outcome' => $outcome] + billing_payload($pdo, $accountId));
    }

    respond(400, ['ok' => false, 'message' => 'Unsupported billing action.']);
} catch (DomainException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(409, ['ok' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(500, ['ok' => false, 'message' => $e->getMessage()]);
}

