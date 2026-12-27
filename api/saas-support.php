<?php
declare(strict_types=1);

/** Internal support cases and notes. Vendors never see these. */

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/saas_admin_lib.php';

$adminId = saas_require_admin();

try {
    $pdo = db();
    ensure_saas_support_tables($pdo);

    $findCase = static function (int $id) use ($pdo): array {
        $stmt = $pdo->prepare('SELECT c.*, b.business_name, u.full_name AS owner_name, u.phone, a.full_name AS created_by_name
            FROM tbl_saas_support_cases c
            LEFT JOIN tbl_businesses b ON b.id = c.business_id
            LEFT JOIN tbl_users u ON u.id = b.owner_user_id
            LEFT JOIN tbl_saas_admins a ON a.id = c.created_by
            WHERE c.id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: saas_respond(404, ['ok' => false, 'message' => 'Case not found.']);
    };

    $addNote = static function (int $businessId, ?int $caseId, string $body) use ($pdo, $adminId): void {
        $pdo->prepare('INSERT INTO tbl_saas_support_notes (business_id, case_id, admin_id, body) VALUES (?, ?, ?, ?)')
            ->execute([$businessId, $caseId, $adminId, $body]);
    };

    $followUp = static function (string $value): ?string {
        if ($value === '') {
            return null;
        }
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
        if (!$date || $date->format('Y-m-d') !== $value) {
            saas_respond(422, ['ok' => false, 'message' => 'Choose a valid follow-up date.']);
        }
        return $value;
    };

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $action = saas_param($_POST, 'action');
        $body = saas_param($_POST, 'body', 4000);

        if ($action === 'update_case') {
            $case = $findCase((int) ($_POST['case_id'] ?? 0));
            $status = saas_param($_POST, 'status');
            $priority = saas_param($_POST, 'priority');
            if (!in_array($status, SUPPORT_STATUSES, true) || !in_array($priority, SUPPORT_PRIORITIES, true)) {
                saas_respond(422, ['ok' => false, 'message' => 'Choose a valid status and priority.']);
            }
            $pdo->prepare('UPDATE tbl_saas_support_cases SET status = ?, priority = ?, follow_up_on = ?, updated_at = NOW() WHERE id = ?')
                ->execute([$status, $priority, $followUp(saas_param($_POST, 'follow_up_on')), $case['id']]);
            if ($body !== '') {
                $addNote((int) $case['business_id'], (int) $case['id'], $body);
            }
            saas_respond(200, ['ok' => true, 'message' => 'Case updated.']);
        }

        $businessId = (int) ($_POST['business_id'] ?? 0);
        $exists = $pdo->prepare('SELECT id FROM tbl_businesses WHERE id = ?');
        $exists->execute([$businessId]);
        if (!$exists->fetchColumn()) {
            saas_respond(422, ['ok' => false, 'message' => 'Choose a business.']);
        }

        if ($action === 'add_note') {
            if ($body === '') {
                saas_respond(422, ['ok' => false, 'message' => 'Write a note first.']);
            }
            $addNote($businessId, null, $body);
            saas_respond(201, ['ok' => true, 'message' => 'Note added.']);
        }

        if ($action === 'create_case') {
            $subject = saas_param($_POST, 'subject');
            $channel = saas_param($_POST, 'channel');
            $priority = saas_param($_POST, 'priority');
            if ($subject === '') {
                saas_respond(422, ['ok' => false, 'message' => 'Describe the problem in the subject.']);
            }
            if (!in_array($channel, SUPPORT_CHANNELS, true) || !in_array($priority, SUPPORT_PRIORITIES, true)) {
                saas_respond(422, ['ok' => false, 'message' => 'Choose a valid channel and priority.']);
            }
            $date = $followUp(saas_param($_POST, 'follow_up_on'));
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO tbl_saas_support_cases (business_id, subject, channel, priority, follow_up_on, created_by)
                VALUES (?, ?, ?, ?, ?, ?)')->execute([$businessId, $subject, $channel, $priority, $date, $adminId]);
            $caseId = (int) $pdo->lastInsertId();
            if ($body !== '') {
                $addNote($businessId, $caseId, $body);
            }
            $pdo->commit();
            saas_respond(201, ['ok' => true, 'message' => 'Case opened.', 'case_id' => $caseId]);
        }

        saas_respond(422, ['ok' => false, 'message' => 'Unknown action.']);
    }

    if (isset($_GET['id'])) {
        $case = $findCase((int) $_GET['id']);
        $notes = $pdo->prepare('SELECT n.body, n.created_at, a.full_name AS admin_name FROM tbl_saas_support_notes n
            LEFT JOIN tbl_saas_admins a ON a.id = n.admin_id WHERE n.case_id = ? ORDER BY n.id');
        $notes->execute([$case['id']]);
        saas_respond(200, ['ok' => true, 'case' => $case, 'notes' => $notes->fetchAll()]);
    }

    $where = [];
    $params = [];
    $status = saas_param($_GET, 'status') ?: 'unresolved';
    if (in_array($status, SUPPORT_STATUSES, true)) {
        $where[] = 'c.status = ?';
        $params[] = $status;
    } elseif ($status === 'due') {
        $where[] = 'c.status <> "resolved" AND c.follow_up_on <= CURDATE()';
    } elseif ($status === 'unresolved') {
        $where[] = 'c.status <> "resolved"';
    }
    $query = saas_param($_GET, 'q', 80);
    if ($query !== '') {
        $where[] = '(c.subject LIKE ? OR b.business_name LIKE ? OR u.phone LIKE ?)';
        array_push($params, saas_like($query), saas_like($query), saas_like($query));
    }
    $stmt = $pdo->prepare(
        'SELECT c.id, c.business_id, c.subject, c.channel, c.priority, c.status, c.follow_up_on, c.updated_at,
                b.business_name, u.phone,
                (c.status <> "resolved" AND c.follow_up_on <= CURDATE()) AS is_due
         FROM tbl_saas_support_cases c
         LEFT JOIN tbl_businesses b ON b.id = c.business_id
         LEFT JOIN tbl_users u ON u.id = b.owner_user_id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
        . ' ORDER BY c.status = "resolved", FIELD(c.priority, "urgent", "high", "normal", "low"), c.updated_at DESC LIMIT 200'
    );
    $stmt->execute($params);
    $counts = $pdo->query('SELECT status, COUNT(*) FROM tbl_saas_support_cases GROUP BY status')->fetchAll(PDO::FETCH_KEY_PAIR);
    $counts['due'] = (int) $pdo->query('SELECT COUNT(*) FROM tbl_saas_support_cases
        WHERE status <> "resolved" AND follow_up_on <= CURDATE()')->fetchColumn();
    saas_respond(200, ['ok' => true, 'cases' => $stmt->fetchAll(), 'counts' => $counts]);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('SaaS support: ' . $error->getMessage());
    saas_respond(500, ['ok' => false, 'message' => 'Unable to complete the support request.']);
}
