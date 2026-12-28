<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/../api/realestate_lib.php';

$check = static function (string $what, $expected, $actual): void {
    if ($expected !== $actual) {
        throw new RuntimeException($what . ': expected ' . json_encode($expected) . ', got ' . json_encode($actual));
    }
};
// start, rate, charge type, paid, end date, today => next unpaid date, balance owed
$cases = [
    'nothing paid on the first day' => [['2026-10-01', 300000, 'monthly', 0, null, '2026-10-01'], '2026-10-01', 300000.0],
    'part payment is not a full month' => [['2026-10-01', 300000, 'monthly', 50000, null, '2026-10-15'], '2026-10-01', 250000.0],
    'one payment after three late months' => [['2026-10-01', 300000, 'monthly', 300000, null, '2026-12-28'], '2026-11-01', 600000.0],
    'paid ahead' => [['2026-10-01', 300000, 'monthly', 1800000, null, '2026-12-28'], '2027-04-01', 0.0],
    'due today' => [['2026-10-01', 300000, 'monthly', 600000, null, '2026-12-01'], '2026-12-01', 300000.0],
    'day before it is due' => [['2026-10-01', 300000, 'monthly', 600000, null, '2026-11-30'], '2026-12-01', 0.0],
    'started on the 31st' => [['2026-01-31', 100, 'monthly', 100, null, '2026-02-28'], '2026-02-28', 100.0],
    'back to the 31st after February' => [['2026-01-31', 100, 'monthly', 200, null, '2026-03-30'], '2026-03-31', 0.0],
    'daily' => [['2026-12-20', 10000, 'daily', 25000, null, '2026-12-24'], '2026-12-22', 25000.0],
    'cents' => [['2026-10-01', 0.1, 'monthly', 0.3, null, '2026-12-28'], '2027-01-01', 0.0],
    'yearly, second year due' => [['2025-10-01', 3600000, 'yearly', 3600000, null, '2026-12-28'], '2026-10-01', 3600000.0],
    'yearly, day before the second year' => [['2025-12-29', 3600000, 'yearly', 3600000, null, '2026-12-28'], '2026-12-29', 0.0],
    'yearly from 29 February' => [['2024-02-29', 1200000, 'yearly', 1200000, null, '2025-02-28'], '2025-02-28', 1200000.0],
    'not started yet' => [['2027-01-10', 300000, 'monthly', 0, null, '2026-12-28'], '2027-01-10', 0.0],
    'no rent' => [['2026-10-01', 0, 'monthly', 0, null, '2026-12-28'], '2027-01-01', 0.0],
    'ended with a debt' => [['2026-10-01', 300000, 'monthly', 300000, '2026-11-20', '2027-06-01'], '2026-11-01', 300000.0],
    'left on the day rent was due' => [['2026-10-01', 300000, 'monthly', 300000, '2026-11-01', '2027-06-01'], '2026-11-01', 0.0],
];
foreach ($cases as $name => [$in, $next, $owed]) {
    $math = compute_tenancy_rent_math($in[0], (float) $in[1], $in[2], (float) $in[3], $in[4], $in[5]);
    $check($name . ', next unpaid date', $next, $math['expected_date']);
    $check($name . ', balance', $owed, (float) $math['balance']);
}

$check('late payment settles the oldest month', ['start' => '2026-11-01', 'end' => '2026-11-30', 'part' => false],
    rent_payment_period('2026-10-01', 300000, 'monthly', 300000, 300000));
$check('part payment', ['start' => '2026-10-01', 'end' => '2026-10-31', 'part' => true],
    rent_payment_period('2026-10-01', 300000, 'monthly', 0, 50000));
$check('rest of a part payment and the next month', ['start' => '2026-10-01', 'end' => '2026-11-30', 'part' => false],
    rent_payment_period('2026-10-01', 300000, 'monthly', 50000, 550000));
$check('no rent', null, rent_payment_period('2026-10-01', 0, 'monthly', 0, 50000));

// 300,000 until December, 350,000 from January, 320,000 from March.
$tenancy = ['start_date' => '2026-10-01', 'rate' => '300000.00', 'status' => 'active', 'end_date' => null, 'rate_changes' => json_encode([
    ['from' => '2027-03-01', 'rate' => 320000, 'set' => '2027-02-01 09:00:00'], ['from' => '2027-01-01', 'rate' => 350000, 'set' => '2026-12-28 09:00:00']])];
