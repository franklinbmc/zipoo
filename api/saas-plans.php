<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

require_once __DIR__ . '/billing_lib.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if (empty($_SESSION['saas_admin_id'])) {
    respond(401, ['ok' => false, 'message' => 'Admin login required.']);
}

function request_group_rules(PDO $pdo): array
{
    $pdo->exec('CREATE TABLE IF NOT EXISTS tbl_module_request_rules (
        id TINYINT UNSIGNED PRIMARY KEY, revision BIGINT UNSIGNED NOT NULL,
        rules LONGTEXT NOT NULL, updated_by BIGINT UNSIGNED NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
    $row = $pdo->query('SELECT revision, rules FROM tbl_module_request_rules WHERE id = 1')->fetch(PDO::FETCH_ASSOC);
    return $row ? [(int) $row['revision'], json_decode($row['rules'], true, 512, JSON_THROW_ON_ERROR)] : [0, []];
}

function load_plans(PDO $pdo): array
{
    return $pdo->query(
        'SELECT p.*,
                (SELECT COUNT(*) FROM tbl_account_subscriptions s
                    JOIN tbl_account_businesses ab ON ab.account_id = s.account_id
                    JOIN tbl_businesses b ON b.id = ab.business_id WHERE s.plan_id = p.id) AS business_count
         FROM tbl_saas_plans p
         ORDER BY p.monthly_price ASC, p.plan_name ASC'
    )->fetchAll();
}

try {
    $pdo = db();
    ensure_billing_tables($pdo);
    $token = $_SESSION['module_pricing_token'] ??= bin2hex(random_bytes(24));

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        [$revision, $rules] = request_group_rules($pdo);
        $requests = $pdo->query('SELECT r.business_id, r.suggestion, b.business_name, r.created_at
            FROM tbl_module_requests r JOIN tbl_businesses b ON b.id = r.business_id
            ORDER BY r.created_at DESC, r.business_id DESC')->fetchAll(PDO::FETCH_ASSOC);
        respond(200, ['ok' => true, 'plans' => load_plans($pdo), 'modules' => module_catalog($pdo),
            'requests' => $requests, 'request_rules' => $rules, 'revision' => $revision, 'token' => $token]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
    }

    $action = trim((string) ($_POST['action'] ?? 'save'));
    $planId = (int) ($_POST['plan_id'] ?? 0);

    if ($action === 'group_requests') {
        if (!hash_equals($token, (string) ($_POST['token'] ?? ''))) {
            respond(403, ['ok' => false, 'message' => 'Refresh Plans before editing groups.']);
        }
        $label = is_string($_POST['label'] ?? null) ? trim($_POST['label']) : '';
        $keys = json_decode((string) ($_POST['keys'] ?? ''), true);
        if (!preg_match('/\A[^\p{Cc}]{1,160}\z/u', $label) || !preg_match('/\S/u', $label)
            || !is_array($keys) || !$keys || count($keys) > 3) {
            throw new DomainException('Enter a group name of up to 160 characters and select a group.');
        }
        foreach ($keys as $key) {
            if (!is_string($key) || $key === '' || strlen($key) > 4096) {
                throw new DomainException('Invalid group selection.');
            }
        }
        [$revision, $rules] = request_group_rules($pdo);
        $conflict = ['ok' => false, 'message' => 'Groups changed. Refresh Plans and review the updated list.'];
        if ((string) $revision !== ($_POST['revision'] ?? null)) respond(409, $conflict);
        // Keep all aliases when a previously merged group is renamed or merged again.
        $remaining = [];
        foreach ($rules as $rule) {
            if (array_intersect($keys, $rule['keys'])) {
                $keys = array_merge($keys, $rule['keys']);
            } else {
                $remaining[] = $rule;
            }
        }
        $remaining[] = ['label' => $label, 'keys' => array_values(array_unique($keys))];
        $json = json_encode($remaining, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
        $admin = (int) $_SESSION['saas_admin_id'];
        if ($revision === 0) {
            $save = $pdo->prepare('INSERT INTO tbl_module_request_rules (id, revision, rules, updated_by)
                VALUES (1, 1, ?, ?) ON DUPLICATE KEY UPDATE id = id');
            $save->execute([$json, $admin]);
        } else {
            $save = $pdo->prepare('UPDATE tbl_module_request_rules SET revision = revision + 1, rules = ?, updated_by = ?
                WHERE id = 1 AND revision = ?');
            $save->execute([$json, $admin, $revision]);
        }
        if (!$save->rowCount()) respond(409, $conflict);
        respond(200, ['ok' => true, 'request_rules' => $remaining, 'revision' => $revision + 1]);
    }

    if ($action === 'save_module_prices') {
        if (!hash_equals($token, (string) ($_POST['token'] ?? ''))) {
            respond(403, ['ok' => false, 'message' => 'Refresh Plans before saving prices.']);
        }
        $prices = $_POST['prices'] ?? [];
        if (!is_array($prices) || array_diff_key(BUSINESS_MODULES, $prices) || array_diff_key($prices, BUSINESS_MODULES)) {
            throw new DomainException('Supply a price for each available module.');
        }
        $pdo->beginTransaction();
        $save = $pdo->prepare('INSERT INTO tbl_module_prices (module_key, monthly_price, updated_by) VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE monthly_price = VALUES(monthly_price), updated_by = VALUES(updated_by)');
        foreach (array_keys(BUSINESS_MODULES) as $key) {
            $save->execute([$key, billing_money(billing_cents(trim((string) $prices[$key]))), $_SESSION['saas_admin_id']]);
        }
        $pdo->commit();
        respond(200, ['ok' => true, 'message' => 'Monthly module prices saved. Existing invoices are unchanged.', 'modules' => module_catalog($pdo)]);
    }
    if (!in_array($action, ['delete', 'save'], true)) throw new DomainException('Unknown action.');
    if ($action === 'delete') {
        if ($planId <= 0) {
            respond(422, ['ok' => false, 'message' => 'Select a valid plan.']);
        }
        $assigned = $pdo->prepare('SELECT 1 FROM tbl_account_subscriptions WHERE plan_id = ?
            UNION ALL SELECT 1 FROM tbl_account_subscription_invoices WHERE plan_id = ? AND status IN ("pending_payment","pending_review") LIMIT 1');
        $assigned->execute([$planId, $planId]);
        if ($assigned->fetchColumn()) throw new DomainException('Plan is assigned to a subscription or open invoice.');
        $used = $pdo->prepare('SELECT COUNT(*) FROM tbl_businesses b JOIN tbl_saas_plans p ON p.plan_name = b.plan_name WHERE p.id = :id');
        $used->execute([':id' => $planId]);
        if ((int) $used->fetchColumn() > 0) {
            respond(422, ['ok' => false, 'message' => 'Plan is used by businesses. Deactivate it instead.']);
        }
        $pdo->prepare('DELETE FROM tbl_saas_plans WHERE id = :id')->execute([':id' => $planId]);
        respond(200, ['ok' => true, 'message' => 'Plan deleted.', 'plans' => load_plans($pdo)]);
    }

    $name = trim((string) ($_POST['plan_name'] ?? ''));
    $price = billing_money(billing_cents(trim((string) ($_POST['monthly_price'] ?? ''))));
    $prior = [];
    if ($planId > 0) {
        $lookup = $pdo->prepare('SELECT * FROM tbl_saas_plans WHERE id = ?');
        $lookup->execute([$planId]);
        $prior = $lookup->fetch();
        if (!$prior) throw new DomainException('Plan not found.');
    }
    $extras = [
        ':branch' => billing_money(billing_cents(trim((string) ($_POST['extra_business_price'] ?? $prior['extra_business_price'] ?? '0')))),
        ':seat' => billing_money(billing_cents(trim((string) ($_POST['extra_user_price'] ?? $prior['extra_user_price'] ?? '0')))),
        ':sms' => max(0, (int) ($_POST['included_sms'] ?? $prior['included_sms'] ?? 0)),
    ];
    $users = max(1, (int) ($_POST['user_limit'] ?? 1));
    $businesses = max(1, (int) ($_POST['business_limit'] ?? 1));
    $status = trim((string) ($_POST['status'] ?? 'active'));
    $notes = trim((string) ($_POST['notes'] ?? ''));

    if ($name === '') {
        respond(422, ['ok' => false, 'message' => 'Plan name is required.']);
    }
    if (!in_array($status, ['active', 'inactive'], true)) {
        respond(422, ['ok' => false, 'message' => 'Invalid plan status.']);
    }

    if ($planId > 0) {
        $stmt = $pdo->prepare(
            'UPDATE tbl_saas_plans
             SET plan_name = :name, monthly_price = :price, user_limit = :users,
                 business_limit = :businesses, extra_business_price = :branch, extra_user_price = :seat, included_sms = :sms, status = :status, notes = :notes
             WHERE id = :id'
        );
        $stmt->execute($extras + [
            ':name' => $name,
            ':price' => $price,
            ':users' => $users,
            ':businesses' => $businesses,
            ':status' => $status,
            ':notes' => $notes,
            ':id' => $planId,
        ]);
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO tbl_saas_plans (plan_name, monthly_price, user_limit, business_limit, extra_business_price, extra_user_price, included_sms, status, notes)
             VALUES (:name, :price, :users, :businesses, :branch, :seat, :sms, :status, :notes)'
        );
        $stmt->execute($extras + [
            ':name' => $name,
            ':price' => $price,
            ':users' => $users,
            ':businesses' => $businesses,
            ':status' => $status,
            ':notes' => $notes,
        ]);
    }

    respond(200, ['ok' => true, 'message' => 'Plan saved.', 'plans' => load_plans($pdo)]);
} catch (DomainException $error) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(422, ['ok' => false, 'message' => $error->getMessage()]);
} catch (Throwable $error) {
    respond(500, ['ok' => false, 'message' => 'Unable to manage plans right now.']);
}
