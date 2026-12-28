<?php
declare(strict_types=1);

/**
 * Shared Real Estate (rentals) schema helpers. Safe to require_once from any
 * endpoint or migration: declares functions only, no request-handling side effects.
 *
 * Model: a property contains one or more rentable units. A tenancy links a unit
 * to a tenant (tbl_customers row). Rent payments post income into Bank & Cash.
 */

function ensure_realestate_tables(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_properties (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            name VARCHAR(190) NOT NULL,
            type VARCHAR(50) NOT NULL DEFAULT "residential",
            location VARCHAR(255) NULL,
            notes TEXT NULL,
            status ENUM("active", "inactive") NOT NULL DEFAULT "active",
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_prop_biz (business_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_property_units (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            property_id INT UNSIGNED NOT NULL,
            name VARCHAR(190) NOT NULL,
            charge_type ENUM("daily", "monthly") NOT NULL DEFAULT "monthly",
            rate DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
            status ENUM("vacant", "occupied", "inactive") NOT NULL DEFAULT "vacant",
            notes TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_unit_biz_prop (business_id, property_id),
            KEY idx_unit_status (business_id, status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_tenancies (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            property_id INT UNSIGNED NOT NULL,
            unit_id INT UNSIGNED NOT NULL,
            customer_id BIGINT UNSIGNED NOT NULL,
            charge_type ENUM("daily", "monthly") NOT NULL DEFAULT "monthly",
            rate DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
            start_date DATE NOT NULL,
            end_date DATE NULL,
            deposit DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
            status ENUM("active", "ended") NOT NULL DEFAULT "active",
            notes TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_ten_biz_unit (business_id, unit_id),
            KEY idx_ten_biz_status (business_id, status),
            KEY idx_ten_customer (customer_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_rent_payments (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            tenancy_id INT UNSIGNED NOT NULL,
            unit_id INT UNSIGNED NOT NULL,
            property_id INT UNSIGNED NOT NULL,
            customer_id BIGINT UNSIGNED NOT NULL,
            amount DECIMAL(14, 2) NOT NULL DEFAULT 0.00,
            period_label VARCHAR(50) NULL,
            period_start DATE NULL,
            period_end DATE NULL,
            paid_date DATE NOT NULL,
            account_id INT UNSIGNED NULL,
            account_txn_id BIGINT UNSIGNED NULL,
            notes TEXT NULL,
            created_by INT UNSIGNED NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            KEY idx_rent_biz_ten (business_id, tenancy_id),
            KEY idx_rent_biz_date (business_id, paid_date)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_realestate_staff (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            name VARCHAR(190) NOT NULL,
            phone VARCHAR(50) NULL,
            role VARCHAR(50) NOT NULL DEFAULT "caretaker",
            property_id INT UNSIGNED NULL,
            notes TEXT NULL,
            status ENUM("active", "inactive") NOT NULL DEFAULT "active",
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            KEY idx_restaff_biz (business_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

/** Self-heals the structured period columns on tbl_rent_payments for pre-existing databases. */
function ensure_rent_period_columns(PDO $pdo): void
{
    $addColumn = static function (string $table, string $column, string $definition) use ($pdo): void {
        try {
            $cols = $pdo->query("SHOW COLUMNS FROM {$table} LIKE '{$column}'")->fetchAll();
        } catch (Throwable) {
            return;
        }
        if (empty($cols)) {
            $pdo->exec("ALTER TABLE {$table} ADD COLUMN {$column} {$definition}");
        }
    };

    $addColumn('tbl_rent_payments', 'period_start', 'DATE NULL AFTER period_label');
    $addColumn('tbl_rent_payments', 'period_end', 'DATE NULL AFTER period_start');
}

/** Self-heals utilities and amenities columns on tbl_property_units for pre-existing databases. */
function ensure_property_units_extended_columns(PDO $pdo): void
{
    $addColumn = static function (string $table, string $column, string $definition) use ($pdo): void {
        try {
            $cols = $pdo->query("SHOW COLUMNS FROM {$table} LIKE '{$column}'")->fetchAll();
        } catch (Throwable) {
            return;
        }
        if (empty($cols)) {
            $pdo->exec("ALTER TABLE {$table} ADD COLUMN {$column} {$definition}");
        }
    };

    $addColumn('tbl_property_units', 'utilities', 'TEXT NULL AFTER notes');
    $addColumn('tbl_property_units', 'amenities', 'TEXT NULL AFTER utilities');
}

/** The date $count rent periods after $start. A month that is too short gives its last day (31 Jan + 1 month = 28 Feb). */
function rent_period_date(DateTimeImmutable $start, int $count, string $chargeType): DateTimeImmutable
{
    if ($chargeType === 'daily') return $start->modify(sprintf('%+d days', $count));
    $month = $start->modify('first day of this month')->modify(sprintf('%+d months', $chargeType === 'yearly' ? $count * 12 : $count));
    $day = min((int) $start->format('j'), (int) $month->format('t'));
    return $month->setDate((int) $month->format('Y'), (int) $month->format('n'), $day);
}

/** How many rent periods have started by $until, counting that day. Rent is due on the first day of each period. */
function rent_periods_due(DateTimeImmutable $start, DateTimeImmutable $until, string $chargeType): int
{
    if ($until < $start) return 0;
    if ($chargeType === 'daily') return (int) $start->diff($until)->days + 1;
    $months = ((int) $until->format('Y') - (int) $start->format('Y')) * 12 + (int) $until->format('n') - (int) $start->format('n');
    $count = $chargeType === 'yearly' ? intdiv($months, 12) : $months;
    if (rent_period_date($start, $count, $chargeType) > $until) $count--;
    return $count + 1;
}

/**
 * What a tenant has paid for and what they still owe. Money always settles the oldest unpaid period first,
 * so only the total paid matters, not the period typed on each payment.
 * $endDate is given for an ended tenancy: no rent is charged for periods starting on or after it.
 * The page repeats this calculation for offline use: keep computeRentMath in app.js the same.
 */
function compute_tenancy_rent_math(string $startDate, float $rate, string $chargeType, float $totalPaid, ?string $endDate = null, ?string $todayDate = null): array
{
    $start = new DateTimeImmutable($startDate);
    $today = new DateTimeImmutable($todayDate ?? 'today');
    $until = $endDate !== null && $endDate !== '' ? min($today, (new DateTimeImmutable($endDate))->modify('-1 day')) : $today;

    $stayDiff = $start->diff($today);
    if ($start > $today) {
        $daysUntil = (int) $today->diff($start)->format('%a');
        $stayText = 'Starts in ' . $daysUntil . ' day' . ($daysUntil !== 1 ? 's' : '');
    } else {
        $parts = [];
        if ($stayDiff->y > 0) $parts[] = $stayDiff->y . ' yr' . ($stayDiff->y > 1 ? 's' : '');
        if ($stayDiff->m > 0) $parts[] = $stayDiff->m . ' mo' . ($stayDiff->m > 1 ? 's' : '');
        if ($stayDiff->d > 0 || empty($parts)) $parts[] = $stayDiff->d . ' day' . ($stayDiff->d !== 1 ? 's' : '');
        $stayText = implode(' ', $parts);
    }

    // Whole cents, so that dividing never loses a period to rounding.
    $rateCents = (int) round($rate * 100);
    $paidCents = (int) round($totalPaid * 100);
    $periodsDue = rent_periods_due($start, $until, $chargeType);
    // Free units never owe anything.
    $periodsCovered = $rateCents > 0 ? intdiv(max(0, $paidCents), $rateCents) : $periodsDue;
    $expectedDate = rent_period_date($start, $periodsCovered, $chargeType);

    return [
        'stay_duration' => $stayText,
        'periods_covered' => $periodsCovered,
        'expected_date' => $expectedDate->format('Y-m-d'),
        'paid_until' => $periodsCovered > 0 ? $expectedDate->modify('-1 day')->format('Y-m-d') : null,
        'days_diff' => (int) $today->diff($expectedDate)->format('%r%a'),
        'balance' => max(0, $periodsDue * $rateCents - $paidCents) / 100,
    ];
}

/** The agreed last day of a lease, or null when there is no fixed end. */
function lease_end_date(string $value, string $startDate): ?string
{
    $value = trim($value);
    if ($value === '') return null;
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    if (!$date || $date->format('Y-m-d') !== $value) throw new DomainException('Enter a valid lease end date.');
    if ($value < $startDate) throw new DomainException('The lease cannot end before it starts.');
    return $value;
}

/** The period a new payment settles, counted on from what was already paid. Null for a unit without rent. */
function rent_payment_period(string $startDate, float $rate, string $chargeType, float $paidBefore, float $amount): ?array
{
    $rateCents = (int) round($rate * 100);
    if ($rateCents <= 0) return null;
    $before = (int) round($paidBefore * 100);
    $after = $before + (int) round($amount * 100);
    $start = new DateTimeImmutable($startDate);
    return [
        'start' => rent_period_date($start, intdiv($before, $rateCents), $chargeType)->format('Y-m-d'),
        'end' => rent_period_date($start, (int) ceil($after / $rateCents), $chargeType)->modify('-1 day')->format('Y-m-d'),
        'part' => $after % $rateCents !== 0,
    ];
}
