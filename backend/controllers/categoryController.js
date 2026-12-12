import mongoose from "mongoose";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Media from "../models/Media.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { logActivity } from "../services/activityLogger.js";

function validateObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid category ID");
    error.statusCode = 400;
    throw error;
  }
}

export const getCategories = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.active !== undefined) {
    if (!["true", "false"].includes(req.query.active)) {
      const error = new Error("active must be true or false");
      error.statusCode = 400;
      throw error;
    }
    filter.isActive = req.query.active === "true";
  }

  const categories = await Category.find(filter).sort({ displayOrder: 1, name: 1 });
  res.json({
    success: true,
    count: categories.length,
    categories,
  });
});

export const getCategoryById = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const category = await Category.findById(req.params.id);
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  res.json({ success: true, category });
});

export const createCategory = asyncHandler(async (req, res) => {
  const data = buildCategoryData(req.body, { creating: true });
  if (await Category.exists({ name: { $regex: `^${escapeRegExp(data.name)}$`, $options: "i" } })) {
    const error = new Error("A category with this name already exists");
    error.statusCode = 409;
    throw error;
  }
  if (!data.displayOrder) {
    const current = await Category.findOne().sort({ displayOrder: -1 }).select("displayOrder").lean();
    data.displayOrder = (current?.displayOrder || 0) + 1;
  }
  const category = await Category.create(data);
  await logActivity({
    admin: req.admin,
    action: "category.created",
    module: "categories",
    description: `Created category ${category.name}`,
    entityType: "category",
    entityId: category._id,
    newValue: categorySnapshot(category),
  });
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const existing = await Category.findById(req.params.id);
  if (!existing) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }
  const data = buildCategoryData(req.body, { creating: false });
  if (data.name && await Category.exists({ _id: { $ne: existing._id }, name: { $regex: `^${escapeRegExp(data.name)}$`, $options: "i" } })) {
    const error = new Error("A category with this name already exists");
    error.statusCode = 409;
    throw error;
  }
  if (Object.hasOwn(data, "imageMediaId") && data.imageMediaId) {
    const imageMedia = await Media.findById(data.imageMediaId).select("_id categoryId section usageKey imageUrl publicId");
    if (!imageMedia || String(imageMedia.categoryId) !== String(existing._id)
      || imageMedia.section !== "general" || imageMedia.usageKey !== "category-cover"
      || imageMedia.imageUrl !== data.imageUrl || imageMedia.publicId !== data.imagePublicId) {
      const error = new Error("Category image must be uploaded through the category media workflow");
      error.statusCode = 400;
      throw error;
    }
  }
  const previous = categorySnapshot(existing);
  const category = await Category.findByIdAndUpdate(req.params.id, data, {
    new: true, runValidators: true, context: "query",
  });
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  const changes = Object.keys(data).filter((key) => JSON.stringify(previous[key] ?? null) !== JSON.stringify(categorySnapshot(category)[key] ?? null));
  if (changes.length) {
    const action = changes.includes("name")
      ? "category.name_changed"
      : changes.some((key) => key.startsWith("image"))
        ? "category.image_changed"
        : changes.includes("displayOrder")
          ? "category.order_changed"
          : changes.includes("isActive")
            ? category.isActive ? "category.activated" : "category.deactivated"
            : "category.updated";
    await logActivity({
      admin: req.admin,
      action,
      module: "categories",
      description: `Updated category ${category.name}: ${changes.join(", ")}`,
      entityType: "category",
      entityId: category._id,
      previousValue: previous,
      newValue: categorySnapshot(category),
      metadata: { changedFields: changes },
    });
  }
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const category = await Category.findById(req.params.id);
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }
  const hasMenuItems = await MenuItem.exists({ category: req.params.id });
  if (hasMenuItems) {
    const error = new Error("Cannot delete a category that has menu items");
    error.statusCode = 409;
    await logActivity({ admin: req.admin, action: "category.delete_blocked", module: "categories", description: `Deletion blocked for ${category.name}: menu items are still associated`, status: "failed", entityType: "category", entityId: category._id });
    throw error;
  }

  const hasMedia = await Media.exists({ categoryId: req.params.id });
  if (hasMedia) {
    const error = new Error("Remove or reassign this category's media before deleting it");
    error.statusCode = 409;
    await logActivity({ admin: req.admin, action: "category.delete_blocked", module: "categories", description: `Deletion blocked for ${category.name}: category media is still associated`, status: "failed", entityType: "category", entityId: category._id });
    throw error;
  }

  await category.deleteOne();
  await logActivity({ admin: req.admin, action: "category.deleted", module: "categories", description: `Deleted category ${category.name}`, entityType: "category", entityId: category._id, previousValue: categorySnapshot(category) });
  res.json({ success: true, message: "Category deleted" });
});

