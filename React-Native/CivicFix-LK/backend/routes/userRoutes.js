const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { createOfficer, listOfficers } = require("../controllers/userController");

router.use(protect, authorize("ADMIN"));

router.post("/officers", createOfficer);
router.get("/officers", listOfficers);

module.exports = router;