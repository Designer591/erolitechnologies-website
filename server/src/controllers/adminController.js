import { query } from "../config/database.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { persistVerifiedImage } from "../middleware/upload.js";
import {
  customerSchema,
  enquiryUpdateSchema,
  portfolioSchema,
  productSchema,
  quotationUpdateSchema,
  serviceSchema,
  settingsUpdateSchema
} from "../validators/schemas.js";
import { slugify } from "../utils/jsonHelpers.js";
import {
  attachImagesToProjects,
  buildIndexedSearchClause,
  mapPortfolio,
  mapProduct,
  mapService
} from "../utils/catalogQueries.js";
import { logActivity } from "../services/activityLogService.js";
import { streamQuotationPdf } from "../services/pdfService.js";
import { appCache, CACHE_PREFIXES } from "../services/cacheService.js";
import { getSettingsMap } from "./publicController.js";

function invalidatePublicCatalogCache(...extraPrefixes) {
  appCache.invalidatePrefixes([CACHE_PREFIXES.SITE, ...extraPrefixes]);
}

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [enquiryCounts, quotationCounts, entityCounts, recentActivity] = await Promise.all([
    query(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM enquiries`
    ),
    query(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status IN ('requested', 'under_review') THEN 1 ELSE 0 END) AS open_quotes,
        SUM(CASE WHEN status = 'quoted' THEN 1 ELSE 0 END) AS quoted
       FROM quotations`
    ),
    query(
      `SELECT
        (SELECT COUNT(*) FROM services WHERE is_active = 1) AS active_services,
        (SELECT COUNT(*) FROM products WHERE is_active = 1) AS active_products,
        (SELECT COUNT(*) FROM portfolio_projects WHERE is_active = 1) AS active_projects,
        (SELECT COUNT(*) FROM customers) AS total_customers`
    ),
    query(
      `SELECT al.*, a.full_name AS admin_name
       FROM activity_logs al
       LEFT JOIN admins a ON a.id = al.admin_id
       ORDER BY al.created_at DESC, al.id DESC
       LIMIT 20`
    )
  ]);

  const e = enquiryCounts[0] || {};
  const q = quotationCounts[0] || {};
  const c = entityCounts[0] || {};

  res.json({
    stats: {
      total_enquiries: Number(e.total || 0),
      pending_enquiries: Number(e.pending || 0),
      in_progress_enquiries: Number(e.in_progress || 0),
      completed_enquiries: Number(e.completed || 0),
      total_quotations: Number(q.total || 0),
      open_quotations: Number(q.open_quotes || 0),
      quoted_count: Number(q.quoted || 0),
      active_services: Number(c.active_services || 0),
      active_products: Number(c.active_products || 0),
      active_projects: Number(c.active_projects || 0),
      total_customers: Number(c.total_customers || 0)
    },
    recent_activity: recentActivity
  });
});

// --- Enquiries ---
export const listEnquiries = asyncHandler(async (req, res) => {
  const { status, type, q } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== "all") {
    conditions.push("e.status = ?");
    params.push(String(status));
  }
  if (type && type !== "all") {
    conditions.push("e.enquiry_type = ?");
    params.push(String(type));
  }

  const search = buildIndexedSearchClause(
    q,
    ["e.reference_code", "e.name", "e.email", "e.organisation", "e.service_name"],
    ["e.reference_code", "e.name", "e.email", "e.organisation", "e.service_name", "e.message"]
  );
  if (search) {
    conditions.push(search.sql);
    params.push(...search.params);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const enquiries = await query(
    `SELECT e.*, a.full_name AS assigned_admin_name
     FROM enquiries e
     LEFT JOIN admins a ON a.id = e.assigned_admin_id
     ${whereClause}
     ORDER BY e.created_at DESC, e.id DESC`,
    params
  );

  res.json({ enquiries });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = enquiryUpdateSchema.parse(req.body);

  const existing = await query("SELECT id FROM enquiries WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Enquiry not found.", 404);

  await query(
    `UPDATE enquiries
     SET status = ?, admin_notes = ?, assigned_admin_id = ?
     WHERE id = ?`,
    [data.status, data.admin_notes, data.assigned_admin_id || req.admin.id, id]
  );

  await logActivity({
    adminId: req.admin.id,
    action: "enquiry_updated",
    entityType: "enquiries",
    entityId: id,
    details: `Status set to ${data.status}`,
    ipAddress: req.ip
  });

  const [updated] = await query(
    `SELECT e.*, a.full_name AS assigned_admin_name
     FROM enquiries e
     LEFT JOIN admins a ON a.id = e.assigned_admin_id
     WHERE e.id = ? LIMIT 1`,
    [id]
  );
  res.json({ enquiry: updated });
});

