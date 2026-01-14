// backend/server.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const port = 4000;

// MIDDLEWARE
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:5173"] }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// UPLOADS
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use("/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// DB (persistent, tidak reset)
const dbPath = path.join(__dirname, "serenity.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Gagal konek DB:", err.message);
    process.exit(1);
  }
  console.log("✅ Connected to Serenity SQLite database (persistent).");
});

// avoid SQLITE_BUSY by some waiting time
db.run("PRAGMA busy_timeout = 5000");

// initialize schema and dummy data
  db.serialize(() => {
  // USERS
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT,
      is_verified INTEGER DEFAULT 0,
      specialty TEXT,
      profile_description TEXT
    );
  `);

  // ✅ TAMBAHKAN KOLOM DOKUMEN (AMAN, HANYA SEKALI)
  db.run(
    `ALTER TABLE users ADD COLUMN dokumen TEXT`,
    (err) => {
      if (err && !err.message.includes("duplicate")) {
        console.log("ℹ️ Kolom dokumen sudah ada");
      }
    }
  );

  // PEMESANAN (final schema as agreed)
  db.run(`
    CREATE TABLE IF NOT EXISTS pemesanan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT,
      konselor TEXT,
      tanggal TEXT,
      waktu TEXT,
      catatan TEXT,
      status TEXT DEFAULT 'Menunggu Verifikasi',
      pembayaran TEXT DEFAULT 'Belum',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);


  // PEMBAYARAN (final)
  db.run(`
    CREATE TABLE IF NOT EXISTS pembayaran (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      pemesanan_id INTEGER,
      bukti TEXT,
      status TEXT DEFAULT 'Menunggu verifikasi',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // JADWAL_KONSELOR
  db.run(`
    CREATE TABLE IF NOT EXISTS jadwal_konselor (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      konselor_id INTEGER,
      konselor TEXT,
      tanggal TEXT,
      waktu TEXT,
      status TEXT DEFAULT 'Tersedia'
    );
  `);

  // JADWAL
  db.run(`
    CREATE TABLE IF NOT EXISTS jadwal (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      konselor_id INTEGER,
      konselor_name TEXT,
      tanggal TEXT,
      waktu TEXT,
      status TEXT DEFAULT 'tersedia'
    );
  `);

  // Seed dummy konselor + admin
  const dummyKonselor = [
    {
      name: "Dr. Sinta Dewi",
      email: "sinta.dewi@serenity.com",
      password: "password",
      role: "konselor",
      is_verified: 1,
      specialty: "Psikolog Klinis",
      profile_description: "Berfokus pada terapi kognitif-behavioral untuk kecemasan dan depresi."
    },
    {
      name: "Bapak Rian Hidayat",
      email: "rian.hidayat@serenity.com",
      password: "password",
      role: "konselor",
      is_verified: 1,
      specialty: "Terapis Pernikahan",
      profile_description: "Membantu pasangan mengatasi konflik dan membangun komunikasi yang sehat."
    }
  ];

  const stmt = db.prepare(`
    INSERT OR IGNORE INTO users 
    (name, email, password, role, is_verified, specialty, profile_description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  dummyKonselor.forEach(k => {
    stmt.run(k.name, k.email, k.password, k.role, k.is_verified, k.specialty, k.profile_description);
  });
  stmt.finalize();

  db.run(
    `INSERT OR IGNORE INTO users (name, email, password, role, is_verified)
     VALUES (?, ?, ?, ?, ?)`,
    ["Admin Serenity", "admin@serenity.com", "admin123", "admin", 1]
  );

  console.log("🧱 Schema created and dummy users inserted.");
});

// ROUTES
app.get("/", (req, res) => res.send("Serenity API Server Running 🚀"));

// ---------- AUTH ----------
app.post("/api/register", (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password || !role)
    return res.status(400).json({ message: "Semua field harus diisi." });

  const stmt = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
  stmt.run(name, email, password, role, function (err) {
    if (err) {
      if (err.message.includes("UNIQUE")) return res.status(409).json({ message: "Email sudah terdaftar." });
      console.error("❌ Error register:", err.message);
      return res.status(500).json({ message: "Gagal mendaftarkan pengguna." });
    }
    res.status(201).json({ message: "Registrasi berhasil!", userId: this.lastID, role });
  });
  stmt.finalize();
});

