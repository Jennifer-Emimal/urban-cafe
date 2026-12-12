import { Router } from "express";
import {
  deleteMedia,
  getMedia,
  getMediaById,
  replaceMedia,
  uploadMedia,
} from "../controllers/mediaController.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadMenuImage as uploadMiddleware } from "../middleware/upload.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Media
 *   description: Centralized Urban Cafe media management
 */

/**
 * @swagger
 * /api/media:
 *   get:
 *     summary: Get media records
 *     tags: [Media]
 *     parameters:
 *       - in: query
 *         name: section
 *         schema:
 *           type: string
 *           enum: [homepage, menu, gallery, our-story, franchise, promotional, general]
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: Filter by Category MongoDB ObjectId
 *       - in: query
 *         name: menuItemId
 *         schema:
 *           type: string
 *         description: Filter by MenuItem MongoDB ObjectId
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *     responses:
 *       200:
 *         description: Media records retrieved successfully
 *       400:
 *         description: Invalid filter or pagination value
 */
router.get("/", getMedia);

/**
 * @swagger
 * /api/media/{id}:
 *   get:
 *     summary: Get a media record
 *     tags: [Media]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Media record retrieved successfully
 *       400:
 *         description: Invalid media ID
 *       404:
 *         description: Media record not found
 */
router.get("/:id", getMediaById);

/**
 * @swagger
 * /api/media:
 *   post:
 *     summary: Upload and create a media record
 *     tags: [Media]
 *     security:
 *       - adminCookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *               - title
 *               - section
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               title:
 *                 type: string
 *               section:
 *                 type: string
 *                 enum: [homepage, menu, gallery, our-story, franchise, promotional, general]
 *               categoryId:
 *                 type: string
 *                 description: Required for menu media
 *               menuItemId:
 *                 type: string
 *               usageKey:
 *                 type: string
 *               altText:
 *                 type: string
 *     responses:
 *       201:
 *         description: Media record created successfully
 *       400:
 *         description: Invalid media data
 *       401:
 *         description: Authentication is missing or invalid
 *       403:
 *         description: Administrator account is inactive
 *       502:
 *         description: Cloudinary upload failed
 */
router.post("/", requireAdmin, uploadMiddleware, uploadMedia);

/**
 * @swagger
 * /api/media/{id}:
 *   put:
 *     summary: Replace or update a media record
 *     tags: [Media]
 *     security:
 *       - adminCookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               title:
 *                 type: string
 *               section:
 *                 type: string
 *                 enum: [homepage, menu, gallery, our-story, franchise, promotional, general]
 *               categoryId:
 *                 type: string
 *               menuItemId:
 *                 type: string
 *               usageKey:
 *                 type: string
 *               altText:
 *                 type: string
 *     responses:
 *       200:
 *         description: Media record updated successfully
 *       400:
 *         description: Invalid media data
 *       401:
 *         description: Authentication is missing or invalid
 *       403:
 *         description: Administrator account is inactive
 *       404:
 *         description: Media record not found
 *       502:
 *         description: Cloudinary upload failed
 */
router.put("/:id", requireAdmin, uploadMiddleware, replaceMedia);

/**
 * @swagger
 * /api/media/{id}:
 *   delete:
 *     summary: Delete a media record
 *     tags: [Media]
 *     security:
 *       - adminCookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Media record deleted successfully
 *       400:
 *         description: Invalid media ID
 *       401:
 *         description: Authentication is missing or invalid
 *       403:
 *         description: Administrator account is inactive
 *       404:
 *         description: Media record not found
 */
router.delete("/:id", requireAdmin, deleteMedia);

export default router;
