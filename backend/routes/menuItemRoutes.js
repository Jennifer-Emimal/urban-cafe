
import { Router } from "express";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  getMenuItems,
  updateMenuItem,
} from "../controllers/menuItemController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Menu Items
 *   description: Urban Cafe menu item management
 */

/**
 * @swagger
 * /api/menu-items:
 *   get:
 *     summary: Get all menu items
 *     tags: [Menu Items]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category name or MongoDB ID
 *       - in: query
 *         name: available
 *         schema:
 *           type: boolean
 *         description: Filter by availability
 *     responses:
 *       200:
 *         description: Menu items retrieved successfully
 *       400:
 *         description: Invalid availability filter
 *       404:
 *         description: Category not found
 */
router.get("/", getMenuItems);

/**
 * @swagger
 * /api/menu-items/{id}:
 *   get:
 *     summary: Get menu item by ID
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Menu item retrieved successfully
 *       400:
 *         description: Invalid menu item ID
 *       404:
 *         description: Menu item not found
 */
router.get("/:id", getMenuItemById);

/**
 * @swagger
 * /api/menu-items:
 *   post:
 *     summary: Create a menu item
 *     tags: [Menu Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - category
 *               - imageUrl
 *             properties:
 *               name:
 *                 type: string
 *                 example: Margherita Pizza
 *               category:
 *                 type: string
 *                 example: Pizza
 *                 description: Category name or MongoDB ID
 *               description:
 *                 type: string
 *                 example: Classic pizza with cheese and tomato
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Cheese, Tomato, Basil]
 *               customizations:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Extra cheese, Thin crust]
 *               imageUrl:
 *                 type: string
 *                 example: https://example.com/pizza.jpg
 *               imagePublicId:
 *                 type: string
 *                 example: urban-cafe/pizza
 *               isAvailable:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Menu item created successfully
 *       400:
 *         description: Invalid menu item data
 *       404:
 *         description: Category not found
 */
router.post("/", requireAdmin, createMenuItem);

/**
 * @swagger
 * /api/menu-items/{id}:
 *   put:
 *     summary: Update a menu item
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               category:
 *                 type: string
 *                 description: Category name or MongoDB ID
 *               description:
 *                 type: string
 *               ingredients:
 *                 type: array
 *                 items:
 *                   type: string
 *               customizations:
 *                 type: array
 *                 items:
 *                   type: string
 *               imageUrl:
 *                 type: string
 *               imagePublicId:
 *                 type: string
 *               isAvailable:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *       400:
 *         description: Invalid menu item ID or data
 *       404:
 *         description: Menu item or category not found
 */
router.put("/:id", requireAdmin, updateMenuItem);

/**
 * @swagger
 * /api/menu-items/{id}:
 *   delete:
 *     summary: Delete a menu item
 *     tags: [Menu Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Menu item deleted successfully
 *       400:
 *         description: Invalid menu item ID
 *       404:
 *         description: Menu item not found
 */
router.delete("/:id", requireAdmin, deleteMenuItem);

export default router;
