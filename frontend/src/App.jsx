  import React, { useState, useEffect, useCallback } from "react";
  import { motion, AnimatePresence } from "framer-motion";
  import { Navigate } from "react-router-dom";
  import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link,
    useNavigate,
    useLocation,
  } from "react-router-dom";
  //Dashboard
import DashboardKlien from "./pages/dashboard/DashboardKlien";
import DashboardKonselor from "./pages/dashboard/DashboardKonselor";
import DashboardAdmin from "./pages/dashboard/DashboardAdmin";

import JadwalKlien from "./components/Klien/JadwalKlien";
import PembayaranKlien from "./components/Klien/Pembayaran";
import DataKlien from "./components/Klien/DataKlien";
import JadwalKonselor from "./components/Konselor/JadwalKonselor";
import Verifikasi from "./components/admin/Verifikasi";
import VerifikasiKonselor from "./pages/admin/konselor/VerifikasiKonselor";
import PemesananKlien from "./components/Klien/PesanKonseling";
import JadwalTersedia from "./components/Klien/JadwalTersedia";
import RegisterKonselor from "./pages/RegisterKonselor";
// ADMIN PAGES
import UserManagement from "./pages/admin/pengguna/UserManagement";
import ScheduleManagement from "./pages/admin/jadwal/ScheduleManagement";
import PemesananPage from "./pages/admin/pemesanan/PemesananPages";
import PembayaranPage from "./pages/admin/pembayaran/PembayaranPages";


  // ===================== TOAST NOTIFICATION (PENGGANTI ALERT) =====================
  function ToastNotification({ message, type, onClose }) {
    const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
    const icon = type === 'success' ? (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
    );

    useEffect(() => {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }, [onClose]);

    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`fixed bottom-5 right-5 p-4 rounded-lg shadow-xl text-white flex items-center gap-3 z-50 ${bgColor}`}
      >
        {icon}
        <span>{message}</span>
        <button onClick={onClose} className="ml-4 opacity-70 hover:opacity-100">
          &times;
        </button>
      </motion.div>
    );
  }


  // ===================== NAVBAR =====================

