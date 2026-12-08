<?php
// CLI-only setup script to create the initial super_admin when deploying on PHP/MySQL hosting.
// Usage (SSH / local PHP CLI):
//   ADMIN_EMAIL=eroltafs@gmail.com ADMIN_PASSWORD=YourStrongPassword php php-api/seed_admin.php

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Forbidden: CLI execution only.\n");
}

require_once __DIR__ . '/db.php';

$email = strtolower(trim(getenv('ADMIN_EMAIL') ?: 'eroltafs@gmail.com'));
$name = trim(getenv('ADMIN_NAME') ?: 'Erol Taonga Mbire');
$password = getenv('ADMIN_PASSWORD') ?: '';

if (strlen($password) < 10) {
    fwrite(STDERR, "Set ADMIN_PASSWORD (min 10 chars) before running seed_admin.php.\n");
    exit(1);
}

$pdo = get_pdo();
$check = $pdo->prepare('SELECT id FROM admins WHERE email = ? LIMIT 1');
$check->execute([$email]);
if ($check->fetch()) {
    echo "Admin {$email} already exists.\n";
    exit(0);
}

$hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
$ins = $pdo->prepare('INSERT INTO admins (full_name, email, password_hash, role, is_active) VALUES (?, ?, ?, "super_admin", 1)');
$ins->execute([$name, $email, $hash]);
echo "Created super_admin account for {$email}.\n";
