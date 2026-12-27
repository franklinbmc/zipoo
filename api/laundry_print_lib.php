<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Dompdf\Dompdf;
use Dompdf\Options;

/** The A4 receipt or garment tags of one order. The same page is previewed on screen and turned into the PDF. */
function laundry_print_html(array $order, array $business, bool $tags): string
{
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $money = fn($amount) => $h($order['currency']) . ' ' . preg_replace('/\.00$/', '', number_format((float) $amount, 2));
    $ref = $order['ref'] ?: 'L-' . str_pad((string) $order['id'], 5, '0', STR_PAD_LEFT);
    $pickup = date('d M Y', strtotime((string) $order['due_date'])) . ' ' . substr((string) $order['pickup_time'], 0, 5);
    $name = $business['business_name'] ?? '';
    $items = $order['items'] ?: [['garment' => $order['garments'], 'service' => '', 'unit' => 'pc', 'qty' => 1, 'price' => 0, 'amount' => 0, 'details' => '']];

    $css = '@page{margin:14mm}body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111;margin:0}
        @media screen{body{padding:16px;background:#fff}}
        h1{font-size:18pt;margin:0}h2{font-size:13pt;margin:2px 0 14px;font-weight:normal}
        table{width:100%;border-collapse:collapse}td,th{padding:6px 4px;vertical-align:top;text-align:left}
        .lines th{border-bottom:2px solid #111;font-size:9pt;text-transform:uppercase}.lines td{border-bottom:1px solid #ccc}
        .right{text-align:right}small{color:#555}
        .totals{width:60%;margin:12px 0 0 40%}.totals .balance td{border-top:2px solid #111;font-weight:bold;font-size:13pt}
        .track{text-align:center;margin-top:18px;page-break-inside:avoid}.track img{width:32mm;height:32mm}
        .foot{margin-top:22px;border-top:1px dashed #555;padding-top:10px;text-align:center}
        .tags td{width:50%;border:1px dashed #555;padding:10px;page-break-inside:avoid}.tags strong{font-size:14pt}';

    if ($tags) {
        $cells = [];
        foreach ($items as $index => $line) {
            $count = $line['unit'] === 'pc' ? (int) $line['qty'] : 1;
            for ($n = 1; $n <= $count; $n++) {
                $cells[] = '<td><small>' . $h($name) . '</small><br><strong>' . $h($ref) . ' · ' . ($index + 1) . '.' . $n . '</strong><br>'
                    . $h($line['garment']) . ($line['unit'] === 'kg' ? ' ' . (float) $line['qty'] . ' kg' : '') . ' · ' . $h($line['service'])
                    . '<br>' . $h($line['details']) . '<br>' . $h($pickup) . ($order['rack'] ? ' · ' . $h($order['rack']) : '') . '</td>';
            }
        }
        $body = '<table class="tags">';
        foreach (array_chunk($cells, 2) as $row) $body .= '<tr>' . implode('', array_pad($row, 2, '<td></td>')) . '</tr>';
        $body .= '</table>';
    } else {
        $ids = array_filter([$business['tin'] ?? '' ? 'TIN ' . $business['tin'] : '', $business['vrn'] ?? '' ? 'VRN ' . $business['vrn'] : '']);
        $logo = '';
        if (!empty($business['logo']) && ($size = @getimagesizefromstring((string) base64_decode(substr($business['logo'], strpos($business['logo'], ',') + 1))))) {
            $scale = min(60 / $size[0], 22 / $size[1]);
            $logo = '<img src="' . $business['logo'] . '" alt="" style="width:' . round($size[0] * $scale, 1) . 'mm;height:' . round($size[1] * $scale, 1) . 'mm;margin-bottom:8px"><br>';
        }
        $body = $logo . '<h1>' . $h($name) . '</h1>' . ($ids ? '<small>' . $h(implode(' · ', $ids)) . '</small>' : '')
            . '<h2>Laundry receipt ' . $h($ref) . ((int) $order['stage'] === 4 ? ' · CANCELLED' : '') . '</h2>'
            . '<table><tr><td><small>Customer</small><br><b>' . $h($order['customer']) . '</b><br>' . $h($order['phone']) . '</td>'
            . '<td class="right"><small>Received</small><br>' . $h(date('d M Y H:i', strtotime((string) $order['created_at']))) . '<br><small>Pickup</small><br><b>' . $h($pickup) . '</b>'
            . ($order['rack'] ? '<br><small>Rack / bag</small> ' . $h($order['rack']) : '') . '</td></tr></table>'
            . '<table class="lines"><tr><th>Garment and service</th><th class="right">Quantity</th><th class="right">Price</th><th class="right">Amount</th></tr>';
        foreach ($items as $line) {
            $body .= '<tr><td>' . $h($line['garment']) . ($line['service'] !== '' ? ' · ' . $h($line['service']) : '')
                . ($line['details'] ? '<br><small>' . $h($line['details']) . '</small>' : '') . '</td>'
                . '<td class="right">' . (float) $line['qty'] . ' ' . $h($line['unit']) . '</td>'
                . '<td class="right">' . $money($line['price']) . '</td><td class="right">' . $money($line['amount']) . '</td></tr>';
        }
        $body .= '</table>';
        if ((int) $order['stage'] !== 4) {
            $body .= '<table class="totals">'
                . ((float) $order['discount'] > 0 ? '<tr><td>Discount</td><td class="right">− ' . $money($order['discount']) . '</td></tr>' : '')
                . '<tr><td>Total</td><td class="right">' . $money($order['total']) . '</td></tr>'
                . '<tr><td>Received</td><td class="right">' . $money($order['paid']) . '</td></tr>'
                . '<tr class="balance"><td>Balance</td><td class="right">' . $money((float) $order['total'] - (float) $order['paid']) . '</td></tr></table>';
        }
        $payments = array_filter($order['events'] ?? [], fn($e) => (float) $e['amount'] != 0);
        if ($payments) {
            $body .= '<p><b>Payments</b><br>';
            foreach ($payments as $e) $body .= $h(date('d M Y H:i', strtotime((string) $e['created_at']))) . ' · ' . $h($e['account'] ?: 'Wallet') . ' · ' . $money($e['amount']) . '<br>';
            $body .= '</p>';
        }
        if ((string) $order['notes'] !== '') $body .= '<p><b>Notes</b><br>' . nl2br($h($order['notes'])) . '</p>';
        if (!empty($order['qr'])) {
            $body .= '<div class="track"><img src="' . $order['qr'] . '" alt="QR code"><br><small>Scan to check your order status<br>' . $h($order['track']) . '</small></div>';
        }
        $body .= '<div class="foot">Bring this receipt when collecting your order.'
            . (($business['receipt_footer'] ?? '') ? '<br>' . nl2br($h($business['receipt_footer'])) : '') . '</div>';
    }
    return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . $h($ref) . '</title><style>' . $css . '</style></head><body>' . $body . '</body></html>';
}

function laundry_print_pdf(string $html): string
{
    $options = new Options();
    $options->set('isHtml5ParserEnabled', true);
    $options->set('isRemoteEnabled', false);
    $options->set('defaultFont', 'DejaVu Sans');
    $pdf = new Dompdf($options);
    $pdf->loadHtml($html, 'UTF-8');
    $pdf->setPaper('A4', 'portrait');
    $pdf->render();
    return (string) $pdf->output();
}
