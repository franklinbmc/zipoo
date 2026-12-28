<?php
declare(strict_types=1);

/**
 * True when the browser says one of our own pages sent this request.
 * Page scripts cannot forge these headers. SameSite cookies alone would still let other zipoo.co.tz subdomains in.
 */
function is_same_origin_request(): bool
{
    $site = (string) ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '');
    if ($site !== '') {
        return $site === 'same-origin';
    }
    // Older browsers send only Origin. With neither header the request is refused.
    $origin = parse_url((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
    if (!is_array($origin) || empty($origin['host'])) {
        return false;
    }
    $sender = $origin['host'] . (isset($origin['port']) ? ':' . $origin['port'] : '');
    return strcasecmp($sender, (string) ($_SERVER['HTTP_HOST'] ?? '')) === 0;
}
