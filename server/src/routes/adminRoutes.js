import { Router } from "express";
import {
  createCustomer,
  createPortfolioProject,
  createProduct,
  createService,
  deletePortfolioImage,
  deletePortfolioProject,
  deleteProduct,
  deleteService,
  exportQuotationPdf,
  getDashboardStats,
  listAdminPortfolio,
  listAdminProducts,
  listAdminServices,
  listCustomers,
  listEnquiries,
  listQuotations,
  listSettings,
  updateCustomer,
  updateEnquiry,
  updatePortfolioProject,
  updateProduct,
  updateQuotation,
  updateService,
  updateSettings,
  uploadPortfolioImage,
  uploadProductScreenshot
} from "../controllers/adminController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { imageUpload } from "../middleware/upload.js";

const router = Router();

router.use(requireAuth);

router.get("/dashboard", getDashboardStats);

router.get("/enquiries", listEnquiries);
router.patch("/enquiries/:id", requireRole("super_admin", "admin", "editor"), updateEnquiry);

router.get("/quotations", listQuotations);
router.patch("/quotations/:id", requireRole("super_admin", "admin"), updateQuotation);
router.get("/quotations/:id/pdf", requireRole("super_admin", "admin"), exportQuotationPdf);

router.get("/services", listAdminServices);
router.post("/services", requireRole("super_admin", "admin", "editor"), createService);
router.put("/services/:id", requireRole("super_admin", "admin", "editor"), updateService);
router.delete("/services/:id", requireRole("super_admin", "admin"), deleteService);

router.get("/products", listAdminProducts);
router.post("/products", requireRole("super_admin", "admin", "editor"), createProduct);
router.put("/products/:id", requireRole("super_admin", "admin", "editor"), updateProduct);
router.delete("/products/:id", requireRole("super_admin", "admin"), deleteProduct);
router.post(
  "/products/:id/screenshot",
  requireRole("super_admin", "admin", "editor"),
  imageUpload.single("image"),
  uploadProductScreenshot
);

router.get("/portfolio", listAdminPortfolio);
router.post("/portfolio", requireRole("super_admin", "admin", "editor"), createPortfolioProject);
router.put("/portfolio/:id", requireRole("super_admin", "admin", "editor"), updatePortfolioProject);
router.delete("/portfolio/:id", requireRole("super_admin", "admin"), deletePortfolioProject);
router.post(
  "/portfolio/:id/images",
  requireRole("super_admin", "admin", "editor"),
  imageUpload.single("image"),
  uploadPortfolioImage
);
router.delete(
  "/portfolio/images/:imageId",
  requireRole("super_admin", "admin"),
  deletePortfolioImage
);

router.get("/customers", listCustomers);
router.post("/customers", requireRole("super_admin", "admin"), createCustomer);
router.put("/customers/:id", requireRole("super_admin", "admin"), updateCustomer);

router.get("/settings", listSettings);
router.put("/settings", requireRole("super_admin", "admin"), updateSettings);

export default router;
