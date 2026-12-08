import { query } from "../config/database.js";
import { parseJsonArray } from "./jsonHelpers.js";

export function mapService(row) {
  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    problems_solved: parseJsonArray(row.problems_solved),
    deliverables: parseJsonArray(row.deliverables)
  };
}

export function mapProduct(row) {
  return {
    ...row,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    features: parseJsonArray(row.features)
  };
}

export function mapPortfolio(row, images = []) {
  return {
    ...row,
    is_demo: Boolean(row.is_demo),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    tech_stack: parseJsonArray(row.tech_stack),
    images
  };
}

/**
 * Loads project images in a single batched `IN (...)` query for only the
 * supplied project rows, avoiding both N+1 queries and full-table scans.
 */
export async function attachImagesToProjects(projects) {
  if (!projects || projects.length === 0) {
    return [];
  }

  const projectIds = projects.map((p) => p.id);
  const placeholders = projectIds.map(() => "?").join(", ");
  const images = await query(
    `SELECT * FROM project_images
     WHERE project_id IN (${placeholders})
     ORDER BY sort_order ASC, id ASC`,
    projectIds
  );

  const byProject = new Map();
  for (const img of images) {
    if (!byProject.has(img.project_id)) {
      byProject.set(img.project_id, []);
    }
    byProject.get(img.project_id).push(img);
  }

  return projects.map((p) => mapPortfolio(p, byProject.get(p.id) || []));
}

/**
 * Builds an index-friendly prefix + FULLTEXT search condition.
 */
export function buildIndexedSearchClause(rawQuery, prefixColumns, fulltextColumns) {
  const cleaned = String(rawQuery || "").trim().slice(0, 100);
  if (!cleaned) return null;

  const prefixPattern = `${cleaned}%`;
  const words = cleaned
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const parts = prefixColumns.map((col) => `${col} LIKE ?`);
  const params = prefixColumns.map(() => prefixPattern);

  if (words.length > 0 && fulltextColumns.length > 0) {
    const booleanExpr = words.map((w) => `+${w}*`).join(" ");
    parts.push(`MATCH(${fulltextColumns.join(", ")}) AGAINST(? IN BOOLEAN MODE)`);
    params.push(booleanExpr);
  }

  return {
    sql: `(${parts.join(" OR ")})`,
    params
  };
}
