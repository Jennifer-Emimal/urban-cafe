import multer from "multer";

const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

export const uploadBrandingImage = multer({
  storage: multer.memoryStorage(),
  fileFilter(req, file, callback) {
    if (allowedTypes.has(file.mimetype)) return callback(null, true);
    const error = new Error("Logo must be a PNG, JPEG, WebP, or GIF image");
    error.statusCode = 400;
    callback(error);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
}).single("image");
