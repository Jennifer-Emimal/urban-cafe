import { createHash } from "node:crypto";
import Branding from "../models/Branding.js";
import Media from "../models/Media.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { destroyCloudinaryAssetIfUnreferenced, uploadCloudinaryImage } from "./mediaController.js";
import { logActivity } from "../services/activityLogger.js";

export const getBranding = asyncHandler(async (req, res) => {
  const branding = await Branding.findOne({ key: "website" }).select("logo settings updatedAt").lean();
  res.json({
    success: true,
    logo: branding?.logo?.imageUrl ? branding.logo : null,
    settings: {
      whatsappPhoneNumber: branding?.settings?.whatsappPhoneNumber ? `+${branding.settings.whatsappPhoneNumber}` : "",
      contactPhone: branding?.settings?.contactPhone || "",
      address: branding?.settings?.address || "",
      contactEmail: process.env.CONTACT_RECEIVER_EMAIL?.trim() || "",
    },
  });
});

export const saveSiteSettings = asyncHandler(async (req, res) => {
  const { whatsappPhoneNumber = "", contactPhone = "", address = "" } = req.body || {};
  if ([whatsappPhoneNumber, contactPhone, address].some((value) => typeof value !== "string")) {
    const error = new Error("Website contact settings must be text.");
    error.statusCode = 400;
    throw error;
  }

  const rawWhatsapp = whatsappPhoneNumber.trim();
  const whatsapp = rawWhatsapp.replace(/\D/g, "");
  const phone = contactPhone.trim().slice(0, 60);
  const location = address.trim().slice(0, 300);
  if (rawWhatsapp && (!rawWhatsapp.startsWith("+") || !/^[1-9]\d{7,14}$/.test(whatsapp))) {
    const error = new Error("WhatsApp number must use international format with country code (8 to 15 digits).");
    error.statusCode = 400;
    throw error;
  }
  if (contactPhone.trim().length > 60 || address.trim().length > 300) {
    const error = new Error("Contact phone or address is too long.");
    error.statusCode = 400;
    throw error;
  }

  const branding = await Branding.findOneAndUpdate({ key: "website" }, {
    $set: { settings: { whatsappPhoneNumber: whatsapp, contactPhone: phone, address: location } },
    $setOnInsert: { key: "website" },
  }, { upsert: true, new: true, runValidators: true }).select("settings");


  res.json({
    success: true,
    settings: {
      whatsappPhoneNumber: branding.settings?.whatsappPhoneNumber ? `+${branding.settings.whatsappPhoneNumber}` : "",
      contactPhone: branding.settings?.contactPhone || "",
      address: branding.settings?.address || "",
      contactEmail: process.env.CONTACT_RECEIVER_EMAIL?.trim() || "",
    },
    message: "Website contact settings saved successfully.",
  });
});

export const saveLogo = asyncHandler(async (req, res) => {
  if (!req.file?.buffer) {
    const error = new Error("An image file is required");
    error.statusCode = 400;
    throw error;
  }

  const fingerprint = createHash("sha256").update(req.file.buffer).digest("hex");
  const existingMedia = await Media.findOne({ section: "branding", usageKey: "website-logo" });
  if (!existingMedia && await Media.exists({ fingerprint })) {
    const error = new Error("This image has already been uploaded.");
    error.statusCode = 409;
    throw error;
  }

  const uploaded = await uploadCloudinaryImage(req.file, "branding", req.admin);
  let media;
  try {
    if (existingMedia) {
      media = await Media.findByIdAndUpdate(existingMedia._id, {
        title: "Website Logo", imageUrl: uploaded.imageUrl, publicId: uploaded.publicId,
        altText: "Urban Cafe logo", fingerprint, section: "branding", usageKey: "website-logo",
      }, { new: true, runValidators: true });
    } else {
      media = await Media.create({
        title: "Website Logo", imageUrl: uploaded.imageUrl, publicId: uploaded.publicId,
        altText: "Urban Cafe logo", fingerprint, section: "branding", usageKey: "website-logo",
      });
    }
    const oldPublicId = existingMedia?.publicId;
    await Branding.findOneAndUpdate({ key: "website" }, {
      $set: { logo: { mediaId: media._id, imageUrl: media.imageUrl, publicId: media.publicId, title: media.title, altText: media.altText } },
      $setOnInsert: { key: "website" },
    }, { upsert: true, new: true, runValidators: true });
    if (oldPublicId && oldPublicId !== media.publicId) {
      const cleanup = await destroyCloudinaryAssetIfUnreferenced(oldPublicId, media._id);
      if (cleanup.status === "failed") await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: "Cloudinary cleanup failed after replacing the website logo", status: "failed", entityType: "branding", entityId: media._id, metadata: { publicId: oldPublicId } });
    }
  } catch (error) {
    await destroyCloudinaryAssetIfUnreferenced(uploaded.publicId, media?._id);
    throw error;
  }

  await logActivity({ admin: req.admin, action: existingMedia ? "media.logo_replaced" : "media.logo_uploaded", module: "media", description: `${existingMedia ? "Replaced" : "Uploaded"} the website logo`, entityType: "branding", entityId: media._id, previousValue: existingMedia ? { imageUrl: existingMedia.imageUrl, publicId: existingMedia.publicId } : null, newValue: { imageUrl: media.imageUrl, publicId: media.publicId } });

  res.json({ success: true, logo: media, message: "Website logo saved successfully" });
});

export const removeLogo = asyncHandler(async (req, res) => {
  const existingMedia = await Media.findOne({ section: "branding", usageKey: "website-logo" });
  const branding = await Branding.findOneAndUpdate({ key: "website" }, {
    $set: { logo: { mediaId: null, imageUrl: "", publicId: "", title: "", altText: "" } },
  }, { new: true });
  const media = await Media.findOneAndDelete({ section: "branding", usageKey: "website-logo" });
  let cleanup = { status: "not_applicable" };
  if (media) cleanup = await destroyCloudinaryAssetIfUnreferenced(media.publicId, undefined, media.imageUrl);
  if (cleanup.status === "failed") await logActivity({ admin: req.admin, action: "cloudinary.delete_failed", module: "media", description: "Cloudinary cleanup failed while removing the website logo", status: "failed", entityType: "branding", entityId: media?._id, metadata: { publicId: media?.publicId } });
  await logActivity({ admin: req.admin, action: "media.logo_removed", module: "media", description: "Removed the website logo", entityType: "branding", entityId: media?._id, previousValue: existingMedia ? { imageUrl: existingMedia.imageUrl, publicId: existingMedia.publicId } : null, metadata: { cloudinaryCleanup: cleanup.status } });
  res.json({ success: true, logo: branding?.logo || null, message: "Website logo removed successfully" });
});
