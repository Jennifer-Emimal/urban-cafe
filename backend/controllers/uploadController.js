import { Readable } from "node:stream";
import cloudinary from "../config/cloudinary.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

export const uploadMenuImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error("An image file is required");
    error.statusCode = 400;
    throw error;
  }

  const uploadResult = await new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "urban-cafe/menu",
        resource_type: "image",
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );

    Readable.from(req.file.buffer).pipe(uploadStream);
  });

  res.status(201).json({
    success: true,
    imageUrl: uploadResult.secure_url,
    publicId: uploadResult.public_id,
  });
});
