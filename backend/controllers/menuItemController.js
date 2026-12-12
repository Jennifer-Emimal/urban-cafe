import mongoose from "mongoose";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import cloudinary from "../config/cloudinary.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { logActivity } from "../services/activityLogger.js";

function validateObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid menu item ID");
    error.statusCode = 400;
    throw error;
  }
}

async function resolveCategory(categoryValue) {
  if (!categoryValue) return null;

  if (mongoose.isValidObjectId(categoryValue)) {
    return Category.findById(categoryValue);
  }

  return Category.findOne({
    name: { $regex: `^${categoryValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
  });
}

export const getMenuItems = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.category) {
    const category = await resolveCategory(req.query.category);
    if (!category) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      throw error;
    }
    filter.category = category._id;
  }

  if (req.query.available !== undefined) {
    if (!["true", "false"].includes(req.query.available)) {
      const error = new Error("available must be true or false");
      error.statusCode = 400;
      throw error;
    }
    filter.isAvailable = req.query.available === "true";
  }

  const menuItems = await MenuItem.find(filter)
    .populate("category", "name isActive")
    .sort({ name: 1 });

  res.json({
    success: true,
    count: menuItems.length,
    menuItems,
  });
});

export const getMenuItemById = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const menuItem = await MenuItem.findById(req.params.id).populate("category", "name description isActive");
  if (!menuItem) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }

  res.json({ success: true, menuItem });
});

export const createMenuItem = asyncHandler(async (req, res) => {
  const category = await resolveCategory(req.body.category);
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  const menuItem = await MenuItem.create({
    ...req.body,
    category: category._id,
  });

  await menuItem.populate("category", "name isActive");
  const snapshot = menuItemSnapshot(menuItem);
  await logActivity({ admin: req.admin, action: "menu_item.created", module: "menu", description: `Created menu item ${menuItem.name}`, entityType: "menuItem", entityId: menuItem._id, newValue: snapshot });
  res.status(201).json({ success: true, menuItem });
});

export const updateMenuItem = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const existing = await MenuItem.findById(req.params.id).populate("category", "name");
  if (!existing) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }
  const previousValue = menuItemSnapshot(existing);

  const updateData = { ...req.body };
  if (req.body.category) {
    const category = await resolveCategory(req.body.category);
    if (!category) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      throw error;
    }
    updateData.category = category._id;
  }

  const menuItem = await MenuItem.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate("category", "name isActive");

  if (!menuItem) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }

  const newValue = menuItemSnapshot(menuItem);
  const changedFields = ["name", "description", "price", "isAvailable", "categoryId", "imageUrl", "ingredients", "customizations"]
    .filter((field) => JSON.stringify(previousValue[field] ?? null) !== JSON.stringify(newValue[field] ?? null));
  if (changedFields.length) {
    const action = changedFields.includes("price")
      ? "menu_item.price_changed"
      : changedFields.includes("isAvailable")
        ? "menu_item.availability_changed"
        : changedFields.includes("categoryId")
          ? "menu_item.category_changed"
          : changedFields.includes("description")
            ? "menu_item.description_changed"
            : "menu_item.updated";
    await logActivity({ admin: req.admin, action, module: "menu", description: `Updated menu item ${menuItem.name}: ${changedFields.join(", ")}`, entityType: "menuItem", entityId: menuItem._id, previousValue, newValue, metadata: { changedFields } });
  }

  res.json({ success: true, menuItem });
});

export const deleteMenuItem = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const menuItem = await MenuItem.findById(req.params.id);
  if (!menuItem) {
    const error = new Error("Menu item not found");
    error.statusCode = 404;
    throw error;
  }

  if (menuItem.imagePublicId) {
    try {
      const result = await cloudinary.uploader.destroy(menuItem.imagePublicId);
      if (!["ok", "not found"].includes(result?.result)) {
        await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary cleanup failed while deleting menu item ${menuItem.name}`, status: "failed", entityType: "menuItem", entityId: menuItem._id, metadata: { publicId: menuItem.imagePublicId } });
      }
    } catch {
      await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary cleanup failed while deleting menu item ${menuItem.name}`, status: "failed", entityType: "menuItem", entityId: menuItem._id, metadata: { publicId: menuItem.imagePublicId } });
    }
  }

  const previousValue = menuItemSnapshot(menuItem);
  await menuItem.deleteOne();
  await logActivity({ admin: req.admin, action: "menu_item.deleted", module: "menu", description: `Deleted menu item ${menuItem.name}`, entityType: "menuItem", entityId: menuItem._id, previousValue });
  res.json({ success: true, message: "Menu item deleted" });
});

function menuItemSnapshot(menuItem) {
  return {
    name: menuItem.name,
    categoryId: menuItem.category?._id ? String(menuItem.category._id) : String(menuItem.category || ""),
    categoryName: menuItem.category?.name || "",
    description: menuItem.description || "",
    price: menuItem.price ?? null,
    isAvailable: menuItem.isAvailable,
    ingredients: menuItem.ingredients || [],
    customizations: menuItem.customizations || [],
    imageUrl: menuItem.imageUrl || "",
  };
}
