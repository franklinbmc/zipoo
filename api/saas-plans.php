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
    $data = $row ? json_decode($row['rules'], true, 512, JSON_THROW_ON_ERROR) : [];
    // The first version stored just the list of merged groups.
    return [(int) ($row['revision'] ?? 0), $data['groups'] ?? $data, $data['moves'] ?? [], $data['undo'] ?? []];
}

function latest_bulk_move(array $history): ?array
{
    $last = end($history);
    if (!$last || $last['admin'] !== (int) $_SESSION['saas_admin_id']) return null;
    return ['destination' => $last['destination'], 'requests' => $last['requests']];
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
        [$revision, $rules, $moves, $history] = request_group_rules($pdo);
        $requests = $pdo->query('SELECT r.business_id, r.suggestion, b.business_name, r.created_at
            FROM tbl_module_requests r JOIN tbl_businesses b ON b.id = r.business_id
            ORDER BY r.created_at DESC, r.business_id DESC')->fetchAll(PDO::FETCH_ASSOC);
        respond(200, ['ok' => true, 'plans' => load_plans($pdo), 'modules' => module_catalog($pdo),
            'requests' => $requests, 'request_rules' => $rules, 'moves' => $moves,
            'undo' => latest_bulk_move($history), 'revision' => $revision, 'token' => $token]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
    }

    $action = trim((string) ($_POST['action'] ?? 'save'));
    $planId = (int) ($_POST['plan_id'] ?? 0);

    if (in_array($action, ['group_requests', 'unmerge_requests', 'move_request', 'move_requests', 'undo_bulk_move'], true)) {
        if (!hash_equals($token, (string) ($_POST['token'] ?? ''))) {
            respond(403, ['ok' => false, 'message' => 'Refresh Plans before editing groups.']);
        }
        $label = is_string($_POST['label'] ?? null) ? trim($_POST['label']) : '';
        $keys = $action === 'undo_bulk_move' ? [] : json_decode((string) ($_POST['keys'] ?? ''), true);
        if (!is_array($keys) || array_values($keys) !== $keys || (!$keys && $action !== 'undo_bulk_move') || count($keys) > 3
            || ($action === 'group_requests' && (!preg_match('/\A[^\p{Cc}]{1,160}\z/u', $label) || !preg_match('/\S/u', $label)))) {
            throw new DomainException('Enter a group name of up to 160 characters and select a group.');
        }
        foreach ($keys as $key) {
            if (!is_string($key) || $key === '' || strlen($key) > 4096) {
                throw new DomainException('Invalid group selection.');
            }
        }
        [$revision, $rules, $moves, $history] = request_group_rules($pdo);
        $conflict = ['ok' => false, 'message' => 'Groups changed. Refresh Plans and review the updated list.'];
        if ((string) $revision !== ($_POST['revision'] ?? null)) respond(409, $conflict);
        // Only consecutive bulk operations can be reversed without undoing later edits.
        if (!in_array($action, ['move_requests', 'undo_bulk_move'], true)) $history = [];
        if ($action === 'undo_bulk_move') {
            if (!latest_bulk_move($history)) respond(409, $conflict);
            $last = array_pop($history);
            $restore = [];
            foreach ($last['requests'] as $item) {
                $restore[$item['business_id']][$item['suggestion']] = $item;
            }
            $remaining = $rules;
            if ($last['created']) {
                $remaining = array_values(array_filter($rules, static fn($rule) =>
                    $rule['keys'][0] !== $last['destination']));
            }
            $restored = [];
            foreach ($moves as $move) {
                $id = $move['business_id'];
                $text = $move['suggestion'];
                if (!isset($restore[$id][$text])) {
                    $restored[] = $move;
                    continue;
                }
                if ($move['target'] !== $last['destination']) respond(409, $conflict);
                // A missing target means the request originally used automatic grouping.
                if (isset($restore[$id][$text]['target'])) $restored[] = $restore[$id][$text];
                unset($restore[$id][$text]);
                if (!$restore[$id]) unset($restore[$id]);
            }
            if ($restore) respond(409, $conflict);
            $moves = $restored;
        } elseif ($action === 'move_requests') {
            $selection = json_decode((string) ($_POST['selection'] ?? ''), true);
            if (!is_array($selection) || !$selection || count($keys) !== 1) {
                throw new DomainException('Select requests and a destination.');
            }
            // Validate the complete selection before writing any changes.
            $available = [];
            foreach ($pdo->query('SELECT business_id, suggestion FROM tbl_module_requests') as $row) {
                $available[$row['business_id']][$row['suggestion']] = true;
            }
            $selected = [];
            foreach ($selection as $item) {
                $id = (int) ($item['business_id'] ?? 0);
                $text = $item['suggestion'] ?? null;
                if (!is_string($text) || !isset($available[$id][$text])) respond(409, $conflict);
                $selected[$id][$text] = ['business_id' => $id, 'suggestion' => $text];
            }
            $remaining = $rules;
            $destination = $keys[0];
            if (!empty($_POST['create'])) {
                $label = module_suggestion($label);
                // A split must not pull in unselected requests matching the new name.
                $destination = '@split:' . bin2hex(random_bytes(12));
                $remaining[] = ['label' => $label, 'keys' => [$destination], 'custom' => true];
            }
            $unaffected = [];
            foreach ($moves as $move) {
                if (isset($selected[$move['business_id']][$move['suggestion']])) {
                    $selected[$move['business_id']][$move['suggestion']] = $move;
                } else {
                    $unaffected[] = $move;
                }
            }
            $moves = $unaffected;
            $before = [];
            foreach ($selected as $business) {
                foreach ($business as $item) {
                    $before[] = $item;
                    $item['target'] = $destination;
                    $moves[] = $item;
                }
            }
            $history[] = ['admin' => (int) $_SESSION['saas_admin_id'], 'destination' => $destination,
                'created' => !empty($_POST['create']), 'requests' => $before];
            $history = array_slice($history, -10);
        } elseif ($action === 'move_request') {
            $id = (int) ($_POST['business_id'] ?? 0);
            $text = module_suggestion($_POST['suggestion'] ?? null);
            $check = $pdo->prepare('SELECT suggestion FROM tbl_module_requests WHERE business_id = ? AND suggestion = ?');
            $check->execute([$id, $text]);
            if ($check->fetchColumn() !== $text) respond(409, $conflict);
            $moves = array_values(array_filter($moves, static fn($move) =>
                $move['business_id'] !== $id || $move['suggestion'] !== $text));
            if (empty($_POST['restore'])) {
                $moves[] = ['business_id' => $id, 'suggestion' => $text, 'target' => $keys[0]];
            }
            $remaining = $rules;
        } else {
            $remaining = $matched = [];
            foreach ($rules as $rule) {
                if (array_intersect($keys, $rule['keys'])) {
                    $matched[] = $rule;
                } else {
                    $remaining[] = $rule;
                }
            }
            if ($action === 'unmerge_requests') {
                if (count($keys) !== 1 || count($matched) !== 1 || !empty($matched[0]['custom']) || $matched[0]['keys'][0] !== $keys[0]) {
                    throw new DomainException('Select one merged group.');
                }
                // Older merges have no history. Removing their rule restores automatic grouping.
                $remaining = array_merge($remaining, $matched[0]['previous'] ?? []);
            } else {
                $group = ['label' => $label];
                if (count($keys) === 3) {
                    $group['previous'] = $matched;
                } elseif (!empty($matched[0]['custom'])) {
                    $group['custom'] = true;
                    $keys = [$keys[0]];
                } elseif (isset($matched[0]['previous'])) {
                    $group['previous'] = $matched[0]['previous'];
                }
                foreach ($matched as $rule) $keys = array_merge($keys, $rule['keys']);
                $group['keys'] = array_values(array_unique($keys));
                $remaining[] = $group;
            }
        }
        $json = json_encode(['groups' => $remaining, 'moves' => $moves, 'undo' => $history], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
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
        respond(200, ['ok' => true, 'request_rules' => $remaining, 'moves' => $moves,
            'destination' => $destination ?? null, 'undo' => latest_bulk_move($history), 'revision' => $revision + 1]);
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
} catch (DomainException|InvalidArgumentException $error) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    respond(422, ['ok' => false, 'message' => $error->getMessage()]);
} catch (Throwable $error) {
    respond(500, ['ok' => false, 'message' => 'Unable to manage plans right now.']);
}
