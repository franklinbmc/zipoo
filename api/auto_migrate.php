<?php
declare(strict_types=1);

/**
 * Applies new files in database/migrations on the first request after a deploy,
 * so pushing a migration needs no manual step on the server.
 * Add a new numbered file for every change: a file that already ran is not rerun.
 */
function auto_migrate(): void
{
    $files = glob(dirname(__DIR__) . '/database/migrations/*') ?: [];
    $fingerprint = md5(implode('|', array_map('basename', $files)) . '|' . db_config()['name']);
    $marker = sys_get_temp_dir() . '/zipoo_migrated_' . md5(__DIR__);
    if (@file_get_contents($marker) === $fingerprint) {
        return;
    }
    // After a failure, wait a minute instead of retrying on every request.
    $failed = $marker . '_failed';
    if (is_file($failed) && time() - (int) filemtime($failed) < 60) {
        return;
    }

    try {
        require_once dirname(__DIR__) . '/database/migrate_lib.php';
        $pdo = db();
        // One request migrates; the others wait for it.
        if ((int) $pdo->query("SELECT GET_LOCK('zipoo_migrate', 30)")->fetchColumn() !== 1) {
            return;
        }
        try {
            run_pending_migrations($pdo);
            @file_put_contents($marker, $fingerprint);
            @unlink($failed);
        } finally {
            $pdo->query("SELECT RELEASE_LOCK('zipoo_migrate')");
        }
    } catch (Throwable $error) {
        @touch($failed);
        error_log('Automatic migration failed: ' . $error->getMessage());
    }
}
