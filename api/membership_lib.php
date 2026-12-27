<?php
declare(strict_types=1);

/**
 * Staff can open their own business and still work for their employer.
 * tbl_users.business_id is only the business being served right now, so the
 * lasting link to a business is the person's row in tbl_user_roles.
 */
require_once __DIR__ . '/permissions_lib.php';

/** SQL for "this user (alias u) belongs to the business", bound as :member_a and :member_b. */
const MEMBER_OF_BUSINESS_SQL = '(u.business_id = :member_a OR EXISTS
    (SELECT 1 FROM tbl_user_roles m WHERE m.user_id = u.id AND m.business_id = :member_b))';

function member_params(int $businessId): array
{
    return [':member_a' => $businessId, ':member_b' => $businessId];
}

/** Record the link to an employer before the person starts serving another business. */
function keep_membership(PDO $pdo, int $userId, int $businessId): void
{
    $stmt = $pdo->prepare('SELECT 1 FROM tbl_users u JOIN tbl_businesses b ON b.id = u.business_id
        WHERE u.id = ? AND u.business_id = ? AND b.owner_user_id <> u.id');
    $stmt->execute([$userId, $businessId]);
    if ($stmt->fetchColumn()) {
        user_role_for_business($pdo, $businessId, $userId);
    }
}

function owns_a_business(PDO $pdo, int $userId): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM tbl_businesses WHERE owner_user_id = ? LIMIT 1');
    $stmt->execute([$userId]);
    return (bool) $stmt->fetchColumn();
}

/** Take someone off a business without touching the account they use for their own. */
function release_staff(PDO $pdo, int $userId, int $businessId): void
{
    $pdo->prepare('DELETE FROM tbl_user_roles WHERE user_id = ? AND business_id = ?')->execute([$userId, $businessId]);
    $own = $pdo->prepare('SELECT id, business_name, business_type, region_code, district_code
        FROM tbl_businesses WHERE owner_user_id = ? ORDER BY id LIMIT 1');
    $own->execute([$userId]);
    $business = $own->fetch(PDO::FETCH_ASSOC);
    if ($business) {
        $pdo->prepare("UPDATE tbl_users SET business_id = ?, business_name = ?, business_type = ?, region_code = ?,
            district_code = ?, status = 'active' WHERE id = ? AND business_id = ?")
            ->execute([$business['id'], $business['business_name'], $business['business_type'],
                $business['region_code'], $business['district_code'], $userId, $businessId]);
    }
}
