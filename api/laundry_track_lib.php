<?php
declare(strict_types=1);

require_once __DIR__ . '/qr_lib.php';

/** The secret part of an order's public status link, made the first time it is needed. */
function laundry_track_token(PDO $pdo, int $bid, int $id): string
{
    $find = $pdo->prepare('SELECT public_token FROM tbl_laundry_orders WHERE business_id=? AND id=?');
    $find->execute([$bid, $id]);
    if ($token = (string) $find->fetchColumn()) return $token;
    $letters = 'abcdefghjkmnpqrstuvwxyz23456789';
    for ($token = '', $n = 0; $n < 10; $n++) $token .= $letters[random_int(0, strlen($letters) - 1)];
    // updated_at stays: making a link is not a change to the order.
    $pdo->prepare('UPDATE tbl_laundry_orders SET public_token=?, updated_at=updated_at WHERE business_id=? AND id=? AND public_token IS NULL')
        ->execute([$token, $bid, $id]);
    $find->execute([$bid, $id]);
    return (string) $find->fetchColumn();
}

/** Always the live site: the link is printed and texted, so it must not depend on the request. */
function laundry_track_url(string $token): string
{
    return 'https://app.zipoo.co.tz/t/' . $token;
}

/** A wa.me link with the order written out, sent by staff from their own WhatsApp. Empty without a usable phone. */
function laundry_whatsapp_url(PDO $pdo, int $bid, array $order): string
{
    $phone = laundry_sms_phone((string) $order['phone']);
    $stage = (int) $order['stage'];
    if (!$phone || $stage === 4) return '';
    $find = $pdo->prepare('SELECT business_name FROM tbl_businesses WHERE id=?');
    $find->execute([$bid]);
    $lines = [(string) $find->fetchColumn(),
        'Order ' . (($order['ref'] ?? '') ?: 'L-' . str_pad((string) $order['id'], 5, '0', STR_PAD_LEFT)) . ': '
        . ['Received', 'Cleaning', 'Ready for collection', 'Collected'][$stage]];
    if ($stage < 3) {
        $balance = (float) $order['total'] - (float) $order['paid'];
        $lines[] = 'Pickup: ' . date('d-m-Y', strtotime((string) $order['due_date']))
            . ($order['pickup_time'] ? ' ' . substr((string) $order['pickup_time'], 0, 5) : '');
        $lines[] = 'Balance: ' . $order['currency'] . ' ' . preg_replace('/\.00$/', '', number_format(max(0, $balance), 2));
    }
    $lines[] = 'Check status: ' . $order['track'];
    return 'https://wa.me/' . $phone . '?text=' . rawurlencode(implode("\n", $lines));
}
