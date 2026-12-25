<?php
declare(strict_types=1);

function run_pending_migrations(PDO $pdo): array
{
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS tbl_migrations (
            id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            migration VARCHAR(190) NOT NULL UNIQUE,
            batch INT UNSIGNED NOT NULL,
            executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );

    $stmt = $pdo->query('SELECT migration FROM tbl_migrations');
    $executed = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $executedMap = array_flip($executed);

    $migrationsDir = __DIR__ . '/migrations';
    if (!is_dir($migrationsDir)) {
        return ['status' => 'no_dir', 'applied' => [], 'message' => 'No migrations directory found.'];
    }

    $files = scandir($migrationsDir);
    sort($files);

    $batchStmt = $pdo->query('SELECT COALESCE(MAX(batch), 0) + 1 FROM tbl_migrations');
    $nextBatch = (int) $batchStmt->fetchColumn();

    $applied = [];

    foreach ($files as $file) {
        if ($file === '.' || $file === '..') {
            continue;
        }

        $ext = pathinfo($file, PATHINFO_EXTENSION);
        if ($ext !== 'sql' && $ext !== 'php') {
            continue;
        }

        if (isset($executedMap[$file])) {
            continue;
        }

        $filePath = $migrationsDir . '/' . $file;

        if ($ext === 'sql') {
            $sqlContent = (string) file_get_contents($filePath);
            $statements = array_filter(
                array_map('trim', explode(';', $sqlContent)),
                fn($s) => $s !== ''
            );

            foreach ($statements as $statement) {
                $pdo->exec($statement);
            }
        } elseif ($ext === 'php') {
            $migrationFn = require $filePath;
            if (is_callable($migrationFn)) {
                $migrationFn($pdo);
            }
        }

        $ins = $pdo->prepare('INSERT INTO tbl_migrations (migration, batch) VALUES (:migration, :batch)');
        $ins->execute([':migration' => $file, ':batch' => $nextBatch]);

        $applied[] = $file;
    }

    return [
        'status' => 'success',
        'applied' => $applied,
        'batch' => count($applied) > 0 ? $nextBatch : null,
    ];
}
