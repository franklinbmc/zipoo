<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/db.php';
require_once __DIR__ . '/migrate_lib.php';

// Execution handler (CLI or HTTP)
$isCli = (php_sapi_name() === 'cli');

try {
    $pdo = db();
    $result = run_pending_migrations($pdo);

    if ($isCli) {
        if (empty($result['applied'])) {
            echo "Database is up to date. No pending migrations.\n";
        } else {
            echo "Migration batch {$result['batch']} completed successfully:\n";
            foreach ($result['applied'] as $mig) {
                echo "  [OK] {$mig}\n";
            }
        }
    } else {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'ok' => true,
            'message' => empty($result['applied']) ? 'Database is up to date.' : 'Migrations applied.',
            'applied' => $result['applied'],
            'batch' => $result['batch'] ?? null,
        ], JSON_PRETTY_PRINT);
    }
} catch (Throwable $e) {
    if ($isCli) {
        fwrite(STDERR, "Migration Error: " . $e->getMessage() . "\n");
        exit(1);
    } else {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'error' => $e->getMessage(),
        ], JSON_PRETTY_PRINT);
    }
}
