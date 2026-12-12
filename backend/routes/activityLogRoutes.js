import { Router } from "express";
import {
  exportActivityLogs,
  getActivityLogById,
  getActivityLogs,
} from "../controllers/activityLogController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(requireAdmin);
router.get("/export.csv", exportActivityLogs);
router.get("/", getActivityLogs);
router.get("/:id", getActivityLogById);

export default router;
