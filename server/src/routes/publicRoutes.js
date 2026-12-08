import { Router } from "express";
import {
  getHealth,
  getPortfolio,
  getProducts,
  getServiceBySlug,
  getServices,
  getSiteBootstrap,
  getSitemapXml,
  submitEnquiry,
  submitQuotation
} from "../controllers/publicController.js";
import { submissionLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.get("/health", getHealth);
router.get("/site", getSiteBootstrap);
router.get("/services", getServices);
router.get("/services/:slug", getServiceBySlug);
router.get("/products", getProducts);
router.get("/portfolio", getPortfolio);
router.post("/enquiries", submissionLimiter, submitEnquiry);
router.post("/quotations", submissionLimiter, submitQuotation);
router.get("/sitemap.xml", getSitemapXml);

export default router;
