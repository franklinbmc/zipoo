<?php
declare(strict_types=1);
// The customer wallet, for every kind of business. The rules and the table started in the laundry and live there.
// Call wallet_ready() before opening a transaction: creating tables would commit it.
require_once __DIR__ . '/laundry_lib.php';

function wallet_ready(PDO $pdo): void
{
    laundry_schema($pdo);
}

function wallet_currency(PDO $pdo, int $bid): string
{
    $stmt = $pdo->prepare('SELECT currency FROM tbl_businesses WHERE id=?');
    $stmt->execute([$bid]);
    return (string) ($stmt->fetchColumn() ?: 'TZS');
}

/** Pays part of a sale or rent from the customer's wallet. $ref ("sale:12") is how it is given back. */
function wallet_take(PDO $pdo, int $bid, int $uid, int $customerId, int $cents, string $description, string $ref): void
{
    if (!$customerId) throw new DomainException('Choose the customer to pay from their wallet.');
    if (!laundry_wallet_on($pdo, $bid)) throw new DomainException('The customer wallet is turned off.');
    $currency = wallet_currency($pdo, $bid);
    // One change to a wallet at a time, so it can never be spent twice.
    $pdo->prepare('SELECT id FROM tbl_customers WHERE business_id=? AND id=? FOR UPDATE')->execute([$bid, $customerId]);
    $balance = laundry_wallet_balance($pdo, $bid, $customerId, $currency);
    if ($cents > $balance) {
        throw new DomainException('The wallet has only ' . $currency . ' ' . number_format($balance / 100, 2) . '.');
    }
    laundry_wallet_add($pdo, $bid, $uid, $customerId, 0, -$cents, $currency, $description);
    $pdo->prepare('UPDATE tbl_laundry_wallet SET ref=? WHERE id=?')->execute([$ref, $pdo->lastInsertId()]);
}

/** Returns whatever the wallet paid for $ref. Safe to call again. Gives the amount returned, in cents. */
function wallet_return(PDO $pdo, int $bid, int $uid, string $ref, string $description): int
{
    $stmt = $pdo->prepare('SELECT customer_id, currency, -SUM(amount) AS amount FROM tbl_laundry_wallet
        WHERE business_id=? AND ref=? GROUP BY customer_id, currency');
    $stmt->execute([$bid, $ref]);
    $returned = 0;
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $cents = (int) round((float) $row['amount'] * 100);
        if ($cents <= 0) continue;
        laundry_wallet_add($pdo, $bid, $uid, (int) $row['customer_id'], 0, $cents, $row['currency'], $description);
        $pdo->prepare('UPDATE tbl_laundry_wallet SET ref=? WHERE id=?')->execute([$ref, $pdo->lastInsertId()]);
        $returned += $cents;
    }
    return $returned;
}
