import { env } from "../config/env.js";
import { query, withTransaction } from "../config/database.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { enquiryCreateSchema, quotationCreateSchema } from "../validators/schemas.js";
import { generateReferenceCode, parseJsonArray } from "../utils/jsonHelpers.js";
import { upsertCustomerFromSubmission } from "../services/customerService.js";
import { logActivity } from "../services/activityLogService.js";

function mapService(row) {
  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    problems_solved: parseJsonArray(row.problems_solved),
    deliverables: parseJsonArray(row.deliverables)
  };
}

function mapProduct(row) {
  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    features: parseJsonArray(row.features)
  };
}

function mapPortfolio(row, images = []) {
  return {
    ...row,
    is_demo: Boolean(row.is_demo),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    tech_stack: parseJsonArray(row.tech_stack),
    images
  };
}

export async function getSettingsMap() {
  const rows = await query("SELECT setting_key, setting_value FROM site_settings");
  const settings = {
    brand_name: "EROLITECHNOLOGIES",
    brand_tagline: "Technology That Moves Your Business Forward.",
    brand_status_notice: "Independent technology services brand · Harare, Zimbabwe",
    founder_name: "Erol Taonga Mbire",
    business_location: env.business.location,
    contact_email: env.business.email,
    whatsapp_number: env.business.whatsapp
  };
  for (const row of rows) {
    settings[row.setting_key] = row.setting_value;
  }
  return settings;
}

export const getHealth = asyncHandler(async (_req, res) => {
  await query("SELECT 1");
  res.json({ status: "ok", service: "erolitechnologies-api", timestamp: new Date().toISOString() });
});

export const getSiteBootstrap = asyncHandler(async (_req, res) => {
  const [settings, services, products, projects, images] = await Promise.all([
    getSettingsMap(),
    query("SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
    query("SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
    query("SELECT * FROM portfolio_projects WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
    query("SELECT * FROM project_images ORDER BY sort_order ASC, id ASC")
  ]);

  const imagesByProject = new Map();
  for (const img of images) {
    if (!imagesByProject.has(img.project_id)) imagesByProject.set(img.project_id, []);
    imagesByProject.get(img.project_id).push(img);
  }

  res.json({
    settings,
    services: services.map(mapService),
    products: products.map(mapProduct),
    portfolio: projects.map((p) => mapPortfolio(p, imagesByProject.get(p.id) || []))
  });
});

export const getServices = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC");
  res.json({ services: rows.map(mapService) });
});

export const getServiceBySlug = asyncHandler(async (req, res) => {
  const rows = await query("SELECT * FROM services WHERE slug = ? AND is_active = 1 LIMIT 1", [req.params.slug]);
  if (!rows[0]) throw new AppError("Service not found.", 404);
  res.json({ service: mapService(rows[0]) });
});

export const getProducts = asyncHandler(async (_req, res) => {
  const rows = await query("SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC");
  res.json({ products: rows.map(mapProduct) });
});

export const getPortfolio = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const projects = category && category !== "All"
    ? await query(
        "SELECT * FROM portfolio_projects WHERE is_active = 1 AND category = ? ORDER BY display_order ASC, id ASC",
        [String(category)]
      )
    : await query("SELECT * FROM portfolio_projects WHERE is_active = 1 ORDER BY display_order ASC, id ASC");

  const images = await query("SELECT * FROM project_images ORDER BY sort_order ASC, id ASC");
  const imagesByProject = new Map();
  for (const img of images) {
    if (!imagesByProject.has(img.project_id)) imagesByProject.set(img.project_id, []);
    imagesByProject.get(img.project_id).push(img);
  }

  res.json({
    projects: projects.map((p) => mapPortfolio(p, imagesByProject.get(p.id) || []))
  });
});

