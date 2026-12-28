<?php
declare(strict_types=1);

require_once __DIR__ . '/dates_lib.php';
require_once __DIR__ . '/realestate_lib.php';
require_once __DIR__ . '/print_lib.php';

/** The parts of a contract an admin can write, with the most letters each may have. */
const CONTRACT_FIELDS = ['title' => 80, 'heading' => 300, 'owner' => 160, 'owner_phone' => 60, 'intro' => 3000, 'terms' => 8000];

/** The words in { } are filled in for each tenant. */
const STANDARD_CONTRACT_INTRO = 'This contract agreement is made on {date} between {owner}, the owner of the premises, called the Owner in this agreement, and {tenant}, the person renting the premises, called the Tenant in this agreement.
The Owner agrees to rent {premises} to the Tenant {period}, for a rent of {rent}. The Tenant agrees to pay the rent on time, to take care of the premises and to follow the terms below. Both parties enter into this agreement freely and are bound by it from the day they sign it.';

/** What a contract says until an admin writes other terms. */
const STANDARD_CONTRACT_TERMS = [
    'The Owner rents the premises above to the Tenant for the rent and the dates stated in this agreement.',
    'Rent is paid in advance and is due on the first day of each rental period.',
    'A deposit is security and not rent. When the Tenant leaves, the Owner returns it after taking off unpaid rent and the cost of damage caused by the Tenant.',
    'The Tenant keeps the premises clean and in good condition, and pays for damage they cause beyond normal wear.',
    'The Tenant does not sublet, alter or change the use of the premises without the written consent of the Owner.',
    'The Owner lets the Tenant live or work in the premises without disturbance, and gives reasonable notice before entering, except in an emergency.',
    'Either party gives written notice, as the law requires, before ending this tenancy. The Tenant then hands back the premises and the keys.',
];

/** One term per line. Empty lines go, and so do typed numbers, because the contract numbers the terms itself. */
function contract_terms_list(string $text): array
{
    $lines = preg_split('/\R/u', $text) ?: [];
    return array_values(array_filter(array_map(static fn($line) => trim((string) preg_replace('/^\s*\d{1,2}[.)](?=\s)/', '', $line)), $lines), static fn($line) => $line !== ''));
}

/** What every part says while nobody has written anything else. */
function standard_contract_text(array $business, string $owner, string $ownerPhone): array
{
    $ids = array_filter([!empty($business['tin']) ? 'TIN ' . $business['tin'] : '', !empty($business['vrn']) ? 'VRN ' . $business['vrn'] : '']);
    return [
        'title' => 'CONTRACT AGREEMENTS',
        'heading' => trim(($business['business_name'] ?? '') . "\n" . implode(' · ', $ids)),
        'owner' => $owner,
        'owner_phone' => $ownerPhone,
        'intro' => STANDARD_CONTRACT_INTRO,
        'terms' => implode("\n", STANDARD_CONTRACT_TERMS),
    ];
}

/** The parts this business wrote for all its contracts. */
function contract_text(PDO $pdo, int $businessId): array
{
    print_settings_table($pdo);
    $stmt = $pdo->prepare('SELECT SUBSTRING(setting_key, 10), setting_value FROM tbl_business_settings WHERE business_id=? AND setting_group="property" AND setting_key LIKE "contract\_%"');
    $stmt->execute([$businessId]);
    return array_filter(array_intersect_key($stmt->fetchAll(PDO::FETCH_KEY_PAIR), CONTRACT_FIELDS), static fn($value) => (string) $value !== '');
}

/** The parts of $input that differ from $usual. An empty part means the usual one. */
function changed_contract_text(array $input, array $usual): array
{
    $names = ['title' => 'title', 'heading' => 'text under the title', 'owner' => 'owner name', 'owner_phone' => 'owner phone', 'intro' => 'opening paragraph', 'terms' => 'terms'];
    $changed = [];
    foreach (CONTRACT_FIELDS as $field => $max) {
        $value = (string) ($input[$field] ?? '');
        $lines = $field === 'terms' ? contract_terms_list($value) : array_values(array_filter(array_map('trim', preg_split('/\R/u', $value) ?: []), static fn($line) => $line !== ''));
        $value = implode(in_array($field, ['title', 'owner', 'owner_phone'], true) ? ' ' : "\n", $lines);
        if (mb_strlen($value) > $max || count($lines) > 40) throw new DomainException('The ' . $names[$field] . ' is too long. Use up to ' . number_format($max) . ' letters' . ($field === 'terms' ? ' and 40 terms.' : '.'));
        if ($value !== '' && $value !== $usual[$field]) $changed[$field] = $value;
    }
    return $changed;
}

