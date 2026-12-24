<?php
declare(strict_types=1);
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
header('Content-Type: application/json');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

try {
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'business' => $business, 'owner' => $owner,
        'enabled' => $enabled, 'canLaundry' => $canLaundry, 'token' => $token] = module_context();
    $action = $_GET['action'] ?? 'list';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!hash_equals($token, (string) ($_POST['token'] ?? '')) || (int) ($_POST['business'] ?? 0) !== $bid) {
            respond(403, ['message' => 'Refresh the dashboard and check the active business.']);
        }
        $action = $_POST['action'] ?? '';
        if ($action === 'save') {
            if (!$owner) respond(403, ['message' => 'Only the owner can change modules.']);
            $keys = $_POST['enabled'] ?? [];
            if (!is_array($keys) || !$keys || array_diff($keys, array_keys(BUSINESS_MODULES))) {
                respond(422, ['message' => 'Select at least one available module.']);
            }
            $enabled = array_values(array_unique($keys));
            $pdo->prepare('INSERT INTO tbl_business_modules (business_id, enabled, updated_by) VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE enabled = VALUES(enabled), updated_by = VALUES(updated_by)')
                ->execute([$bid, json_encode($enabled), $uid]);
        } else {
            respond(400, ['message' => 'Unknown action.']);
        }
    } elseif ($action !== 'list') {
        respond(405, ['message' => 'Use POST for changes.']);
    }
    if (in_array($action, ['list','save'], true)) {
        $grace = $pdo->prepare('SELECT s.account_id, s.status, s.grace_until FROM tbl_account_subscriptions s
            JOIN tbl_account_businesses ab ON ab.account_id = s.account_id
            WHERE ab.business_id = ?');
        $grace->execute([$bid]);
        $subscription = $grace->fetch(PDO::FETCH_ASSOC);
        if (!$subscription) throw new RuntimeException('Billing account unavailable.');
        $accountId = (int) $subscription['account_id'];
        $graceUntil = $subscription['status'] === 'grace' && !billing_enforcement_paused($pdo, $accountId)
            ? $subscription['grace_until'] : null;
        respond(200, compact('enabled','owner','bid','token','graceUntil','canLaundry') + ['catalog' => module_catalog($pdo, $accountId), 'name' => $business['business_name']]);
    }
} catch (Throwable $e) {
    error_log($e->getMessage());
    respond(500, ['message' => 'Unable to load or save modules.']);
}
