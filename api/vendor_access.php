<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

/** Operational vendor APIs must check a live subscription, including staff sessions. */
function vendor_db(): PDO
{
    $pdo = db();
    $uid = (int) ($_SESSION['zipoo_user_id'] ?? 0);
    if (!$uid) return $pdo; // The endpoint owns authentication.
    require_once __DIR__ . '/billing_lib.php';
    $bid = (int) ($_SESSION['zipoo_business_id'] ?? 0);
    if (!$bid) {
        $stmt = $pdo->prepare('SELECT business_id FROM tbl_users WHERE id = ?');
        $stmt->execute([$uid]);
        $bid = (int) $stmt->fetchColumn();
    }
    if (!$bid) return $pdo;
    $stmt = $pdo->prepare('SELECT owner_user_id FROM tbl_businesses WHERE id = ?');
    $stmt->execute([$bid]);
    $owner = (int) $stmt->fetchColumn();
    if (!$owner) return $pdo;
    $sql = 'SELECT s.*, a.status AS account_status, s.next_due_date <= CURDATE() AS due
        FROM tbl_account_businesses b JOIN tbl_billing_accounts a ON a.id = b.account_id
        JOIN tbl_account_subscriptions s ON s.account_id = a.id WHERE b.business_id = ?';
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$bid]);
        $sub = $stmt->fetch();
    } catch (PDOException $e) {
        if ($e->getCode() !== '42S02') throw $e;
        $sub = null;
    }
    if (!$sub) {
        $id = ensure_business_account($pdo, $bid);
        ensure_account_subscription($pdo, $id);
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$bid]);
        $sub = $stmt->fetch();
        if (!$sub) throw new RuntimeException('Billing account unavailable.');
    }
    $adminHold = billing_admin_hold($sub);
    if (!$adminHold && billing_enforcement_paused($pdo, (int) $sub['account_id'])) return $pdo;
    $blocked = $adminHold || $sub['status'] === 'suspended';
    if (!$blocked && $sub['due']) {
        ensure_billing_tables($pdo);
        $state = billing_process_due($pdo, (int) $sub['account_id']);
        $blocked = $state['blocked'];
    }
    if ($blocked) {
        http_response_code(402);
        header('Content-Type: application/json');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => false, 'billing_required' => true, 'owner' => $uid === $owner,
            'message' => $uid === $owner ? 'Account suspended. Open Billing to review your subscription.'
                : 'Account suspended. Please contact the business owner to renew the subscription.']);
        exit;
    }
    return $pdo;
}