$rates = rent_rates($tenancy);
foreach ([
    'past months keep the old rent' => [600000, '2026-12-28', '2026-12-01', 300000.0, 300000.0],
    'new rent is owed from its month' => [900000, '2027-01-01', '2027-01-01', 350000.0, 350000.0],
    'old rent does not settle a new month' => [1200000, '2027-01-15', '2027-01-01', 50000.0, 350000.0],
    'after two changes' => [900000, '2027-03-31', '2027-01-01', 1020000.0, 350000.0],
    'paid ahead over a change' => [1600000, '2026-12-28', '2027-03-01', 0.0, 320000.0],
] as $name => [$paid, $today, $next, $owed, $nextRate]) {
    $math = compute_tenancy_rent_math('2026-10-01', $rates, 'monthly', $paid, null, $today);
    $check($name . ', next unpaid date', $next, $math['expected_date']);
    $check($name . ', balance', $owed, (float) $math['balance']);
    $check($name . ', next rent', $nextRate, (float) $math['next_rate']);
}
$check('payment over a change', ['start' => '2026-12-01', 'end' => '2027-01-31', 'part' => false], rent_payment_period('2026-10-01', $rates, 'monthly', 600000, 650000));
$check('old amount after a change is a part', ['start' => '2027-01-01', 'end' => '2027-01-31', 'part' => true], rent_payment_period('2026-10-01', $rates, 'monthly', 900000, 300000));
$check('rent on a day', [300000.0, 350000.0, 320000.0], array_map(static fn($d) => rent_rate_on($rates, $d), ['2026-12-31', '2027-01-01', '2027-06-01']));
$check('an old receipt ignores later changes', 2, count(rent_rates($tenancy, '2027-01-05 10:00:00')));
$check('change moves to the next period', ['2027-01-15', '2027-02-15', '2027-02-28', '2027-01-20'],
    [rent_change_start('2026-10-15', '2027-01-15', 'monthly'), rent_change_start('2026-10-15', '2027-01-16', 'monthly'), rent_change_start('2026-10-31', '2027-02-01', 'monthly'), rent_change_start('2026-10-15', '2027-01-20', 'daily')]);

$entry = static fn(string $kind, float $amount): array => ['kind' => $kind, 'amount' => $amount];
$check('no deposit', 0.0, (float) deposit_held([]));
$check('deposit held', 50000.5, (float) deposit_held([$entry('received', 300000.5), $entry('rent', 100000), $entry('kept', 50000), $entry('returned', 100000)]));
$check('rent from the deposit is not the wallet', ['Deposit', 'Customer wallet', 'Cash'], array_map('rent_paid_from', [
    ['from_deposit' => 1, 'account_id' => null], ['account_id' => null], ['from_deposit' => 0, 'account_id' => 3, 'account_name' => 'Cash']]));

$check('no fixed lease end', null, lease_end_date(' ', '2026-10-01'));
$check('lease end', '2027-09-30', lease_end_date('2027-09-30', '2026-10-01'));
foreach (['2026-09-30', '2027-02-30', 'soon'] as $bad) {
    try {
        lease_end_date($bad, '2026-10-01');
    } catch (DomainException) {
        continue;
    }
    throw new RuntimeException('Invalid lease end accepted: ' . $bad);
}

require_once __DIR__ . '/../api/rent_receipt_lib.php';
$receipt = ['number' => rent_receipt_number(12), 'paid_date' => '2026-12-28', 'tenant' => 'A <b>', 'phone' => '', 'property' => 'Flats', 'unit' => '1',
    'rate' => 300000.0, 'charge_type' => 'monthly', 'period' => '01-12-2026 → 31-12-2026', 'account' => 'Cash', 'amount' => 300000.0, 'paid_until' => '2026-12-31', 'balance' => 0.0,
    'owner' => 'Owner & Son', 'owner_phone' => '0711', 'location' => '', 'start_date' => '2026-10-01', 'end_date' => null, 'ended' => false,
    'rent_changes' => [['from' => '2027-02-01', 'rate' => 350000.0]], 'deposit' => 300000.0, 'deposit_held' => 200000.0];
