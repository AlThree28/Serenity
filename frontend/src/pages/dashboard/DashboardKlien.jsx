import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CreditCard,
  ClipboardList,
  ArrowRight
} from "lucide-react";

export default function DashboardKlien() {
  const navigate = useNavigate();

  const menus = [
    {
      title: "Jadwal Konseling",
      description: "Lihat jadwal konseling kamu dengan konselor.",
      icon: <CalendarDays size={32} />,
      path: "/dashboard-klien/jadwal",
      color: "from-blue-500 to-indigo-500",
    },
    {
      title: "Pemesanan Konseling",
      description: "Pesan sesi konseling baru sesuai kebutuhanmu.",
      icon: <ClipboardList size={32} />,
      path: "/jadwal-tersedia",
      color: "from-green-500 to-emerald-500",
    },
    {
      title: "Pembayaran",
      description: "Upload dan cek status pembayaran konseling.",
      icon: <CreditCard size={32} />,
      path: "/dashboard-klien/pembayaran",
      color: "from-purple-500 to-fuchsia-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 pt-24 p-6">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* ================= WELCOME CARD ================= */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 flex flex-col md:flex-row items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Selamat Datang 👋
            </h1>
            <p className="text-gray-600">
              Kelola jadwal, pemesanan, dan pembayaran konseling kamu di Serenity
            </p>
          </div>

          <div className="mt-6 md:mt-0 flex items-center gap-4 text-sm">
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-semibold">
              Pesan
            </span>
            →
            <span className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-full font-semibold">
              Verifikasi
            </span>
            →
            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full font-semibold">
              Bayar
            </span>
            →
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
              Konseling
            </span>
          </div>
        </motion.div>

        {/* ================= MENU ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {menus.map((menu, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              onClick={() => navigate(menu.path)}
              className="cursor-pointer bg-white rounded-2xl shadow-lg hover:shadow-2xl transition overflow-hidden group"
            >
              <div
                className={`h-2 bg-gradient-to-r ${menu.color}`}
              />

              <div className="p-6 flex flex-col items-center text-center">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${menu.color}
                  flex items-center justify-center text-white mb-4`}
                >
                  {menu.icon}
                </div>

                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {menu.title}
                </h2>

                <p className="text-gray-600 text-sm mb-4">
                  {menu.description}
                </p>

                <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm group-hover:gap-3 transition-all">
                  Buka
                  <ArrowRight size={16} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
