import { Router } from "express";
import {
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from "../controllers/adminController.js";
import { attachAdminIfAuthenticated, requireAdmin } from "../middleware/auth.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Admin Authentication
 *   description: Urban Cafe administrator authentication
 */

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Log in an administrator
 *     tags: [Admin Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@example.com
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Administrator logged in successfully
 *       400:
 *         description: Email and password are required
 *       401:
 *         description: Invalid email or password
 *       403:
 *         description: Administrator account is inactive
 */
router.post("/login", loginAdmin);

/**
 * @swagger
 * /api/admin/logout:
 *   post:
 *     summary: Log out the current administrator
 *     tags: [Admin Authentication]
 *     responses:
 *       200:
 *         description: Administrator logged out successfully
 */
router.post("/logout", attachAdminIfAuthenticated, logoutAdmin);

/**
 * @swagger
 * /api/admin/me:
 *   get:
 *     summary: Get the authenticated administrator
 *     tags: [Admin Authentication]
 *     security:
 *       - adminCookieAuth: []
 *     responses:
 *       200:
 *         description: Authenticated administrator returned successfully
 *       401:
 *         description: Authentication is missing, invalid, or expired
 *       403:
 *         description: Administrator account is inactive
 */
router.get("/me", requireAdmin, getCurrentAdmin);

export default router;
