<?php
declare(strict_types=1);

const BUSINESS_MODULES = [
    'trade' => ['label' => 'Buy and Sale', 'routes' => ['sales', 'stock', 'suppliers'], 'default' => true],
    'property' => ['label' => 'Real Estate', 'routes' => ['realestate'], 'default' => true],
    'laundry' => ['label' => 'Dry Cleaning & Laundry', 'routes' => ['laundry'], 'default' => false, 'permission' => 'laundry.manage'],
];

function ensure_module_tables(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_business_modules (
        business_id BIGINT UNSIGNED PRIMARY KEY, enabled TEXT NOT NULL,
        updated_by BIGINT UNSIGNED NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_module_prices (
        module_key VARCHAR(64) PRIMARY KEY, monthly_price DECIMAL(14,2) NOT NULL DEFAULT 0,
        updated_by BIGINT UNSIGNED NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB');
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_account_module_prices (
        account_id BIGINT UNSIGNED NOT NULL, module_key VARCHAR(64) NOT NULL,
        monthly_price DECIMAL(14,2) NOT NULL, updated_by BIGINT UNSIGNED NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (account_id, module_key)
    ) ENGINE=InnoDB');
}

function account_module_prices(PDO $pdo, int $accountId): array
{
    $stmt = $pdo->prepare('SELECT module_key, monthly_price FROM tbl_account_module_prices WHERE account_id = ?');
    $stmt->execute([$accountId]);
    return $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
}

function module_catalog(PDO $pdo, ?int $accountId = null): array
{
    $prices = $pdo->query('SELECT module_key, monthly_price FROM tbl_module_prices')->fetchAll(PDO::FETCH_KEY_PAIR);
    if ($accountId !== null) {
        // A zero price is an explicit waiver. Only missing keys inherit the platform price.
        $prices = account_module_prices($pdo, $accountId) + $prices;
    }
    $catalog = BUSINESS_MODULES;
    foreach ($catalog as $key => &$module) {
        $module['monthly_price'] = $prices[$key] ?? '0.00';
    }
    return $catalog;
}

function business_modules(PDO $pdo, int $businessId): array
{
    ensure_module_tables($pdo);
    $stmt = $pdo->prepare('SELECT enabled FROM tbl_business_modules WHERE business_id = ?');
    $stmt->execute([$businessId]);
    $saved = $stmt->fetchColumn();
    return decoded_modules($saved);
}

function decoded_modules($saved): array
{
    return $saved === false || $saved === null ? array_keys(array_filter(BUSINESS_MODULES, fn($m) => $m['default']))
        : array_values(array_intersect(array_keys(BUSINESS_MODULES), json_decode($saved, true, 512, JSON_THROW_ON_ERROR)));
}

function require_business_module(PDO $pdo, int $businessId, string $key): void
{
    if (!in_array($key, business_modules($pdo, $businessId), true)) {
        respond(403, ['ok' => false, 'message' => 'The owner has disabled this module for this business.']);
    }
}

function module_context(): array
{
    $uid = (int) ($_SESSION['zipoo_user_id'] ?? 0);
    if (!$uid) respond(401, ['message' => 'Please sign in.']);
    $pdo = vendor_db();
    $stmt = $pdo->prepare('SELECT b.id, b.business_name, b.owner_user_id FROM tbl_users u
        JOIN tbl_businesses b ON b.id = COALESCE(NULLIF(?,0), u.business_id)
        WHERE u.id = ? AND (b.owner_user_id = u.id OR b.id = u.business_id)');
    $stmt->execute([(int) ($_SESSION['zipoo_business_id'] ?? 0), $uid]);
    $business = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$business) respond(403, ['message' => 'Select a business.']);
    $bid = (int) $business['id'];
    $owner = (int) $business['owner_user_id'] === $uid;
    $enabled = business_modules($pdo, $bid);
    $canLaundry = $owner || (in_array('laundry', $enabled, true)
        && in_array(BUSINESS_MODULES['laundry']['permission'], user_permissions_for_business($pdo, $bid, $uid), true));
    $token = $_SESSION['modules_token'] ??= bin2hex(random_bytes(24));
    return compact('pdo', 'uid', 'bid', 'business', 'owner', 'enabled', 'canLaundry', 'token');
}
