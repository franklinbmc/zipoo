<?php
declare(strict_types=1);

/**
 * A small QR code maker for short links, so no extra package or outside service is needed.
 * One size only: version 3, error correction M, byte mode, up to 42 characters (29 x 29 modules).
 */
function qr_matrix(string $text): array
{
    $length = strlen($text);
    if ($length > 42) throw new InvalidArgumentException('Too long for this QR code.');
    // Mode, length, text, end marker, then padding up to 44 data bytes.
    $bits = '0100' . sprintf('%08b', $length);
    for ($i = 0; $i < $length; $i++) $bits .= sprintf('%08b', ord($text[$i]));
    $bits .= '0000';
    $data = array_map('bindec', str_split($bits, 8));
    for ($pad = 0; count($data) < 44; $pad++) $data[] = $pad % 2 ? 0x11 : 0xEC;

    // Reed-Solomon: 26 check bytes over GF(256).
    $exp = $log = [];
    for ($i = 0, $x = 1; $i < 255; $i++) {
        $exp[$i] = $x;
        $log[$x] = $i;
        $x <<= 1;
        if ($x > 255) $x ^= 0x11D;
    }
    $multiply = fn(int $a, int $b): int => $a && $b ? $exp[($log[$a] + $log[$b]) % 255] : 0;
    $divisor = [1];
    for ($i = 0; $i < 26; $i++) {
        $next = array_merge($divisor, [0]);
        foreach ($divisor as $j => $value) $next[$j + 1] ^= $multiply($value, $exp[$i]);
        $divisor = $next;
    }
    $remainder = array_fill(0, 26, 0);
    foreach ($data as $byte) {
        $factor = $byte ^ array_shift($remainder);
        $remainder[] = 0;
        for ($j = 0; $j < 26; $j++) $remainder[$j] ^= $multiply($divisor[$j + 1], $factor);
    }
    $stream = '';
    foreach (array_merge($data, $remainder) as $byte) $stream .= sprintf('%08b', $byte);

    // Fixed patterns.
    $size = 29;
    $grid = $fixed = array_fill(0, $size, array_fill(0, $size, 0));
    $set = function (int $row, int $col, int $dark) use (&$grid, &$fixed, $size): void {
        if ($row < 0 || $col < 0 || $row >= $size || $col >= $size) return;
        $grid[$row][$col] = $dark;
        $fixed[$row][$col] = 1;
    };
    foreach ([[3, 3], [3, 25], [25, 3]] as [$r, $c]) {
        for ($y = -4; $y <= 4; $y++) for ($x = -4; $x <= 4; $x++) {
            $ring = max(abs($x), abs($y));
            $set($r + $y, $c + $x, $ring !== 2 && $ring !== 4 ? 1 : 0);
        }
    }
    for ($y = -2; $y <= 2; $y++) for ($x = -2; $x <= 2; $x++) $set(22 + $y, 22 + $x, max(abs($x), abs($y)) !== 1 ? 1 : 0);
    for ($i = 8; $i < $size - 8; $i++) {
        $set(6, $i, 1 - $i % 2);
        $set($i, 6, 1 - $i % 2);
    }
    $format = function (int $mask) use ($set, $size): void {
        $value = $mask; // Error correction M is 00, so the five data bits are just the mask.
        for ($i = 0, $rest = $value; $i < 10; $i++) $rest = ($rest << 1) ^ (($rest >> 9) * 0x537);
        $word = (($value << 10) | $rest) ^ 0x5412;
        $bit = fn(int $i): int => ($word >> $i) & 1;
        for ($i = 0; $i <= 5; $i++) $set($i, 8, $bit($i));
        $set(7, 8, $bit(6));
        $set(8, 8, $bit(7));
        $set(8, 7, $bit(8));
        for ($i = 9; $i < 15; $i++) $set(8, 14 - $i, $bit($i));
        for ($i = 0; $i < 8; $i++) $set(8, $size - 1 - $i, $bit($i));
        for ($i = 8; $i < 15; $i++) $set($size - 15 + $i, 8, $bit($i));
        $set($size - 8, 8, 1);
    };
    $format(0); // Reserve the places before the data goes in.

    // Data runs up and down in pairs of columns, from the bottom right.
    $index = 0;
    for ($right = $size - 1; $right >= 1; $right -= 2) {
        if ($right === 6) $right = 5;
        for ($step = 0; $step < $size; $step++) {
            $row = (($right + 1) & 2) === 0 ? $size - 1 - $step : $step;
            foreach ([$right, $right - 1] as $col) {
                if (!$fixed[$row][$col]) $grid[$row][$col] = (int) ($stream[$index++] ?? 0);
            }
        }
    }

    // Try all eight masks and keep the one that scans most easily.
    $masks = [
        fn($r, $c) => ($r + $c) % 2, fn($r, $c) => $r % 2, fn($r, $c) => $c % 3, fn($r, $c) => ($r + $c) % 3,
        fn($r, $c) => (intdiv($r, 2) + intdiv($c, 3)) % 2, fn($r, $c) => $r * $c % 2 + $r * $c % 3,
        fn($r, $c) => ($r * $c % 2 + $r * $c % 3) % 2, fn($r, $c) => (($r + $c) % 2 + $r * $c % 3) % 2,
    ];
    $plain = $grid;
    $best = null;
    $bestScore = PHP_INT_MAX;
    foreach ($masks as $mask => $rule) {
        $grid = $plain;
        for ($r = 0; $r < $size; $r++) for ($c = 0; $c < $size; $c++) {
            if (!$fixed[$r][$c] && $rule($r, $c) === 0) $grid[$r][$c] ^= 1;
        }
        $format($mask);
        $score = qr_penalty($grid);
        if ($score < $bestScore) {
            $bestScore = $score;
            $best = $grid;
        }
    }
    return $best;
}

