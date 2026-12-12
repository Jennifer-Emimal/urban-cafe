import { Readable } from "node:stream";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Media from "../models/Media.js";
import Branding from "../models/Branding.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { logActivity } from "../services/activityLogger.js";

const MEDIA_SECTIONS = new Set([
  "homepage",
  "menu",
  "gallery",
  "our-story",
  "franchise",
  "promotional",
  "general",
]);

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validateObjectId(id, fieldName = "media ID") {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(`Invalid ${fieldName}`, 400);
  }
}

function validateSection(section) {
  if (!MEDIA_SECTIONS.has(section)) {
    throw createHttpError("Invalid media section", 400);
  }
}

function validateRequiredText(value, fieldName) {
  if (typeof value !== "string" || !value.trim()) {
    throw createHttpError(`${fieldName} is required`, 400);
  }

  return value.trim();
}

function validateOptionalText(value, fieldName) {
  if (typeof value !== "string") {
    throw createHttpError(`${fieldName} must be a string`, 400);
  }

  return value.trim();
}

function parseOptionalObjectId(value, fieldName) {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;

  if (typeof value !== "string") {
    throw createHttpError(`${fieldName} must be a MongoDB ObjectId`, 400);
  }

  validateObjectId(value, fieldName);
  return value;
}

function parsePositiveInteger(value, defaultValue, fieldName, maxValue) {
  if (value === undefined) return defaultValue;

  if (
    (typeof value !== "string" && typeof value !== "number")
    || value === ""
  ) {
    throw createHttpError(`${fieldName} must be a positive integer`, 400);
  }

  const parsedValue = Number(value);
  if (!Number.isInteger(parsedValue) || parsedValue < 1) {
    throw createHttpError(`${fieldName} must be a positive integer`, 400);
  }

  if (maxValue && parsedValue > maxValue) {
    throw createHttpError(`${fieldName} must be at most ${maxValue}`, 400);
  }

  return parsedValue;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function validateMediaAssociations(
  section,
  categoryId,
  menuItemId,
) {
  if (section !== "menu") {
    if (categoryId) {
      const category = await Category.findById(categoryId).select("_id");
      if (!category) throw createHttpError("Category not found", 404);
    }
    return null;
  }

  if (!categoryId) {
    throw createHttpError("categoryId is required for menu media", 400);
  }

  validateObjectId(categoryId, "categoryId");
  const category = await Category.findById(categoryId).select("_id");
  if (!category) {
    throw createHttpError("Category not found", 404);
  }

  if (menuItemId) {
    validateObjectId(menuItemId, "menuItemId");
    const menuItem = await MenuItem.findById(menuItemId).select("_id name category");
    if (!menuItem) {
      throw createHttpError("Menu item not found", 404);
    }

    if (menuItem.category.toString() !== categoryId.toString()) {
      throw createHttpError(
        "Menu item does not belong to the selected category",
        400,
      );
    }

    return menuItem;
  }

  return null;
}

export async function uploadCloudinaryImage(file, section, admin = null) {
  if (!file) {
    throw createHttpError("An image file is required", 400);
  }

  let uploadResult;
  try {
    uploadResult = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `urban-cafe/media/${section}`,
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  } catch {
    await logActivity({ admin, action: "cloudinary.upload_failed", module: "media", description: `Cloudinary image upload failed for ${section}`, status: "failed", entityType: "media", metadata: { section } });
    throw createHttpError("Cloudinary upload failed", 502);
  }

  if (!uploadResult?.secure_url || !uploadResult?.public_id) {
    if (uploadResult?.public_id) {
      await destroyCloudinaryAsset(uploadResult.public_id, admin, section);
    }
    throw createHttpError("Cloudinary upload failed", 502);
  }

  return {
    imageUrl: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  };
}

export async function destroyCloudinaryAsset(publicId, admin = null, section = "") {
  if (!publicId) return;

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    if (!["ok", "not found"].includes(result?.result)) {
      await logActivity({ admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary asset cleanup failed${section ? ` for ${section}` : ""}`, status: "failed", metadata: { publicId, section } });
    }
  } catch {
    await logActivity({ admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary asset cleanup failed${section ? ` for ${section}` : ""}`, status: "failed", metadata: { publicId, section } });
  }
}

export async function destroyCloudinaryAssetIfUnreferenced(publicId, excludedId, imageUrl) {
  if (!publicId) return { status: "not_applicable" };

  try {
    const filter = { publicId };
    if (excludedId) filter._id = { $ne: excludedId };

    const existingReference = await Media.exists(filter);
    if (existingReference) return { status: "referenced" };

    const menuFilter = [{ imagePublicId: publicId }];
    if (imageUrl) menuFilter.push({ imageUrl });
    const menuReference = await MenuItem.exists({ $or: menuFilter });
    if (menuReference) return { status: "referenced" };

    const categoryFilter = [{ imagePublicId: publicId }];
    if (imageUrl) categoryFilter.push({ imageUrl });
    if (excludedId && mongoose.isValidObjectId(excludedId)) categoryFilter.push({ imageMediaId: excludedId });
    const categoryReference = await Category.exists({ $or: categoryFilter });
    if (categoryReference) return { status: "referenced" };

    const brandingFilter = [{ "logo.publicId": publicId }];
    if (imageUrl) brandingFilter.push({ "logo.imageUrl": imageUrl });
    if (excludedId && mongoose.isValidObjectId(excludedId)) {
      brandingFilter.push({ "logo.mediaId": excludedId });
    }
    const brandingReference = await Branding.exists({ $or: brandingFilter });
    if (brandingReference) return { status: "referenced" };

    const result = await cloudinary.uploader.destroy(publicId);
    return {
      status: result?.result === "ok"
        ? "deleted"
        : result?.result === "not found"
          ? "already_missing"
          : "failed",
    };
  } catch {
    console.error("Cloudinary asset cleanup failed");
    return { status: "failed" };
  }
}

function buildMediaUpdate(reqBody) {
  const updateData = {};

  if (Object.hasOwn(reqBody, "title")) {
    updateData.title = validateRequiredText(reqBody.title, "title");
  }

  if (Object.hasOwn(reqBody, "section")) {
    validateSection(reqBody.section);
    updateData.section = reqBody.section;
  }

  if (Object.hasOwn(reqBody, "altText")) {
    updateData.altText = validateOptionalText(reqBody.altText, "altText");
  }

  if (Object.hasOwn(reqBody, "usageKey")) {
    updateData.usageKey = reqBody.usageKey === "" ? "" : validateOptionalText(reqBody.usageKey, "usageKey").slice(0, 100);
  }

  if (Object.hasOwn(reqBody, "categoryId")) {
    updateData.categoryId = parseOptionalObjectId(
      reqBody.categoryId,
      "categoryId",
    );
  }

  if (Object.hasOwn(reqBody, "menuItemId")) {
    updateData.menuItemId = parseOptionalObjectId(
      reqBody.menuItemId,
      "menuItemId",
    );
  }

  return updateData;
}

function resolveFallbackTitle(req, section, altText) {
  if (altText && altText.trim()) return altText.trim();
  const baseName = req.file?.originalname?.replace(/\.[^/.]+$/, "").trim();
  if (baseName) return baseName;
  return `${section} image`;
}

export const uploadMedia = asyncHandler(async (req, res) => {
  const section = validateRequiredText(req.body?.section, "section");
  validateSection(section);

  const rawTitle = req.body?.title;
  if (rawTitle !== undefined) {
    validateOptionalText(rawTitle, "title");
  }

  const altText = req.body?.altText;
  if (altText !== undefined) {
    validateOptionalText(altText, "altText");
  }

  if (!req.file?.buffer) throw createHttpError("An image file is required", 400);
  const fingerprint = createHash("sha256").update(req.file.buffer).digest("hex");
  if (await Media.exists({ fingerprint })) {
    await logActivity({ admin: req.admin, action: "media.upload_duplicate", module: "media", description: "Image upload skipped because its fingerprint already exists", status: "failed", entityType: "media", metadata: { section } });
    throw createHttpError("This image has already been uploaded.", 409);
  }
  const categoryId = parseOptionalObjectId(
    req.body?.categoryId,
    "categoryId",
  );
  const menuItemId = parseOptionalObjectId(
    req.body?.menuItemId,
    "menuItemId",
  );

  const usageKey = req.body?.usageKey === undefined ? undefined : validateOptionalText(req.body.usageKey, "usageKey").slice(0, 100);
  const bulkUploadId = req.body?.bulkUploadId === undefined ? "" : validateOptionalText(req.body.bulkUploadId, "bulkUploadId").slice(0, 100);

  const menuItem = await validateMediaAssociations(section, categoryId, menuItemId);
  const title = menuItem?.name?.trim()
    || (typeof rawTitle === "string" && rawTitle.trim() ? rawTitle.trim() : "")
    || (section === "menu"
      ? validateRequiredText(rawTitle, "title")
      : resolveFallbackTitle(req, section, altText));

  const uploadedAsset = await uploadCloudinaryImage(req.file, section, req.admin);

  try {
    const media = await Media.create({
      title,
      section,
      imageUrl: uploadedAsset.imageUrl,
      publicId: uploadedAsset.publicId,
      categoryId,
      menuItemId,
      altText: altText === undefined ? "" : altText.trim(),
      fingerprint,
      usageKey,
    });

    await media.populate("categoryId", "name");
    await media.populate("menuItemId", "name category");

    await logActivity({
      admin: req.admin,
      action: usageKey === "category-cover" ? "category.image_uploaded" : bulkUploadId ? "media.bulk_uploaded" : "media.uploaded",
      module: "media",
      description: `Uploaded ${usageKey === "category-cover" ? "category cover" : section} image${menuItem?.name ? ` for ${menuItem.name}` : ""}`,
      entityType: "media",
      entityId: media._id,
      newValue: { title: media.title, section: media.section, categoryId: categoryId || null, menuItemId: menuItemId || null, imageUrl: media.imageUrl, publicId: media.publicId, usageKey: media.usageKey || "" },
      metadata: { section, usageKey: media.usageKey || "", bulkUploadId },
    });

    res.status(201).json({
      success: true,
      media,
    });
  } catch (error) {
    await destroyCloudinaryAsset(uploadedAsset.publicId, req.admin, section);
    if (error.code === 11000 && error.keyPattern?.fingerprint) {
      throw createHttpError("This image has already been uploaded.", 409);
    }
    throw error;
  }
});

export const getMedia = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.section !== undefined) {
    validateSection(req.query.section);
    filter.section = req.query.section;
  }

  if (req.query.categoryId !== undefined) {
    validateObjectId(req.query.categoryId, "categoryId");
    filter.categoryId = req.query.categoryId;
  }

  if (req.query.menuItemId !== undefined) {
    validateObjectId(req.query.menuItemId, "menuItemId");
    filter.menuItemId = req.query.menuItemId;
  }

  if (req.query.search !== undefined) {
    if (typeof req.query.search !== "string") {
      throw createHttpError("search must be a string", 400);
    }

    const search = req.query.search.trim();
    if (search) {
      filter.title = { $regex: escapeRegExp(search), $options: "i" };
    }
  }

  const page = parsePositiveInteger(
    req.query.page,
    DEFAULT_PAGE,
    "page",
  );
  const limit = parsePositiveInteger(
    req.query.limit,
    DEFAULT_LIMIT,
    "limit",
    MAX_LIMIT,
  );
  const skip = (page - 1) * limit;

  const [media, total] = await Promise.all([
    Media.find(filter)
      .populate("categoryId", "name")
      .populate("menuItemId", "name category")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Media.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: media.length,
    media,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getMediaById = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const media = await Media.findById(req.params.id)
    .populate("categoryId", "name")
    .populate("menuItemId", "name category");
  if (!media) {
    throw createHttpError("Media not found", 404);
  }

  res.json({
    success: true,
    media,
  });
});

