<?php
declare(strict_types=1);

// Keep invoice lines in hundredths of TZS. Never infer old prices from today's catalog.
function revenue_parts(?array $quote, int $amount): array
{
    $unknown = ['unallocated' => $amount];
    if (!is_array($quote['modules'] ?? null)) return $unknown;
    try {
        $parts = [];
        foreach (['base', 'business_fee', 'user_fee'] as $key) {
            $parts[$key] = billing_cents((string) ($quote[$key] ?? ''));
        }
        foreach ($quote['modules'] as $line) {
            if (!is_string($line['key'] ?? null)) return $unknown;
            $key = 'module:' . $line['key'];
            $parts[$key] = ($parts[$key] ?? 0) + billing_cents((string) ($line['price'] ?? ''));
        }
        return array_sum($parts) === $amount ? $parts : $unknown;
    } catch (DomainException $e) {
        return $unknown;
    }
}

function revenue_add(array &$report, int $id, array $parts, string $column): void
{
    foreach ($parts as $source => $amount) {
        $report['sources'][$source][$column] = ($report['sources'][$source][$column] ?? 0) + $amount;
        $report['vendors'][$id]['sources'][$source][$column] = ($report['vendors'][$id]['sources'][$source][$column] ?? 0) + $amount;
        $report['vendors'][$id]['total'][$column] = ($report['vendors'][$id]['total'][$column] ?? 0) + $amount;
        $report['total'][$column] = ($report['total'][$column] ?? 0) + $amount;
    }
}

function revenue_report(PDO $pdo, array $accounts, string $month, string $current): array
{
    $start = $month . '-01';
    $end = (new DateTimeImmutable($start))->modify('+1 month')->format('Y-m-d');
    $report = ['month'=>$month, 'current'=>$current, 'sources'=>[], 'vendors'=>[], 'total'=>[]];
    foreach (BUSINESS_MODULES as $key => $_) $report['sources']['module:' . $key] = [];
    foreach ($accounts as $account) {
        $id = (int) $account['id'];
        $report['vendors'][$id] = ['sources'=>[], 'total'=>[]];
        if ($month === $current && $account['monthly_quote'] && billing_expected_account($account)) {
            $quote = $account['monthly_quote'];
            revenue_add($report, $id, revenue_parts($quote, billing_cents($quote['total'])), 'expected');
        }
    }
    // Aggregate before joining so several receipts never multiply the invoice.
    $stmt = $pdo->prepare("SELECT i.account_id, i.amount, i.status, i.price_snapshot,
        COALESCE(i.due_date, DATE(i.created_at)) AS due, i.paid_at, p.receipts, p.collected, p.paid
        FROM tbl_account_subscription_invoices i LEFT JOIN (
          SELECT account_id, invoice_id, COUNT(*) AS receipts, SUM(amount) AS paid,
            SUM(CASE WHEN COALESCE(received_at,created_at) >= ? AND COALESCE(received_at,created_at) < ?
                THEN amount ELSE 0 END) AS collected
          FROM tbl_account_payments WHERE status = 'confirmed' AND currency = 'TZS'
          GROUP BY account_id, invoice_id
        ) p ON p.invoice_id = i.id AND p.account_id = i.account_id
        WHERE i.currency = 'TZS' AND i.status IN ('paid','pending_payment','pending_review')
          AND (p.collected > 0 OR (i.paid_at >= ? AND i.paid_at < ?)
            OR (COALESCE(i.due_date, DATE(i.created_at)) < ?
                AND (i.status <> 'paid' OR COALESCE(i.due_date, DATE(i.created_at)) >= ?)))");
    $stmt->execute([$start, $end, $start, $end, $end, $start]);
    foreach ($stmt as $invoice) {
        $id = (int) $invoice['account_id'];
        $amount = billing_cents($invoice['amount']);
        $parts = revenue_parts(json_decode($invoice['price_snapshot'] ?? '', true), $amount);
        $due = $invoice['due'];
        if ($due >= $start && $due < $end) {
            revenue_add($report, $id, $parts, 'invoiced');
            if ($month !== $current) revenue_add($report, $id, $parts, 'expected');
        }
        $paid = billing_cents((string) ($invoice['paid'] ?? 0));
        if ($invoice['status'] !== 'paid' && $due < $end) {
            $balance = $paid ? ['unallocated'=>max(0, $amount - $paid)] : $parts;
            revenue_add($report, $id, $balance, $due < $start ? 'prior' : 'open');
        }
        if ($invoice['receipts']) {
            $cash = billing_cents((string) $invoice['collected']);
            if (!$cash) continue;
            $allocation = $cash >= $amount ? $parts : ['unallocated'=>$cash];
            if ($cash > $amount) $allocation['excess'] = $cash - $amount;
            revenue_add($report, $id, $allocation, 'collected');
        } elseif ($invoice['status'] === 'paid' && $invoice['paid_at'] >= $start && $invoice['paid_at'] < $end) {
            revenue_add($report, $id, $parts, 'collected');
        }
    }
    return $report;
}
