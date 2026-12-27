<?php
// Public order status, opened from the receipt's QR code or the SMS link.
// It shows the status and whose shop it is, never anything about the customer: no name, phone, items or money.
declare(strict_types=1);

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');

$token = (string) ($_GET['t'] ?? '');
$stage = null;
$company = $address = $logo = $phone = '';
if (preg_match('/^[a-z0-9]{10}$/D', $token)) {
    try {
        require_once __DIR__ . '/api/db.php';
        $stmt = db()->prepare('SELECT stage, business_id FROM tbl_laundry_orders WHERE public_token=?');
        $stmt->execute([$token]);
        if ($found = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $stage = (int) $found['stage'];
            $bid = (int) $found['business_id'];
        }
    } catch (Throwable $e) {
        error_log('Order status: ' . $e->getMessage());
    }
}
// The shop's details are extras: the status still shows if one of them cannot be read.
if ($stage !== null) {
    try {
        $stmt = db()->prepare('SELECT b.business_name, l.district_name, l.region_name, u.phone FROM tbl_businesses b
            LEFT JOIN tbl_users u ON u.id=b.owner_user_id
            LEFT JOIN tbl_tanzania_locations l ON l.region_code=b.region_code AND l.district_code=b.district_code WHERE b.id=? LIMIT 1');
        $stmt->execute([$bid]);
        $shop = $stmt->fetch(PDO::FETCH_ASSOC) ?: [];
        $company = (string) ($shop['business_name'] ?? '');
        // Businesses have no phone of their own yet, so customers call the owner.
        $phone = preg_replace('/(?!^\+)\D/', '', trim((string) ($shop['phone'] ?? '')));
        $address = implode(', ', array_filter([$shop['district_name'] ?? '', $shop['region_name'] ?? '']));
    } catch (Throwable $e) {
        error_log('Order status company: ' . $e->getMessage());
    }
    try {
        $stmt = db()->prepare('SELECT setting_value FROM tbl_business_settings WHERE business_id=? AND setting_group="printing" AND setting_key="logo"');
        $stmt->execute([$bid]);
        $logo = (string) $stmt->fetchColumn();
    } catch (Throwable $e) {
        error_log('Order status logo: ' . $e->getMessage());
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
header{text-align:center;padding-bottom:18px;margin-bottom:18px;border-bottom:1px solid #e3e9f3}
header img{display:block;max-width:180px;max-height:80px;margin:0 auto 10px}
header strong{display:block;font-size:20px;overflow-wrap:anywhere}
header span{color:#5d6f8a;font-size:15px}
small{color:#5d6f8a;text-transform:uppercase;letter-spacing:.08em}
h1{margin:4px 0 0;font-size:28px}
ol{list-style:none;margin:22px 0 0;padding:0}
li{display:flex;gap:12px;align-items:center;padding:8px 0;color:#8a99b0}
li{position:relative}
li+li::after{content:"";position:absolute;left:10px;top:-10px;width:2px;height:20px;background:#c5d0e0}
li.done+li.done::after{background:#146bd9}
li::before{content:"";box-sizing:border-box;width:22px;height:22px;border-radius:50%;border:2px solid #c5d0e0;flex:none}
li.done{color:#10233f}
li.done::before{border-color:#146bd9;background:#146bd9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='white' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/14px no-repeat}
li[aria-current]{font-weight:700}
.thanks{margin:20px 0 0;padding-top:16px;border-top:1px solid #e3e9f3;text-align:center;color:#5d6f8a;font-size:14px}
.call{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:16px;min-height:48px;border-radius:12px;background:#146bd9;color:#fff;font-weight:700;text-decoration:none}
.call svg{width:20px;height:20px}
</style>
</head>
<body>
<main>
<?php if ($company !== ''): ?>
<header>
<?php if ($logo !== ''): ?><img src="<?= htmlspecialchars($logo) ?>" alt=""><?php endif ?>
<strong><?= htmlspecialchars($company) ?></strong>
<?php if ($address !== ''): ?><span><?= htmlspecialchars($address) ?></span><?php endif ?>
</header>
<?php endif ?>
<small>Order status</small>
<h1><?= htmlspecialchars($title) ?></h1>
<?php if ($stage !== null && $stage < 4): ?>
<ol>
<?php foreach ($steps as $n => $step): ?>
<li<?= $n <= $stage ? ' class="done"' : '' ?><?= $n === $stage ? ' aria-current="step"' : '' ?>><?= htmlspecialchars($step) ?></li>
<?php endforeach ?>
</ol>
<?php endif ?>
<?php if ($stage !== null): ?>
<p class="thanks">Thank you for your business.<?php if ($stage < 3): ?><br>Come with your receipt to collect.<?php endif ?></p>
<?php endif ?>
<?php if ($phone !== ''): ?>
<a class="call" href="tel:<?= htmlspecialchars($phone) ?>"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .57 3.6 1 1 0 0 1-.25 1z"/></svg>Call</a>
<?php endif ?>
</main>
</body>
</html>
