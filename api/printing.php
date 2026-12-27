<?php
declare(strict_types=1);
require_once __DIR__ . '/vendor_access.php';
require_once __DIR__ . '/modules_lib.php';
require_once __DIR__ . '/permissions_lib.php';
require_once __DIR__ . '/print_lib.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload + ['ok' => $status < 400]);
    exit;
}

try {
    ['pdo' => $pdo, 'uid' => $uid, 'bid' => $bid, 'owner' => $owner, 'token' => $token] = module_context();
    $admin = $owner || in_array(user_role_for_business($pdo, $bid, $uid), ['superAdmin', 'admin'], true);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data) || !hash_equals($token, (string) ($data['token'] ?? '')) || (int) ($data['business'] ?? 0) !== $bid) {
            respond(403, ['message' => 'Refresh the workspace and check your active business.']);
        }
        if (!$admin) respond(403, ['message' => 'Only an admin can change printing.']);
        // The logo and the printer type are saved separately.
        if (array_key_exists('logo', $data)) save_business_logo($pdo, $bid, (string) $data['logo']);
        else save_business_printer($pdo, $bid, (string) ($data['printer'] ?? ''));
    } elseif ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        respond(405, ['message' => 'Use GET or POST.']);
    }
    respond(200, ['printer' => business_printer($pdo, $bid), 'logo' => business_logo($pdo, $bid), 'admin' => $admin, 'bid' => $bid, 'token' => $token]);
} catch (DomainException $e) {
    respond(422, ['message' => $e->getMessage()]);
} catch (Throwable $e) {
    error_log('Printing: ' . $e->getMessage());
    respond(500, ['message' => 'Could not save the print setting.']);
}
