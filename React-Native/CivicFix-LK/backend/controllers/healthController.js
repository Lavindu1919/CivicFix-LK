const mongoose = require("mongoose");

const getHealth = (req, res) => {
    res.status(200).json({
        success: true,
        message: "CivicFix LK API is running",
        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected",
        timestamp: new Date()
    });
};

module.exports = {
    getHealth
};