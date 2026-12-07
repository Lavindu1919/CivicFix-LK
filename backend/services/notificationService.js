const Notification = require("../models/Notification");

const createNotification = async ({ user, title, message, report = null }) => {
  try {
    await Notification.create({ user, title, message, report });
  } catch (error) {
    console.error("Notification error:", error.message);
  }
};

module.exports = createNotification;
module.exports.createNotification = createNotification;