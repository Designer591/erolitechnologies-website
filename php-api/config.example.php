<?php
// Copy this file to php-api/config.local.php and fill in your InfinityFree / hosting credentials.
// Never commit config.local.php with real production credentials.

return [
    'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
    'db_port' => getenv('DB_PORT') ?: '3306',
    'db_name' => getenv('DB_NAME') ?: 'erolitechnologies_db',
    'db_user' => getenv('DB_USER') ?: 'root',
    'db_pass' => getenv('DB_PASS') ?: '',

    // Replace with a 64-char random secret in production
    'app_secret' => getenv('JWT_SECRET') ?: 'replace-with-a-long-random-secret-at-least-32-chars',
    'cookie_name' => 'eroli_admin_token',
    'cookie_secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    'allowed_origins' => [
        'https://erolitechnologies.xo.je',
        'http://localhost:5173',
    ],

    'upload_dir' => __DIR__ . '/../uploads',
    'upload_public_prefix' => '/uploads',
    'max_upload_bytes' => 3 * 1024 * 1024,

    'business_email' => 'eroltafs@gmail.com',
    'whatsapp_number' => '263777617303',
    'business_location' => 'Harare, Zimbabwe',
    'site_url' => 'https://erolitechnologies.xo.je',
];
