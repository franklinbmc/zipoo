<?php
declare(strict_types=1);

const BUSINESS_MODULES = [
    'trade' => ['label' => 'Buying & Selling', 'routes' => ['sales', 'stock', 'suppliers'], 'default' => true],
    'property' => ['label' => 'Real Estate', 'routes' => ['realestate'], 'default' => true],
    'laundry' => ['label' => 'Dry Cleaning & Laundry', 'routes' => ['laundry'], 'default' => false, 'permission' => 'laundry.manage'],
];

function module_suggestion(mixed $value): string
{
    $name = is_string($value) ? trim($value) : '';
    if (!preg_match('/\A.{1,160}\z/u', $name) || !preg_match('/\S/u', $name)) {
        throw new InvalidArgumentException('Enter a module name of up to 160 characters.');
    }
    return $name;
}

function save_module_suggestion(PDO $pdo, int $businessId, string $name): void
{
    // Older installations allowed just one registration request per business.
    $primary = $pdo->query("SHOW INDEX FROM tbl_module_requests WHERE Key_name = 'PRIMARY'")
        ->fetchAll(PDO::FETCH_COLUMN, 4);
    if ($primary === ['business_id']) {
        $pdo->exec('ALTER TABLE tbl_module_requests DROP PRIMARY KEY, ADD PRIMARY KEY (business_id, suggestion)');
    }
    $pdo->prepare('INSERT INTO tbl_module_requests (business_id, suggestion) VALUES (?, ?)
        ON DUPLICATE KEY UPDATE created_at = created_at')->execute([$businessId, $name]);
}

function registration_modules(array $data): array
{
    $choices = $data['modules'] ?? [];
    if (!is_array($choices) || !$choices || array_filter($choices, 'is_string') !== $choices
        || array_diff($choices, [...array_keys(BUSINESS_MODULES), 'other'])) {
        throw new InvalidArgumentException('Select at least one module.');
    }
    $enabled = array_values(array_intersect(array_keys(BUSINESS_MODULES), $choices));
    $suggestion = null;
    if (in_array('other', $choices, true)) {
        $suggestion = module_suggestion($data['module_other'] ?? null);
    }
    return [$enabled, $suggestion];
}

function ensure_module_tables(PDO $pdo): void
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_module_requests (
        business_id BIGINT UNSIGNED NOT NULL,
        suggestion VARCHAR(160) NOT NULL,
        PRIMARY KEY (business_id, suggestion),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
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
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_account_module_access (
        account_id BIGINT UNSIGNED NOT NULL, module_key VARCHAR(64) NOT NULL,
        access_mode ENUM("enabled","disabled") NOT NULL, updated_by BIGINT UNSIGNED NOT NULL,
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

function account_module_access(PDO $pdo, int $accountId): array
{
    $stmt = $pdo->prepare('SELECT module_key, access_mode FROM tbl_account_module_access WHERE account_id = ?');
    $stmt->execute([$accountId]);
    return array_intersect_key($stmt->fetchAll(PDO::FETCH_KEY_PAIR), BUSINESS_MODULES);
}

function effective_modules(array $selected, array $access): array
{
    $enabled = [];
    foreach (BUSINESS_MODULES as $key => $_) {
        if (isset($access[$key]) ? $access[$key] === 'enabled' : in_array($key, $selected, true)) {
            $enabled[] = $key;
        }
    }
    return $enabled;
}

function business_module_state(PDO $pdo, int $businessId, bool $lock = false): array
{
    $stmt = $pdo->prepare('SELECT a.id, m.enabled FROM tbl_account_businesses ab
        JOIN tbl_billing_accounts a ON a.id = ab.account_id
        LEFT JOIN tbl_business_modules m ON m.business_id = ab.business_id
        WHERE ab.business_id = ?' . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$businessId]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) throw new RuntimeException('Billing account unavailable.');
    $selected = decoded_modules($row['enabled']);
    $access = account_module_access($pdo, (int) $row['id']);
    $enabled = effective_modules($selected, $access);
    return compact('selected', 'access', 'enabled');
}

function decoded_modules($saved): array
{
    return $saved === false || $saved === null ? array_keys(array_filter(BUSINESS_MODULES, fn($m) => $m['default']))
        : array_values(array_intersect(array_keys(BUSINESS_MODULES), json_decode($saved, true, 512, JSON_THROW_ON_ERROR)));
}

function require_business_module(PDO $pdo, int $businessId, string $key): void
{
    if ($businessId <= 0) respond(422, ['ok' => false, 'message' => 'No active business selected.']);
    ensure_module_tables($pdo);
    if (!in_array($key, business_module_state($pdo, $businessId)['enabled'], true)) {
        respond(403, ['ok' => false, 'message' => 'This module is disabled for this business.']);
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
    ensure_module_tables($pdo);
    ['enabled' => $enabled, 'access' => $access] = business_module_state($pdo, $bid);
    $canLaundry = in_array('laundry', $enabled, true) && ($owner
        || in_array(BUSINESS_MODULES['laundry']['permission'], user_permissions_for_business($pdo, $bid, $uid), true));
    $token = $_SESSION['modules_token'] ??= bin2hex(random_bytes(24));
    return compact('pdo', 'uid', 'bid', 'business', 'owner', 'enabled', 'access', 'canLaundry', 'token');
}
