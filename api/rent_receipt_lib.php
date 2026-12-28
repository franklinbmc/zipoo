<?php
declare(strict_types=1);

require_once __DIR__ . '/dates_lib.php';
require_once __DIR__ . '/realestate_lib.php';

/** One rent payment with what stood on the tenancy right after it, or null when it is not this business's. */
function rent_receipt(PDO $pdo, int $businessId, int $paymentId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT r.*, t.start_date, t.end_date, t.status AS tenancy_status, t.rate, t.rate_changes, t.charge_type,
                COALESCE(u.name, "Deleted unit") AS unit_name, COALESCE(p.name, "Deleted property") AS property_name,
                c.full_name AS tenant_name, c.phone AS tenant_phone, a.name AS account_name,
                (SELECT SUM(x.amount) FROM tbl_rent_payments x WHERE x.tenancy_id = r.tenancy_id AND x.id <= r.id) AS paid_so_far
         FROM tbl_rent_payments r
         JOIN tbl_tenancies t ON t.id = r.tenancy_id
         JOIN tbl_customers c ON c.id = r.customer_id
         LEFT JOIN tbl_property_units u ON u.id = r.unit_id
         LEFT JOIN tbl_properties p ON p.id = r.property_id
         LEFT JOIN tbl_accounts a ON a.id = r.account_id
         WHERE r.id = :id AND r.business_id = :bid LIMIT 1'
    );
    $stmt->execute([':id' => $paymentId, ':bid' => $businessId]);
    $r = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$r) return null;

    // As of the day it was paid, with the rents known then, so that printing the receipt again later gives the same figures.
    $rates = rent_rates($r, (string) $r['created_at']);
    $math = compute_tenancy_rent_math(
        (string) $r['start_date'], $rates, (string) $r['charge_type'], (float) $r['paid_so_far'],
        $r['tenancy_status'] === 'ended' ? $r['end_date'] : null, (string) $r['paid_date']
    );
    return [
        'number' => rent_receipt_number((int) $r['id']),
        'paid_date' => (string) $r['paid_date'],
        'tenant' => (string) $r['tenant_name'],
        'phone' => (string) ($r['tenant_phone'] ?? ''),
        'property' => (string) $r['property_name'],
        'unit' => (string) $r['unit_name'],
        'rate' => rent_rate_on($rates, (string) ($r['period_start'] ?? $r['paid_date'])),
        'charge_type' => (string) $r['charge_type'],
        'period' => (string) ($r['period_label'] ?? ''),
        'account' => rent_paid_from($r),
        'amount' => (float) $r['amount'],
        'paid_until' => $math['paid_until'],
        'balance' => $math['balance'],
    ];
}

function rent_receipt_number(int $paymentId): string
{
    return 'R-' . str_pad((string) $paymentId, 5, '0', STR_PAD_LEFT);
}

/** The receipt page: previewed on screen, printed on a roll or A4, and turned into the PDF. */
function rent_receipt_html(array $receipt, array $business, bool $thermal): string
{
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $money = fn($amount) => $h($business['currency'] ?? 'TZS') . ' ' . preg_replace('/\.00$/', '', number_format((float) $amount, 2));
    $css = 'body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111;background:#fff;margin:0}
        h1{font-size:18pt;margin:0}h2{font-size:13pt;margin:2px 0 14px;font-weight:normal}small{color:#555}
        table{width:100%;border-collapse:collapse}td{padding:7px 4px;vertical-align:top;text-align:left;border-bottom:1px solid #ccc}
        td.right{text-align:right;font-weight:bold}.label{color:#555}
        .amount{margin:0 0 12px;padding:12px;border:2px solid #111;text-align:center}.amount b{font-size:20pt}
        .foot{margin-top:22px;border-top:1px dashed #555;padding-top:10px;text-align:center}
        @media screen{body{max-width:' . ($thermal ? '320px' : '640px') . ';margin:0 auto;padding:16px}}';
    $css .= $thermal
        ? '@page{size:80mm auto;margin:3mm}body{font-size:10pt}h1{font-size:14pt}h2{font-size:11pt}h1,h2,.top{text-align:center}
            .amount b{font-size:16pt}td{padding:4px 0;overflow-wrap:anywhere}@media print{small,.label{color:#000}}'
        : '@page{margin:14mm}';

    $logo = '';
    if (!empty($business['logo']) && ($size = @getimagesizefromstring((string) base64_decode(substr($business['logo'], strpos($business['logo'], ',') + 1))))) {
        $scale = min(($thermal ? 45 : 60) / $size[0], 22 / $size[1]);
        $logo = '<img src="' . $h($business['logo']) . '" alt="" style="width:' . round($size[0] * $scale, 1) . 'mm;height:' . round($size[1] * $scale, 1) . 'mm;margin-bottom:8px"><br>';
    }
    $ids = array_filter([!empty($business['tin']) ? 'TIN ' . $business['tin'] : '', !empty($business['vrn']) ? 'VRN ' . $business['vrn'] : '']);
    $rows = [
        'Date paid' => $h(show_date($receipt['paid_date'])),
        'Tenant' => $h($receipt['tenant']) . ($receipt['phone'] !== '' ? '<br><small>' . $h($receipt['phone']) . '</small>' : ''),
        'Property' => $h($receipt['property']),
        'Unit' => $h($receipt['unit']),
        'Rent' => $money($receipt['rate']) . ' per ' . rent_period_word($receipt['charge_type']),
        'Rent for' => $h(show_date($receipt['period'])),
        (in_array($receipt['account'], ['Deposit', 'Customer wallet'], true) ? 'Paid from' : 'Paid to') => $h($receipt['account']),
        'Paid until' => $receipt['paid_until'] ? $h(show_date($receipt['paid_until'])) : '',
        'Balance owed' => $money($receipt['balance']),
    ];
    $body = '<div class="top">' . $logo . '<h1>' . $h($business['business_name'] ?? '') . '</h1>'
        . ($ids ? '<small>' . $h(implode(' · ', $ids)) . '</small>' : '') . '<h2>Rent receipt ' . $h($receipt['number']) . '</h2></div>'
        . '<div class="amount"><small>Amount received</small><br><b>' . $money($receipt['amount']) . '</b></div><table>';
    foreach ($rows as $label => $value) {
        if ($value !== '') $body .= '<tr><td class="label">' . $label . '</td><td class="right">' . $value . '</td></tr>';
    }
    $body .= '</table>';
    if (!empty($business['receipt_footer'])) $body .= '<div class="foot">' . nl2br($h($business['receipt_footer'])) . '</div>';

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . $h($receipt['number']) . '</title><style>' . $css . '</style></head><body>' . $body . '</body></html>';
}
