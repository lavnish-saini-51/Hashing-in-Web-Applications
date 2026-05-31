import express from "express";
import cors from "cors";
import multer from "multer";
import bcrypt from "bcrypt";
import crypto from "crypto";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");
const safeString = (value) => (typeof value === "string" ? value : "");

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Hashing demo API is running." });
});

app.post("/api/hash/password", async (req, res) => {
  try {
    const password = safeString(req.body?.password);

    if (!password.trim()) {
      return res.status(400).json({ error: "Password is required." });
    }

    const hash = await bcrypt.hash(password, 10);

    res.json({
      originalPassword: password,
      hash,
      storageNote: "In a real application, this hash would be stored in the database instead of the plain password."
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to generate password hash." });
  }
});

app.post("/api/hash/login", async (req, res) => {
  try {
    const storedPassword = safeString(req.body?.storedPassword);
    const loginPassword = safeString(req.body?.loginPassword);

    if (!storedPassword.trim() || !loginPassword.trim()) {
      return res.status(400).json({ error: "Both passwords are required." });
    }

    const storedHash = await bcrypt.hash(storedPassword, 10);
    const loginHash = await bcrypt.hash(loginPassword, 10);
    const matched = await bcrypt.compare(loginPassword, storedHash);

    res.json({
      storedPassword,
      storedHash,
      loginPassword,
      loginHash,
      matched,
      message: matched ? "Password Match" : "Password Does Not Match"
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to verify login password." });
  }
});

app.post("/api/hash/file", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "File upload is required." });
    }

    const hash = sha256(file.buffer);

    res.json({
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      hash,
      storageNote: "This hash can be stored to verify whether the file changes later."
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to generate file hash." });
  }
});

app.post("/api/hash/document", (req, res) => {
  try {
    const content = safeString(req.body?.content);

    if (!content.trim()) {
      return res.status(400).json({ error: "Document content is required." });
    }

    const hash = sha256(content);

    res.json({
      content,
      hash,
      storageNote: "An organization could store this hash and later compare it with a newly submitted version."
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to generate document hash." });
  }
});

app.post("/api/hash/avalanche", (req, res) => {
  try {
    const input = safeString(req.body?.input);

    if (!input.trim()) {
      return res.status(400).json({ error: "Input is required." });
    }

    res.json({
      input,
      hash: sha256(input)
    });
  } catch (error) {
    res.status(500).json({ error: "Unable to generate hash." });
  }
});

app.listen(PORT, () => {
  console.log(`Hashing demo API listening on port ${PORT}`);
});