// =======================
// REGISTER KONSELORf
// =======================
app.post("/api/register-konselor", upload.single("dokumen"), (req, res) => {
  const {
    name,
    email,
    password,
    specialization,
    experience
  } = req.body;

  const dokumen = req.file ? req.file.filename : null;

  if (!name || !email || !password || !specialization || !experience) {
    return res.status(400).json({ message: "Data wajib belum lengkap" });
  }

  db.run(
    `INSERT INTO users 
     (name, email, password, role, is_verified, specialty, profile_description, dokumen)
     VALUES (?, ?, ?, 'konselor', 0, ?, ?, ?)`,
    [name, email, password, specialization, experience, dokumen],
    function (err) {
      if (err) {
        console.error("❌ Register konselor error:", err.message);
        return res.status(500).json({ message: "Gagal mendaftar konselor" });
      }

      res.json({
        message: "Pendaftaran konselor berhasil, menunggu verifikasi admin",
      });
    }
  );
});

app.post("/api/login", (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({
      message: "Email, password, dan role harus diisi.",
    });
  }

  db.get(
    `SELECT * FROM users WHERE email = ? AND role = ?`,
    [email, role],
    (err, user) => {
      if (err) {
        console.error("❌ Error login:", err.message);
        return res.status(500).json({ message: "Kesalahan server." });
      }

      if (!user) {
        return res.status(401).json({
          message: "Akun tidak ditemukan untuk role tersebut.",
        });
      }

      if (user.password !== password) {
        return res.status(401).json({ message: "Password salah." });
      }

      // ===============================
      // ⛔ BLOK KONSELOR BELUM DIVERIFIKASI
      // ===============================
      if (user.role === "konselor" && user.is_verified === 0) {
        return res.status(403).json({
          message: "Akun konselor Anda masih menunggu verifikasi admin.",
        });
      }

      // ===============================
      // ✅ LOGIN BERHASIL
      // ===============================
      res.json({
        message: "Login berhasil!",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          is_verified: user.is_verified,
        },
      });
    }
  );
});


// ---------- KONSELOR LIST ----------
app.get("/api/konselor", (req, res) => {
  db.all(`SELECT id, name, specialty, profile_description FROM users WHERE role = 'konselor' AND is_verified = 1`, [], (err, rows) => {
    if (err) {
      console.error("❌ Error ambil konselor:", err.message);
      return res.status(500).json({ message: "Gagal mengambil data konselor." });
    }
    res.json(rows);
  });
});

// ======================= JADWAL (KLien: jadwal tersedia) =======================
app.post("/api/jadwal/publish", (req, res) => {
  const { konselor_id, konselor_name, tanggal, waktu } = req.body;

  db.run(
    `INSERT INTO jadwal (konselor_id, konselor_name, tanggal, waktu, status)
     VALUES (?, ?, ?, ?, 'tersedia')`,
    [konselor_id, konselor_name, tanggal, waktu],
    function (err) {
      if (err) {
        console.error("Publish error:", err);
        return res.status(500).json({ message: "Gagal publish jadwal." });
      }
      res.json({ message: "Jadwal berhasil dipublish!", id: this.lastID });
    }
  );
});

app.get("/api/jadwal/tersedia", (req, res) => {
  db.all(`SELECT * FROM jadwal WHERE status = 'tersedia' ORDER BY tanggal, waktu`, [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil jadwal tersedia." });
    res.json(rows);
  });
});

app.post("/api/jadwal/tersedia", (req, res) => {
  const { konselor_id, konselor_name, tanggal, waktu } = req.body;
  if (!konselor_id || !konselor_name || !tanggal || !waktu) return res.status(400).json({ message: "Data tidak lengkap." });

  db.run(`INSERT INTO jadwal (konselor_id, konselor_name, tanggal, waktu, status) VALUES (?, ?, ?, ?, 'tersedia')`, [konselor_id, konselor_name, tanggal, waktu], function (err) {
    if (err) return res.status(500).json({ message: "Gagal menambah jadwal tersedia." });
    res.json({ message: "Jadwal tersedia ditambahkan", id: this.lastID });
  });
});

app.put("/api/jadwal/tersedia/:id", (req, res) => {
  const { tanggal, waktu, status } = req.body;
  db.run(`UPDATE jadwal SET tanggal = ?, waktu = ?, status = ? WHERE id = ?`, [tanggal, waktu, status || 'tersedia', req.params.id], function (err) {
    if (err) return res.status(500).json({ message: "Gagal memperbarui jadwal tersedia." });
    res.json({ message: "Jadwal tersedia diperbarui." });
  });
});

