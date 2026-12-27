<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/api/saas_admin_lib.php';

return function (PDO $pdo): void {
    ensure_saas_support_tables($pdo);
};
