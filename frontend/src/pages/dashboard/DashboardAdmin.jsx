// src/pages/dashboard/DashboardAdmin.jsx
import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import SidebarAdmin from "../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../components/admin/TopbarAdmin";
import StatCard from "../../components/admin/StatCard";

export default function DashboardAdmin() {
  const adminName = JSON.parse(localStorage.getItem("user"))?.name || "Admin";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [totals, setTotals] = useState({
    users: 0,
    konselor: 0,
    pemesanan: 0,
    pembayaran: 0,
  });

  const [recentPemesanan, setRecentPemesanan] = useState([]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [usersRes, konselorRes, pemesananRes, pembayaranRes] =
        await Promise.all([
          fetch("http://localhost:4000/api/admin/users"),
          fetch("http://localhost:4000/api/konselor"),
          fetch("http://localhost:4000/api/pemesanan"),
          fetch("http://localhost:4000/api/pembayaran"),
        ]);

      if (!usersRes.ok) throw new Error("Gagal mengambil data users");
      if (!konselorRes.ok) throw new Error("Gagal mengambil data konselor");
      if (!pemesananRes.ok) throw new Error("Gagal mengambil data pemesanan");
      if (!pembayaranRes.ok)
        throw new Error("Gagal mengambil data pembayaran");

      const [users, konselor, pemesanan, pembayaran] = await Promise.all([
        usersRes.json(),
        konselorRes.json(),
        pemesananRes.json(),
        pembayaranRes.json(),
      ]);

      setTotals({
        users: Array.isArray(users) ? users.length : 0,
        konselor: Array.isArray(konselor) ? konselor.length : 0,
        pemesanan: Array.isArray(pemesanan) ? pemesanan.length : 0,
        pembayaran: Array.isArray(pembayaran) ? pembayaran.length : 0,
      });

      const sorted = (pemesanan || [])
        .slice()
        .sort((a, b) => {
          const ta = a.created_at
            ? new Date(a.created_at).getTime()
            : a.id || 0;
          const tb = b.created_at
            ? new Date(b.created_at).getTime()
            : b.id || 0;
          return tb - ta;
        });

      setRecentPemesanan(sorted.slice(0, 5));
    } catch (err) {
      console.error("Error fetch dashboard data:", err);
      setError(err.message || "Terjadi kesalahan saat mengambil data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <motion.div
      className="flex bg-gray-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <SidebarAdmin />

      <div className="ml-64 w-full min-h-screen">
        <TopbarAdmin adminName={adminName} />

        <motion.div
          className="p-10 mt-20"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            Dashboard Admin
          </h1>

          {/* ======================== LOADING ======================== */}
          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-24 rounded-xl bg-gray-200 shadow"
                  />
                ))}
              </div>
              <div className="h-48 bg-gray-200 rounded-xl shadow mt-6" />
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-300 text-red-700 p-4 rounded-lg shadow-md">
              <p className="font-semibold">Terjadi kesalahan:</p>
              <p>{error}</p>
              <button
                onClick={fetchAll}
                className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Coba lagi
              </button>
            </div>
          ) : (
            <>
              {/* ======================== STATISTIK ======================== */}
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { staggerChildren: 0.1 },
                  },
                }}
              >
                {[
                  { label: "Total Pengguna", value: totals.users },
                  { label: "Total Konselor", value: totals.konselor },
                  { label: "Total Pemesanan", value: totals.pemesanan },
                  { label: "Total Pembayaran", value: totals.pembayaran },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 },
                    }}
                    whileHover={{
                      scale: 1.03,
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    }}
                    transition={{ type: "spring", stiffness: 120 }}
                  >
                    <StatCard label={item.label} value={item.value} />
                  </motion.div>
                ))}
              </motion.div>

              {/* ======================== TABEL RINGKASAN ======================== */}
              <motion.div
                className="mt-12 bg-white p-6 rounded-xl shadow-md border border-gray-100"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-800">
                    Ringkasan Pemesanan Terbaru
                  </h2>
                  <button
                    onClick={fetchAll}
                    className="text-sm px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition"
                  >
                    Refresh
                  </button>
                </div>

                {recentPemesanan.length === 0 ? (
                  <p className="text-gray-500">Belum ada pemesanan.</p>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 text-gray-700">
                        <th className="border-b p-3">Nama Klien</th>
                        <th className="border-b p-3">Konselor</th>
                        <th className="border-b p-3">Tanggal</th>
                        <th className="border-b p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPemesanan.map((row, i) => (
                        <motion.tr
                          key={row.id || i}
                          className="hover:bg-gray-50 transition cursor-pointer"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.05 }}
                          whileHover={{
                            backgroundColor: "#f7f7ff",
                            scale: 1.01,
                          }}
                        >
                          <td className="p-3 border-b">
                            {row.name || row.nama || "—"}
                          </td>
                          <td className="p-3 border-b">
                            {row.konselor || "—"}
                          </td>
                          <td className="p-3 border-b">
                            {row.tanggal || "—"}
                          </td>
                          <td className="p-3 border-b">
                            <span className="text-purple-700 font-semibold">
                              {row.status || "-"}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </motion.div>
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