app.delete("/api/jadwal/tersedia/:id", (req, res) => {
  db.run(`DELETE FROM jadwal WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ message: "Gagal menghapus jadwal tersedia." });
    res.json({ message: "Jadwal tersedia dihapus." });
  });
});

// ======================= JADWAL_KONSELOR =======================
app.get("/api/jadwal_konselor", (req, res) => {
  db.all(`SELECT * FROM jadwal_konselor ORDER BY tanggal, waktu`, [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil jadwal_konselor." });
    res.json(rows);
  });
});

app.get("/api/konselor/:id/jadwal", (req, res) => {
  db.all(`SELECT * FROM jadwal_konselor WHERE konselor_id = ? ORDER BY tanggal, waktu`, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil jadwal konselor." });
    res.json(rows);
  });
});

app.post("/api/konselor/jadwal", (req, res) => {
  const { konselor_id, konselor, tanggal, waktu } = req.body;
  if (!konselor_id || !konselor || !tanggal || !waktu) return res.status(400).json({ message: "Data tidak lengkap." });

  db.run(`INSERT INTO jadwal_konselor (konselor_id, konselor, tanggal, waktu, status) VALUES (?, ?, ?, ?, 'Tersedia')`, [konselor_id, konselor, tanggal, waktu], function (err) {
    if (err) return res.status(500).json({ message: "Gagal menambah jadwal konselor." });
    res.json({ message: "Jadwal konselor berhasil ditambahkan", id: this.lastID });
  });
});

app.put("/api/konselor/jadwal/:id", (req, res) => {
  const { tanggal, waktu, status } = req.body;
  db.run(`UPDATE jadwal_konselor SET tanggal = ?, waktu = ?, status = ? WHERE id = ?`, [tanggal, waktu, status || 'Tersedia', req.params.id], function (err) {
    if (err) return res.status(500).json({ message: "Gagal memperbarui jadwal konselor." });
    res.json({ message: "Jadwal konselor diperbarui." });
  });
});

app.delete("/api/konselor/jadwal/:id", (req, res) => {
  db.run(`DELETE FROM jadwal_konselor WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ message: "Gagal menghapus jadwal konselor." });
    res.json({ message: "Jadwal konselor dihapus." });
  });
});

// ======================= PEMESANAN (booking) =======================
app.post("/api/pemesanan", (req, res) => {
  const { user_id, name, konselor, tanggal, waktu, catatan } = req.body;

  db.run(
    `INSERT INTO pemesanan 
     (user_id, name, konselor, tanggal, waktu, catatan, status, pembayaran)
     VALUES (?, ?, ?, ?, ?, ?, 'Menunggu Verifikasi', 'Belum')`,
    [user_id, name, konselor, tanggal, waktu, catatan],
    function (err) {
      if (err) return res.status(500).json({ message: "Gagal menyimpan pemesanan." });
      res.json({ message: "Pemesanan berhasil", id: this.lastID });
    }
  );
});

// LIST PEMESANAN
app.get("/api/pemesanan", (req, res) => {
  db.all("SELECT * FROM pemesanan ORDER BY tanggal, waktu", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil data pemesanan." });
    res.json(rows);
  });
});

// DETAIL PEMESANAN (WAJIB ADA & DI BAWAH LIST)
app.get("/api/pemesanan/:id", (req, res) => {
  db.get(
    "SELECT * FROM pemesanan WHERE id = ?",
    [req.params.id],
    (err, row) => {
      if (err) return res.status(500).json({ message: "Server error" });
      if (!row) return res.status(404).json({ message: "Pemesanan tidak ditemukan" });
      res.json(row);
    }
  );
});