/** The wording of all contracts. Parts left out go back to the standard. */
function save_contract_text(PDO $pdo, int $businessId, array $changed): void
{
    print_settings_table($pdo);
    $pdo->beginTransaction();
    try {
        foreach (CONTRACT_FIELDS as $field => $max) {
            if (isset($changed[$field])) {
                $pdo->prepare('INSERT INTO tbl_business_settings (business_id,setting_group,setting_key,setting_value) VALUES (?,"property",?,?)
                    ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)')->execute([$businessId, 'contract_' . $field, $changed[$field]]);
            } else {
                $pdo->prepare('DELETE FROM tbl_business_settings WHERE business_id=? AND setting_group="property" AND setting_key=?')->execute([$businessId, 'contract_' . $field]);
            }
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
}

/** The wording for one tenancy only. Parts left out follow the wording of all contracts. */
function save_tenancy_contract_text(PDO $pdo, int $businessId, int $tenancyId, array $changed): void
{
    $pdo->prepare('UPDATE tbl_tenancies SET contract_text=? WHERE id=? AND business_id=?')
        ->execute([$changed ? json_encode($changed, JSON_UNESCAPED_UNICODE) : null, $tenancyId, $businessId]);
}

/** One rent payment with what stood on the tenancy right after it, or null when it is not this business's. */
function rent_receipt(PDO $pdo, int $businessId, int $paymentId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT r.*, t.start_date, t.end_date, t.status AS tenancy_status, t.rate, t.rate_changes, t.charge_type, t.deposit, t.contract_text,
                COALESCE(u.name, "Deleted unit") AS unit_name, COALESCE(p.name, "Deleted property") AS property_name, p.location,
                o.full_name AS owner_name, o.phone AS owner_phone, b.business_name,
                (SELECT SUM(IF(d.kind = "received", d.amount, -d.amount)) FROM tbl_tenancy_deposits d WHERE d.tenancy_id = r.tenancy_id AND d.created_at <= r.created_at) AS deposit_held,
                c.full_name AS tenant_name, c.phone AS tenant_phone, c.email AS tenant_email, a.name AS account_name,
                (SELECT SUM(x.amount) FROM tbl_rent_payments x WHERE x.tenancy_id = r.tenancy_id AND x.id <= r.id) AS paid_so_far
         FROM tbl_rent_payments r
         JOIN tbl_tenancies t ON t.id = r.tenancy_id
         JOIN tbl_customers c ON c.id = r.customer_id
         LEFT JOIN tbl_property_units u ON u.id = r.unit_id
         LEFT JOIN tbl_properties p ON p.id = r.property_id
         LEFT JOIN tbl_accounts a ON a.id = r.account_id
         LEFT JOIN tbl_businesses b ON b.id = r.business_id
         LEFT JOIN tbl_users o ON o.id = b.owner_user_id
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
        'email' => (string) ($r['tenant_email'] ?? ''),
        'tenancy_id' => (int) $r['tenancy_id'],
        'contract' => json_decode((string) ($r['contract_text'] ?? ''), true) ?: [],
        'property' => (string) $r['property_name'],
        'unit' => (string) $r['unit_name'],
        'rate' => rent_rate_on($rates, (string) ($r['period_start'] ?? $r['paid_date'])),
        'charge_type' => (string) $r['charge_type'],
        'period' => (string) ($r['period_label'] ?? ''),
        'account' => rent_paid_from($r),
        'amount' => (float) $r['amount'],
        'paid_until' => $math['paid_until'],
        'balance' => $math['balance'],
        'owner' => trim((string) ($r['owner_name'] ?? '')) ?: (string) ($r['business_name'] ?? ''),
        'owner_phone' => (string) ($r['owner_phone'] ?? ''),
        'location' => (string) ($r['location'] ?? ''),
        'start_date' => (string) $r['start_date'],
        'end_date' => $r['end_date'] !== null ? (string) $r['end_date'] : null,
        'ended' => $r['tenancy_status'] === 'ended',
        // Rents agreed for later, so that the contract states them too.
        'rent_changes' => array_values(array_filter(array_slice($rates, 1), static fn($x) => $x['from'] > ($r['period_start'] ?? $r['paid_date']))),
        'deposit' => (float) $r['deposit'],
        'deposit_held' => (float) ($r['deposit_held'] ?? 0),
    ];
}

function rent_receipt_number(int $paymentId): string
{
    return 'R-' . str_pad((string) $paymentId, 5, '0', STR_PAD_LEFT);
}

/** One deposit entry with what stood on the deposit right after it, or null when it is not this business's. */
function deposit_receipt(PDO $pdo, int $businessId, int $entryId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT d.*, COALESCE(u.name, "Deleted unit") AS unit_name, COALESCE(p.name, "Deleted property") AS property_name,
                c.full_name AS tenant_name, c.phone AS tenant_phone, c.email AS tenant_email, a.name AS account_name
         FROM tbl_tenancy_deposits d
         JOIN tbl_tenancies t ON t.id = d.tenancy_id
         JOIN tbl_customers c ON c.id = t.customer_id
         LEFT JOIN tbl_property_units u ON u.id = t.unit_id
         LEFT JOIN tbl_properties p ON p.id = t.property_id
         LEFT JOIN tbl_accounts a ON a.id = d.account_id
         WHERE d.id = :id AND d.business_id = :bid LIMIT 1'
    );
    $stmt->execute([':id' => $entryId, ':bid' => $businessId]);
    $d = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$d) return null;

    // Later entries are left out, so that printing the receipt again gives the same figures.
    $entries = array_filter(load_deposits($pdo, $businessId, (int) $d['tenancy_id'])[(int) $d['tenancy_id']] ?? [], static fn($x) => $x['id'] <= $entryId);
    $totals = ['received' => 0.0, 'rent' => 0.0, 'kept' => 0.0, 'returned' => 0.0];
    foreach ($entries as $x) $totals[$x['kind']] += $x['amount'];
    $reasons = array_column(array_filter($entries, static fn($x) => $x['kind'] === 'kept'), 'notes');
    return [
        'number' => 'D-' . str_pad((string) $d['id'], 5, '0', STR_PAD_LEFT),
        'kind' => (string) $d['kind'],
        'date' => (string) $d['entry_date'],
        'tenant' => (string) $d['tenant_name'],
        'phone' => (string) ($d['tenant_phone'] ?? ''),
        'email' => (string) ($d['tenant_email'] ?? ''),
        'property' => (string) $d['property_name'],
        'unit' => (string) $d['unit_name'],
        'account' => (string) ($d['account_name'] ?? ''),
        'amount' => (float) $d['amount'],
        'totals' => $totals,
        'reasons' => implode(', ', array_reverse(array_filter($reasons))),
        'held' => deposit_held($entries),
    ];
}

