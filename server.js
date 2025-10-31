import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import cors from "cors";
import bodyParser from "body-parser";
import portfolioRoutes from "./routes/portfolioRoutes.js";

const app = express();
app.use(cors());
// Allow larger JSON payloads to support client-side base64 images (adjust as demo limit)
app.use(bodyParser.json({ limit: '2mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '2mb' }));

// Resolve data directory relative to this file so it works regardless of working directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "data");
const filePath = path.join(dataDir, "portfolios.json");

// Ensure data directory and file exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, JSON.stringify([], null, 2));
}

app.use("/api/portfolios", portfolioRoutes);

// Simple health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
