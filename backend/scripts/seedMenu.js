import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { menuItems } from "../../src/data/menu.js";

const UNSPLASH_BASE_URL = "https://images.unsplash.com/";

function getCategories(menuItemsData) {
  const categories = [];
  const categoryNames = new Set();

  for (const item of menuItemsData) {
    if (categoryNames.has(item.category)) continue;

    categoryNames.add(item.category);
    categories.push({
      name: item.category,
      description: item.description,
    });
  }

  return categories;
}

function getImageUrl(imageId) {
  return `${UNSPLASH_BASE_URL}${imageId}?auto=format&fit=crop&w=720&q=85`;
}

async function seedMenu() {
  const categories = getCategories(menuItems);
  const categoryIds = new Map();
  let categoriesInserted = 0;
  let categoriesSkipped = 0;
  let menuItemsInserted = 0;
  let menuItemsSkipped = 0;

  for (const [index, category] of categories.entries()) {
    let categoryRecord = await Category.findOne({ name: category.name });

    if (categoryRecord) {
      categoriesSkipped += 1;
    } else {
      categoryRecord = await Category.create({
        name: category.name,
        description: category.description,
        isActive: true,
        displayOrder: index + 1,
      });
      categoriesInserted += 1;
    }

    categoryIds.set(category.name, categoryRecord._id);
  }

  for (const item of menuItems) {
    const categoryId = categoryIds.get(item.category);
    const existingItem = await MenuItem.findOne({
      name: item.name,
      category: categoryId,
    });

    if (existingItem) {
      menuItemsSkipped += 1;
      continue;
    }

    await MenuItem.create({
      name: item.name,
      category: categoryId,
      description: item.description,
      ingredients: item.ingredients,
      customizations: item.customizations,
      imageUrl: getImageUrl(item.image),
      imagePublicId: "",
      isAvailable: true,
    });
    menuItemsInserted += 1;
  }

  console.log(
    `Categories: ${categoriesInserted} inserted, ${categoriesSkipped} skipped`,
  );
  console.log(
    `Menu items: ${menuItemsInserted} inserted, ${menuItemsSkipped} skipped`,
  );
}

async function run() {
  try {
    await connectDatabase();
    await seedMenu();
  } catch (error) {
    console.error("Menu seed failed:", error.message);
    globalThis.process.exitCode = 1;
  } finally {
    try {
      await mongoose.disconnect();
    } catch (error) {
      console.error("MongoDB disconnection failed:", error.message);
      globalThis.process.exitCode = 1;
    }
  }
}

run();