// ======================== PEMBAYARAN ========================
// UPLOAD BUKTI PEMBAYARAN
app.post("/api/pembayaran", upload.single("bukti"), (req, res) => {
  const { user_id, pemesanan_id } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: "Bukti pembayaran wajib diupload" });
  }

  db.get(
    "SELECT status, pembayaran FROM pemesanan WHERE id = ?",
    [pemesanan_id],
    (err, row) => {
      if (err) return res.status(500).json({ message: "Server error" });

      if (!row) {
        return res.status(404).json({ message: "Pemesanan tidak ditemukan" });
      }

      if (row.status !== "Terverifikasi") {
        return res.status(400).json({
          message: "Pemesanan belum diverifikasi konselor"
        });
      }

      if (row.pembayaran === "Sudah") {
        return res.status(400).json({
          message: "Pemesanan ini sudah dibayar"
        });
      }

      db.run(
        `INSERT INTO pembayaran (user_id, pemesanan_id, bukti, status)
         VALUES (?, ?, ?, 'Menunggu Verifikasi Admin')`,
        [user_id, pemesanan_id, req.file.filename],
        function (err) {
          if (err) return res.status(500).json({ message: "Gagal upload pembayaran" });

          db.run(
            "UPDATE pemesanan SET pembayaran = 'Sudah' WHERE id = ?",
            [pemesanan_id]
          );

          res.json({ message: "Bukti pembayaran berhasil dikirim" });
        }
      );
    }
  );
});

// GET Semua Pembayaran (JOIN pemesanan untuk ambil tanggal/waktu/konselor)
app.get("/api/pembayaran", (req, res) => {
  const sql = `
    SELECT 
      p.id,
      u.name AS nama_klien,
      p.pemesanan_id,
      pm.tanggal AS tanggal_pemesanan,
      pm.waktu AS waktu_pemesanan,
      pm.konselor AS konselor,
      p.bukti,
      p.status,
      p.created_at
    FROM pembayaran p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN pemesanan pm ON p.pemesanan_id = pm.id
    ORDER BY p.created_at DESC
  `;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("❌ Error SELECT pembayaran:", err.message);
      return res.status(500).json({ message: "Gagal mengambil pembayaran." });
    }
    res.json(rows);
  });
});

// DELETE Pembayaran (hapus file bukti juga)
app.delete("/api/pembayaran/:id", (req, res) => {
  db.get("SELECT bukti FROM pembayaran WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil data pembayaran." });
    if (!row) return res.status(404).json({ message: "Pembayaran tidak ditemukan." });

    const buktiPath = row.bukti ? path.join(uploadsDir, row.bukti) : null;

    db.run("DELETE FROM pembayaran WHERE id = ?", [req.params.id], (err) => {
      if (err) return res.status(500).json({ message: "Gagal menghapus pembayaran." });

      if (buktiPath && fs.existsSync(buktiPath)) {
        try { fs.unlinkSync(buktiPath); } catch (e) {}
      }

      res.json({ message: "Pembayaran berhasil dihapus." });
    });
  });
});

// ======================= KONSELOR DASHBOARD HELPERS =======================
// Summary for konselor by id (we map id -> name then query pemesanan.konselor = name)
app.get("/api/konselor/summary/:id", (req, res) => {
  const konselorId = req.params.id;

  db.get("SELECT name FROM users WHERE id = ? AND role = 'konselor'", [konselorId], (err, userRow) => {
    if (err) return res.status(500).json({ message: "Gagal membaca data konselor." });
    if (!userRow) return res.status(404).json({ message: "Konselor tidak ditemukan." });

    const konselorName = userRow.name;

    db.get(`SELECT COUNT(*) as totalJadwal FROM jadwal_konselor WHERE konselor_id = ?`, [konselorId], (err, jadwalRow) => {
      db.get(`SELECT COUNT(DISTINCT user_id) as totalKlien FROM pemesanan WHERE konselor = ?`, [konselorName], (err2, klienRow) => {
        db.get(`SELECT COUNT(*) as sesiHariIni FROM pemesanan WHERE konselor = ? AND tanggal = date('now')`, [konselorName], (err3, hariRow) => {
          res.json({
            totalJadwal: jadwalRow?.totalJadwal || 0,
            totalKlien: klienRow?.totalKlien || 0,
            sesiHariIni: hariRow?.sesiHariIni || 0,
          });
        });
      });
    });
  });
});

// Get klien list for konselor (by konselor id -> map to name)
app.get("/api/konselor/klien/:id", (req, res) => {
  const konselorId = req.params.id;

  db.get(
    "SELECT name FROM users WHERE id = ? AND role = 'konselor'",
    [konselorId],
    (err, userRow) => {
      if (err) return res.status(500).json({ message: "DB error" });
      if (!userRow) return res.status(404).json({ message: "Konselor tidak ditemukan." });

      const konselorName = userRow.name;

      const query = `
        SELECT 
          id,
          name AS nama,
          tanggal,
          waktu,
          catatan,
          status,
          pembayaran
        FROM pemesanan
        WHERE konselor = ?
        ORDER BY tanggal ASC, waktu ASC
      `;

      db.all(query, [konselorName], (err2, rows) => {
        if (err2) return res.status(500).json({ message: "Gagal mengambil data klien." });
        res.json(rows);
      });
    }
  );
});