export const replaceMedia = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const existingMedia = await Media.findById(req.params.id);
  if (!existingMedia) {
    throw createHttpError("Media not found", 404);
  }

  const updateData = buildMediaUpdate(req.body ?? {});
  const previousValue = { title: existingMedia.title, section: existingMedia.section, categoryId: existingMedia.categoryId ? String(existingMedia.categoryId) : "", menuItemId: existingMedia.menuItemId ? String(existingMedia.menuItemId) : "", imageUrl: existingMedia.imageUrl, publicId: existingMedia.publicId, usageKey: existingMedia.usageKey || "" };
  const hasUpdates = Object.keys(updateData).length > 0;

  if (!req.file && !hasUpdates) {
    throw createHttpError("No media updates provided", 400);
  }

  const effectiveSection = updateData.section ?? existingMedia.section;
  const effectiveCategoryId = Object.hasOwn(updateData, "categoryId")
    ? updateData.categoryId
    : existingMedia.categoryId;
  const effectiveMenuItemId = Object.hasOwn(updateData, "menuItemId")
    ? updateData.menuItemId
    : existingMedia.menuItemId;

  await validateMediaAssociations(
    effectiveSection,
    effectiveCategoryId,
    effectiveMenuItemId,
  );

  let uploadedAsset;
  if (req.file) {
    if (!req.file.buffer) throw createHttpError("An image file is required", 400);
    const fingerprint = createHash("sha256").update(req.file.buffer).digest("hex");
    const duplicate = await Media.exists({
      fingerprint,
      _id: { $ne: existingMedia._id },
    });
    if (duplicate) throw createHttpError("This image has already been uploaded.", 409);
    updateData.fingerprint = fingerprint;
    const section = updateData.section ?? existingMedia.section;
    uploadedAsset = await uploadCloudinaryImage(req.file, section, req.admin);
    updateData.imageUrl = uploadedAsset.imageUrl;
    updateData.publicId = uploadedAsset.publicId;
  }

  let media;
  try {
    media = await Media.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("categoryId", "name")
      .populate("menuItemId", "name category");
  } catch (error) {
    if (uploadedAsset) {
      await destroyCloudinaryAsset(uploadedAsset.publicId, req.admin, section);
    }
    if (error.code === 11000 && error.keyPattern?.fingerprint) {
      throw createHttpError("This image has already been uploaded.", 409);
    }
    throw error;
  }

  if (!media) {
    if (uploadedAsset) {
      await destroyCloudinaryAsset(uploadedAsset.publicId, req.admin, section);
    }
    throw createHttpError("Media not found", 404);
  }

  if (
    uploadedAsset
    && existingMedia.publicId !== uploadedAsset.publicId
  ) {
    const cleanup = await destroyCloudinaryAssetIfUnreferenced(
      existingMedia.publicId,
      media._id,
      existingMedia.imageUrl,
    );
    if (cleanup.status === "failed") {
      await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary cleanup failed after replacing ${existingMedia.title}`, status: "failed", entityType: "media", entityId: media._id, metadata: { publicId: existingMedia.publicId } });
    }
  }

  const newValue = { title: media.title, section: media.section, categoryId: media.categoryId ? String(media.categoryId) : "", menuItemId: media.menuItemId ? String(media.menuItemId) : "", imageUrl: media.imageUrl, publicId: media.publicId, usageKey: media.usageKey || "" };
  const associationChanged = previousValue.categoryId !== newValue.categoryId || previousValue.menuItemId !== newValue.menuItemId;
  await logActivity({ admin: req.admin, action: uploadedAsset ? "media.replaced" : associationChanged ? "media.association_changed" : "media.updated", module: "media", description: uploadedAsset ? `Replaced image ${media.title}` : associationChanged ? `Changed media associations for ${media.title}` : `Updated media details for ${media.title}`, entityType: "media", entityId: media._id, previousValue, newValue });

  res.json({
    success: true,
    media,
  });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  validateObjectId(req.params.id);

  const media = await Media.findById(req.params.id);
  if (!media) {
    throw createHttpError("Media not found", 404);
  }

  const cloudinaryCleanup = await destroyCloudinaryAssetIfUnreferenced(
    media.publicId,
    media._id,
    media.imageUrl,
  );
  if (cloudinaryCleanup.status === "failed") {
    await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: `Cloudinary cleanup failed while deleting ${media.title}`, status: "failed", entityType: "media", entityId: media._id, metadata: { publicId: media.publicId } });
    throw createHttpError(
      "Cloudinary cleanup failed; the media record was preserved. Retry the deletion.",
      502,
    );
  }

  const deletedMedia = await Media.deleteOne({ _id: media._id });
  if (deletedMedia.deletedCount === 0) {
    throw createHttpError("Media not found", 404);
  }

  const isBulkDelete = req.query.bulk === "true";
  await logActivity({ admin: req.admin, action: isBulkDelete ? "media.bulk_deleted" : "media.deleted", module: "media", description: `${isBulkDelete ? "Bulk deleted" : "Deleted"} ${media.title}`, entityType: "media", entityId: media._id, previousValue: { title: media.title, section: media.section, categoryId: media.categoryId ? String(media.categoryId) : "", menuItemId: media.menuItemId ? String(media.menuItemId) : "", imageUrl: media.imageUrl, publicId: media.publicId, usageKey: media.usageKey || "" }, metadata: { cloudinaryCleanup: cloudinaryCleanup.status } });

  res.json({
    success: true,
    message: "Media deleted successfully",
    cloudinaryCleanup: cloudinaryCleanup.status,
  });
});
