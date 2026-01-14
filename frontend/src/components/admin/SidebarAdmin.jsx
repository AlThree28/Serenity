// src/components/admin/SidebarAdmin.jsx
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

export default function SidebarAdmin() {
  const location = useLocation();

  const menu = [
    { path: "/dashboard-admin", label: "Dashboard Utama" },
    { path: "/dashboard-admin/pengguna", label: "Manajemen Pengguna" },
    { path: "/dashboard-admin/verifikasi-konselor", label: "Verifikasi Konselor" },
    { path: "/dashboard-admin/jadwal", label: "Manajemen Jadwal" },
    { path: "/dashboard-admin/pemesanan", label: "Pemesanan Konseling" },
    { path: "/dashboard-admin/pembayaran", label: "Pembayaran" },
  ];

  return (
    <motion.div
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-64 h-screen bg-gradient-to-b from-green-600 to-green-800 text-white shadow-xl fixed left-0 top-0 p-6"
    >
      <h1 className="text-2xl font-bold mb-8 drop-shadow-md">Serenity Admin</h1>

      <nav className="space-y-3">
        {menu.map((item) => {
          const active = location.pathname === item.path;

          return (
            <motion.div
              whileHover={{ scale: 1.03, x: 6 }}
              transition={{ type: "spring", stiffness: 200 }}
              key={item.path}
            >
              <Link
                to={item.path}
                className={`block px-3 py-2 rounded-lg font-medium transition 
                  ${
                    active
                      ? "bg-white/20 shadow-md text-white"
                      : "text-gray-200 hover:bg-white/10"
                  }`}
              >
                {item.label}
              </Link>
            </motion.div>
          );
        })}
      </nav>
    </motion.div>
  );
}
