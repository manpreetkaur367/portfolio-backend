import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const router = express.Router();
// Resolve the data file relative to this file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const filePath = path.join(__dirname, "..", "data", "portfolios.json");

function readData() {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// GET all
router.get("/", (req, res) => {
  const data = readData();
  res.json(data);
});

// GET by ID
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = readData();
  const item = data.find((p) => p.id === id);
  if (!item) return res.status(404).json({ message: "Portfolio not found" });
  res.json(item);
});

// POST create
router.post("/", (req, res) => {
  const data = readData();
  const newPortfolio = { id: Date.now(), ...req.body };
  data.push(newPortfolio);
  writeData(data);
  res.status(201).json(newPortfolio);
});

// PUT update
router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  const data = readData();
  const idx = data.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ message: "Portfolio not found" });
  data[idx] = { ...data[idx], ...req.body };
  writeData(data);
  res.json(data[idx]);
});

// DELETE
router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  let data = readData();
  const exists = data.some((p) => p.id === id);
  if (!exists) return res.status(404).json({ message: "Portfolio not found" });
  data = data.filter((p) => p.id !== id);
  writeData(data);
  res.json({ message: "Deleted" });
});

// Contact route - sends email using environment SMTP settings (optional)
router.post("/contact/:id", async (req, res) => {
  const { name, email, message } = req.body;
  // Read SMTP details from env (optional)
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, TO_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER) {
    return res.status(400).json({ message: "Mail server not configured" });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT || 587,
      secure: false,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: SMTP_USER,
      to: TO_EMAIL || SMTP_USER,
      subject: `Contact from ${name} <${email}>`,
      text: message,
    });

    res.json({ message: "Email sent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to send email" });
  }
});

export default router;