function receipt_money(array $business, float $amount): string
{
    return htmlspecialchars((string) ($business['currency'] ?? 'TZS'), ENT_QUOTES, 'UTF-8') . ' ' . preg_replace('/\.00$/', '', number_format($amount, 2));
}

function deposit_receipt_html(array $receipt, array $business, bool $thermal): string
{
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $money = fn($amount) => receipt_money($business, (float) $amount);
    $received = $receipt['kind'] === 'received';
    $totals = $receipt['totals'];
    $rows = [
        'Date' => $h(show_date($receipt['date'])),
        'Tenant' => $h($receipt['tenant']) . ($receipt['phone'] !== '' ? '<br><small>' . $h($receipt['phone']) . '</small>' : ''),
        'Property' => $h($receipt['property']),
        'Unit' => $h($receipt['unit']),
        ($received ? 'Paid to' : 'Paid from') => $h($receipt['account']),
    ];
    if (!$received) {
        $rows += [
            'Deposit received' => $money($totals['received']),
            'Used for rent' => $totals['rent'] > 0 ? $money($totals['rent']) : '',
            'Kept' => $totals['kept'] > 0 ? $money($totals['kept']) . ($receipt['reasons'] !== '' ? '<br><small>' . $h($receipt['reasons']) . '</small>' : '') : '',
            'Returned to tenant' => $totals['returned'] > 0 ? $money($totals['returned']) : '',
        ];
    }
    $rows['Held after this'] = $money($receipt['held']);
    [$title, $label] = ['received' => ['Deposit receipt', 'Deposit received'], 'returned' => ['Deposit return', 'Returned to tenant'],
        'kept' => ['Deposit statement', 'Kept from deposit'], 'rent' => ['Deposit statement', 'Used for rent']][$receipt['kind']];
    $after = $received ? '<p><small>This is a deposit held for the tenant. It is not rent.</small></p>'
        : '<table class="sign"><tr><td>Tenant signature</td><td>Landlord signature</td></tr></table>';
    return receipt_page($title, $receipt['number'], $label, $money($receipt['amount']), $rows, $after, $business, $thermal);
}