app.put("/api/konselor/pemesanan/:id", (req, res) => {
  db.run(
    `UPDATE pemesanan SET status = 'Terverifikasi' WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ message: "Gagal verifikasi pemesanan." });
      res.json({ message: "Pemesanan diverifikasi oleh konselor." });
    }
  );
});

// ADMIN: daftar user
app.get("/api/admin/users", (req, res) => {
  db.all("SELECT id, name, email, role, is_verified FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Gagal mengambil data user." });
    res.json(rows);
  });
});

// ADMIN: verifikasi konselor
app.put("/api/admin/verify/:id", (req, res) => {
  db.run("UPDATE users SET is_verified = 1 WHERE id = ? AND role = 'konselor'", [req.params.id], function (err) {
    if (err) return res.status(500).json({ message: "Gagal memverifikasi konselor." });
    res.json({ message: "Konselor berhasil diverifikasi." });
  });
});

// ADMIN: daftar pembayaran dengan info pemesanan
app.get("/api/admin/pembayaran", (req, res) => {
  db.all(
    `SELECT pembayaran.*, pemesanan.konselor, pemesanan.tanggal, pemesanan.waktu
     FROM pembayaran
     JOIN pemesanan ON pembayaran.pemesanan_id = pemesanan.id
     ORDER BY pembayaran.id DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Gagal mengambil data pembayaran" });
      res.json(rows);
    }
  );
});

// ADMIN: verifikasi pembayaran (dengan update status pemesanan)
app.put("/api/admin/pembayaran/:id", (req, res) => {
  const pembayaran_id = req.params.id;

  db.get(
    "SELECT pemesanan_id FROM pembayaran WHERE id = ?",
    [pembayaran_id],
    (err, row) => {
      if (err) return res.status(500).json({ message: "Server error" });
      if (!row) return res.status(404).json({ message: "Pembayaran tidak ditemukan" });

      db.run(
        "UPDATE pembayaran SET status = 'Terverifikasi' WHERE id = ?",
        [pembayaran_id],
        function (err) {
          if (err) return res.status(500).json({ message: "Gagal verifikasi pembayaran" });

          db.run(
            "UPDATE pemesanan SET status = 'Siap Konseling' WHERE id = ?",
            [row.pemesanan_id]
          );

          res.json({ message: "Pembayaran berhasil diverifikasi" });
        }
      );
    }
  );
});

// =======================
// ADMIN: KONSELOR PENDING
// =======================
app.get("/api/admin/konselor/pending", (req, res) => {
  db.all(
    `SELECT id, name, email, specialty, dokumen 
     FROM users 
     WHERE role = 'konselor' AND is_verified = 0`,
    [],
    (err, rows) => {
      if (err)
        return res
          .status(500)
          .json({ message: "Gagal mengambil data konselor pending." });

      res.json(rows);
    }
  );
});

// =======================
// ADMIN: VERIFIKASI KONSELOR
// =======================
app.put("/api/admin/konselor/:id/verify", (req, res) => {
  db.run(
    "UPDATE users SET is_verified = 1 WHERE id = ? AND role = 'konselor'",
    [req.params.id],
    function (err) {
      if (err)
        return res
          .status(500)
          .json({ message: "Gagal memverifikasi konselor." });

      res.json({ message: "Konselor berhasil diverifikasi." });
    }
  );
});

// =======================
// ADMIN: TOLAK KONSELOR
// =======================
app.put("/api/admin/konselor/:id/reject", (req, res) => {
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({
      message: "Alasan penolakan wajib diisi",
    });
  }

  db.run(
    "DELETE FROM users WHERE id = ? AND role = 'konselor'",
    [req.params.id],
    function (err) {
      if (err)
        return res
          .status(500)
          .json({ message: "Gagal menolak konselor." });

      res.json({
        message: "Konselor ditolak dan akun dihapus.",
        reason,
      });
    }
  );
});


// START
app.listen(port, () => console.log(`🚀 Serenity API running at http://localhost:${port}`));
