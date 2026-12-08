import { env } from "../config/env.js";
import { query, withTransaction } from "../config/database.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { enquiryCreateSchema, quotationCreateSchema } from "../validators/schemas.js";
import { generateReferenceCode } from "../utils/jsonHelpers.js";
import {
  attachImagesToProjects,
  buildIndexedSearchClause,
  mapProduct,
  mapService
} from "../utils/catalogQueries.js";
import { upsertCustomerFromSubmission } from "../services/customerService.js";
import { logActivity } from "../services/activityLogService.js";
import { appCache, CACHE_PREFIXES } from "../services/cacheService.js";

const PUBLIC_CACHE_TTL_MS = 5 * 60 * 1000;

function setPublicCacheHeaders(res, hit, maxAge = 60) {
  res.setHeader("X-Cache", hit ? "HIT" : "MISS");
  res.setHeader("Cache-Control", `public, max-age=${maxAge}, stale-while-revalidate=300`);
}

export async function getSettingsMap() {
  const { value } = await appCache.getOrSet(
    `${CACHE_PREFIXES.SETTINGS}map`,
    async () => {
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
    },
    PUBLIC_CACHE_TTL_MS
  );
  return value;
}

export const getHealth = asyncHandler(async (_req, res) => {
  await query("SELECT 1");
  res.json({ status: "ok", service: "erolitechnologies-api", timestamp: new Date().toISOString() });
});

export const getSiteBootstrap = asyncHandler(async (_req, res) => {
  const { value, hit } = await appCache.getOrSet(
    `${CACHE_PREFIXES.SITE}bootstrap`,
    async () => {
      const [settings, services, products, projects] = await Promise.all([
        getSettingsMap(),
        query("SELECT * FROM services WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
        query("SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC"),
        query("SELECT * FROM portfolio_projects WHERE is_active = 1 ORDER BY display_order ASC, id ASC")
      ]);

      const portfolio = await attachImagesToProjects(projects);

      return {
        settings,
        services: services.map(mapService),
        products: products.map(mapProduct),
        portfolio
      };
    },
    PUBLIC_CACHE_TTL_MS
  );

  setPublicCacheHeaders(res, hit, 60);
  res.json(value);
});

export const getServices = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  const category = String(req.query.category || "").trim();
  const cacheKey = `${CACHE_PREFIXES.SERVICES}list:${category || "all"}:${q.toLowerCase()}`;

  const { value, hit } = await appCache.getOrSet(
    cacheKey,
    async () => {
      const conditions = ["is_active = 1"];
      const params = [];

      if (category && category !== "All") {
        conditions.push("category = ?");
        params.push(category);
      }

      const search = buildIndexedSearchClause(
        q,
        ["title", "category"],
        ["title", "short_description", "target_customers"]
      );
      if (search) {
        conditions.push(search.sql);
        params.push(...search.params);
      }

      const rows = await query(
        `SELECT * FROM services WHERE ${conditions.join(" AND ")} ORDER BY display_order ASC, id ASC`,
        params
      );
      return { services: rows.map(mapService) };
    },
    PUBLIC_CACHE_TTL_MS
  );

  setPublicCacheHeaders(res, hit, 60);
  res.json(value);
});

export const getServiceBySlug = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || "").trim();
  const { value, hit } = await appCache.getOrSet(
    `${CACHE_PREFIXES.SERVICES}slug:${slug}`,
    async () => {
      const rows = await query("SELECT * FROM services WHERE slug = ? AND is_active = 1 LIMIT 1", [slug]);
      if (!rows[0]) return null;
      return { service: mapService(rows[0]) };
    },
    PUBLIC_CACHE_TTL_MS
  );

  if (!value) throw new AppError("Service not found.", 404);
  setPublicCacheHeaders(res, hit, 120);
  res.json(value);
});

export const getProducts = asyncHandler(async (_req, res) => {
  const { value, hit } = await appCache.getOrSet(
    `${CACHE_PREFIXES.PRODUCTS}list`,
    async () => {
      const rows = await query("SELECT * FROM products WHERE is_active = 1 ORDER BY display_order ASC, id ASC");
      return { products: rows.map(mapProduct) };
    },
    PUBLIC_CACHE_TTL_MS
  );

  setPublicCacheHeaders(res, hit, 60);
  res.json(value);
});

export const getPortfolio = asyncHandler(async (req, res) => {
  const category = String(req.query.category || "All").trim();
  const q = String(req.query.q || "").trim();
  const cacheKey = `${CACHE_PREFIXES.PORTFOLIO}list:${category}:${q.toLowerCase()}`;

  const { value, hit } = await appCache.getOrSet(
    cacheKey,
    async () => {
      const conditions = ["is_active = 1"];
      const params = [];

      if (category && category !== "All") {
        conditions.push("category = ?");
        params.push(category);
      }

      const search = buildIndexedSearchClause(
        q,
        ["title", "category"],
        ["title", "category", "description"]
      );
      if (search) {
        conditions.push(search.sql);
        params.push(...search.params);
      }

      const projects = await query(
        `SELECT * FROM portfolio_projects WHERE ${conditions.join(" AND ")} ORDER BY display_order ASC, id ASC`,
        params
      );

      return {
        projects: await attachImagesToProjects(projects)
      };
    },
    PUBLIC_CACHE_TTL_MS
  );

  setPublicCacheHeaders(res, hit, 60);
  res.json(value);
});

export const submitEnquiry = asyncHandler(async (req, res) => {
  const data = enquiryCreateSchema.parse(req.body);

  let serviceId = data.service_id || null;
  if (!serviceId && data.service_name) {
    // Uses idx_services_title directly under utf8mb4_unicode_ci case-insensitive collation
    const matched = await query("SELECT id FROM services WHERE title = ? LIMIT 1", [
      data.service_name
    ]);
    if (matched[0]) serviceId = matched[0].id;
  }

  const referenceCode = generateReferenceCode("ENQ");

  const created = await withTransaction(async (conn) => {
    const customerId = await upsertCustomerFromSubmission(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        organisation: data.organisation
      },
      conn
    );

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
    const matched = await query("SELECT id FROM services WHERE title = ? LIMIT 1", [
      data.service_name
    ]);
    if (matched[0]) serviceId = matched[0].id;
  }

  const quoteNumber = generateReferenceCode("QT");
  const enqRef = generateReferenceCode("ENQ");

  const created = await withTransaction(async (conn) => {
    const customerId = await upsertCustomerFromSubmission(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        organisation: data.organisation
      },
      conn
    );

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
  const { value, hit } = await appCache.getOrSet(
    `${CACHE_PREFIXES.SITEMAP}xml`,
    async () => {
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
            `  <url>\n    <loc>${baseUrl}${p || "/"}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${
              p === "" ? "1.0" : p === "/school-solutions" ? "0.9" : "0.8"
            }</priority>\n  </url>`
        )
        .join("\n");

      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
    },
    60 * 60 * 1000
  );

  setPublicCacheHeaders(res, hit, 3600);
  res.setHeader("Content-Type", "application/xml");
  res.send(value);
});
