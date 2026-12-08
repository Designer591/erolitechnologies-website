<?php

function send_json(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function get_json_input(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function apply_cors(array $cfg): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin && in_array($origin, $cfg['allowed_origins'], true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Vary: Origin');
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function enforce_rate_limit(string $bucket, int $maxRequests, int $windowSeconds): void
{
    $ip = preg_replace('/[^a-zA-Z0-9_.:-]/', '_', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $file = sys_get_temp_dir() . "/eroli_rl_{$bucket}_" . sha1($ip) . '.json';
    $now = time();
    $hits = [];

    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $decoded = $raw ? json_decode($raw, true) : [];
        if (is_array($decoded)) {
            foreach ($decoded as $ts) {
                if (is_int($ts) && $ts > ($now - $windowSeconds)) {
                    $hits[] = $ts;
                }
            }
        }
    }

    if (count($hits) >= $maxRequests) {
        send_json(['error' => 'Too many requests. Please wait before trying again.'], 429);
    }

    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
}

// Lightweight file-backed TTL cache for rarely changing public catalog responses
function cache_get_or_set(string $key, int $ttlSeconds, callable $loader, bool &$isHit = false)
{
    $dir = sys_get_temp_dir() . '/eroli_cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    $file = $dir . '/' . preg_replace('/[^a-zA-Z0-9_-]/', '_', $key) . '.json';

    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $entry = $raw ? json_decode($raw, true) : null;
        if (is_array($entry) && ($entry['expires_at'] ?? 0) > time()) {
            $isHit = true;
            return $entry['value'];
        }
    }

    $isHit = false;
    $value = $loader();
    @file_put_contents($file, json_encode([
        'expires_at' => time() + $ttlSeconds,
        'value' => $value,
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);

    return $value;
}

function cache_invalidate_public(): void
{
    $dir = sys_get_temp_dir() . '/eroli_cache';
    if (!is_dir($dir)) {
        return;
    }
    foreach (glob($dir . '/*.json') ?: [] as $file) {
        @unlink($file);
    }
}

function base64url_encode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode(string $data): string
{
    return base64_decode(strtr($data, '-_', '+/')) ?: '';
}

function sign_token(array $payload, string $secret, int $ttlSeconds = 28800): string
{
    $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload['exp'] = time() + $ttlSeconds;
    $body = base64url_encode(json_encode($payload));
    $sig = base64url_encode(hash_hmac('sha256', "{$header}.{$body}", $secret, true));
    return "{$header}.{$body}.{$sig}";
}

function verify_token(string $token, string $secret): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }
    [$header, $body, $sig] = $parts;
    $expected = base64url_encode(hash_hmac('sha256', "{$header}.{$body}", $secret, true));
    if (!hash_equals($expected, $sig)) {
        return null;
    }
    $decoded = json_decode(base64url_decode($body), true);
    if (!is_array($decoded) || ($decoded['exp'] ?? 0) < time()) {
        return null;
    }
    return $decoded;
}

function require_admin(PDO $pdo, array $cfg): array
{
    $token = $_COOKIE[$cfg['cookie_name']] ?? '';
    if (!$token && !empty($_SERVER['HTTP_AUTHORIZATION'])) {
        if (preg_match('/Bearer\s+(.+)/i', $_SERVER['HTTP_AUTHORIZATION'], $m)) {
            $token = trim($m[1]);
        }
    }
    $decoded = $token ? verify_token($token, $cfg['app_secret']) : null;
    if (!$decoded || empty($decoded['sub'])) {
        send_json(['error' => 'Authentication required.'], 401);
    }

    $stmt = $pdo->prepare('SELECT id, full_name, email, role, is_active FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([(int) $decoded['sub']]);
    $admin = $stmt->fetch();
    if (!$admin || !$admin['is_active']) {
        send_json(['error' => 'Invalid or inactive admin session.'], 401);
    }
    return $admin;
}

function require_role(array $admin, array $roles): void
{
    if (!in_array($admin['role'], $roles, true)) {
        send_json(['error' => 'Insufficient permissions for this action.'], 403);
    }
}

function slugify_text(string $text): string
{
    $slug = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', $text), '-'));
    return substr($slug ?: 'item', 0, 120);
}

function ref_code(string $prefix): string
{
    return $prefix . '-' . gmdate('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
}

function parse_json_array(?string $raw): array
{
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function attach_images_to_projects(PDO $pdo, array $projects, callable $mapper): array
{
    if (count($projects) === 0) {
        return [];
    }
    $ids = array_map(static fn($p) => (int) $p['id'], $projects);
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare("SELECT * FROM project_images WHERE project_id IN ({$placeholders}) ORDER BY sort_order ASC, id ASC");
    $stmt->execute($ids);
    $imagesRaw = $stmt->fetchAll();

    $byProj = [];
    foreach ($imagesRaw as $img) {
        $byProj[$img['project_id']][] = $img;
    }

    return array_map(static fn($p) => $mapper($p, $byProj[$p['id']] ?? []), $projects);
}

function log_activity(PDO $pdo, ?int $adminId, string $action, string $entityType, ?int $entityId, ?string $details): void
{
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO activity_logs (admin_id, action, entity_type, entity_id, details, ip_address) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$adminId, $action, $entityType, $entityId, $details, $_SERVER['REMOTE_ADDR'] ?? null]);
    } catch (Throwable $e) {
        // Non-fatal logging failure
    }
}

function upsert_customer(PDO $pdo, string $name, string $email, ?string $phone, ?string $org): int
{
    $normEmail = strtolower(trim($email));
    $stmt = $pdo->prepare(
        'INSERT INTO customers (name, email, phone, organisation)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           id = LAST_INSERT_ID(id),
           name = COALESCE(NULLIF(VALUES(name), ""), name),
           phone = COALESCE(VALUES(phone), phone),
           organisation = COALESCE(VALUES(organisation), organisation)'
    );
    $stmt->execute([$name, $normEmail, $phone, $org]);
    return (int) $pdo->lastInsertId();
}

function output_minimal_quotation_pdf(array $quote, array $settings, array $cfg): void
{
    $escapePdf = static function (string $s): string {
        $clean = preg_replace('/[^\x20-\x7E]/', ' ', $s);
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $clean);
    };

    $email = $settings['contact_email'] ?? $cfg['business_email'];
    $wa = $settings['whatsapp_number'] ?? $cfg['whatsapp_number'];
    $amount = $quote['quoted_amount'] !== null
        ? ($quote['currency'] . ' ' . number_format((float) $quote['quoted_amount'], 2))
        : 'Pending Administrator Review';

    $lines = [
        'EROLITECHNOLOGIES - PROJECT QUOTATION',
        'Independent Technology Services Brand | Harare, Zimbabwe',
        "Email: {$email} | WhatsApp: +{$wa}",
        '------------------------------------------------------------',
        "Quotation Number: {$quote['quote_number']}",
        'Status: ' . strtoupper(str_replace('_', ' ', $quote['status'])),
        'Issued: ' . substr((string) $quote['created_at'], 0, 10),
        'Valid Until: ' . ($quote['valid_until'] ? substr((string) $quote['valid_until'], 0, 10) : 'To be confirmed'),
        '',
        "Client: {$quote['client_name']}",
        'Organisation: ' . ($quote['organisation'] ?: 'N/A'),
        "Client Email: {$quote['client_email']}",
        "Service: {$quote['service_name']}",
        "Quoted Amount: {$amount}",
        '',
        'Scope Summary:',
    ];

    $scope = wordwrap((string) ($quote['scope_summary'] ?: $quote['requirements']), 78, "\n", true);
    foreach (explode("\n", $scope) as $l) {
        $lines[] = $l;
    }
    $lines[] = '';
    $lines[] = 'Note: Official only once reviewed and approved by an EROLITECHNOLOGIES administrator.';

    $stream = "BT\n/F1 11 Tf\n48 760 Td\n15 TL\n";
    foreach ($lines as $idx => $line) {
        $escaped = $escapePdf($line);
        $stream .= $idx === 0 ? "({$escaped}) Tj\n" : "T* ({$escaped}) Tj\n";
    }
    $stream .= "ET";

    $objs = [];
    $objs[] = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n";
    $objs[] = "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n";
    $objs[] = "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n";
    $objs[] = "4 0 obj << /Length " . strlen($stream) . " >> stream\n{$stream}\nendstream endobj\n";
    $objs[] = "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n";

    $pdf = "%PDF-1.4\n";
    $offsets = [0];
    foreach ($objs as $obj) {
        $offsets[] = strlen($pdf);
        $pdf .= $obj;
    }
    $xrefPos = strlen($pdf);
    $pdf .= "xref\n0 " . (count($objs) + 1) . "\n0000000000 65535 f \n";
    for ($i = 1; $i <= count($objs); $i++) {
        $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
    }
    $pdf .= "trailer << /Size " . (count($objs) + 1) . " /Root 1 0 R >>\nstartxref\n{$xrefPos}\n%%EOF";

    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="EROLITECHNOLOGIES-' . preg_replace('/[^A-Za-z0-9_-]/', '', $quote['quote_number']) . '.pdf"');
    echo $pdf;
    exit;
}
