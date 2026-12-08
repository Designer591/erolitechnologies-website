<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/helpers.php';

$cfg = get_app_config();
apply_cors($cfg);

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$basePrefix = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? ''), '/');
if ($basePrefix !== '' && $basePrefix !== '/' && strpos($uriPath, $basePrefix) === 0) {
    $uriPath = substr($uriPath, strlen($basePrefix));
}
if (strpos($uriPath, '/api') === 0) {
    $uriPath = substr($uriPath, 4);
}
$route = '/' . trim($uriPath, '/');

try {
    $pdo = get_pdo();
} catch (Throwable $e) {
    send_json(['error' => 'Database connection failed. Check php-api/config.local.php.'], 500);
}

$mapService = static function (array $r): array {
    $r['is_featured'] = (bool) $r['is_featured'];
    $r['is_active'] = (bool) $r['is_active'];
    $r['problems_solved'] = parse_json_array($r['problems_solved']);
    $r['deliverables'] = parse_json_array($r['deliverables']);
    return $r;
};

$mapProduct = static function (array $r): array {
    $r['is_featured'] = (bool) $r['is_featured'];
    $r['is_active'] = (bool) $r['is_active'];
    $r['features'] = parse_json_array($r['features']);
    return $r;
};

$mapPortfolio = static function (array $r, array $images = []): array {
    $r['is_demo'] = (bool) $r['is_demo'];
    $r['is_featured'] = (bool) $r['is_featured'];
    $r['is_active'] = (bool) $r['is_active'];
    $r['tech_stack'] = parse_json_array($r['tech_stack']);
    $r['images'] = $images;
    return $r;
};

$getSettings = static function (PDO $pdo, array $cfg): array {
    $hit = false;
    return cache_get_or_set('settings_map', 300, static function () use ($pdo, $cfg): array {
        $rows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll();
        $settings = [
            'brand_name' => 'EROLITECHNOLOGIES',
            'brand_tagline' => 'Technology That Moves Your Business Forward.',
            'brand_status_notice' => 'Independent technology services brand · Harare, Zimbabwe',
            'founder_name' => 'Erol Taonga Mbire',
            'business_location' => $cfg['business_location'],
            'contact_email' => $cfg['business_email'],
            'whatsapp_number' => $cfg['whatsapp_number'],
        ];
        foreach ($rows as $row) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }
        return $settings;
    }, $hit);
};

// ---------------- PUBLIC ROUTES ----------------
if ($method === 'GET' && $route === '/health') {
    $pdo->query('SELECT 1');
    send_json(['status' => 'ok', 'service' => 'erolitechnologies-php-api']);
}

if ($method === 'GET' && $route === '/site') {
    $hit = false;
    $payload = cache_get_or_set('site_bootstrap', 300, static function () use ($pdo, $cfg, $getSettings, $mapService, $mapProduct, $mapPortfolio): array {
        $settings = $getSettings($pdo, $cfg);
        $services = array_map($mapService, $pdo->query('SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC')->fetchAll());
        $products = array_map($mapProduct, $pdo->query('SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC')->fetchAll());
        $projectsRaw = $pdo->query('SELECT * FROM portfolio_projects WHERE is_active = 1 ORDER BY display_order ASC, id ASC')->fetchAll();
        $portfolio = attach_images_to_projects($pdo, $projectsRaw, $mapPortfolio);
        return compact('settings', 'services', 'products', 'portfolio');
    }, $hit);
    header('X-Cache: ' . ($hit ? 'HIT' : 'MISS'));
    header('Cache-Control: public, max-age=60, stale-while-revalidate=300');
    send_json($payload);
}

if ($method === 'GET' && $route === '/services') {
    $cat = trim((string) ($_GET['category'] ?? 'All'));
    $q = trim((string) ($_GET['q'] ?? ''));
    $hit = false;
    $key = 'services_' . sha1($cat . '|' . strtolower($q));
    $payload = cache_get_or_set($key, 300, static function () use ($pdo, $cat, $q, $mapService): array {
        $where = ['is_active = 1'];
        $params = [];
        if ($cat !== '' && $cat !== 'All') {
            $where[] = 'category = ?';
            $params[] = $cat;
        }
        if ($q !== '') {
            $where[] = '(title LIKE ? OR category LIKE ?)';
            $params[] = $q . '%';
            $params[] = $q . '%';
        }
        $stmt = $pdo->prepare('SELECT * FROM services WHERE ' . implode(' AND ', $where) . ' ORDER BY display_order ASC, id ASC');
        $stmt->execute($params);
        return ['services' => array_map($mapService, $stmt->fetchAll())];
    }, $hit);
    header('X-Cache: ' . ($hit ? 'HIT' : 'MISS'));
    header('Cache-Control: public, max-age=60, stale-while-revalidate=300');
    send_json($payload);
}