foreach ([true, false] as $thermal) {
    $page = rent_receipt_html($receipt, ['business_name' => 'Shop & Co', 'currency' => 'TZS', 'receipt_footer' => 'Asante'], $thermal);
    foreach (['R-00012', '28-12-2026', 'A &lt;b&gt;', 'Shop &amp; Co', 'TZS 300,000', 'Asante'] as $text) {
        $check('receipt has ' . $text, true, str_contains($page, $text));
    }
    $check('receipt escapes names', false, str_contains($page, 'A <b>'));
}

$page = rent_receipt_html($receipt, ['business_name' => 'Shop'], false);
foreach (['<h1>CONTRACT AGREEMENTS</h1>', 'between <b>Owner &amp; Son</b>', 'from 01-10-2026 with no fixed end', 'Rent receipt R-00012', 'Owner &amp; Son', 'No fixed end', 'TZS 350,000 from 01-02-2027', 'TZS 200,000', 'Witness for the Tenant', 'first day of each rental period'] as $text) {
    $check('contract has ' . $text, true, str_contains($page, $text));
}
$page = rent_receipt_html(['ended' => true, 'end_date' => '2026-12-01'] + $receipt, ['business_name' => 'Shop'], false);
$check('no terms after the tenant left', [false, false, true], [str_contains($page, 'CONTRACT'), str_contains($page, 'Terms'), str_contains($page, 'Signature')]);

$page = rent_receipt_html($receipt, ['business_name' => 'Shop', 'contract' => ['terms' => "1. No <b>pets</b>\n\n 2) Quiet after 22:00\n30 days notice"]], false);
$check('own terms replace the standard ones', [true, false], [str_contains($page, '<li>No &lt;b&gt;pets&lt;/b&gt;</li><li>Quiet after 22:00</li><li>30 days notice</li>'), str_contains($page, 'sublet')]);

$page = rent_receipt_html(['contract' => ['terms' => 'Two cats allowed']] + $receipt, ['business_name' => 'Shop', 'contract' => ['terms' => 'No pets', 'title' => 'LEASE', 'owner' => 'Mama <i>', 'intro' => "Between {Owner} and {nobody} <u>"]], false);
$check('one tenant has their own terms', [true, false], [str_contains($page, 'Two cats allowed'), str_contains($page, 'No pets')]);
$check('the top is what the admin wrote', [true, true, false], [str_contains($page, '<h1>LEASE</h1>'), str_contains($page, 'Between <b>Mama &lt;i&gt;</b> and {nobody} &lt;u&gt;'), str_contains($page, 'Owner &amp; Son')]);
$standard = standard_contract_text(['business_name' => 'Shop', 'tin' => '1'], 'Owner', '07');
$check('only changed parts are kept', ['title' => 'MY LEASE'], changed_contract_text(['title' => " MY\r\nLEASE ", 'heading' => "Shop\r\nTIN 1", 'owner' => '', 'terms' => "1. " . $standard['terms']] + $standard, $standard));

$deposit = ['number' => 'D-00007', 'kind' => 'returned', 'date' => '2026-12-28', 'tenant' => 'A <b>', 'phone' => '', 'property' => 'Flats', 'unit' => '1', 'account' => 'Cash',
    'amount' => 100000.0, 'totals' => ['received' => 300000.0, 'rent' => 150000.0, 'kept' => 50000.0, 'returned' => 100000.0], 'reasons' => 'Broken <i>', 'held' => 0.0];
$page = deposit_receipt_html($deposit, ['business_name' => 'Shop & Co'], true);
foreach (['Deposit return D-00007', 'TZS 300,000', 'TZS 150,000', 'TZS 50,000', 'Broken &lt;i&gt;', 'A &lt;b&gt;', 'Tenant signature'] as $text) {
    $check('deposit receipt has ' . $text, true, str_contains($page, $text));
}
$page = deposit_receipt_html(['kind' => 'received', 'held' => 300000.0] + $deposit, ['business_name' => 'Shop'], false);
$check('deposit receipt says it is not rent', [true, false], [str_contains($page, 'It is not rent'), str_contains($page, 'Used for rent')]);

echo "Real estate tests passed.\n";
