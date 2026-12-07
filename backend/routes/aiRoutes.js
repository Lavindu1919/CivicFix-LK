const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const { classifyImage } = require("../controllers/aiController");

router.post("/classify", protect, upload.single("image"), classifyImage);

module.exports = router;