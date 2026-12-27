<?php
// Public order status, opened from the receipt's QR code or the SMS link.
// It shows the status and nothing else: no name, phone, items or money.
declare(strict_types=1);

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');

$token = (string) ($_GET['t'] ?? '');
$stage = null;
if (preg_match('/^[a-z0-9]{10}$/D', $token)) {
    try {
        require_once __DIR__ . '/api/db.php';
        $stmt = db()->prepare('SELECT stage FROM tbl_laundry_orders WHERE public_token=?');
        $stmt->execute([$token]);
        $found = $stmt->fetchColumn();
        if ($found !== false) $stage = (int) $found;
    } catch (Throwable $e) {
        error_log('Order status: ' . $e->getMessage());
    }
}
if ($stage === null) http_response_code(404);
$steps = ['Received', 'Cleaning', 'Ready for collection', 'Collected'];
$title = $stage === null ? 'Order not found' : ($stage === 4 ? 'Cancelled' : $steps[$stage]);
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Order status</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f7fc;color:#10233f;font:17px/1.5 system-ui,Arial,sans-serif}
main{box-sizing:border-box;width:min(100% - 32px,360px);padding:28px 24px;background:#fff;border-radius:20px;box-shadow:0 10px 30px #03152b14}
small{color:#5d6f8a;text-transform:uppercase;letter-spacing:.08em}
h1{margin:4px 0 0;font-size:28px}
ol{list-style:none;margin:22px 0 0;padding:0}
li{display:flex;gap:12px;align-items:center;padding:8px 0;color:#8a99b0}
li::before{content:"";width:16px;height:16px;border-radius:50%;border:2px solid #c5d0e0;flex:none}
li.done{color:#10233f}
li.done::before{background:#146bd9;border-color:#146bd9}
li[aria-current]{font-weight:700}
</style>
</head>
<body>
<main>
<small>Order status</small>
<h1><?= htmlspecialchars($title) ?></h1>
<?php if ($stage !== null && $stage < 4): ?>
<ol>
<?php foreach ($steps as $n => $step): ?>
<li<?= $n <= $stage ? ' class="done"' : '' ?><?= $n === $stage ? ' aria-current="step"' : '' ?>><?= htmlspecialchars($step) ?></li>
<?php endforeach ?>
</ol>
<?php endif ?>
</main>
</body>
</html>
