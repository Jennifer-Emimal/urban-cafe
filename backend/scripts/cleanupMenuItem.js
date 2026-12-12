import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import MenuItem from "../models/MenuItem.js";

const TARGET_MENU_ITEM_ID = "6b1bd309ddee59b719c648d6";

async function cleanupMenuItem() {
  let connected = false;

  try {
    await connectDatabase();
    connected = true;

    const menuItem = await MenuItem.findById(TARGET_MENU_ITEM_ID);

    if (!menuItem) {
      console.log("Menu item not found.");
      return;
    }

    await MenuItem.deleteOne({ _id: menuItem._id });
    console.log("Menu item deleted successfully.");
  } finally {
    if (connected) {
      await mongoose.disconnect();
    }
  }
}

cleanupMenuItem().catch(() => {
  console.error("Menu item cleanup failed.");
  process.exitCode = 1;
});
