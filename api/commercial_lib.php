<?php
declare(strict_types=1);

function billing_vendor_enabled(?string $mode, bool $platformEnabled): bool
{
    return match ($mode) {
        'enabled' => true,
        'disabled' => false,
        default => $platformEnabled,
    };
}

// Read both settings together on vendor requests. Missing overrides follow the platform.
function billing_enforcement_paused(PDO $pdo, ?int $accountId = null): bool
{
    if ($accountId === null) {
        return saas_setting($pdo, 'billing', 'enforcement_enabled', '0') !== '1';
    }
    $stmt = $pdo->prepare('SELECT setting_group, setting_value FROM tbl_saas_settings
        WHERE (setting_group = "billing" AND setting_key = "enforcement_enabled")
           OR (setting_group = "billing_vendor" AND setting_key = ?)');
    $stmt->execute([(string) $accountId]);
    $settings = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
    return !billing_vendor_enabled($settings['billing_vendor'] ?? null, ($settings['billing'] ?? '0') === '1');
}

function billing_admin_hold(array $sub): bool
{
    return in_array($sub['account_status'], ['cancelled','suspended'], true)
        || $sub['status'] === 'cancelled'
        || ($sub['status'] === 'suspended' && empty($sub['billing_hold']));
}

// Prices are read as DECIMAL strings. Keep all arithmetic in hundredths of TZS.
function billing_cents(string $price): int
{
    if (!preg_match('/^\d{1,12}(?:\.\d{1,2})?$/D', $price)) {
        throw new DomainException('Use a non-negative price with at most two decimal places.');
    }
    [$whole, $fraction] = array_pad(explode('.', $price), 2, '');
    return (int) $whole * 100 + (int) str_pad($fraction, 2, '0');
}

function billing_money(int $cents): string
{
    return sprintf('%d.%02d', intdiv($cents, 100), $cents % 100);
}

function billing_business_rows(PDO $pdo, ?int $accountId = null): PDOStatement
{
    $stmt = $pdo->prepare('SELECT ab.account_id, b.id, b.business_name, m.enabled,
        (SELECT COUNT(*) FROM tbl_users u WHERE u.business_id = b.id AND u.id <> b.owner_user_id) AS staff
        FROM tbl_account_businesses ab JOIN tbl_businesses b ON b.id = ab.business_id
        LEFT JOIN tbl_business_modules m ON m.business_id = b.id
        ' . ($accountId === null ? '' : 'WHERE ab.account_id = ?') . ' ORDER BY ab.account_id, b.id');
    $stmt->execute($accountId === null ? [] : [$accountId]);
    return $stmt;
}

function billing_usage(PDO $pdo, int $accountId): array
{
    return billing_usage_from_rows(billing_business_rows($pdo, $accountId),
        module_catalog($pdo, $accountId), account_module_access($pdo, $accountId));
}

function billing_usage_from_rows(iterable $rows, array $catalog, array $access): array
{
    $lines = [];
    $total = $businesses = 0;
    $users = 1; // One owner across the account, plus registered staff.
    foreach ($rows as $business) {
        ++$businesses;
        $users += (int) $business['staff'];
        foreach (effective_modules(decoded_modules($business['enabled']), $access) as $key) {
            $module = $catalog[$key];
            $total += billing_cents($module['monthly_price']);
            $lines[] = [
                'business_id' => (int) $business['id'], 'business' => $business['business_name'],
                'key' => $key, 'label' => $module['label'], 'price' => $module['monthly_price'],
            ];
        }
    }
    return ['businesses' => $businesses, 'users' => $users, 'modules' => $lines, 'module_total' => billing_money($total)];
}

function billing_quote(array $usage, array $plan): array
{
    $extraBusinesses = max(0, $usage['businesses'] - max(1, (int) $plan['business_limit']));
    $extraUsers = max(0, $usage['users'] - max(1, (int) $plan['user_limit']));
    $businessFee = $extraBusinesses * billing_cents($plan['extra_business_price']);
    $userFee = $extraUsers * billing_cents($plan['extra_user_price']);
    $total = billing_cents($plan['monthly_price']) + billing_cents($usage['module_total']) + $businessFee + $userFee;
    if ($total > 99999999999999) throw new DomainException('Monthly total exceeds the supported invoice amount.');
    return $usage + [
        'plan' => $plan['plan_name'], 'base' => $plan['monthly_price'],
        'extra_businesses' => $extraBusinesses, 'business_fee' => billing_money($businessFee),
        'extra_users' => $extraUsers, 'user_fee' => billing_money($userFee),
        'included_sms' => (int) $plan['included_sms'], 'total' => billing_money($total),
    ];
}

function billing_expected_account(array $account): bool
{
    return $account['billing_enabled'] && !$account['administrative_hold']
        && in_array($account['subscription_status'], ['active', 'grace'], true);
}

function billing_monthly_revenue(array $accounts): array
{
    $empty = ['vendors' => 0, 'modules' => array_fill_keys(array_keys(BUSINESS_MODULES), 0),
        'base' => 0, 'business_fee' => 0, 'user_fee' => 0, 'total' => 0];
    $summary = ['all' => $empty, 'expected' => $empty, 'unavailable' => 0];
    foreach ($accounts as $account) {
        $quote = $account['monthly_quote'];
        if (!$quote) {
            ++$summary['unavailable'];
            continue;
        }
        $groups = ['all'];
        if (billing_expected_account($account)) {
            $groups[] = 'expected';
        }
        foreach ($groups as $group) {
            ++$summary[$group]['vendors'];
            foreach (['base', 'business_fee', 'user_fee', 'total'] as $key) {
                $summary[$group][$key] += billing_cents($quote[$key]);
            }
            foreach ($quote['modules'] as $line) {
                $summary[$group]['modules'][$line['key']] += billing_cents($line['price']);
            }
        }
    }
    foreach (['all', 'expected'] as $group) {
        foreach (['base', 'business_fee', 'user_fee', 'total'] as $key) {
            $summary[$group][$key] = billing_money($summary[$group][$key]);
        }
        $summary[$group]['modules'] = array_map('billing_money', $summary[$group]['modules']);
    }
    return $summary;
}

function billing_insert_invoice(PDO $pdo, array $sub, array $plan, array $quote, string $due): void
{
    if (!$quote['businesses']) throw new DomainException('No businesses are linked to this account.');
    $pdo->prepare('INSERT INTO tbl_account_subscription_invoices
        (account_id, subscription_id, plan_id, invoice_number, amount, businesses_count,
         extra_businesses_count, status, due_date, price_snapshot)
        VALUES (?, ?, ?, ?, ?, ?, ?, "pending_payment", ?, ?)')->execute([
            $sub['account_id'], $sub['id'], $plan['id'], billing_generate_invoice_number((int) $sub['account_id']),
            $quote['total'], $quote['businesses'], $quote['extra_businesses'], $due,
            json_encode($quote, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
        ]);
}

function billing_issue_current_plan(PDO $pdo, int $accountId, ?int $planId = null, ?string $expected = null): void
{
    billing_lock_for_issue($pdo, $accountId);
    $stmt = $pdo->prepare('SELECT s.*, CURDATE() AS today FROM tbl_account_subscriptions s
        JOIN tbl_billing_accounts a ON a.id = s.account_id
        WHERE s.account_id = ? AND a.status IN ("active","grace") AND (s.status IN ("trial","active","grace") OR s.billing_hold = 1)');
    $stmt->execute([$accountId]);
    $sub = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$sub) throw new DomainException('This account requires administrator assistance.');
    $stmt = $pdo->prepare('SELECT * FROM tbl_saas_plans WHERE id = ? AND status = "active"');
    $stmt->execute([$planId ?? $sub['plan_id']]);
    $plan = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$plan) throw new DomainException('Select an active plan.');
    $quote = billing_quote(billing_usage($pdo, $accountId), $plan);
    if ($expected !== null && billing_cents($expected) !== billing_cents($quote['total'])) {
        throw new DomainException('The price has changed. Reload billing to review your new total.');
    }
    if (billing_cents($quote['total']) === 0) {
        throw new DomainException('No payment is needed for a free plan. Contact support to change to a free plan.');
    }
    billing_insert_invoice($pdo, $sub, $plan, $quote, $sub['today']);
    $pdo->commit();
}

// Called by the daily job and on live vendor requests. The same row lock protects
// invoice creation, suspension and renewal. Never clear an administrative hold.
function billing_process_due(PDO $pdo, int $accountId, bool $apply = true): array
{
    if ($apply) $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT s.*, CURDATE() AS today, a.status AS account_status,
            DATE_ADD(s.next_due_date, INTERVAL 7 DAY) AS deadline
            FROM tbl_account_subscriptions s JOIN tbl_billing_accounts a ON a.id = s.account_id
            WHERE s.account_id = ?' . ($apply ? ' FOR UPDATE' : ''));
        $stmt->execute([$accountId]);
        $sub = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$sub || billing_admin_hold($sub)) {
            $result = ['state' => 'administrative hold', 'blocked' => true];
        } elseif ($apply && billing_enforcement_paused($pdo, $accountId)) {
            $result = ['state' => 'billing paused', 'blocked' => false];
        } elseif (!$sub['next_due_date'] || $sub['next_due_date'] > $sub['today']) {
            $result = ['state' => 'current', 'blocked' => false];
        } else {
            $stmt = $pdo->prepare('SELECT MAX(amount) FROM tbl_account_subscription_invoices
                WHERE account_id = ? AND status IN ("pending_payment","pending_review")');
            $stmt->execute([$accountId]);
            $open = $stmt->fetchColumn();
            $issued = false;
            if ($open === null || billing_cents((string) $open) === 0) {
                if ($apply && $open !== null) {
                    $pdo->prepare('UPDATE tbl_account_subscription_invoices SET status = "cancelled"
                        WHERE account_id = ? AND amount = 0 AND status IN ("pending_payment","pending_review")')
                        ->execute([$accountId]);
                }
                // Inactive plans remain billable for existing subscribers only.
                $stmt = $pdo->prepare('SELECT * FROM tbl_saas_plans WHERE id = ?');
                $stmt->execute([$sub['plan_id']]);
                $plan = $stmt->fetch(PDO::FETCH_ASSOC);
                if (!$plan) throw new DomainException('Missing subscription plan.');
                $quote = billing_quote(billing_usage($pdo, $accountId), $plan);
                if (!$quote['businesses']) throw new DomainException('No linked businesses.');
                $open = $quote['total'];
                if (billing_cents($open) > 0) {
                    $issued = true;
                    if ($apply) billing_insert_invoice($pdo, $sub, $plan, $quote, $sub['next_due_date']);
                }
            }
            $charge = billing_cents((string) $open) > 0;
            $hold = $charge && $sub['today'] > $sub['deadline'];
            $status = $hold ? 'suspended' : ($charge && $sub['today'] > $sub['next_due_date'] ? 'grace' :
                ($sub['status'] === 'trial' && $charge ? 'trial' : 'active'));
            if ($apply && !$charge) {
                // Roll a free period forward once. A later price increase must not
                // create arrears for months already provided at zero cost.
                billing_renew($pdo, [
                    'account_id' => $accountId, 'plan_id' => $sub['plan_id'],
                    'businesses_count' => $quote['businesses'],
                ]);
            } elseif ($apply && ($sub['status'] !== $status || $sub['grace_until'] !== $sub['deadline'] || (bool) $sub['billing_hold'] !== $hold)) {
                $pdo->prepare('UPDATE tbl_account_subscriptions SET status = ?, billing_hold = ?, grace_until = ? WHERE id = ?')
                    ->execute([$status, (int) $hold, $sub['deadline'], $sub['id']]);
            }
            $result = ['state' => $charge ? $status : 'free', 'blocked' => $hold,
                'invoice_amount' => $issued ? $open : null];
        }
        if ($apply) $pdo->commit();
        return $result;
    } catch (Throwable $e) {
        if ($apply && $pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

function billing_credit_included_sms(PDO $pdo, array $invoice): void
{
    $quote = json_decode($invoice['price_snapshot'] ?? '', true);
    $count = (int) ($quote['included_sms'] ?? 0);
    if (!$count) return;
    billing_credit_sms($pdo, (int) $invoice['account_id'], $count, $invoice['invoice_number']);
}

function billing_credit_sms(PDO $pdo, int $accountId, int $count, string $reference): void
{
    $pdo->prepare('INSERT INTO tbl_account_sms_wallets (account_id, balance) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE balance = balance + VALUES(balance)')->execute([$accountId, $count]);
    $pdo->prepare('INSERT INTO tbl_account_sms_transactions (account_id, type, sms_count, balance_after, reference)
        SELECT account_id, "purchase", ?, balance, ? FROM tbl_account_sms_wallets WHERE account_id = ?')
        ->execute([$count, $reference, $accountId]);
}