if ($method === 'GET' && preg_match('#^/services/([a-z0-9-]+)$#', $route, $m)) {
    $hit = false;
    $row = cache_get_or_set('service_slug_' . $m[1], 300, static function () use ($pdo, $m, $mapService) {
        $stmt = $pdo->prepare('SELECT * FROM services WHERE slug = ? AND is_active = 1 LIMIT 1');
        $stmt->execute([$m[1]]);
        $found = $stmt->fetch();
        return $found ? $mapService($found) : null;
    }, $hit);
    if (!$row) {
        send_json(['error' => 'Service not found.'], 404);
    }
    header('X-Cache: ' . ($hit ? 'HIT' : 'MISS'));
    send_json(['service' => $row]);
}

if ($method === 'GET' && $route === '/products') {
    $hit = false;
    $payload = cache_get_or_set('products_list', 300, static function () use ($pdo, $mapProduct): array {
        $products = array_map($mapProduct, $pdo->query('SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC')->fetchAll());
        return ['products' => $products];
    }, $hit);
    header('X-Cache: ' . ($hit ? 'HIT' : 'MISS'));
    header('Cache-Control: public, max-age=60, stale-while-revalidate=300');
    send_json($payload);
}

if ($method === 'GET' && $route === '/portfolio') {
    $cat = trim((string) ($_GET['category'] ?? 'All'));
    $q = trim((string) ($_GET['q'] ?? ''));
    $hit = false;
    $key = 'portfolio_' . sha1($cat . '|' . strtolower($q));
    $payload = cache_get_or_set($key, 300, static function () use ($pdo, $cat, $q, $mapPortfolio): array {
        $where = ['is_active = 1'];
        $params = [];
        if ($cat !== '' && $cat !== 'All') {
            $where[] = 'category = ?';
            $params[] = $cat;
        }
        if ($q !== '') {
            $where[] = '(title LIKE ? OR category LIKE ?)';
            $params[] = $q . '%';
            $params[] = $q . '%';
        }
        $stmt = $pdo->prepare('SELECT * FROM portfolio_projects WHERE ' . implode(' AND ', $where) . ' ORDER BY display_order ASC, id ASC');
        $stmt->execute($params);
        $projectsRaw = $stmt->fetchAll();
        return ['projects' => attach_images_to_projects($pdo, $projectsRaw, $mapPortfolio)];
    }, $hit);
    header('X-Cache: ' . ($hit ? 'HIT' : 'MISS'));
    header('Cache-Control: public, max-age=60, stale-while-revalidate=300');
    send_json($payload);
}

if ($method === 'POST' && $route === '/enquiries') {
    enforce_rate_limit('submit', 15, 900);
    $d = get_json_input();
    $name = trim((string) ($d['name'] ?? ''));
    $email = strtolower(trim((string) ($d['email'] ?? '')));
    $serviceName = trim((string) ($d['service_name'] ?? ''));
    $message = trim((string) ($d['message'] ?? ''));
    $type = in_array($d['enquiry_type'] ?? 'general', ['general', 'school_demo', 'product_enquiry'], true)
        ? $d['enquiry_type'] : 'general';

    if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($serviceName) < 2 || strlen($message) < 10) {
        send_json(['error' => 'Please complete all required fields accurately.'], 422);
    }

    $phone = !empty($d['phone']) ? substr(trim((string) $d['phone']), 0, 40) : null;
    $org = !empty($d['organisation']) ? substr(trim((string) $d['organisation']), 0, 180) : null;
    $budget = !empty($d['budget_range']) ? substr(trim((string) $d['budget_range']), 0, 80) : null;
    $ref = ref_code('ENQ');

    $pdo->beginTransaction();
    try {
        $cid = upsert_customer($pdo, $name, $email, $phone, $org);
        $sStmt = $pdo->prepare('SELECT id FROM services WHERE title = ? LIMIT 1');
        $sStmt->execute([$serviceName]);
        $svc = $sStmt->fetch();
        $serviceId = $svc ? (int) $svc['id'] : null;

        $ins = $pdo->prepare(
            'INSERT INTO enquiries (reference_code, customer_id, name, email, phone, organisation, service_id, service_name, enquiry_type, budget_range, message, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pending")'
        );
        $ins->execute([$ref, $cid, $name, $email, $phone, $org, $serviceId, $serviceName, $type, $budget, $message]);
        $eid = (int) $pdo->lastInsertId();
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        send_json(['error' => 'Could not save enquiry.'], 500);
    }

    log_activity($pdo, null, 'enquiry_submitted', 'enquiries', $eid, "{$type} enquiry {$ref} from {$email}");
    send_json([
        'message' => 'Your enquiry has been received. We will review your requirements and respond shortly.',
        'enquiry' => ['id' => $eid, 'reference_code' => $ref],
    ], 201);
}