export const submitEnquiry = asyncHandler(async (req, res) => {
  const data = enquiryCreateSchema.parse(req.body);

  let serviceId = data.service_id || null;
  if (!serviceId && data.service_name) {
    const matched = await query("SELECT id FROM services WHERE LOWER(title) = LOWER(?) LIMIT 1", [
      data.service_name
    ]);
    if (matched[0]) serviceId = matched[0].id;
  }

  const referenceCode = generateReferenceCode("ENQ");

  const created = await withTransaction(async (conn) => {
    const customerId = await upsertCustomerFromSubmission({
      name: data.name,
      email: data.email,
      phone: data.phone,
      organisation: data.organisation
    });

    const [insertResult] = await conn.execute(
      `INSERT INTO enquiries (
        reference_code, customer_id, name, email, phone, organisation,
        service_id, service_name, enquiry_type, budget_range, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        referenceCode,
        customerId,
        data.name,
        data.email.toLowerCase(),
        data.phone,
        data.organisation,
        serviceId,
        data.service_name,
        data.enquiry_type,
        data.budget_range,
        data.message
      ]
    );
    return { id: insertResult.insertId, reference_code: referenceCode };
  });

  await logActivity({
    action: "enquiry_submitted",
    entityType: "enquiries",
    entityId: created.id,
    details: `${data.enquiry_type} enquiry ${created.reference_code} from ${data.email}`,
    ipAddress: req.ip
  });

  res.status(201).json({
    message: "Your enquiry has been received. We will review your requirements and respond shortly.",
    enquiry: created
  });
});

export const submitQuotation = asyncHandler(async (req, res) => {
  const data = quotationCreateSchema.parse(req.body);

  let serviceId = data.service_id || null;
  if (!serviceId && data.service_name) {
    const matched = await query("SELECT id FROM services WHERE LOWER(title) = LOWER(?) LIMIT 1", [
      data.service_name
    ]);
    if (matched[0]) serviceId = matched[0].id;
  }

  const quoteNumber = generateReferenceCode("QT");
  const enqRef = generateReferenceCode("ENQ");

  const created = await withTransaction(async (conn) => {
    const customerId = await upsertCustomerFromSubmission({
      name: data.name,
      email: data.email,
      phone: data.phone,
      organisation: data.organisation
    });

    const [enqResult] = await conn.execute(
      `INSERT INTO enquiries (
        reference_code, customer_id, name, email, phone, organisation,
        service_id, service_name, enquiry_type, budget_range, message, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'general', ?, ?, 'pending')`,
      [
        enqRef,
        customerId,
        data.name,
        data.email.toLowerCase(),
        data.phone,
        data.organisation,
        serviceId,
        data.service_name,
        data.budget_range,
        data.requirements
      ]
    );

    const [quoteResult] = await conn.execute(
      `INSERT INTO quotations (
        quote_number, enquiry_id, customer_id, service_id,
        client_name, client_email, client_phone, organisation,
        service_name, requirements, budget_range, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')`,
      [
        quoteNumber,
        enqResult.insertId,
        customerId,
        serviceId,
        data.name,
        data.email.toLowerCase(),
        data.phone,
        data.organisation,
        data.service_name,
        data.requirements,
        data.budget_range
      ]
    );

    return {
      id: quoteResult.insertId,
      quote_number: quoteNumber,
      enquiry_reference: enqRef
    };
  });

  await logActivity({
    action: "quotation_requested",
    entityType: "quotations",
    entityId: created.id,
    details: `Quotation request ${created.quote_number} from ${data.email} for ${data.service_name}`,
    ipAddress: req.ip
  });

  res.status(201).json({
    message:
      "Quotation request received. An administrator will review your requirements and prepare a tailored quotation.",
    quotation: created
  });
});

export const getSitemapXml = asyncHandler(async (_req, res) => {
  const baseUrl = env.business.siteUrl.replace(/\/+$/, "");
  const staticPaths = [
    "",
    "/about",
    "/services",
    "/school-solutions",
    "/products",
    "/portfolio",
    "/contact",
    "/quote",
    "/privacy"
  ];
  const today = new Date().toISOString().slice(0, 10);
  const urls = staticPaths
    .map(
      (p) =>
        `  <url>\n    <loc>${baseUrl}${p || "/"}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p === "" ? "1.0" : p === "/school-solutions" ? "0.9" : "0.8"}</priority>\n  </url>`
    )
    .join("\n");

  res.setHeader("Content-Type", "application/xml");
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});
