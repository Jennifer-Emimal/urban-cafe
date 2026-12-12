import mongoose from "mongoose";

const brandingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: "website" },
  logo: {
    mediaId: { type: mongoose.Schema.Types.ObjectId, ref: "Media", default: null },
    imageUrl: { type: String, default: "" },
    publicId: { type: String, default: "" },
    title: { type: String, default: "" },
    altText: { type: String, default: "" },
  },
  settings: {
    whatsappPhoneNumber: { type: String, default: "", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
  },
}, { timestamps: true });

export default mongoose.model("Branding", brandingSchema);
