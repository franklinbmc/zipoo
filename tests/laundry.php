<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/../api/laundry_lib.php';

$shirt = ['garment'=>'Shirt', 'service'=>'Press', 'unit'=>'pc', 'qty'=>'2', 'price'=>'2000'];
$load = ['garment'=>'Bedding', 'service'=>'Wash', 'unit'=>'kg', 'qty'=>'1.25', 'price'=>'3200'];
[$lines, $discount, $total] = laundry_items(['items'=>[$shirt, $load], 'discount'=>'500']);
if ($total !== '7500.00' || $discount !== '500.00' || $lines[1]['amount'] !== '4000.00') {
    throw new RuntimeException('Incorrect order total.');
}
[, , $rounded] = laundry_items(['items'=>[array_replace($load, ['qty'=>'0.50', 'price'=>'10.01'])]]);
if ($rounded !== '5.01') throw new RuntimeException('Incorrect rounding.');

$cases = [
    ['items'=>[]],
    ['items'=>array_fill(0, 51, $shirt)],
    ['items'=>[$shirt], 'discount'=>'5000'],
    ['items'=>[$shirt], 'discount'=>'-1'],
    ['items'=>[array_replace($shirt, ['qty'=>'1.5'])]],
    ['items'=>[array_replace($load, ['qty'=>'1001'])]],
    ['items'=>[array_replace($load, ['unit'=>'unknown'])]],
    ['items'=>[array_replace($load, ['price'=>'0'])]],
    ['items'=>[array_replace($load, ['price'=>'3.141'])]],
    ['items'=>[array_replace($shirt, ['service'=>''])]],
];
foreach ($cases as $case) {
    try {
        laundry_items($case);
    } catch (DomainException) {
        continue;
    }
    throw new RuntimeException('Invalid laundry order accepted: ' . json_encode($case));
}
$setup = laundry_setup(['discount'=>'7.5', 'days'=>'2', 'time'=>'09:30', 'services'=>['Dry Clean'=>'3', 'Iron only'=>''], 'sms'=>false]);
if ($setup['discount'] != 7.5 || $setup['days'] !== 2 || $setup['services'] !== ['dry clean'=>3] || $setup['sms']) {
    throw new RuntimeException('Incorrect quick setup.');
}
if (laundry_setup()['days'] !== 1) throw new RuntimeException('Incorrect setup defaults.');
foreach ([['discount'=>'100'], ['days'=>'91'], ['days'=>'1.5'], ['time'=>'24:00'], ['services'=>['Wash'=>'-1']]] as $case) {
    try {
        laundry_setup($case);
    } catch (DomainException) {
        continue;
    }
    throw new RuntimeException('Invalid quick setup accepted: ' . json_encode($case));
}
if (laundry_setup()['prefix'] !== 'L-' || laundry_setup(['prefix'=>'CW/'])['prefix'] !== 'CW/') throw new RuntimeException('Incorrect order prefix.');
if (laundry_format_ref('CW/', 7) !== 'CW/00007') throw new RuntimeException('Incorrect order number.');
foreach (['<b>', 'ABCDEFGHIJK', 'a%b'] as $bad) {
    try {
        laundry_setup(['prefix'=>$bad]);
    } catch (DomainException) {
        continue;
    }
    throw new RuntimeException("Invalid order prefix accepted: $bad");
}
if (laundry_discount_limit(1500_00, 7.5, 'TZS') !== 113_00 || laundry_discount_limit(1500_00, 7.5, 'USD') !== 112_50) {
    throw new RuntimeException('Incorrect discount limit.');
}
$shares = laundry_share_discount([10000_00, 1500_00], 1000_00, 'TZS');
if (array_sum($shares) !== 1000_00 || $shares !== [870_00, 130_00]) throw new RuntimeException('Incorrect discount sharing: ' . json_encode($shares));
if (laundry_share_discount([100_00, 100_00, 100_00], 0, 'TZS') !== [0, 0, 0]) throw new RuntimeException('A discount appeared.');
if (array_sum(laundry_share_discount([3_33, 3_33, 3_34], 1_00, 'USD')) !== 1_00) throw new RuntimeException('Cents were lost.');
echo "Laundry pricing and validation passed.\n";
