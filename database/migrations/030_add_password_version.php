<?php
declare(strict_types=1);

/** Raised on every password change, so sessions opened with the old password end. */
return function (PDO $pdo): void {
    foreach (['tbl_users', 'tbl_saas_admins'] as $table) {
        if ($pdo->query("SHOW TABLES LIKE '$table'")->fetchAll()
            && !$pdo->query("SHOW COLUMNS FROM $table LIKE 'password_version'")->fetchAll()) {
            $pdo->exec("ALTER TABLE $table ADD COLUMN password_version INT UNSIGNED NOT NULL DEFAULT 0");
        }
    }
};
