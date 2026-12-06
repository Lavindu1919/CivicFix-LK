const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createOfficer = async (req, res) => {
  try {
    const { fullName, email, password, phone } = req.body;

    if (!fullName || !email || !password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Name, email and a password of at least 8 characters are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: "Email is already registered" });
    }

    const officer = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      phone: phone || "",
      role: "OFFICER",
    });

    return res.status(201).json({
      success: true,
      message: "Officer created",
      officer: { id: officer._id, fullName: officer.fullName, email: officer.email },
    });
  } catch (error) {
    console.error("Create officer error:", error);
    return res.status(500).json({ success: false, message: "Failed to create officer" });
  }
};

const listOfficers = async (req, res) => {
  try {
    const officers = await User.find({ role: "OFFICER", isActive: true }).select(
      "fullName email"
    );
    return res.status(200).json({ success: true, officers });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load officers" });
  }
};

module.exports = { createOfficer, listOfficers };