// --- Quotations ---
export const listQuotations = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const conditions = [];
  const params = [];

  if (status && status !== "all") {
    conditions.push("q.status = ?");
    params.push(String(status));
  }

  const search = buildIndexedSearchClause(
    q,
    ["q.quote_number", "q.client_name", "q.client_email", "q.organisation", "q.service_name"],
    ["q.quote_number", "q.client_name", "q.client_email", "q.organisation", "q.service_name", "q.requirements"]
  );
  if (search) {
    conditions.push(search.sql);
    params.push(...search.params);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const quotations = await query(
    `SELECT q.*, a.full_name AS approved_by_name
     FROM quotations q
     LEFT JOIN admins a ON a.id = q.approved_by_admin_id
     ${whereClause}
     ORDER BY q.created_at DESC, q.id DESC`,
    params
  );

  res.json({ quotations });
});

export const updateQuotation = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = quotationUpdateSchema.parse(req.body);

  const existing = await query("SELECT * FROM quotations WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Quotation request not found.", 404);

  const shouldMarkApproved = data.status === "quoted" || data.status === "accepted";

  await query(
    `UPDATE quotations
     SET status = ?,
         quoted_amount = ?,
         currency = ?,
         scope_summary = ?,
         admin_notes = ?,
         valid_until = ?,
         approved_by_admin_id = ?,
         approved_at = ?
     WHERE id = ?`,
    [
      data.status,
      data.quoted_amount,
      data.currency,
      data.scope_summary,
      data.admin_notes,
      data.valid_until,
      shouldMarkApproved ? req.admin.id : existing[0].approved_by_admin_id,
      shouldMarkApproved ? new Date() : existing[0].approved_at,
      id
    ]
  );

  await logActivity({
    adminId: req.admin.id,
    action: "quotation_updated",
    entityType: "quotations",
    entityId: id,
    details: `Quotation ${existing[0].quote_number} updated to ${data.status}${
      data.quoted_amount !== null ? ` (${data.currency} ${data.quoted_amount})` : ""
    }`,
    ipAddress: req.ip
  });

  const [updated] = await query(
    `SELECT q.*, a.full_name AS approved_by_name
     FROM quotations q
     LEFT JOIN admins a ON a.id = q.approved_by_admin_id
     WHERE q.id = ? LIMIT 1`,
    [id]
  );
  res.json({ quotation: updated });
});

export const exportQuotationPdf = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const rows = await query("SELECT * FROM quotations WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) throw new AppError("Quotation not found.", 404);

  const settings = await getSettingsMap();

  await logActivity({
    adminId: req.admin.id,
    action: "quotation_pdf_exported",
    entityType: "quotations",
    entityId: id,
    details: `Exported PDF for ${rows[0].quote_number}`,
    ipAddress: req.ip
  });

  streamQuotationPdf(res, rows[0], settings);
});

// --- Services ---
export const listAdminServices = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT * FROM services ORDER BY display_order ASC, id ASC");
  res.json({ services: rows.map(mapService) });
});

