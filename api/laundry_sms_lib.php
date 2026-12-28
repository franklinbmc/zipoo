<?php
declare(strict_types=1);

function laundry_sms_schema(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_laundry_sms (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        business_id BIGINT UNSIGNED NOT NULL, order_id BIGINT UNSIGNED NOT NULL,
        event_id BIGINT UNSIGNED NOT NULL, milestone TINYINT UNSIGNED NOT NULL,
        account_id BIGINT UNSIGNED NULL, recipient VARCHAR(20) NULL, message VARCHAR(160) NULL,
        status VARCHAR(20) NOT NULL DEFAULT "queued", attempts INT UNSIGNED NOT NULL DEFAULT 0,
        provider_id VARCHAR(190) NULL, reviewed_by BIGINT UNSIGNED NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY once_per_stage (business_id, order_id, milestone),
        UNIQUE KEY once_per_event (event_id), KEY review (status, updated_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
}

function laundry_sms_phone(string $phone): ?string
{
    $digits = preg_replace('/[\s()-]/', '', $phone);
    if (preg_match('/^(?:0|\+?255|00255)?([67]\d{8})$/D', $digits, $m)) return '255' . $m[1];
    if (preg_match('/^\+([1-9]\d{7,14})$/D', $digits, $m) && !str_starts_with($m[1], '255')) return $m[1];
    return null;
}

// Use only characters taking a single GSM septet. Shorten branding before order details.
function laundry_sms_message(array $o): string
{
    $brand = trim(preg_replace('/[^a-zA-Z0-9.,&()\' +:-]+/', ' ', $o['business_name'])) ?: 'Zipoo';
    $currency = preg_replace('/[^A-Z]/', '', strtoupper($o['currency'])) ?: 'TZS';
    $money = static fn(int $cents) => $currency . ' ' . number_format($cents / 100, $cents % 100 ? 2 : 0, '.', ',');
    $balance = $money(billing_cents($o['total']) - billing_cents($o['paid']));
    $ticket = ($o['ref'] ?? '') ?: 'L-' . str_pad((string) $o['id'], 5, '0', STR_PAD_LEFT);
    $pickup = (new DateTimeImmutable($o['due_date']))->format('d-m-Y') . ($o['pickup_time'] ? ' ' . substr($o['pickup_time'], 0, 5) : '');
    $details = match ((int) $o['stage']) {
        0 => "Laundry $ticket received. Pickup: $pickup. Balance: $balance."
            . (empty($o['public_token']) ? '' : ' Track: ' . laundry_track_url($o['public_token'])),
        2 => "Laundry $ticket is ready for collection. Balance: $balance. Please bring your ticket.",
        3 => "Laundry $ticket has been collected. Thank you for choosing us!",
    };
    return rtrim(substr($brand, 0, min(48, 158 - strlen($details)))) . ': ' . $details;
}

function laundry_sms_config(PDO $pdo, int $bid): array
{
    // Business settings are optional until the vendor first opens Settings.
    try {
        $stmt = $pdo->prepare('SELECT setting_key, setting_value FROM tbl_business_settings
            WHERE business_id=? AND setting_group="sms"');
        $stmt->execute([$bid]);
        $local = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
    } catch (PDOException $e) {
        if ($e->getCode() !== '42S02') throw $e;
        $local = [];
    }
    if (trim($local['api_key'] ?? '') !== '') {
        $config = $local;
        $config['api_url'] = 'https://megasms.co.tz/api/v1';
    } else {
        $config = $pdo->query('SELECT setting_key, setting_value FROM tbl_saas_settings
            WHERE setting_group="sms"')->fetchAll(PDO::FETCH_KEY_PAIR);
    }
    $url = rtrim(trim($config['api_url'] ?? '') ?: 'https://megasms.co.tz/api/v1', '/');
    $key = trim($config['api_key'] ?? '');
    if ($key === '' || preg_match('/[\r\n]/', $key) || !filter_var($url, FILTER_VALIDATE_URL)
        || parse_url($url, PHP_URL_SCHEME) !== 'https') return [];
    return ['url' => $url . '/messages', 'key' => $key, 'sender' => trim($config['sender_id'] ?? '') ?: 'MEGASMS'];
}

function laundry_sms_result(int $http, array $body): array
{
    $data = $body['data'] ?? [];
    $request = substr((string) ($data['request_id'] ?? ''), 0, 190);
    $status = strtolower((string) ($data['messages'][0]['status'] ?? $data['status'] ?? ''));
    if (($http >= 400 && $http < 500 && $http !== 408) || !empty($data['failed'])
        || in_array($status, ['failed','rejected','cancelled','undelivered'], true)
        || ($body['success'] ?? null) === false) {
        return ['rejected', $request];
    }
    if ($http >= 200 && $http < 300 && ($body['success'] ?? false) === true && $request !== '') {
        return ['accepted', $request];
    }
    return ['unknown', $request];
}

function laundry_sms_transport(array $config, string $phone, string $message): array
{
    $context = stream_context_create(['http' => [
        'method' => 'POST', 'timeout' => 6, 'ignore_errors' => true, 'follow_location' => 0,
        'header' => "Authorization: Bearer " . $config['key'] . "\r\nContent-Type: application/json\r\nAccept: application/json",
        'content' => json_encode(['to'=>$phone, 'sender_id'=>$config['sender'], 'message'=>$message], JSON_THROW_ON_ERROR),
    ]]);
    $response = @file_get_contents($config['url'], false, $context);
    preg_match('/^HTTP\/\S+\s+(\d{3})/', $http_response_header[0] ?? '', $codes);
    $body = json_decode((string) $response, true);
    return laundry_sms_result((int) ($codes[1] ?? 0), is_array($body) ? $body : []);
}

function laundry_sms_wallet(PDO $pdo, int $bid): int
{
    $stmt = $pdo->prepare('SELECT w.balance FROM tbl_account_businesses b
        JOIN tbl_account_sms_wallets w ON w.account_id=b.account_id WHERE b.business_id=?');
    $stmt->execute([$bid]);
    return (int) $stmt->fetchColumn();
}

// Run under the notification row lock. Conditional debits prevent two jobs spending the last credit.
function laundry_sms_move(PDO $pdo, array $job, bool $refund): bool
{
    $amount = $refund ? 1 : -1;
    $stmt = $pdo->prepare('UPDATE tbl_account_sms_wallets SET balance=balance+?
        WHERE account_id=?' . ($refund ? '' : ' AND balance>=1'));
    $stmt->execute([$amount, $job['account_id']]);
    if (!$stmt->rowCount()) {
        if ($refund) throw new RuntimeException('Missing SMS wallet for refund.');
        return false;
    }
    $ref = sprintf('Laundry L-%05d %s #%d.%d', $job['order_id'], LAUNDRY_STAGES[$job['milestone']], $job['id'], $job['attempts']);
    $pdo->prepare('INSERT INTO tbl_account_sms_transactions (account_id,business_id,type,sms_count,balance_after,reference)
        SELECT account_id,?,?,?,balance,? FROM tbl_account_sms_wallets WHERE account_id=?')
        ->execute([$job['business_id'], $refund ? 'refund' : 'send', $amount, $ref, $job['account_id']]);
    return true;
}

function laundry_sms_finish(PDO $pdo, int $id, int $attempt, string $status, string $providerId, ?int $reviewer = null): void
{
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT *, updated_at < NOW() - INTERVAL 5 MINUTE AS stale
            FROM tbl_laundry_sms WHERE id=? FOR UPDATE');
        $stmt->execute([$id]);
        $job = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$job || (int) $job['attempts'] !== $attempt || ($reviewer === null
            ? $job['status'] !== 'sending'
            : !($job['status'] === 'unknown' || ($job['status'] === 'sending' && $job['stale'])))) {
            throw new DomainException('Notification already processed. Refresh the list.');
        }
        if ($status === 'rejected') laundry_sms_move($pdo, $job, true);
        $pdo->prepare('UPDATE tbl_laundry_sms SET status=?,provider_id=COALESCE(NULLIF(?,""),provider_id),reviewed_by=? WHERE id=?')
            ->execute([$status,$providerId,$reviewer,$id]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

// The order has already committed. Never hold a database transaction across a network call.
function laundry_sms_dispatch(PDO $pdo, int $bid, int $id, ?int $retryAttempt = null, ?callable $send = null): void
{
    try {
        $pdo->beginTransaction();
        $stmt = $pdo->prepare('SELECT * FROM tbl_laundry_sms WHERE business_id=? AND id=? FOR UPDATE');
        $stmt->execute([$bid,$id]);
        $job = $stmt->fetch(PDO::FETCH_ASSOC);
        $allowed = $retryAttempt === null ? ['queued'] : ['queued','no_phone','no_credit','no_gateway','rejected'];
        if (!$job || !in_array($job['status'], $allowed, true)
            || ($retryAttempt !== null && $retryAttempt !== (int) $job['attempts'])) {
            $pdo->commit();
            return;
        }
        $stmt = $pdo->prepare('SELECT o.*, b.business_name, ab.account_id FROM tbl_laundry_orders o
            JOIN tbl_businesses b ON b.id=o.business_id JOIN tbl_account_businesses ab ON ab.business_id=b.id
            WHERE o.business_id=? AND o.id=? FOR UPDATE');
        $stmt->execute([$bid, $job['order_id']]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        $status = 'superseded';
        $phone = null;
        $message = null;
        if ($order && (int) $order['stage'] === (int) $job['milestone'] && $order['sms_enabled']) {
            $job['account_id'] = $order['account_id'];
            $phone = laundry_sms_phone((string) $order['phone']);
            $config = $phone ? laundry_sms_config($pdo,$bid) : [];
            if ((int) $order['stage'] === 0) $order['public_token'] = laundry_track_token($pdo, $bid, (int) $order['id']);
            $message = laundry_sms_message($order);
            ++$job['attempts'];
            if (!$phone) $status = 'no_phone';
            elseif (!$config) $status = 'no_gateway';
            elseif (!laundry_sms_move($pdo, $job, false)) $status = 'no_credit';
            else $status = 'sending';
        }
        $pdo->prepare('UPDATE tbl_laundry_sms SET status=?,attempts=?,account_id=?,recipient=?,message=?,provider_id=NULL,reviewed_by=NULL WHERE id=?')
            ->execute([$status,$job['attempts'],$job['account_id'],$phone,$message,$id]);
        $pdo->commit();
        if ($status !== 'sending') return;
        try {
            [$outcome,$providerId] = ($send ?? 'laundry_sms_transport')($config,$phone,$message);
        } catch (Throwable $e) {
            [$outcome,$providerId] = ['unknown',''];
        }
        laundry_sms_finish($pdo,$id,(int) $job['attempts'],$outcome,$providerId);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        error_log("Laundry SMS $id could not complete: " . $e->getMessage());
    }
}
