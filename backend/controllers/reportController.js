const streamifier = require("streamifier");
const cloudinary = require("../config/cloudinary");
const Report = require("../models/Report");
const User = require("../models/User");

const VALID_STATUSES = ["PENDING", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"];

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "civicfix-lk/reports" },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });

// CREATE
const createReport = async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, address } = req.body;

    if (!title || !description || !category || !latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Title, description, category and location are required",
      });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ success: false, message: "Invalid location" });
    }

    const images = [];
    for (const file of req.files || []) {
      const result = await uploadToCloudinary(file.buffer);
      images.push({ url: result.secure_url, publicId: result.public_id });
    }

    const report = await Report.create({
      title,
      description,
      category,
      location: { type: "Point", coordinates: [lng, lat] },
      address: address || "",
      images,
      reporter: req.user._id,
    });

    return res.status(201).json({ success: true, message: "Report submitted", report });
  } catch (error) {
    console.error("Create report error:", error);
    return res.status(500).json({ success: false, message: "Failed to submit report" });
  }
};

// MY REPORTS
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, reports });
  } catch (error) {
    console.error("Get my reports error:", error);
    return res.status(500).json({ success: false, message: "Failed to load reports" });
  }
};

// ALL REPORTS (optionally nearby: ?lat=..&lng=..&radius=meters)
const getReports = async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query;
    const filter = {};

    if (lat && lng) {
      filter.location = {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(radius, 10),
        },
      };
    }

    const reports = await Report.find(filter)
      .populate("reporter", "fullName")
      .limit(100);

    return res.status(200).json({ success: true, reports });
  } catch (error) {
    console.error("Get reports error:", error);
    return res.status(500).json({ success: false, message: "Failed to load reports" });
  }
};

// SINGLE REPORT
const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate("reporter", "fullName")
      .populate("assignedTo", "fullName");
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }
    return res.status(200).json({ success: true, report });
  } catch (error) {
    return res.status(400).json({ success: false, message: "Invalid report ID" });
  }
};

// MANAGE LIST (admin: all, officer: assigned only)
const getManageReports = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === "OFFICER") filter.assignedTo = req.user._id;
    if (req.query.status && VALID_STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const reports = await Report.find(filter)
      .populate("reporter", "fullName")
      .populate("assignedTo", "fullName")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({ success: true, reports });
  } catch (error) {
    console.error("Manage reports error:", error);
    return res.status(500).json({ success: false, message: "Failed to load reports" });
  }
};

// UPDATE STATUS
const updateReportStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    const isAdmin = req.user.role === "ADMIN";
    const isAssignedOfficer =
      report.assignedTo && report.assignedTo.equals(req.user._id);

    if (!isAdmin && !isAssignedOfficer) {
      return res.status(403).json({
        success: false,
        message: "You can only update reports assigned to you",
      });
    }

    report.status = status;
    report.statusHistory.push({
      status,
      note: note || "",
      changedBy: req.user._id,
    });
    await report.save();

    return res.status(200).json({ success: true, message: "Status updated", report });
  } catch (error) {
    console.error("Update status error:", error);
    return res.status(500).json({ success: false, message: "Failed to update status" });
  }
};

// ASSIGN OFFICER (admin only)
const assignReport = async (req, res) => {
  try {
    const { officerId } = req.body;

    const officer = await User.findById(officerId);
    if (!officer || officer.role !== "OFFICER" || !officer.isActive) {
      return res.status(400).json({ success: false, message: "Invalid officer" });
    }

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    report.assignedTo = officer._id;

    if (report.status === "PENDING") {
      report.status = "UNDER_REVIEW";
      report.statusHistory.push({
        status: "UNDER_REVIEW",
        note: `Assigned to ${officer.fullName}`,
        changedBy: req.user._id,
      });
    }

    await report.save();

    return res.status(200).json({ success: true, message: "Officer assigned", report });
  } catch (error) {
    console.error("Assign error:", error);
    return res.status(500).json({ success: false, message: "Failed to assign officer" });
  }
};

module.exports = {
  createReport,
  getMyReports,
  getReports,
  getReportById,
  getManageReports,
  updateReportStatus,
  assignReport,
};