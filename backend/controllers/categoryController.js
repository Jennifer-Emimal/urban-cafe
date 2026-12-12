import mongoose from "mongoose";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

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
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);
  const hasMenuItems = await MenuItem.exists({ category: req.params.id });
  if (hasMenuItems) {
    const error = new Error("Cannot delete a category that has menu items");
    error.statusCode = 409;
    throw error;
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  res.json({ success: true, message: "Category deleted" });
});
