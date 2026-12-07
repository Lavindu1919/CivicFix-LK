const classifyImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image is required" });
    }

    const form = new FormData();
    form.append(
      "image",
      new Blob([req.file.buffer], { type: req.file.mimetype }),
      req.file.originalname || "photo.jpg"
    );

    const baseUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${baseUrl}/classify`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`AI service responded with ${response.status}`);
    }

    const result = await response.json();

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("AI classify error:", error.message);
    return res.status(503).json({
      success: false,
      message: "AI suggestion is currently unavailable",
    });
  }
};

module.exports = { classifyImage };