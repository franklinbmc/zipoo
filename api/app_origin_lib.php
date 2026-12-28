<?php
declare(strict_types=1);

function is_local_env(): bool
{
    // Both must hold: Host is client-supplied, and a proxy can make REMOTE_ADDR loopback.
    $host = (string) ($_SERVER['HTTP_HOST'] ?? '');
    return in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
        && preg_match('/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/iD', $host) === 1;
}

/** Base address for links in messages. Never the Host header, which would let a caller redirect reset links. */
function app_origin(): string
{
    return is_local_env() ? 'http://' . $_SERVER['HTTP_HOST'] : 'https://app.zipoo.co.tz';
}