if ($method === 'POST' && $route === '/quotations') {
    enforce_rate_limit('submit', 15, 900);
    $d = get_json_input();
    $name = trim((string) ($d['name'] ?? ''));
    $email = strtolower(trim((string) ($d['email'] ?? '')));
    $serviceName = trim((string) ($d['service_name'] ?? ''));
    $requirements = trim((string) ($d['requirements'] ?? ''));

    if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($serviceName) < 2 || strlen($requirements) < 15) {
        send_json(['error' => 'Please enter valid contact information and at least 15 characters describing your requirements.'], 422);
    }

    $phone = !empty($d['phone']) ? substr(trim((string) $d['phone']), 0, 40) : null;
    $org = !empty($d['organisation']) ? substr(trim((string) $d['organisation']), 0, 180) : null;
    $budget = !empty($d['budget_range']) ? substr(trim((string) $d['budget_range']), 0, 80) : null;
    $qt = ref_code('QT');
    $enqRef = ref_code('ENQ');

    $pdo->beginTransaction();
    try {
        $cid = upsert_customer($pdo, $name, $email, $phone, $org);
        $sStmt = $pdo->prepare('SELECT id FROM services WHERE title = ? LIMIT 1');
        $sStmt->execute([$serviceName]);
        $svc = $sStmt->fetch();
        $serviceId = $svc ? (int) $svc['id'] : null;

        $insE = $pdo->prepare(
            'INSERT INTO enquiries (reference_code, customer_id, name, email, phone, organisation, service_id, service_name, enquiry_type, budget_range, message, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, "general", ?, ?, "pending")'
        );
        $insE->execute([$enqRef, $cid, $name, $email, $phone, $org, $serviceId, $serviceName, $budget, $requirements]);
        $eid = (int) $pdo->lastInsertId();

        $insQ = $pdo->prepare(
            'INSERT INTO quotations (quote_number, enquiry_id, customer_id, service_id, client_name, client_email, client_phone, organisation, service_name, requirements, budget_range, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "requested")'
        );
        $insQ->execute([$qt, $eid, $cid, $serviceId, $name, $email, $phone, $org, $serviceName, $requirements, $budget]);
        $qid = (int) $pdo->lastInsertId();
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        send_json(['error' => 'Could not save quotation request.'], 500);
    }

    log_activity($pdo, null, 'quotation_requested', 'quotations', $qid, "Quotation request {$qt} from {$email}");
    send_json([
        'message' => 'Quotation request received. An administrator will review your requirements and prepare a tailored quotation.',
        'quotation' => ['id' => $qid, 'quote_number' => $qt, 'enquiry_reference' => $enqRef],
    ], 201);
}

