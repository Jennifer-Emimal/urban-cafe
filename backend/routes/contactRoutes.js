import { Router } from "express";
import { submitContact } from "../controllers/contactController.js";

const router = Router();

/**
 * @swagger
 * /api/contact:
 *   post:
 *     summary: Send a customer contact message through cafe email notifications
 *     tags: [Contact]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, subject, message]
 *             properties:
 *               name: { type: string, maxLength: 120 }
 *               email: { type: string, format: email }
 *               phone: { type: string, maxLength: 40 }
 *               subject: { type: string, maxLength: 180 }
 *               message: { type: string, maxLength: 5000 }
 *     responses:
 *       201: { description: Message sent }
 *       400: { description: Invalid contact form data }
 *       502: { description: Email delivery failed }
 *       503: { description: Email is not configured }
 */
router.post("/", submitContact);

export default router;
