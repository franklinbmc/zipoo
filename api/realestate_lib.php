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
            charge_type ENUM("daily", "monthly", "yearly") NOT NULL DEFAULT "monthly",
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
            charge_type ENUM("daily", "monthly", "yearly") NOT NULL DEFAULT "monthly",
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

/**
 * Money held for tenants. A deposit is not income: it is held until it is returned, used for rent owed, or kept.
 * tbl_tenancies.deposit is the amount agreed. from_deposit marks a rent payment that was taken from the deposit.
 */
function ensure_deposit_tables(PDO $pdo): void
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_tenancy_deposits (
            id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            business_id INT UNSIGNED NOT NULL,
            tenancy_id INT UNSIGNED NOT NULL,
            kind ENUM("received", "returned", "rent", "kept") NOT NULL,
            amount DECIMAL(14, 2) NOT NULL,
            entry_date DATE NOT NULL,
            account_id INT UNSIGNED NULL,
            account_txn_id BIGINT UNSIGNED NULL,
            rent_payment_id BIGINT UNSIGNED NULL,
            notes TEXT NULL,
            created_by INT UNSIGNED NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            KEY idx_deposit_tenancy (business_id, tenancy_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    if (!$pdo->query("SHOW COLUMNS FROM tbl_rent_payments LIKE 'from_deposit'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_rent_payments ADD COLUMN from_deposit TINYINT(1) NOT NULL DEFAULT 0');
    }
}

/** Deposit entries of a business grouped by tenancy, newest first. */
function load_deposits(PDO $pdo, int $businessId, int $tenancyId = 0): array
{
    $stmt = $pdo->prepare('SELECT d.*, a.name AS account_name FROM tbl_tenancy_deposits d LEFT JOIN tbl_accounts a ON a.id = d.account_id
        WHERE d.business_id = :bid' . ($tenancyId > 0 ? ' AND d.tenancy_id = :tid' : '') . ' ORDER BY d.id DESC');
    $stmt->execute([':bid' => $businessId] + ($tenancyId > 0 ? [':tid' => $tenancyId] : []));
    $list = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $d) {
        $list[(int) $d['tenancy_id']][] = [
            'id' => (int) $d['id'],
            'kind' => (string) $d['kind'],
            'amount' => (float) $d['amount'],
            'date' => (string) $d['entry_date'],
            'account_name' => (string) ($d['account_name'] ?? ''),
            'rent_payment_id' => $d['rent_payment_id'] !== null ? (int) $d['rent_payment_id'] : null,
            'notes' => (string) ($d['notes'] ?? ''),
        ];
    }
    return $list;
}

/** What is still held: received less everything returned, used for rent or kept. */
function deposit_held(array $entries): float
{
    $cents = 0;
    foreach ($entries as $d) $cents += ($d['kind'] === 'received' ? 1 : -1) * (int) round($d['amount'] * 100);
    return $cents / 100;
}

/** How a rent payment was made, for lists and receipts. */
function rent_paid_from(array $payment): string
{
    if (!empty($payment['from_deposit'])) return 'Deposit';
    return $payment['account_id'] === null ? 'Customer wallet' : (string) ($payment['account_name'] ?? '');
}

/** Self-heals the yearly choice on units and tenancies of pre-existing databases. */
function ensure_yearly_charge_type(PDO $pdo): void
{
    foreach (['tbl_property_units', 'tbl_tenancies'] as $table) {
        $column = $pdo->query("SHOW COLUMNS FROM {$table} LIKE 'charge_type'")->fetch(PDO::FETCH_ASSOC);
        if ($column && !str_contains((string) $column['Type'], 'yearly')) {
            $pdo->exec("ALTER TABLE {$table} MODIFY charge_type ENUM('daily', 'monthly', 'yearly') NOT NULL DEFAULT 'monthly'");
        }
    }
}

/** "day", "month" or "year". */
function rent_period_word(string $chargeType): string
{
    return ['daily' => 'day', 'yearly' => 'year'][$chargeType] ?? 'month';
}

/** Self-heals the rent changes column on tbl_tenancies: a JSON list of {from, rate, set}. The rate column stays the first rent. */
function ensure_tenancy_contract_column(PDO $pdo): void
{
    // Contract wording agreed with one tenant, as JSON. NULL means the business's wording applies.
    if (!$pdo->query("SHOW COLUMNS FROM tbl_tenancies LIKE 'contract_text'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_tenancies ADD COLUMN contract_text TEXT NULL');
    }
}
function ensure_rent_changes_column(PDO $pdo): void
{
    if (!$pdo->query("SHOW COLUMNS FROM tbl_tenancies LIKE 'rate_changes'")->fetchAll()) {
        $pdo->exec('ALTER TABLE tbl_tenancies ADD COLUMN rate_changes TEXT NULL AFTER rate');
    }
}

/**
 * Every rent of a tenancy row in date order: the first one, then each change.
 * $recordedBy leaves out changes entered after that moment, so an old receipt keeps its figures.
 */
function rent_rates(array $tenancy, ?string $recordedBy = null): array
{
    $changes = json_decode((string) ($tenancy['rate_changes'] ?? ''), true);
    $changes = array_filter(is_array($changes) ? $changes : [], static fn($c) => $recordedBy === null || (string) ($c['set'] ?? '') <= $recordedBy);
    usort($changes, static fn($a, $b) => strcmp((string) $a['from'], (string) $b['from']));
    return array_merge([['from' => (string) $tenancy['start_date'], 'rate' => (float) $tenancy['rate']]],
        array_map(static fn($c) => ['from' => (string) $c['from'], 'rate' => (float) $c['rate']], $changes));
}

/** The rent in force on a day. Before the tenancy starts, that is the first rent. */
function rent_rate_on(array $rates, string $date): float
{
    $rate = $rates[0]['rate'];
    foreach ($rates as $change) if ($change['from'] <= $date) $rate = $change['rate'];
    return $rate;
}

/** A tenancy's rent today, or its last rent when it has ended. */
function rent_rate_now(array $tenancy): float
{
    return rent_rate_on(rent_rates($tenancy), min(date('Y-m-d'), ($tenancy['status'] ?? '') === 'ended' && !empty($tenancy['end_date']) ? (string) $tenancy['end_date'] : '9999-12-31'));
}

/** First day of the first rent period that starts on or after $date. A new rent never splits a period. */
function rent_change_start(string $startDate, string $date, string $chargeType): string
{
    $start = new DateTimeImmutable($startDate);
    return rent_period_date($start, rent_periods_due($start, (new DateTimeImmutable($date))->modify('-1 day'), $chargeType), $chargeType)->format('Y-m-d');
}

/** The rents as [number of periods before it, cents], from one rent or a list from rent_rates(). */
function rent_steps(DateTimeImmutable $start, float|array $rate, string $chargeType): array
{
    if (!is_array($rate)) return [[0, (int) round($rate * 100)]];
    $steps = [];
    foreach ($rate as $i => $change) {
        $steps[] = [$i === 0 ? 0 : rent_periods_due($start, (new DateTimeImmutable($change['from']))->modify('-1 day'), $chargeType), (int) round($change['rate'] * 100)];
    }
    return $steps;
}

/** Cents charged for the first $count periods. */
function rent_cost(array $steps, int $count): int
{
    $total = 0;
    foreach ($steps as $i => [$index, $cents]) {
        $total += max(0, min($count, $steps[$i + 1][0] ?? $count) - $index) * $cents;
    }
    return $total;
}

/** How many periods $paid cents settle in full, and the cents left over. Free periods never owe anything. */
function rent_covered(array $steps, int $paid, int $periodsDue): array
{
    foreach ($steps as $i => [$index, $cents]) {
        $length = isset($steps[$i + 1]) ? $steps[$i + 1][0] - $index : null;
        $count = $cents > 0 ? intdiv($paid, $cents) : ($length ?? max(0, $periodsDue - $index));
        if ($length === null || $count < $length) return [$index + $count, $paid - $count * $cents];
        $paid -= $length * $cents;
    }
    return [0, $paid];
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
 * $rate is one rent, or the list from rent_rates() when it changed: each period costs the rent in force when it starts.
 * $endDate is given for an ended tenancy: no rent is charged for periods starting on or after it.
 * The page repeats this calculation for offline use: keep computeRentMath in app.js the same.
 */
function compute_tenancy_rent_math(string $startDate, float|array $rate, string $chargeType, float $totalPaid, ?string $endDate = null, ?string $todayDate = null): array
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
    $steps = rent_steps($start, $rate, $chargeType);
    $paidCents = max(0, (int) round($totalPaid * 100));
    $periodsDue = rent_periods_due($start, $until, $chargeType);
    [$periodsCovered] = rent_covered($steps, $paidCents, $periodsDue);
    $expectedDate = rent_period_date($start, $periodsCovered, $chargeType);

    return [
        'stay_duration' => $stayText,
        'periods_covered' => $periodsCovered,
        'expected_date' => $expectedDate->format('Y-m-d'),
        'paid_until' => $periodsCovered > 0 ? $expectedDate->modify('-1 day')->format('Y-m-d') : null,
        'days_diff' => (int) $today->diff($expectedDate)->format('%r%a'),
        'balance' => max(0, rent_cost($steps, $periodsDue) - $paidCents) / 100,
        'next_rate' => (rent_cost($steps, $periodsCovered + 1) - rent_cost($steps, $periodsCovered)) / 100,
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
function rent_payment_period(string $startDate, float|array $rate, string $chargeType, float $paidBefore, float $amount): ?array
{
    $start = new DateTimeImmutable($startDate);
    $steps = rent_steps($start, $rate, $chargeType);
    $before = (int) round($paidBefore * 100);
    [$from] = rent_covered($steps, $before, 0);
    [$to, $rest] = rent_covered($steps, $before + (int) round($amount * 100), 0);
    $part = $rest > 0 && rent_cost($steps, $to + 1) > rent_cost($steps, $to);
    if ($part) $to++;
    if ($to <= $from) return null;
    return [
        'start' => rent_period_date($start, $from, $chargeType)->format('Y-m-d'),
        'end' => rent_period_date($start, $to, $chargeType)->modify('-1 day')->format('Y-m-d'),
        'part' => $part,
    ];
}
