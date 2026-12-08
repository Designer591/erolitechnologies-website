import { z } from "zod";

const trimmedString = (min, max, label) =>
  z
    .string({ required_error: `${label} is required.` })
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`);

const optionalTrimmed = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(190),
  password: z.string().min(6, "Password must be at least 6 characters.").max(128)
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters.")
    .max(128, "Password is too long.")
});

export const enquiryCreateSchema = z.object({
  name: trimmedString(2, 140, "Name"),
  email: z.string().trim().email("Please enter a valid email address.").max(190),
  phone: optionalTrimmed(40),
  organisation: optionalTrimmed(180),
  service_id: z.coerce.number().int().positive().optional().nullable(),
  service_name: trimmedString(2, 160, "Service required"),
  enquiry_type: z.enum(["general", "school_demo", "product_enquiry"]).default("general"),
  budget_range: optionalTrimmed(80),
  message: trimmedString(10, 4000, "Project description")
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["pending", "in_progress", "completed", "archived"]),
  admin_notes: optionalTrimmed(4000),
  assigned_admin_id: z.coerce.number().int().positive().optional().nullable()
});

export const quotationCreateSchema = z.object({
  name: trimmedString(2, 140, "Name"),
  email: z.string().trim().email("Please enter a valid email address.").max(190),
  phone: optionalTrimmed(40),
  organisation: optionalTrimmed(180),
  service_id: z.coerce.number().int().positive().optional().nullable(),
  service_name: trimmedString(2, 160, "Service required"),
  budget_range: optionalTrimmed(80),
  requirements: trimmedString(15, 5000, "Requirements")
});

export const quotationUpdateSchema = z
  .object({
    status: z.enum(["requested", "under_review", "quoted", "accepted", "declined"]),
    quoted_amount: z
      .union([z.number(), z.string(), z.null()])
      .optional()
      .transform((val) => {
        if (val === null || val === undefined || val === "") return null;
        const num = Number(val);
        return Number.isFinite(num) ? num : NaN;
      })
      .refine((val) => val === null || (!Number.isNaN(val) && val >= 0 && val <= 99999999), {
        message: "Quoted amount must be a valid non-negative number."
      }),
    currency: z.enum(["USD", "ZiG", "ZAR"]).default("USD"),
    scope_summary: optionalTrimmed(5000),
    admin_notes: optionalTrimmed(4000),
    valid_until: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v ? v : null))
      .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), {
        message: "Valid until must be formatted as YYYY-MM-DD."
      })
  })
  .refine(
    (data) => !(data.status === "quoted" && (data.quoted_amount === null || data.quoted_amount <= 0)),
    {
      path: ["quoted_amount"],
      message: "A positive quoted amount is required before marking a quotation as quoted."
    }
  );

export const serviceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .optional(),
  title: trimmedString(2, 160, "Service title"),
  category: trimmedString(2, 80, "Category"),
  short_description: trimmedString(10, 320, "Short description"),
  full_description: trimmedString(10, 4000, "Full description"),
  problems_solved: z.array(z.string().trim().min(2).max(400)).min(1),
  deliverables: z.array(z.string().trim().min(2).max(400)).min(1),
  target_customers: trimmedString(3, 255, "Target customers"),
  icon_name: trimmedString(2, 60, "Icon name").default("Code2"),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true)
});

export const productSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .optional(),
  name: trimmedString(2, 160, "Product name"),
  category: trimmedString(2, 100, "Category"),
  tagline: trimmedString(5, 240, "Tagline"),
  description: trimmedString(10, 4000, "Description"),
  features: z.array(z.string().trim().min(2).max(400)).min(1),
  status: z.enum(["in_development", "planned", "available_by_consultation", "released"]),
  screenshot_url: optionalTrimmed(500),
  is_featured: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true)
});

export const portfolioSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only.")
    .optional(),
  title: trimmedString(2, 180, "Project title"),
  category: trimmedString(2, 100, "Category"),
  description: trimmedString(10, 4000, "Description"),
  tech_stack: z.array(z.string().trim().min(1).max(80)).min(1),
  completion_status: z.enum(["demonstration", "in_development", "completed"]).default("demonstration"),
  is_demo: z.boolean().default(true),
  cover_image_url: optionalTrimmed(500),
  demo_url: optionalTrimmed(500),
  is_featured: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true)
});

export const customerSchema = z.object({
  name: trimmedString(2, 140, "Customer name"),
  email: z.string().trim().email("Please enter a valid email address.").max(190),
  phone: optionalTrimmed(40),
  organisation: optionalTrimmed(180),
  notes: optionalTrimmed(4000)
});

export const settingsUpdateSchema = z.record(
  z.string().trim().min(1).max(100),
  z.string().trim().max(2000)
);
