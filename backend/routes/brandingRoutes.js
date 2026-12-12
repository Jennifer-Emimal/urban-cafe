import { Router } from "express";
import { getBranding, removeLogo, saveLogo, saveSiteSettings } from "../controllers/brandingController.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadBrandingImage } from "../middleware/brandingUpload.js";

const router = Router();
router.get("/", getBranding);
router.put("/logo", requireAdmin, uploadBrandingImage, saveLogo);
router.delete("/logo", requireAdmin, removeLogo);
router.put("/settings", requireAdmin, saveSiteSettings);
export default router;