/** The standard's four measures of how hard a pattern is to read. */
function qr_penalty(array $grid): int
{
    $size = count($grid);
    $score = $dark = 0;
    $lines = [];
    for ($i = 0; $i < $size; $i++) {
        $lines[] = implode('', $grid[$i]);
        $lines[] = implode('', array_column($grid, $i));
        $dark += array_sum($grid[$i]);
    }
    foreach ($lines as $line) {
        preg_match_all('/0{5,}|1{5,}/', $line, $runs);
        foreach ($runs[0] as $run) $score += strlen($run) - 2;
        $score += 40 * (preg_match_all('/(?=10111010000|00001011101)/', $line));
    }
    for ($r = 0; $r < $size - 1; $r++) for ($c = 0; $c < $size - 1; $c++) {
        $sum = $grid[$r][$c] + $grid[$r][$c + 1] + $grid[$r + 1][$c] + $grid[$r + 1][$c + 1];
        if ($sum === 0 || $sum === 4) $score += 3;
    }
    return $score + 10 * intdiv((int) abs($dark * 20 - $size * $size * 10), $size * $size);
}

/** The code as a PNG picture with its white border, ready for an <img> or a PDF. */
function qr_data_uri(string $text, int $scale = 8): string
{
    $grid = qr_matrix($text);
    $side = (count($grid) + 8) * $scale;
    $image = imagecreate($side, $side);
    imagecolorallocate($image, 255, 255, 255);
    $black = imagecolorallocate($image, 0, 0, 0);
    foreach ($grid as $r => $row) foreach ($row as $c => $dark) {
        if ($dark) imagefilledrectangle($image, ($c + 4) * $scale, ($r + 4) * $scale, ($c + 5) * $scale - 1, ($r + 5) * $scale - 1, $black);
    }
    ob_start();
    imagepng($image);
    return 'data:image/png;base64,' . base64_encode((string) ob_get_clean());
}
