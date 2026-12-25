<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/api/account_status_lib.php';

return function (PDO $pdo): void {
    ensure_deactivation_column($pdo);
};
