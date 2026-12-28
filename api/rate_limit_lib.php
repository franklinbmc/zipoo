<?php
declare(strict_types=1);

/**
 * Attempt limits for login and reset codes.
 * An attempt is counted before the secret is checked, so parallel guesses cannot slip past the limit.
 */

function rate_limit_bucket(string $name): string
{
    return hash('sha256', $name);
}

function client_ip(): string
{
    // Forwarded headers can be forged, so they must not be used to pick a bucket.
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '');
}

/**
 * Counts one attempt against each limit, in order, stopping at the first that is exceeded.
 * @param array<string, array{int, int}> $limits name => [allowed attempts, window in seconds]
 * @return int seconds to wait, or 0 when the attempt is allowed
 */
function rate_limit_hit(PDO $pdo, array $limits): int
{
    try {
        foreach ($limits as $name => [$max, $window]) {
            $bucket = rate_limit_bucket($name);
            // hits is assigned first so that it still sees the old expires_at.
            $pdo->prepare('INSERT INTO tbl_rate_limits (bucket, hits, expires_at)
                VALUES (?, 1, DATE_ADD(NOW(), INTERVAL ? SECOND))
                ON DUPLICATE KEY UPDATE hits = IF(expires_at <= NOW(), 1, hits + 1),
                    expires_at = IF(expires_at <= NOW(), VALUES(expires_at), expires_at)')->execute([$bucket, $window]);
            $stmt = $pdo->prepare('SELECT hits, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS wait
                FROM tbl_rate_limits WHERE bucket = ?');
            $stmt->execute([$bucket]);
            $row = $stmt->fetch();
            if ($row && (int) $row['hits'] > $max) {
                return max(1, (int) $row['wait']);
            }
        }
        if (random_int(1, 200) === 1) {
            $pdo->exec('DELETE FROM tbl_rate_limits WHERE expires_at <= NOW()');
        }
    } catch (PDOException $error) {
        // A missing table must not lock every user out.
        error_log('Rate limit unavailable: ' . $error->getMessage());
    }
    return 0;
}

/** After a correct secret: forgets the $clear limits and takes back the one attempt counted on $refund. */
function rate_limit_success(PDO $pdo, array $clear, array $refund = []): void
{
    try {
        foreach ($clear as $name) {
            $pdo->prepare('DELETE FROM tbl_rate_limits WHERE bucket = ?')->execute([rate_limit_bucket($name)]);
        }
        foreach ($refund as $name) {
            $pdo->prepare('UPDATE tbl_rate_limits SET hits = hits - 1 WHERE bucket = ? AND hits > 0')
                ->execute([rate_limit_bucket($name)]);
        }
    } catch (PDOException $error) {
        error_log('Rate limit unavailable: ' . $error->getMessage());
    }
}

/** Limits for one password login. The first two are cleared by a correct password, the last is refunded. */
function login_limits(string $area, string $account): array
{
    $ip = client_ip();
    return [
        "$area:$account|$ip" => [5, 900],
        "$area:$account" => [20, 900],
        // High, because many customers can share one mobile network address.
        "$area-ip:$ip" => [100, 900],
    ];
}

function login_limits_success(PDO $pdo, array $limits): void
{
    $names = array_keys($limits);
    rate_limit_success($pdo, array_slice($names, 0, 2), array_slice($names, 2));
}

/** Counts one answer about whether a phone or email has an account. High, because connections are shared. */
function registration_lookup_wait(PDO $pdo): int
{
    return rate_limit_hit($pdo, ['registration-lookup-ip:' . client_ip() => [100, 600]]);
}

function wait_text(int $seconds): string
{
    $minutes = (int) ceil($seconds / 60);
    if ($minutes > 90) {
        return 'in ' . (int) ceil($minutes / 60) . ' hours';
    }
    return $minutes === 1 ? 'in 1 minute' : "in $minutes minutes";
}

/** Sends the 429 answer; the endpoint provides respond(). */
function respond_rate_limited(int $wait, string $message): void
{
    header('Retry-After: ' . $wait);
    respond(429, ['ok' => false, 'message' => $message, 'retry_after' => $wait]);
}
