// server.js
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt"; // untuk hash password
import db from "./db.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ===================== REGISTER =====================
app.post("/api/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Semua field wajib diisi" });
  }

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      [name, email, hashedPassword, role],
      function (err) {
        if (err) {
          return res.status(500).json({ error: "Email sudah terdaftar" });
        }
        res.json({ message: "Registrasi berhasil" });
      }
    );
  } catch (err) {
    res.status(500).json({ error: "Terjadi kesalahan server" });
  }
});

// ===================== LOGIN =====================
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email dan password wajib diisi" });
  }

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (err) return res.status(500).json({ error: "Terjadi kesalahan server" });
    if (!user) return res.status(400).json({ error: "Email tidak ditemukan" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Password salah" });

    res.json({ id: user.id, name: user.name, role: user.role });
  });
});

// ===================== LISTEN =====================
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
