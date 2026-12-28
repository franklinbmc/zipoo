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
    'rate' => 300000.0, 'charge_type' => 'monthly', 'period' => '01-12-2026 → 31-12-2026', 'account' => 'Cash', 'amount' => 300000.0, 'paid_until' => '2026-12-31', 'balance' => 0.0];
foreach ([true, false] as $thermal) {
    $page = rent_receipt_html($receipt, ['business_name' => 'Shop & Co', 'currency' => 'TZS', 'receipt_footer' => 'Asante'], $thermal);
    foreach (['R-00012', '28-12-2026', 'A &lt;b&gt;', 'Shop &amp; Co', 'TZS 300,000', 'Asante'] as $text) {
        $check('receipt has ' . $text, true, str_contains($page, $text));
    }
    $check('receipt escapes names', false, str_contains($page, 'A <b>'));
}

echo "Real estate tests passed.\n";