/**
 * The rent receipt as a contract to sign: owner, tenant, premises, payment, terms and signatures.
 * A payment made after the tenant left has nothing more to agree on, so it leaves the terms out.
 */
function rent_contract_html(array $receipt, array $business): string
{
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $money = fn($amount) => receipt_money($business, (float) $amount);
    $date = fn($value) => $h(show_date((string) $value));
    $word = rent_period_word($receipt['charge_type']);
    $text = ($receipt['contract'] ?? []) + ($business['contract'] ?? []) + standard_contract_text($business, $receipt['owner'], $receipt['owner_phone']);
    $left = $receipt['ended'] && $receipt['end_date'] !== null && $receipt['paid_date'] > $receipt['end_date'];
    $table = static function (array $rows): string {
        $html = '<table class="facts">';
        foreach (array_chunk(array_filter($rows, static fn($value) => $value !== ''), 2, true) as $pair) {
            $html .= '<tr>';
            foreach ($pair as $label => $value) $html .= '<td><small>' . $label . ':</small> <b>' . $value . '</b></td>';
            $html .= (count($pair) < 2 ? '<td></td>' : '') . '</tr>';
        }
        return $html . '</table>';
    };
    $changes = implode('<br>', array_map(static fn($x) => $money($x['rate']) . ' from ' . $date($x['from']), $receipt['rent_changes']));
    $fill = [
        'date' => $date($receipt['paid_date']), 'owner' => $h($text['owner']), 'tenant' => $h($receipt['tenant']),
        'owner phone' => $h($text['owner_phone'] ?: '-'), 'tenant phone' => $h($receipt['phone'] ?: '-'),
        'premises' => $h(implode(', ', array_filter([$receipt['unit'], $receipt['property'], $receipt['location']]))),
        'property' => $h($receipt['property']), 'unit' => $h($receipt['unit']),
        'period' => 'from ' . $date($receipt['start_date']) . ($receipt['end_date'] ? ' to ' . $date($receipt['end_date']) : ' with no fixed end'),
        'rent' => $money($receipt['rate']) . ' per ' . $word, 'deposit' => $money($receipt['deposit']),
    ];
    // Escapes what the admin wrote, then fills in the words in { }. Unknown ones stay as typed.
    $write = static fn(string $line): string => (string) preg_replace_callback('/\{([a-z ]+)\}/i', static fn($m) => isset($fill[strtolower($m[1])]) ? '<b>' . $fill[strtolower($m[1])] . '</b>' : $m[0], $h($line));
    $intro = $left ? '' : '<p class="intro">' . implode('</p><p class="intro">', array_map($write, explode("\n", $text['intro']))) . '</p>';
    $parts = [
        'Parties' => $intro . $table([
            'Owner (Landlord)' => $h($text['owner']), 'Tenant' => $h($receipt['tenant']),
            'Owner phone' => $h($text['owner_phone'] ?: '-'), 'Tenant phone' => $h($receipt['phone'] ?: '-'),
        ]),
        'Premises' => $table(['Property' => $h($receipt['property']), 'Unit' => $h($receipt['unit']), 'Location' => $h($receipt['location'])]),
        'Rent received' => $table([
            'Amount received' => $money($receipt['amount']), 'Date paid' => $date($receipt['paid_date']),
            'Rent for' => $date($receipt['period']),
            (in_array($receipt['account'], ['Deposit', 'Customer wallet'], true) ? 'Paid from' : 'Paid to') => $h($receipt['account']),
            'Paid until' => $receipt['paid_until'] ? $date($receipt['paid_until']) : '', 'Balance owed' => $money($receipt['balance']),
        ]),
        'Tenancy' => $table([
            'Tenancy starts' => $date($receipt['start_date']),
            ($receipt['ended'] ? 'Tenant left' : 'Tenancy ends') => $receipt['end_date'] ? $date($receipt['end_date']) : 'No fixed end',
            'Rent' => $money($receipt['rate']) . ' per ' . $word, 'Rent changes' => $changes,
            'Agreed deposit' => $receipt['deposit'] > 0 ? $money($receipt['deposit']) : '',
            'Deposit held' => $receipt['deposit'] > 0 || $receipt['deposit_held'] > 0 ? $money($receipt['deposit_held']) : '',
        ]),
    ];
    if (!$left) {
        $terms = array_map($write, contract_terms_list($text['terms']));
        $parts['Terms'] = '<ol><li>' . implode('</li><li>', $terms) . '</li></ol>';
    }
    $body = '';
    $n = 0;
    foreach ($parts as $title => $html) $body .= '<h3>' . ++$n . '. ' . $title . '</h3>' . $html;
    $sign = static fn(string $who, string $name): string => '<td><b>' . $who . '</b><p>Name: ' . ($name !== '' ? '<b>' . $name . '</b>' : '<span class="line"></span>')
        . '</p><p>Signature: <span class="line short"></span> Date: <span class="line date"></span></p></td>';
    $signing = '<p>' . ($left ? 'Both parties confirm that the payment above is correct.' : 'Both parties have read agreement ' . $h($receipt['number']) . ', confirm the payment above and agree to the terms.') . '</p><table class="signs"><tr>'
        . $sign('Owner (Landlord)', $h($text['owner'])) . $sign('Tenant', $h($receipt['tenant'])) . '</tr>'
        . ($left ? '' : '<tr>' . $sign('Witness for the Owner', '') . $sign('Witness for the Tenant', '') . '</tr>') . '</table>'
        . (!empty($business['receipt_footer']) ? '<div class="foot">' . nl2br($h($business['receipt_footer'])) . '</div>' : '');
    // The signatures sit at the bottom of the page. In the PDF an unseen copy keeps their space free, and moves them to a new page when the terms fill this one.
    $body .= '<div class="signing-space" aria-hidden="true">' . $signing . '</div><div class="signing">' . $signing . '</div>';
    unset($business['receipt_footer']);
    $css = '@page{size:A4;margin:10mm 14mm}.top,h3{text-align:center}h1,h2,h3{font-weight:bold}h1{font-size:16pt}h2{margin:0 0 4px;font-size:10pt}.top img{width:auto!important;height:14mm!important;margin-bottom:2px!important}.heading{font-size:10pt}.intro{margin:3px 0 5px;text-align:justify}h3{font-size:9.5pt;margin:6px 0 2px;padding-bottom:1px;border-bottom:1px solid #111}body{font-size:8.5pt;line-height:1.2}
        .facts td{width:50%;padding:1px 8px 1px 0;border:0}.facts small{font-size:8.5pt}ol{margin:3px 0;padding-left:20px}li{margin-bottom:1px}
        .signing p,.signing-space p{margin:0 0 6px}.signs p{padding-top:8px}.signs td{width:50%;padding:4px 20px 2px 0;border:0}.signs td>b{display:block}
        .line{display:inline-block;width:52%;border-bottom:1px solid #111;height:11px}.short{width:36%}.date{width:26%}.foot{margin-top:6px;padding-top:6px}
        .signing{padding-top:12px;page-break-inside:avoid}.signing-space{display:none}
        @media print{body{display:flex;flex-direction:column;min-height:calc(100vh - 2px)}.signing{margin-top:auto}}
        @media dompdf{body{max-width:none;padding:0}.signing-space{display:block;visibility:hidden;padding-top:12px;page-break-inside:avoid}.signing{position:absolute;bottom:0;left:0;right:0}}';
    $heading = explode("\n", $h($text['heading']), 2);
    $top = $left ? '' : '<h1>' . $h($text['title']) . '</h1><div class="heading"><b>' . $heading[0] . '</b>' . (isset($heading[1]) ? '<br><small>' . nl2br($heading[1]) . '</small>' : '') . '</div>'
        . '<h2>Rent receipt ' . $h($receipt['number']) . '</h2>';
    return receipt_page('Rent receipt', $receipt['number'], '', '', [], $body, $business, false, $css, $top);
}

/** A4 gives the contract. A receipt roll gives a short slip. */
function rent_receipt_html(array $receipt, array $business, bool $thermal): string
{
    if (!$thermal) return rent_contract_html($receipt, $business);
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $money = fn($amount) => receipt_money($business, (float) $amount);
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
    return receipt_page('Rent receipt', $receipt['number'], 'Amount received', $money($receipt['amount']), $rows, '', $business, $thermal);
}

/**
 * A receipt page: previewed on screen, printed on a roll or A4, and turned into the PDF.
 * $amount, the values of $rows and $after are HTML that is already escaped. Empty rows, and an empty amount, are left out.
 * $top, also HTML, takes the place of the business name and the title.
 */
function receipt_page(string $title, string $number, string $amountLabel, string $amount, array $rows, string $after, array $business, bool $thermal, string $extraCss = '', string $top = ''): string
{
    $h = fn($value) => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    $css = 'body{font-family:"DejaVu Sans",Arial,sans-serif;font-size:11pt;line-height:1.45;color:#111;background:#fff;margin:0}
        h1{font-size:18pt;margin:0}h2{font-size:13pt;margin:2px 0 14px;font-weight:normal}small{color:#555}
        table{width:100%;border-collapse:collapse}td{padding:7px 4px;vertical-align:top;text-align:left;border-bottom:1px solid #ccc}
        td.right{text-align:right;font-weight:bold}.label{color:#555}
        .amount{margin:0 0 12px;padding:12px;border:2px solid #111;text-align:center}.amount b{font-size:20pt}
        .sign{margin-top:44px}.sign td{width:50%;border:0;padding:0 12px 0 0}.sign td:before{content:"";display:block;border-top:1px solid #111;margin-bottom:4px}
        .foot{margin-top:22px;border-top:1px dashed #555;padding-top:10px;text-align:center}
        @media screen{html{scrollbar-width:none}body{max-width:' . ($thermal ? '320px' : '640px') . ';margin:0 auto;padding:16px}}';
    $css .= $thermal
        ? '@page{size:80mm auto;margin:3mm}body{font-size:10pt}h1{font-size:14pt}h2{font-size:11pt}h1,h2,.top{text-align:center}
            .amount b{font-size:16pt}td{padding:4px 0;overflow-wrap:anywhere}@media print{small,.label{color:#000}}'
        : '@page{margin:14mm}';
    $css .= $extraCss;

    $logo = '';
    if (!empty($business['logo']) && ($size = @getimagesizefromstring((string) base64_decode(substr($business['logo'], strpos($business['logo'], ',') + 1))))) {
        $scale = min(($thermal ? 45 : 60) / $size[0], 22 / $size[1]);
        $logo = '<img src="' . $h($business['logo']) . '" alt="" style="width:' . round($size[0] * $scale, 1) . 'mm;height:' . round($size[1] * $scale, 1) . 'mm;margin-bottom:8px"><br>';
    }
    $ids = array_filter([!empty($business['tin']) ? 'TIN ' . $business['tin'] : '', !empty($business['vrn']) ? 'VRN ' . $business['vrn'] : '']);
    $body = '<div class="top">' . $logo . ($top ?: '<h1>' . $h($business['business_name'] ?? '') . '</h1>'
        . ($ids ? '<small>' . $h(implode(' · ', $ids)) . '</small>' : '') . '<h2>' . $h($title . ' ' . $number) . '</h2>') . '</div>'
        . ($amount !== '' ? '<div class="amount"><small>' . $h($amountLabel) . '</small><br><b>' . $amount . '</b></div>' : '') . ($rows ? '<table>' : '');
    foreach ($rows as $label => $value) {
        if ($value !== '') $body .= '<tr><td class="label">' . $label . '</td><td class="right">' . $value . '</td></tr>';
    }
    $body .= ($rows ? '</table>' : '') . $after;
    if (!empty($business['receipt_footer'])) $body .= '<div class="foot">' . nl2br($h($business['receipt_footer'])) . '</div>';

    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . $h($number) . '</title><style>' . $css . '</style></head><body>' . $body . '</body></html>';
}
