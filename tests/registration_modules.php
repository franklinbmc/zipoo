<?php
if (PHP_SAPI !== 'cli') exit;
require_once __DIR__ . '/../api/modules_lib.php';

foreach ([
    [['trade'], null, [['trade'], null]],
    [['property', 'trade', 'trade'], 'ignored', [['trade', 'property'], null]],
    [['laundry', 'other'], '  Salon  ', [['laundry'], 'Salon']],
    [['other'], 'Hotel', [[], 'Hotel']],
] as [$choices, $text, $expected]) {
    $actual = registration_modules(['modules' => $choices, 'module_other' => $text]);
    if ($actual !== $expected || decoded_modules(json_encode($actual[0])) !== $expected[0]) {
        throw new RuntimeException('Unexpected registration module selection');
    }
}
foreach ([[], ['modules' => 'trade'], ['modules' => [['trade']]], ['modules' => ['unknown']],
          ['modules' => ['other'], 'module_other' => '  '],
          ['modules' => ['other'], 'module_other' => str_repeat('x', 161)]] as $invalid) {
    try {
        registration_modules($invalid);
    } catch (InvalidArgumentException $e) {
        continue;
    }
    throw new RuntimeException('Accepted invalid selection');
}
echo "Registration module checks passed.\n";
