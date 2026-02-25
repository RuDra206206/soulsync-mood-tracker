import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("moodtracker.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mobile_number TEXT UNIQUE,
    name TEXT,
    password TEXT,
    email TEXT,
    dob TEXT
  );

  CREATE TABLE IF NOT EXISTS mood_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    mood TEXT,
    guidance TEXT,
    date TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Migration: Add note column if it doesn't exist
try {
  db.prepare("ALTER TABLE mood_entries ADD COLUMN note TEXT").run();
} catch (e) {
  // Column likely already exists
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { mobileNumber, name, password, email, dob } = req.body;
    try {
      const stmt = db.prepare("INSERT INTO users (mobile_number, name, password, email, dob) VALUES (?, ?, ?, ?, ?)");
      const info = stmt.run(mobileNumber, name, password, email, dob);
      res.json({ success: true, userId: info.lastInsertRowid });
    } catch (error: any) {
      res.status(400).json({ error: error.message.includes("UNIQUE") ? "Mobile number already registered" : error.message });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { mobileNumber, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE mobile_number = ? AND password = ?").get(mobileNumber, password) as any;
    if (user) {
      res.json({ success: true, user: { id: user.id, name: user.name, mobileNumber: user.mobile_number } });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/forgot-password", (req, res) => {
    const { mobileNumber, dob } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE mobile_number = ? AND dob = ?").get(mobileNumber, dob) as any;
    if (user) {
      res.json({ success: true, password: user.password });
    } else {
      res.status(404).json({ error: "User not found with these details" });
    }
  });

  // Mood Routes
  app.post("/api/mood", (req, res) => {
    const { userId, mood, note, guidance } = req.body;
    
    if (!userId || !mood) {
      return res.status(400).json({ error: "UserId and Mood are required" });
    }

    const today = new Date().toISOString().split('T')[0];
    const safeNote = note ?? null;
    const safeGuidance = guidance ?? "";
    
    try {
      // Check if already tracked today
      const existing = db.prepare("SELECT id FROM mood_entries WHERE user_id = ? AND date = ?").get(userId, today);
      
      if (existing) {
        const stmt = db.prepare("UPDATE mood_entries SET mood = ?, note = ?, guidance = ? WHERE id = ?");
        stmt.run(mood, safeNote, safeGuidance, (existing as any).id);
      } else {
        const stmt = db.prepare("INSERT INTO mood_entries (user_id, mood, note, guidance, date) VALUES (?, ?, ?, ?, ?)");
        stmt.run(userId, mood, safeNote, safeGuidance, today);
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error("Database Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/mood/today/:userId", (req, res) => {
    const { userId } = req.params;
    const today = new Date().toISOString().split('T')[0];
    const entry = db.prepare("SELECT * FROM mood_entries WHERE user_id = ? AND date = ?").get(userId, today);
    res.json(entry || null);
  });

  app.get("/api/mood/history/:userId", (req, res) => {
    const { userId } = req.params;
    const history = db.prepare("SELECT * FROM mood_entries WHERE user_id = ? ORDER BY date DESC LIMIT 30").all(userId);
    res.json(history);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
