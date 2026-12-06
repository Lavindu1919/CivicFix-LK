const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const upload = require("../middleware/upload");
const {
  createReport,
  getMyReports,
  getReports,
  getReportById,
  getManageReports,
  updateReportStatus,
  assignReport,
} = require("../controllers/reportController");

router.post("/", protect, upload.array("images", 3), createReport);
router.get("/mine", protect, getMyReports);
router.get("/manage", protect, authorize("ADMIN", "OFFICER"), getManageReports);
router.get("/", protect, getReports);
router.get("/:id", protect, getReportById);

router.patch("/:id/status", protect, authorize("ADMIN", "OFFICER"), updateReportStatus);
router.patch("/:id/assign", protect, authorize("ADMIN"), assignReport);

module.exports = router;