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
        'enabled' => $enabled, 'access' => $access, 'canLaundry' => $canLaundry, 'token' => $token] = module_context();
    $action = $_GET['action'] ?? 'list';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!hash_equals($token, (string) ($_POST['token'] ?? '')) || (int) ($_POST['business'] ?? 0) !== $bid) {
            respond(403, ['message' => 'Refresh the dashboard and check the active business.']);
        }
        $action = $_POST['action'] ?? '';
        if ($action === 'suggest') {
            try {
                $name = module_suggestion($_POST['module_other'] ?? null);
            } catch (InvalidArgumentException $e) {
                respond(422, ['message' => $e->getMessage()]);
            }
            save_module_suggestion($pdo, $bid, $name);
            respond(200, ['ok' => true]);
        }
        if ($action === 'save') {
            if (!$owner) respond(403, ['message' => 'Only the owner can change modules.']);
            $keys = $_POST['enabled'] ?? [];
            if (!is_array($keys) || !$keys || array_filter($keys, 'is_string') !== $keys || array_diff($keys, array_keys(BUSINESS_MODULES))) {
                respond(422, ['message' => 'Select at least one available module.']);
            }
            $pdo->beginTransaction();
            ['selected' => $selected, 'access' => $access] = business_module_state($pdo, $bid, true);
            $enabled = array_values(array_intersect(array_keys(BUSINESS_MODULES), $keys));
            $previous = json_decode((string) ($_POST['access'] ?? '[]'), true);
            if (!is_array($previous) || $previous != $access || $enabled !== effective_modules($enabled, $access)) {
                $pdo->rollBack();
                respond(409, ['message' => 'Module access is managed by the administrator. Refresh the dashboard and review the available modules.']);
            }
            // Preserve owner choices behind overrides, including when other modules are edited.
            $saved = array_merge(array_diff($enabled, array_keys($access)), array_intersect($selected, array_keys($access)));
            $canLaundry = in_array('laundry', $enabled, true);
            $pdo->prepare('INSERT INTO tbl_business_modules (business_id, enabled, updated_by) VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE enabled = VALUES(enabled), updated_by = VALUES(updated_by)')
                ->execute([$bid, json_encode($saved), $uid]);
            $pdo->commit();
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
        // Settings shows module management to admins only; the owner counts as super admin.
        $role = user_role_for_business($pdo, $bid, $uid);
        $admin = $owner || in_array($role, ['superAdmin', 'admin'], true);
        $permissions = user_permissions_for_business($pdo, $bid, $uid);
        respond(200, compact('role','permissions','enabled','access','owner','admin','bid','token','graceUntil','canLaundry') + ['catalog' => module_catalog($pdo, $accountId), 'name' => $business['business_name']]);
    }
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log($e->getMessage());
    respond(500, ['message' => 'Unable to load or save modules.']);
}