// ---------------- AUTH ROUTES ----------------
if ($method === 'POST' && $route === '/auth/login') {
    enforce_rate_limit('login', 10, 900);
    $d = get_json_input();
    $email = strtolower(trim((string) ($d['email'] ?? '')));
    $password = (string) ($d['password'] ?? '');

    $stmt = $pdo->prepare('SELECT id, full_name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $admin = $stmt->fetch();

    if (!$admin || !$admin['is_active'] || !password_verify($password, $admin['password_hash'])) {
        send_json(['error' => 'Invalid email or password.'], 401);
    }

    $pdo->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?')->execute([$admin['id']]);
    $token = sign_token(['sub' => $admin['id'], 'email' => $admin['email'], 'role' => $admin['role']], $cfg['app_secret']);

    setcookie($cfg['cookie_name'], $token, [
        'expires' => time() + 28800,
        'path' => '/',
        'secure' => $cfg['cookie_secure'],
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    log_activity($pdo, (int) $admin['id'], 'admin_login', 'admins', (int) $admin['id'], "{$admin['email']} signed in");
    send_json([
        'admin' => [
            'id' => (int) $admin['id'],
            'full_name' => $admin['full_name'],
            'email' => $admin['email'],
            'role' => $admin['role'],
        ],
    ]);
}

if ($method === 'POST' && $route === '/auth/logout') {
    setcookie($cfg['cookie_name'], '', ['expires' => time() - 3600, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    send_json(['message' => 'Signed out successfully.']);
}

if ($method === 'GET' && $route === '/auth/me') {
    $admin = require_admin($pdo, $cfg);
    send_json(['admin' => $admin]);
}

if ($method === 'POST' && $route === '/auth/password') {
    $admin = require_admin($pdo, $cfg);
    $d = get_json_input();
    $curr = (string) ($d['currentPassword'] ?? '');
    $next = (string) ($d['newPassword'] ?? '');
    if (strlen($next) < 10) {
        send_json(['error' => 'New password must be at least 10 characters.'], 422);
    }
    $stmt = $pdo->prepare('SELECT password_hash FROM admins WHERE id = ? LIMIT 1');
    $stmt->execute([$admin['id']]);
    $row = $stmt->fetch();
    if (!$row || !password_verify($curr, $row['password_hash'])) {
        send_json(['error' => 'Current password is incorrect.'], 400);
    }
    $hash = password_hash($next, PASSWORD_BCRYPT, ['cost' => 12]);
    $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([$hash, $admin['id']]);
    log_activity($pdo, (int) $admin['id'], 'admin_password_changed', 'admins', (int) $admin['id'], 'Password updated');
    send_json(['message' => 'Password updated successfully.']);
}

// ---------------- ADMIN ROUTES ----------------
if (strpos($route, '/admin/') === 0) {
    $admin = require_admin($pdo, $cfg);

    if ($method === 'GET' && $route === '/admin/dashboard') {
        $e = $pdo->query("SELECT COUNT(*) AS total, SUM(status='pending') AS pending, SUM(status='in_progress') AS in_progress, SUM(status='completed') AS completed FROM enquiries")->fetch();
        $q = $pdo->query("SELECT COUNT(*) AS total, SUM(status IN ('requested','under_review')) AS open_quotes, SUM(status='quoted') AS quoted FROM quotations")->fetch();
        $c = $pdo->query("SELECT (SELECT COUNT(*) FROM services WHERE is_active=1) AS active_services, (SELECT COUNT(*) FROM products WHERE is_active=1) AS active_products, (SELECT COUNT(*) FROM portfolio_projects WHERE is_active=1) AS active_projects, (SELECT COUNT(*) FROM customers) AS total_customers")->fetch();
        $logs = $pdo->query("SELECT al.*, a.full_name AS admin_name FROM activity_logs al LEFT JOIN admins a ON a.id = al.admin_id ORDER BY al.created_at DESC, al.id DESC LIMIT 20")->fetchAll();
        send_json([
            'stats' => [
                'total_enquiries' => (int) ($e['total'] ?? 0),
                'pending_enquiries' => (int) ($e['pending'] ?? 0),
                'in_progress_enquiries' => (int) ($e['in_progress'] ?? 0),
                'completed_enquiries' => (int) ($e['completed'] ?? 0),
                'total_quotations' => (int) ($q['total'] ?? 0),
                'open_quotations' => (int) ($q['open_quotes'] ?? 0),
                'quoted_count' => (int) ($q['quoted'] ?? 0),
                'active_services' => (int) ($c['active_services'] ?? 0),
                'active_products' => (int) ($c['active_products'] ?? 0),
                'active_projects' => (int) ($c['active_projects'] ?? 0),
                'total_customers' => (int) ($c['total_customers'] ?? 0),
            ],
            'recent_activity' => $logs,
        ]);
    }

    if ($method === 'GET' && $route === '/admin/enquiries') {
        $q = trim((string) ($_GET['q'] ?? ''));
        if ($q !== '') {
            $p = $q . '%';
            $stmt = $pdo->prepare('SELECT e.*, a.full_name AS assigned_admin_name FROM enquiries e LEFT JOIN admins a ON a.id = e.assigned_admin_id WHERE (e.reference_code LIKE ? OR e.name LIKE ? OR e.email LIKE ? OR e.organisation LIKE ? OR e.service_name LIKE ?) ORDER BY e.created_at DESC, e.id DESC');
            $stmt->execute([$p, $p, $p, $p, $p]);
            send_json(['enquiries' => $stmt->fetchAll()]);
        }
        $stmt = $pdo->query('SELECT e.*, a.full_name AS assigned_admin_name FROM enquiries e LEFT JOIN admins a ON a.id = e.assigned_admin_id ORDER BY e.created_at DESC, e.id DESC');
        send_json(['enquiries' => $stmt->fetchAll()]);
    }

    if ($method === 'PATCH' && preg_match('#^/admin/enquiries/(\d+)$#', $route, $m)) {
        require_role($admin, ['super_admin', 'admin', 'editor']);
        $id = (int) $m[1];
        $d = get_json_input();
        if (!in_array($d['status'] ?? '', ['pending', 'in_progress', 'completed', 'archived'], true)) {
            send_json(['error' => 'Invalid enquiry status.'], 422);
        }
        $pdo->prepare('UPDATE enquiries SET status = ?, admin_notes = ?, assigned_admin_id = ? WHERE id = ?')
            ->execute([$d['status'], $d['admin_notes'] ?? null, $admin['id'], $id]);
        log_activity($pdo, (int) $admin['id'], 'enquiry_updated', 'enquiries', $id, "Status set to {$d['status']}");
        $row = $pdo->prepare('SELECT e.*, a.full_name AS assigned_admin_name FROM enquiries e LEFT JOIN admins a ON a.id = e.assigned_admin_id WHERE e.id = ? LIMIT 1');
        $row->execute([$id]);
        send_json(['enquiry' => $row->fetch()]);
    }

    if ($method === 'GET' && $route === '/admin/quotations') {
        $q = trim((string) ($_GET['q'] ?? ''));
        if ($q !== '') {
            $p = $q . '%';
            $stmt = $pdo->prepare('SELECT q.*, a.full_name AS approved_by_name FROM quotations q LEFT JOIN admins a ON a.id = q.approved_by_admin_id WHERE (q.quote_number LIKE ? OR q.client_name LIKE ? OR q.client_email LIKE ? OR q.organisation LIKE ? OR q.service_name LIKE ?) ORDER BY q.created_at DESC, q.id DESC');
            $stmt->execute([$p, $p, $p, $p, $p]);
            send_json(['quotations' => $stmt->fetchAll()]);
        }
        $rows = $pdo->query('SELECT q.*, a.full_name AS approved_by_name FROM quotations q LEFT JOIN admins a ON a.id = q.approved_by_admin_id ORDER BY q.created_at DESC, q.id DESC')->fetchAll();
        send_json(['quotations' => $rows]);
    }

    if ($method === 'PATCH' && preg_match('#^/admin/quotations/(\d+)$#', $route, $m)) {
        require_role($admin, ['super_admin', 'admin']);
        $id = (int) $m[1];
        $d = get_json_input();
        $status = $d['status'] ?? '';
        if (!in_array($status, ['requested', 'under_review', 'quoted', 'accepted', 'declined'], true)) {
            send_json(['error' => 'Invalid quotation status.'], 422);
        }
        $amount = ($d['quoted_amount'] === '' || $d['quoted_amount'] === null) ? null : (float) $d['quoted_amount'];
        if ($status === 'quoted' && ($amount === null || $amount <= 0)) {
            send_json(['error' => 'A positive quoted amount is required before marking as quoted.'], 422);
        }
        $currency = in_array($d['currency'] ?? 'USD', ['USD', 'ZiG', 'ZAR'], true) ? $d['currency'] : 'USD';
        $approved = in_array($status, ['quoted', 'accepted'], true);

        $pdo->prepare(
            'UPDATE quotations SET status = ?, quoted_amount = ?, currency = ?, scope_summary = ?, admin_notes = ?, valid_until = ?,
             approved_by_admin_id = IF(?, ?, approved_by_admin_id), approved_at = IF(?, NOW(), approved_at) WHERE id = ?'
        )->execute([
            $status,
            $amount,
            $currency,
            $d['scope_summary'] ?? null,
            $d['admin_notes'] ?? null,
            !empty($d['valid_until']) ? $d['valid_until'] : null,
            $approved ? 1 : 0,
            $admin['id'],
            $approved ? 1 : 0,
            $id,
        ]);
        log_activity($pdo, (int) $admin['id'], 'quotation_updated', 'quotations', $id, "Status set to {$status}");
        $row = $pdo->prepare('SELECT q.*, a.full_name AS approved_by_name FROM quotations q LEFT JOIN admins a ON a.id = q.approved_by_admin_id WHERE q.id = ? LIMIT 1');
        $row->execute([$id]);
        send_json(['quotation' => $row->fetch()]);
    }

    if ($method === 'GET' && preg_match('#^/admin/quotations/(\d+)/pdf$#', $route, $m)) {
        require_role($admin, ['super_admin', 'admin']);
        $stmt = $pdo->prepare('SELECT * FROM quotations WHERE id = ? LIMIT 1');
        $stmt->execute([(int) $m[1]]);
        $quote = $stmt->fetch();
        if (!$quote) {
            send_json(['error' => 'Quotation not found.'], 404);
        }
        $settings = $getSettings($pdo, $cfg);
        output_minimal_quotation_pdf($quote, $settings, $cfg);
    }

    if ($route === '/admin/services' && $method === 'GET') {
        $rows = array_map($mapService, $pdo->query('SELECT * FROM services ORDER BY display_order ASC, id ASC')->fetchAll());
        send_json(['services' => $rows]);
    }

    if ($route === '/admin/services' && $method === 'POST') {
        require_role($admin, ['super_admin', 'admin', 'editor']);
        $d = get_json_input();
        $slug = !empty($d['slug']) ? slugify_text((string) $d['slug']) : slugify_text((string) ($d['title'] ?? 'service'));
        $stmt = $pdo->prepare(
            'INSERT INTO services (slug, title, category, short_description, full_description, problems_solved, deliverables, target_customers, icon_name, display_order, is_featured, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $slug,
            trim((string) ($d['title'] ?? '')),
            trim((string) ($d['category'] ?? 'Software & Web')),
            trim((string) ($d['short_description'] ?? '')),
            trim((string) ($d['full_description'] ?? '')),
            json_encode($d['problems_solved'] ?? []),
            json_encode($d['deliverables'] ?? []),
            trim((string) ($d['target_customers'] ?? '')),
            trim((string) ($d['icon_name'] ?? 'Code2')),
            (int) ($d['display_order'] ?? 0),
            !empty($d['is_featured']) ? 1 : 0,
            isset($d['is_active']) ? (!empty($d['is_active']) ? 1 : 0) : 1,
        ]);
        $id = (int) $pdo->lastInsertId();
        cache_invalidate_public();
        log_activity($pdo, (int) $admin['id'], 'service_created', 'services', $id, "Created service {$d['title']}");
        $row = $pdo->prepare('SELECT * FROM services WHERE id = ?');
        $row->execute([$id]);
        send_json(['service' => $mapService($row->fetch())], 201);
    }

    if (preg_match('#^/admin/services/(\d+)$#', $route, $m)) {
        $id = (int) $m[1];
        if ($method === 'PUT') {
            require_role($admin, ['super_admin', 'admin', 'editor']);
            $d = get_json_input();
            $pdo->prepare(
                'UPDATE services SET title=?, category=?, short_description=?, full_description=?, problems_solved=?, deliverables=?, target_customers=?, icon_name=?, display_order=?, is_featured=?, is_active=? WHERE id=?'
            )->execute([
                trim((string) ($d['title'] ?? '')),
                trim((string) ($d['category'] ?? '')),
                trim((string) ($d['short_description'] ?? '')),
                trim((string) ($d['full_description'] ?? '')),
                json_encode($d['problems_solved'] ?? []),
                json_encode($d['deliverables'] ?? []),
                trim((string) ($d['target_customers'] ?? '')),
                trim((string) ($d['icon_name'] ?? 'Code2')),
                (int) ($d['display_order'] ?? 0),
                !empty($d['is_featured']) ? 1 : 0,
                !empty($d['is_active']) ? 1 : 0,
                $id,
            ]);
            cache_invalidate_public();
            log_activity($pdo, (int) $admin['id'], 'service_updated', 'services', $id, "Updated service {$d['title']}");
            $row = $pdo->prepare('SELECT * FROM services WHERE id = ?');
            $row->execute([$id]);
            send_json(['service' => $mapService($row->fetch())]);
        }
        if ($method === 'DELETE') {
            require_role($admin, ['super_admin', 'admin']);
            $pdo->prepare('DELETE FROM services WHERE id = ?')->execute([$id]);
            cache_invalidate_public();
            log_activity($pdo, (int) $admin['id'], 'service_deleted', 'services', $id, 'Deleted service');
            send_json(['message' => 'Service deleted.']);
        }
    }

    if ($route === '/admin/products' && $method === 'GET') {
        $rows = array_map($mapProduct, $pdo->query('SELECT * FROM products ORDER BY display_order ASC, id ASC')->fetchAll());
        send_json(['products' => $rows]);
    }

    if ($route === '/admin/products' && $method === 'POST') {
        require_role($admin, ['super_admin', 'admin', 'editor']);
        $d = get_json_input();
        $slug = !empty($d['slug']) ? slugify_text((string) $d['slug']) : slugify_text((string) ($d['name'] ?? 'product'));
        $pdo->prepare(
            'INSERT INTO products (slug, name, category, tagline, description, features, status, screenshot_url, is_featured, display_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $slug,
            trim((string) ($d['name'] ?? '')),
            trim((string) ($d['category'] ?? '')),
            trim((string) ($d['tagline'] ?? '')),
            trim((string) ($d['description'] ?? '')),
            json_encode($d['features'] ?? []),
            $d['status'] ?? 'planned',
            $d['screenshot_url'] ?? null,
            !empty($d['is_featured']) ? 1 : 0,
            (int) ($d['display_order'] ?? 0),
            !empty($d['is_active']) ? 1 : 0,
        ]);
        $id = (int) $pdo->lastInsertId();
        cache_invalidate_public();
        log_activity($pdo, (int) $admin['id'], 'product_created', 'products', $id, "Created product {$d['name']}");
        $row = $pdo->prepare('SELECT * FROM products WHERE id = ?');
        $row->execute([$id]);
        send_json(['product' => $mapProduct($row->fetch())], 201);
    }

    if (preg_match('#^/admin/products/(\d+)$#', $route, $m)) {
        $id = (int) $m[1];
        if ($method === 'PUT') {
            require_role($admin, ['super_admin', 'admin', 'editor']);
            $d = get_json_input();
            $pdo->prepare(
                'UPDATE products SET name=?, category=?, tagline=?, description=?, features=?, status=?, screenshot_url=?, is_featured=?, display_order=?, is_active=? WHERE id=?'
            )->execute([
                trim((string) ($d['name'] ?? '')),
                trim((string) ($d['category'] ?? '')),
                trim((string) ($d['tagline'] ?? '')),
                trim((string) ($d['description'] ?? '')),
                json_encode($d['features'] ?? []),
                $d['status'] ?? 'planned',
                $d['screenshot_url'] ?? null,
                !empty($d['is_featured']) ? 1 : 0,
                (int) ($d['display_order'] ?? 0),
                !empty($d['is_active']) ? 1 : 0,
                $id,
            ]);
            cache_invalidate_public();
            log_activity($pdo, (int) $admin['id'], 'product_updated', 'products', $id, "Updated product {$d['name']}");
            $row = $pdo->prepare('SELECT * FROM products WHERE id = ?');
            $row->execute([$id]);
            send_json(['product' => $mapProduct($row->fetch())]);
        }
        if ($method === 'DELETE') {
            require_role($admin, ['super_admin', 'admin']);
            $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
            cache_invalidate_public();
            send_json(['message' => 'Product deleted.']);
        }
    }

    if ($route === '/admin/portfolio' && $method === 'GET') {
        $projectsRaw = $pdo->query('SELECT * FROM portfolio_projects ORDER BY display_order ASC, id ASC')->fetchAll();
        send_json(['projects' => attach_images_to_projects($pdo, $projectsRaw, $mapPortfolio)]);
    }

    if ($route === '/admin/portfolio' && $method === 'POST') {
        require_role($admin, ['super_admin', 'admin', 'editor']);
        $d = get_json_input();
        $slug = !empty($d['slug']) ? slugify_text((string) $d['slug']) : slugify_text((string) ($d['title'] ?? 'project'));
        $pdo->prepare(
            'INSERT INTO portfolio_projects (slug, title, category, description, tech_stack, completion_status, is_demo, cover_image_url, demo_url, is_featured, display_order, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $slug,
            trim((string) ($d['title'] ?? '')),
            trim((string) ($d['category'] ?? '')),
            trim((string) ($d['description'] ?? '')),
            json_encode($d['tech_stack'] ?? []),
            $d['completion_status'] ?? 'demonstration',
            !empty($d['is_demo']) ? 1 : 0,
            $d['cover_image_url'] ?? null,
            $d['demo_url'] ?? null,
            !empty($d['is_featured']) ? 1 : 0,
            (int) ($d['display_order'] ?? 0),
            !empty($d['is_active']) ? 1 : 0,
        ]);
        $id = (int) $pdo->lastInsertId();
        cache_invalidate_public();
        $row = $pdo->prepare('SELECT * FROM portfolio_projects WHERE id = ?');
        $row->execute([$id]);
        send_json(['project' => $mapPortfolio($row->fetch(), [])], 201);
    }

    if (preg_match('#^/admin/portfolio/(\d+)$#', $route, $m)) {
        $id = (int) $m[1];
        if ($method === 'PUT') {
            require_role($admin, ['super_admin', 'admin', 'editor']);
            $d = get_json_input();
            $pdo->prepare(
                'UPDATE portfolio_projects SET title=?, category=?, description=?, tech_stack=?, completion_status=?, is_demo=?, cover_image_url=?, demo_url=?, is_featured=?, display_order=?, is_active=? WHERE id=?'
            )->execute([
                trim((string) ($d['title'] ?? '')),
                trim((string) ($d['category'] ?? '')),
                trim((string) ($d['description'] ?? '')),
                json_encode($d['tech_stack'] ?? []),
                $d['completion_status'] ?? 'demonstration',
                !empty($d['is_demo']) ? 1 : 0,
                $d['cover_image_url'] ?? null,
                $d['demo_url'] ?? null,
                !empty($d['is_featured']) ? 1 : 0,
                (int) ($d['display_order'] ?? 0),
                !empty($d['is_active']) ? 1 : 0,
                $id,
            ]);
            cache_invalidate_public();
            $row = $pdo->prepare('SELECT * FROM portfolio_projects WHERE id = ?');
            $row->execute([$id]);
            $proj = $row->fetch();
            $withImgs = attach_images_to_projects($pdo, $proj ? [$proj] : [], $mapPortfolio);
            send_json(['project' => $withImgs[0] ?? null]);
        }
        if ($method === 'DELETE') {
            require_role($admin, ['super_admin', 'admin']);
            $pdo->prepare('DELETE FROM portfolio_projects WHERE id = ?')->execute([$id]);
            cache_invalidate_public();
            send_json(['message' => 'Portfolio project deleted.']);
        }
    }

    if ($method === 'POST' && preg_match('#^/admin/(products|portfolio)/(\d+)/(screenshot|images)$#', $route, $m)) {
        require_role($admin, ['super_admin', 'admin', 'editor']);
        if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            send_json(['error' => 'Valid image upload is required.'], 400);
        }
        $file = $_FILES['image'];
        if ($file['size'] > $cfg['max_upload_bytes']) {
            send_json(['error' => 'Image exceeds maximum allowed size.'], 413);
        }
        $info = @getimagesize($file['tmp_name']);
        $mimeMap = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];
        if (!$info || !isset($mimeMap[$info['mime']])) {
            send_json(['error' => 'Only PNG, JPEG, and WEBP images are permitted.'], 400);
        }

        $sub = $m[1];
        $id = (int) $m[2];
        $destDir = rtrim($cfg['upload_dir'], '/') . '/' . $sub;
        if (!is_dir($destDir)) {
            mkdir($destDir, 0755, true);
        }
        $filename = time() . '-' . bin2hex(random_bytes(8)) . '.' . $mimeMap[$info['mime']];
        if (!move_uploaded_file($file['tmp_name'], $destDir . '/' . $filename)) {
            send_json(['error' => 'Failed to save uploaded image.'], 500);
        }
        $publicUrl = rtrim($cfg['upload_public_prefix'], '/') . "/{$sub}/{$filename}";

        if ($sub === 'products') {
            $pdo->prepare('UPDATE products SET screenshot_url = ? WHERE id = ?')->execute([$publicUrl, $id]);
            cache_invalidate_public();
            send_json(['screenshot_url' => $publicUrl]);
        }

        $caption = !empty($_POST['caption']) ? substr(trim((string) $_POST['caption']), 0, 255) : null;
        $pdo->prepare('INSERT INTO project_images (project_id, image_url, caption, sort_order) VALUES (?, ?, ?, 0)')
            ->execute([$id, $publicUrl, $caption]);
        $imgId = (int) $pdo->lastInsertId();
        $pdo->prepare('UPDATE portfolio_projects SET cover_image_url = COALESCE(cover_image_url, ?) WHERE id = ?')
            ->execute([$publicUrl, $id]);
        cache_invalidate_public();
        send_json(['image' => ['id' => $imgId, 'project_id' => $id, 'image_url' => $publicUrl, 'caption' => $caption]], 201);
    }

    if ($route === '/admin/customers' && $method === 'GET') {
        $q = trim((string) ($_GET['q'] ?? ''));
        $whereSql = '';
        $params = [];
        if ($q !== '') {
            $p = $q . '%';
            $whereSql = 'WHERE (c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR c.organisation LIKE ?)';
            $params = [$p, $p, $p, $p];
        }
        $sql = "SELECT c.*, COALESCE(ec.cnt, 0) AS enquiry_count, COALESCE(qc.cnt, 0) AS quotation_count
                FROM customers c
                LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM enquiries WHERE customer_id IS NOT NULL GROUP BY customer_id) ec ON ec.customer_id = c.id
                LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM quotations WHERE customer_id IS NOT NULL GROUP BY customer_id) qc ON qc.customer_id = c.id
                {$whereSql}
                ORDER BY c.updated_at DESC, c.id DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        send_json(['customers' => $stmt->fetchAll()]);
    }

    if ($route === '/admin/customers' && $method === 'POST') {
        require_role($admin, ['super_admin', 'admin']);
        $d = get_json_input();
        $pdo->prepare('INSERT INTO customers (name, email, phone, organisation, notes) VALUES (?, ?, ?, ?, ?)')
            ->execute([trim((string) ($d['name'] ?? '')), strtolower(trim((string) ($d['email'] ?? ''))), $d['phone'] ?? null, $d['organisation'] ?? null, $d['notes'] ?? null]);
        $id = (int) $pdo->lastInsertId();
        $row = $pdo->prepare('SELECT * FROM customers WHERE id = ?');
        $row->execute([$id]);
        $cust = $row->fetch();
        $cust['enquiry_count'] = 0;
        $cust['quotation_count'] = 0;
        send_json(['customer' => $cust], 201);
    }

    if (preg_match('#^/admin/customers/(\d+)$#', $route, $m) && $method === 'PUT') {
        require_role($admin, ['super_admin', 'admin']);
        $id = (int) $m[1];
        $d = get_json_input();
        $pdo->prepare('UPDATE customers SET name=?, email=?, phone=?, organisation=?, notes=? WHERE id=?')
            ->execute([trim((string) ($d['name'] ?? '')), strtolower(trim((string) ($d['email'] ?? ''))), $d['phone'] ?? null, $d['organisation'] ?? null, $d['notes'] ?? null, $id]);
        $row = $pdo->prepare('SELECT c.*, COALESCE(ec.cnt,0) AS enquiry_count, COALESCE(qc.cnt,0) AS quotation_count FROM customers c LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM enquiries WHERE customer_id=? GROUP BY customer_id) ec ON ec.customer_id=c.id LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM quotations WHERE customer_id=? GROUP BY customer_id) qc ON qc.customer_id=c.id WHERE c.id=? LIMIT 1');
        $row->execute([$id, $id, $id]);
        send_json(['customer' => $row->fetch()]);
    }

    if ($route === '/admin/settings' && $method === 'GET') {
        send_json(['settings' => $pdo->query('SELECT * FROM site_settings ORDER BY id ASC')->fetchAll()]);
    }

    if ($route === '/admin/settings' && $method === 'PUT') {
        require_role($admin, ['super_admin', 'admin']);
        $updates = get_json_input();
        $pairs = [];
        $params = [];
        foreach ($updates as $k => $v) {
            if (is_string($k) && is_string($v)) {
                $pairs[] = '(?, ?)';
                $params[] = substr(trim($k), 0, 100);
                $params[] = trim($v);
            }
        }
        if (count($pairs) > 0) {
            $sql = 'INSERT INTO site_settings (setting_key, setting_value) VALUES ' . implode(', ', $pairs)
                . ' ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)';
            $pdo->prepare($sql)->execute($params);
        }
        cache_invalidate_public();
        send_json(['settings' => $getSettings($pdo, $cfg)]);
    }
}

send_json(['error' => 'API route not found.'], 404);
