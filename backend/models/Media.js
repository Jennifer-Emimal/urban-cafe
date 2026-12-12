import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    section: {
      type: String,
      required: true,
      enum: [
        "homepage",
        "menu",
        "gallery",
        "our-story",
        "franchise",
        "promotional",
        "general",
        "branding",
      ],
    },
    usageKey: {
      type: String,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    menuItemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MenuItem",
    },
    altText: {
      type: String,
      default: "",
    },
    fingerprint: {
      type: String,
    },
  },
  { timestamps: true },
);

mediaSchema.index({ section: 1 });
mediaSchema.index({ usageKey: 1 });
mediaSchema.index({ categoryId: 1 });
mediaSchema.index({ menuItemId: 1 });
mediaSchema.index({ fingerprint: 1 }, { unique: true, sparse: true });

const Media = mongoose.model("Media", mediaSchema);

export default Media;