export const createService = asyncHandler(async (req, res) => {
  const data = serviceSchema.parse(req.body);
  const slug = data.slug || slugify(data.title);

  const result = await query(
    `INSERT INTO services (
      slug, title, category, short_description, full_description,
      problems_solved, deliverables, target_customers, icon_name, display_order, is_featured, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      data.title,
      data.category,
      data.short_description,
      data.full_description,
      JSON.stringify(data.problems_solved),
      JSON.stringify(data.deliverables),
      data.target_customers,
      data.icon_name,
      data.display_order,
      data.is_featured ? 1 : 0,
      data.is_active ? 1 : 0
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.SERVICES);

  await logActivity({
    adminId: req.admin.id,
    action: "service_created",
    entityType: "services",
    entityId: result.insertId,
    details: `Created service ${data.title}`,
    ipAddress: req.ip
  });

  const [created] = await query("SELECT * FROM services WHERE id = ?", [result.insertId]);
  res.status(201).json({ service: mapService(created) });
});

export const updateService = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = serviceSchema.parse(req.body);
  const existing = await query("SELECT id, slug FROM services WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Service not found.", 404);

  await query(
    `UPDATE services
     SET slug = ?, title = ?, category = ?, short_description = ?, full_description = ?,
         problems_solved = ?, deliverables = ?, target_customers = ?, icon_name = ?,
         display_order = ?, is_featured = ?, is_active = ?
     WHERE id = ?`,
    [
      data.slug || existing[0].slug,
      data.title,
      data.category,
      data.short_description,
      data.full_description,
      JSON.stringify(data.problems_solved),
      JSON.stringify(data.deliverables),
      data.target_customers,
      data.icon_name,
      data.display_order,
      data.is_featured ? 1 : 0,
      data.is_active ? 1 : 0,
      id
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.SERVICES);

  await logActivity({
    adminId: req.admin.id,
    action: "service_updated",
    entityType: "services",
    entityId: id,
    details: `Updated service ${data.title}`,
    ipAddress: req.ip
  });

  const [updated] = await query("SELECT * FROM services WHERE id = ?", [id]);
  res.json({ service: mapService(updated) });
});

export const deleteService = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await query("SELECT id, title FROM services WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Service not found.", 404);

  await query("DELETE FROM services WHERE id = ?", [id]);
  invalidatePublicCatalogCache(CACHE_PREFIXES.SERVICES);

  await logActivity({
    adminId: req.admin.id,
    action: "service_deleted",
    entityType: "services",
    entityId: id,
    details: `Deleted service ${existing[0].title}`,
    ipAddress: req.ip
  });

  res.json({ message: "Service deleted." });
});

// --- Products ---
export const listAdminProducts = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT * FROM products ORDER BY display_order ASC, id ASC");
  res.json({ products: rows.map(mapProduct) });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = productSchema.parse(req.body);
  const slug = data.slug || slugify(data.name);

  const result = await query(
    `INSERT INTO products (
      slug, name, category, tagline, description, features,
      status, screenshot_url, is_featured, display_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      data.name,
      data.category,
      data.tagline,
      data.description,
      JSON.stringify(data.features),
      data.status,
      data.screenshot_url,
      data.is_featured ? 1 : 0,
      data.display_order,
      data.is_active ? 1 : 0
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.PRODUCTS);

  await logActivity({
    adminId: req.admin.id,
    action: "product_created",
    entityType: "products",
    entityId: result.insertId,
    details: `Created product ${data.name}`,
    ipAddress: req.ip
  });

  const [created] = await query("SELECT * FROM products WHERE id = ?", [result.insertId]);
  res.status(201).json({ product: mapProduct(created) });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = productSchema.parse(req.body);
  const existing = await query("SELECT id, slug FROM products WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Product not found.", 404);

  await query(
    `UPDATE products
     SET slug = ?, name = ?, category = ?, tagline = ?, description = ?,
         features = ?, status = ?, screenshot_url = ?, is_featured = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      data.slug || existing[0].slug,
      data.name,
      data.category,
      data.tagline,
      data.description,
      JSON.stringify(data.features),
      data.status,
      data.screenshot_url,
      data.is_featured ? 1 : 0,
      data.display_order,
      data.is_active ? 1 : 0,
      id
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.PRODUCTS);

  await logActivity({
    adminId: req.admin.id,
    action: "product_updated",
    entityType: "products",
    entityId: id,
    details: `Updated product ${data.name}`,
    ipAddress: req.ip
  });

  const [updated] = await query("SELECT * FROM products WHERE id = ?", [id]);
  res.json({ product: mapProduct(updated) });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await query("SELECT id, name FROM products WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Product not found.", 404);

  await query("DELETE FROM products WHERE id = ?", [id]);
  invalidatePublicCatalogCache(CACHE_PREFIXES.PRODUCTS);

  await logActivity({
    adminId: req.admin.id,
    action: "product_deleted",
    entityType: "products",
    entityId: id,
    details: `Deleted product ${existing[0].name}`,
    ipAddress: req.ip
  });

  res.json({ message: "Product deleted." });
});

export const uploadProductScreenshot = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await query("SELECT id, name FROM products WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Product not found.", 404);

  const imageUrl = await persistVerifiedImage(req.file, "products");
  await query("UPDATE products SET screenshot_url = ? WHERE id = ?", [imageUrl, id]);
  invalidatePublicCatalogCache(CACHE_PREFIXES.PRODUCTS);

  await logActivity({
    adminId: req.admin.id,
    action: "product_screenshot_uploaded",
    entityType: "products",
    entityId: id,
    details: `Uploaded screenshot for ${existing[0].name}`,
    ipAddress: req.ip
  });

  res.json({ screenshot_url: imageUrl });
});

// --- Portfolio ---
export const listAdminPortfolio = asyncHandler(async (_req, res) => {
  const projects = await query("SELECT * FROM portfolio_projects ORDER BY display_order ASC, id ASC");
  res.json({
    projects: await attachImagesToProjects(projects)
  });
});

export const createPortfolioProject = asyncHandler(async (req, res) => {
  const data = portfolioSchema.parse(req.body);
  const slug = data.slug || slugify(data.title);

  const result = await query(
    `INSERT INTO portfolio_projects (
      slug, title, category, description, tech_stack, completion_status,
      is_demo, cover_image_url, demo_url, is_featured, display_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      data.title,
      data.category,
      data.description,
      JSON.stringify(data.tech_stack),
      data.completion_status,
      data.is_demo ? 1 : 0,
      data.cover_image_url,
      data.demo_url,
      data.is_featured ? 1 : 0,
      data.display_order,
      data.is_active ? 1 : 0
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.PORTFOLIO);

  await logActivity({
    adminId: req.admin.id,
    action: "portfolio_created",
    entityType: "portfolio_projects",
    entityId: result.insertId,
    details: `Created project ${data.title}`,
    ipAddress: req.ip
  });

  const [created] = await query("SELECT * FROM portfolio_projects WHERE id = ?", [result.insertId]);
  res.status(201).json({ project: mapPortfolio(created, []) });
});

export const updatePortfolioProject = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = portfolioSchema.parse(req.body);
  const existing = await query("SELECT id, slug FROM portfolio_projects WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Portfolio project not found.", 404);

  await query(
    `UPDATE portfolio_projects
     SET slug = ?, title = ?, category = ?, description = ?, tech_stack = ?,
         completion_status = ?, is_demo = ?, cover_image_url = ?, demo_url = ?,
         is_featured = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      data.slug || existing[0].slug,
      data.title,
      data.category,
      data.description,
      JSON.stringify(data.tech_stack),
      data.completion_status,
      data.is_demo ? 1 : 0,
      data.cover_image_url,
      data.demo_url,
      data.is_featured ? 1 : 0,
      data.display_order,
      data.is_active ? 1 : 0,
      id
    ]
  );

  invalidatePublicCatalogCache(CACHE_PREFIXES.PORTFOLIO);

  await logActivity({
    adminId: req.admin.id,
    action: "portfolio_updated",
    entityType: "portfolio_projects",
    entityId: id,
    details: `Updated project ${data.title}`,
    ipAddress: req.ip
  });

  const [updated] = await query("SELECT * FROM portfolio_projects WHERE id = ?", [id]);
  const [withImages] = await attachImagesToProjects(updated ? [updated] : []);
  res.json({ project: withImages });
});

export const deletePortfolioProject = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await query("SELECT id, title FROM portfolio_projects WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Portfolio project not found.", 404);

  await query("DELETE FROM portfolio_projects WHERE id = ?", [id]);
  invalidatePublicCatalogCache(CACHE_PREFIXES.PORTFOLIO);

  await logActivity({
    adminId: req.admin.id,
    action: "portfolio_deleted",
    entityType: "portfolio_projects",
    entityId: id,
    details: `Deleted project ${existing[0].title}`,
    ipAddress: req.ip
  });

  res.json({ message: "Portfolio project deleted." });
});

export const uploadPortfolioImage = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await query("SELECT id, title, cover_image_url FROM portfolio_projects WHERE id = ? LIMIT 1", [
    id
  ]);
  if (!existing[0]) throw new AppError("Portfolio project not found.", 404);

  const imageUrl = await persistVerifiedImage(req.file, "portfolio");
  const caption = req.body?.caption ? String(req.body.caption).trim().slice(0, 255) : null;

  const insertResult = await query(
    "INSERT INTO project_images (project_id, image_url, caption, sort_order) VALUES (?, ?, ?, 0)",
    [id, imageUrl, caption]
  );

  if (!existing[0].cover_image_url) {
    await query("UPDATE portfolio_projects SET cover_image_url = ? WHERE id = ?", [imageUrl, id]);
  }

  invalidatePublicCatalogCache(CACHE_PREFIXES.PORTFOLIO);

  await logActivity({
    adminId: req.admin.id,
    action: "portfolio_image_uploaded",
    entityType: "project_images",
    entityId: insertResult.insertId,
    details: `Uploaded image for ${existing[0].title}`,
    ipAddress: req.ip
  });

  const [created] = await query("SELECT * FROM project_images WHERE id = ?", [insertResult.insertId]);
  res.status(201).json({ image: created });
});

export const deletePortfolioImage = asyncHandler(async (req, res) => {
  const imageId = Number(req.params.imageId);
  const existing = await query("SELECT * FROM project_images WHERE id = ? LIMIT 1", [imageId]);
  if (!existing[0]) throw new AppError("Project image not found.", 404);

  await query("DELETE FROM project_images WHERE id = ?", [imageId]);
  invalidatePublicCatalogCache(CACHE_PREFIXES.PORTFOLIO);
  res.json({ message: "Image deleted." });
});

// --- Customers (Eliminated correlated subquery N+1 via pre-aggregated LEFT JOINs) ---
export const listCustomers = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  const conditions = [];
  const params = [];

  if (q) {
    const pattern = `${q}%`;
    conditions.push("(c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? OR c.organisation LIKE ?)");
    params.push(pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const customers = await query(
    `SELECT c.*,
      COALESCE(ec.cnt, 0) AS enquiry_count,
      COALESCE(qc.cnt, 0) AS quotation_count
     FROM customers c
     LEFT JOIN (
       SELECT customer_id, COUNT(*) AS cnt
       FROM enquiries
       WHERE customer_id IS NOT NULL
       GROUP BY customer_id
     ) ec ON ec.customer_id = c.id
     LEFT JOIN (
       SELECT customer_id, COUNT(*) AS cnt
       FROM quotations
       WHERE customer_id IS NOT NULL
       GROUP BY customer_id
     ) qc ON qc.customer_id = c.id
     ${whereClause}
     ORDER BY c.updated_at DESC, c.id DESC`,
    params
  );
  res.json({ customers });
});

export const createCustomer = asyncHandler(async (req, res) => {
  const data = customerSchema.parse(req.body);
  const result = await query(
    "INSERT INTO customers (name, email, phone, organisation, notes) VALUES (?, ?, ?, ?, ?)",
    [data.name, data.email.toLowerCase(), data.phone, data.organisation, data.notes]
  );

  await logActivity({
    adminId: req.admin.id,
    action: "customer_created",
    entityType: "customers",
    entityId: result.insertId,
    details: `Created customer ${data.email}`,
    ipAddress: req.ip
  });

  const [created] = await query("SELECT * FROM customers WHERE id = ?", [result.insertId]);
  res.status(201).json({ customer: { ...created, enquiry_count: 0, quotation_count: 0 } });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const data = customerSchema.parse(req.body);
  const existing = await query("SELECT id FROM customers WHERE id = ? LIMIT 1", [id]);
  if (!existing[0]) throw new AppError("Customer not found.", 404);

  await query(
    "UPDATE customers SET name = ?, email = ?, phone = ?, organisation = ?, notes = ? WHERE id = ?",
    [data.name, data.email.toLowerCase(), data.phone, data.organisation, data.notes, id]
  );

  await logActivity({
    adminId: req.admin.id,
    action: "customer_updated",
    entityType: "customers",
    entityId: id,
    details: `Updated customer ${data.email}`,
    ipAddress: req.ip
  });

  const [updated] = await query(
    `SELECT c.*,
      COALESCE(ec.cnt, 0) AS enquiry_count,
      COALESCE(qc.cnt, 0) AS quotation_count
     FROM customers c
     LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM enquiries WHERE customer_id = ? GROUP BY customer_id) ec ON ec.customer_id = c.id
     LEFT JOIN (SELECT customer_id, COUNT(*) AS cnt FROM quotations WHERE customer_id = ? GROUP BY customer_id) qc ON qc.customer_id = c.id
     WHERE c.id = ? LIMIT 1`,
    [id, id, id]
  );
  res.json({ customer: updated });
});

// --- Site Content & Settings (Batched multi-row upsert instead of loop queries) ---
export const listSettings = asyncHandler(async (_req, res) => {
  const { value } = await appCache.getOrSet(
    `${CACHE_PREFIXES.SETTINGS}list`,
    async () => query("SELECT * FROM site_settings ORDER BY id ASC"),
    5 * 60 * 1000
  );
  res.json({ settings: value });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const updates = settingsUpdateSchema.parse(req.body);
  const entries = Object.entries(updates);

  if (entries.length > 0) {
    const placeholders = entries.map(() => "(?, ?)").join(", ");
    const params = entries.flatMap(([k, v]) => [k, v]);
    await query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES ${placeholders}
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      params
    );
  }

  invalidatePublicCatalogCache(CACHE_PREFIXES.SETTINGS);

  await logActivity({
    adminId: req.admin.id,
    action: "site_settings_updated",
    entityType: "site_settings",
    details: `Updated keys: ${entries.map(([k]) => k).join(", ")}`,
    ipAddress: req.ip
  });

  const settings = await getSettingsMap();
  res.json({ settings });
});