function categorySnapshot(category) {
  return {
    name: category.name,
    description: category.description,
    icon: category.icon || "",
    displayOrder: category.displayOrder,
    isActive: category.isActive,
    imageUrl: category.imageUrl || "",
    imagePublicId: category.imagePublicId || "",
    imageMediaId: category.imageMediaId ? String(category.imageMediaId) : "",
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildCategoryData(body = {}, { creating }) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("Category data is required");
    error.statusCode = 400;
    throw error;
  }
  const data = {};
  const stringFields = { name: 100, description: 1000, icon: 80, imageUrl: 2000, imagePublicId: 300 };
  for (const [field, maxLength] of Object.entries(stringFields)) {
    if (!Object.hasOwn(body, field)) continue;
    if (typeof body[field] !== "string" && !(field.startsWith("image") && body[field] === null)) {
      const error = new Error(`${field} must be a string`);
      error.statusCode = 400;
      throw error;
    }
    const value = body[field] == null ? "" : body[field].trim();
    if (field === "name" && !value) {
      const error = new Error("Category name is required");
      error.statusCode = 400;
      throw error;
    }
    if (value.length > maxLength) {
      const error = new Error(`${field} must be at most ${maxLength} characters`);
      error.statusCode = 400;
      throw error;
    }
    if (field === "imageUrl" && value && !/^https:\/\//i.test(value)) {
      const error = new Error("Category image URL must use HTTPS");
      error.statusCode = 400;
      throw error;
    }
    data[field] = value;
  }
  if (Object.hasOwn(body, "imageMediaId")) {
    if (body.imageMediaId === null || body.imageMediaId === "") data.imageMediaId = null;
    else if (typeof body.imageMediaId === "string" && mongoose.isValidObjectId(body.imageMediaId)) data.imageMediaId = body.imageMediaId;
    else {
      const error = new Error("imageMediaId must be a MongoDB ObjectId");
      error.statusCode = 400;
      throw error;
    }
  }
  if (Object.hasOwn(body, "isActive")) {
    if (typeof body.isActive !== "boolean") {
      const error = new Error("isActive must be true or false");
      error.statusCode = 400;
      throw error;
    }
    data.isActive = body.isActive;
  }
  if (Object.hasOwn(body, "displayOrder")) {
    const displayOrder = Number(body.displayOrder);
    if (!Number.isInteger(displayOrder) || displayOrder < 1) {
      const error = new Error("displayOrder must be a positive integer");
      error.statusCode = 400;
      throw error;
    }
    data.displayOrder = displayOrder;
  }
  if (creating && !data.name) {
    const error = new Error("Category name is required");
    error.statusCode = 400;
    throw error;
  }
  if (creating && ["imageUrl", "imagePublicId", "imageMediaId"].some((field) => Object.hasOwn(body, field))) {
    const error = new Error("Create the category first, then upload its image through the media library");
    error.statusCode = 400;
    throw error;
  }
  if (["imageUrl", "imagePublicId", "imageMediaId"].some((field) => Object.hasOwn(data, field))) {
    const hasImageUrl = Boolean(data.imageUrl);
    const hasPublicId = Boolean(data.imagePublicId);
    const hasMediaId = Boolean(data.imageMediaId);
    if (hasImageUrl !== hasPublicId || hasImageUrl !== hasMediaId) {
      const error = new Error("Category image metadata must be supplied or cleared together");
      error.statusCode = 400;
      throw error;
    }
  }
  if (!creating && Object.keys(data).length === 0) {
    const error = new Error("No category changes provided");
    error.statusCode = 400;
    throw error;
  }
  return data;
}