function Navbar({ user, setUser }) {
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const navigate = useNavigate();

  // Efek ketika user login
 useEffect(() => {
  const stored = localStorage.getItem("user");
  if (stored && !user) {
    try {
      const parsed = JSON.parse(stored);

      // fallback jika role hilang
      parsed.role = parsed.role || localStorage.getItem("role");

      setIsLoggingIn(true);
      setTimeout(() => {
        setUser(parsed);
        setIsLoggingIn(false);
      }, 700);
    } catch (err) {
      console.error("user json invalid, mereset localStorage...");
      localStorage.removeItem("user");
    }
  }
}, [user]);

  // Logout smooth dengan animasi
  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      localStorage.removeItem("user");
      localStorage.removeItem("role");
      setUser(null);
      setIsLoggingOut(false);
      navigate("/", { replace: true });
    }, 1000);
  };

  // Navigasi smooth setelah login
  const handleLoginRedirect = () => {
    const role = localStorage.getItem("role");
    setIsLoggingIn(true);
    setTimeout(() => {
      if (role === "konselor") navigate("/dashboard-konselor");
      else if (role === "klien") navigate("/dashboard-klien");
      else navigate("/");
      setIsLoggingIn(false);
    }, 800);
  };

  return (
    <>
      <nav className="bg-white shadow-sm py-4 px-6 flex justify-between items-center fixed top-0 left-0 w-full z-20">
        <Link to="/" className="text-2xl font-bold text-indigo-600">
          Serenity
        </Link>

        <div className="flex gap-4 items-center">
          {user ? (
            <>
              <span className="text-indigo-600 font-semibold">
                {user.name
                  ? `Hai, ${user.name}`
                  : user.role === "konselor"
                  ? "Konselor"
                  : "Klien"}
              </span>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className={`px-4 py-2 rounded text-white transition ${
                  isLoggingOut
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                onClick={() => setShowRoleModal(false)}
              >
                Login
              </Link>

              <button
                onClick={() => setShowRoleModal(true)}
                className="px-4 py-2 border border-indigo-600 text-indigo-600 rounded hover:bg-indigo-50 transition"
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Modal Pilih Jenis Akun */}
      <AnimatePresence>
        {showRoleModal && (
          <motion.div
            key="overlay"
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              key="modal"
              className="bg-white rounded-lg p-6 shadow-lg w-80 text-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <h2 className="text-lg font-semibold text-indigo-600 mb-4">
                Pilih Jenis Akun
              </h2>

              <div className="flex flex-col gap-3">
                <Link
                  to="/register?role=klien"
                  className="bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition"
                  onClick={() => setShowRoleModal(false)}
                >
                  Daftar sebagai Klien
                </Link>
                <Link
                  to="/register-konselor"
                  className="bg-indigo-100 text-indigo-700 py-2 rounded hover:bg-indigo-200 transition"
                  onClick={() => setShowRoleModal(false)}
                >
                  Daftar sebagai Konselor
                </Link>
                <button
                  onClick={() => setShowRoleModal(false)}
                  className="mt-2 text-gray-500 text-sm hover:underline"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay saat Logout */}
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div
            className="fixed inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-indigo-700 text-xl font-semibold"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              Keluar dari akun...
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay saat Login */}
      <AnimatePresence>
        {isLoggingIn && (
          <motion.div
            className="fixed inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-indigo-600 text-xl font-semibold"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              Masuk ke akun...
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

  // ===================== HALAMAN HOME =====================
  function Home() {
    return (
      <div
        className="text-center text-white bg-cover bg-center bg-fixed"
        style={{
          backgroundImage: "url('/images/home.png')",
          backgroundAttachment: "fixed",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundColor: '#7e6c5d' 
        }}
      >
        <section className="min-h-screen flex flex-col items-center justify-center bg-black bg-opacity-50 py-20">
          <div className="bg-black bg-opacity-50 p-8 rounded-lg">
            <h1 className="text-5xl font-bold mb-4 animate-fadeIn">
              Selamat Datang di Serenity
            </h1>
            <p className="text-lg mb-8 max-w-xl mx-auto">
              Platform konseling online terpercaya untuk membantu Anda mencapai
              keseimbangan dan ketenangan jiwa.
            </p>
            <Link
              to="/login"
              className="px-6 py-3 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
            >
              Mulai Sekarang
            </Link>
          </div>
        </section>
        
        <section className="bg-white text-gray-800 p-10">
            <h2 className="text-3xl font-bold text-indigo-600 mb-4">Tentang Serenity</h2>
            <p className="max-w-3xl mx-auto">Serenity hadir untuk menghubungkan Anda dengan konselor profesional berlisensi secara aman dan nyaman, dari mana saja. Tujuan kami adalah menciptakan ruang yang aman dan rahasia bagi Anda untuk mengeksplorasi tantangan emosional dan mental Anda.</p>
            <div className="grid md:grid-cols-3 gap-8 mt-8 max-w-5xl mx-auto">
                <div className="p-4 rounded-lg shadow-md border-t-4 border-indigo-500">
                    <h3 className="font-semibold text-lg mb-2">Konselor Profesional</h3>
                    <p className="text-sm">Terhubung dengan para ahli di bidang kesehatan mental.</p>
                </div>
                <div className="p-4 rounded-lg shadow-md border-t-4 border-indigo-500">
                    <h3 className="font-semibold text-lg mb-2">Privasi Terjamin</h3>
                    <p className="text-sm">Sesi konseling Anda sepenuhnya rahasia dan aman.</p>
                </div>
                <div className="p-4 rounded-lg shadow-md border-t-4 border-indigo-500">
                    <h3 className="font-semibold text-lg mb-2">Fleksibilitas Waktu</h3>
                    <p className="text-sm">Jadwalkan sesi Anda kapan saja, sesuai kenyamanan Anda.</p>
                </div>
            </div>
        </section>

        <footer className="bg-indigo-700 text-white p-6 text-center">
          <p>&copy; 2024 Serenity. All rights reserved.</p>
        </footer>

      </div>
    );
  }

  // ===================== LOGIN =====================

// ===================== LOGIN =====================
function Login({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("klien");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPage, setShowPage] = useState(true);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        // Simpan ke localStorage
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("role", data.user?.role || role);
        setUser(data.user);

        // Animasi keluar sebelum navigasi
        setShowPage(false);
        setTimeout(() => {
          if (data.user?.role === "admin") {
            navigate("/dashboard-admin");
          } else if (data.user?.role === "konselor") {
            navigate("/dashboard-konselor");
          } else {
            navigate("/dashboard-klien");
          }
        }, 700);
      } else {
        alert(data.message || "Email atau password salah.");
      }
    } catch (err) {
      alert("Gagal terhubung ke server. Periksa koneksi Anda.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {showPage && (
        <motion.div
          key="login-page"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="flex flex-col items-center justify-center min-h-screen bg-gray-50 pt-24"
        >
          <div className="bg-white p-8 rounded-xl shadow-2xl w-96 max-w-sm">
            <h2 className="text-2xl font-extrabold text-center text-indigo-700 mb-6">
              Masuk ke Serenity
            </h2>
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <input
                type="email"
                placeholder="Email"
                className="border border-gray-300 rounded-lg p-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                className="border border-gray-300 rounded-lg p-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <select
                className="border border-gray-300 rounded-lg p-3 bg-white"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="klien">Masuk sebagai Klien</option>
                <option value="konselor">Masuk sebagai Konselor</option>
                <option value="admin">Masuk sebagai Admin</option>
              </select>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`py-3 rounded-lg text-white font-semibold transition ${
                  isSubmitting
                    ? "bg-indigo-400"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >
                {isSubmitting ? "Memproses..." : "Login"}
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

  // ===================== REGISTER =====================
  function Register() {
    const navigate = useNavigate();
    const location = useLocation();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("klien");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
      const params = new URLSearchParams(location.search);
      const r = params.get("role");
      if (r === "klien" || r === "konselor") setRole(r);
    }, [location.search]);

    const handleRegister = async (e) => {
      e.preventDefault();
      setIsSubmitting(true);
      setToast(null);

      try {
        const res = await fetch("http://localhost:4000/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });
        
        if (res.ok) {
          setToast({ type: 'success', message: "Registrasi berhasil! Silakan login." });
          
          setTimeout(() => {
            navigate("/login");
          }, 1500);
          
        } else {
          const data = await res.json();
          setToast({ type: 'error', message: data.error || data.message || "Gagal registrasi. Email mungkin sudah terdaftar." });
          console.error("Registrasi gagal:", data.error || data.message);
        }
      } catch (err) {
        console.error("Kesalahan koneksi saat register:", err);
        setToast({ type: 'error', message: "Gagal terhubung ke server. Cek koneksi Anda." });
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 pt-24">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-96 max-w-sm transform hover:scale-[1.01] transition duration-300">
            <h2 className="text-2xl font-extrabold text-center text-indigo-700 mb-6">
              Daftar Akun Serenity
            </h2>
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Nama Lengkap"
                className="border border-gray-300 rounded-lg p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="border border-gray-300 rounded-lg p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password (Minimal 6 Karakter)"
                className="border border-gray-300 rounded-lg p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="mt-2">
                <span className="text-sm font-medium text-gray-700">Daftar sebagai:</span>
                <div className="flex gap-6 mt-2 justify-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="klien"
                      checked={role === "klien"}
                      onChange={(e) => setRole(e.target.value)}
                      className="form-radio text-indigo-600 h-4 w-4"
                    />
                    Klien
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="konselor"
                      checked={role === "konselor"}
                      onChange={(e) => setRole(e.target.value)}
                      className="form-radio text-indigo-600 h-4 w-4"
                    />
                    Konselor
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className={`py-3 rounded-lg font-semibold transition mt-4 ${
                  isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                } text-white shadow-lg shadow-indigo-200`}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Mendaftarkan...' : 'Register'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Sudah punya akun? <Link to="/login" className="text-indigo-600 hover:underline">Login di sini</Link>
            </p>
          </div>
        </div>
        <AnimatePresence>
          {toast && <ToastNotification {...toast} onClose={() => setToast(null)} />}
        </AnimatePresence>
      </>
    );
  }

  // ===================== APP =====================
  function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  return (
  <Router>
    <Navbar user={user} setUser={setUser} />

    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login setUser={setUser} />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register-konselor" element={<RegisterKonselor />} />

      {/* Klien */}
      <Route path="/jadwal-tersedia" element={<JadwalTersedia />} />
      <Route path="/dashboard-klien" element={<DashboardKlien />} />
      <Route path="/dashboard-klien/jadwal" element={<JadwalKlien />} />
      <Route path="/dashboard-klien/pemesanan" element={<PemesananKlien />} />
      <Route path="/dashboard-klien/pembayaran" element={<PembayaranKlien />} />

      {/* Konselor */}
      <Route path="/dashboard-konselor" element={<DashboardKonselor />} />
      <Route path="/dashboard-konselor/data-klien" element={<DataKlien />} />
      <Route path="/dashboard-konselor/jadwal" element={<JadwalKonselor />} />
      <Route path="/dashboard-konselor/verifikasi" element={<Verifikasi />} />

      {/* Admin */}
      <Route path="/dashboard-admin" element={<DashboardAdmin />} />
      <Route path="/dashboard-admin/pengguna" element={<UserManagement />} />
      <Route path="/dashboard-admin/jadwal" element={<ScheduleManagement />} />
      <Route path="/dashboard-admin/pemesanan" element={<PemesananPage />} />
      <Route path="/dashboard-admin/pembayaran" element={<PembayaranPage />} />
      <Route
        path="/dashboard-admin/verifikasi-konselor"
        element={<VerifikasiKonselor />}
      />
    </Routes>
  </Router>
);
}

export default App;

  function ProtectedRoute({ children }) {
    const user = localStorage.getItem("user");
    if (!user) {
      return <Navigate to="/" replace />;
    }
    return children;
  }


