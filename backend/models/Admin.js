import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address",
      ],
    },
    password: {
      type: String,
      required: true,
      validate: {
        validator(value) {
          return /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value);
        },
        message: "Password must be a bcrypt hash",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.password;
        return returnedObject;
      },
    },
  },
);

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
