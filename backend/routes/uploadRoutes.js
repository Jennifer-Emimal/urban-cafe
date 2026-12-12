
import { Router } from "express";
import { uploadMenuImage } from "../controllers/uploadController.js";
import { uploadMenuImage as uploadMiddleware } from "../middleware/upload.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Image Upload
 *   description: Upload menu images to Cloudinary
 */

/**
 * @swagger
 * /api/uploads/menu-image:
 *   post:
 *     summary: Upload a menu image
 *     tags: [Image Upload]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Image file (maximum 5 MB)
 *     responses:
 *       201:
 *         description: Image uploaded successfully
 *       400:
 *         description: Missing image or invalid file type
 *       500:
 *         description: Cloudinary upload failed
 */
router.post(
  "/menu-image",
  requireAdmin,
  uploadMiddleware,
  uploadMenuImage,
);

export default router;
