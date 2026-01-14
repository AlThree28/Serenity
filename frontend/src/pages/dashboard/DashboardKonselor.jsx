import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react";

export default function DashboardKonselor() {
  const [summary, setSummary] = useState({
    totalJadwal: 0,
    totalKlien: 0,
    sesiHariIni: 0,
  });

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    if (!user) return;

    fetch(`http://localhost:4000/api/konselor/summary/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setSummary({
          totalJadwal: data.totalJadwal || 0,
          totalKlien: data.totalKlien || 0,
          sesiHariIni: data.sesiHariIni || 0,
        });
      })
      .catch((err) =>
        console.error("Gagal mengambil summary:", err)
      );
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 pt-24 p-6">
      <div className="max-w-6xl mx-auto space-y-10">

        {/* ================= WELCOME ================= */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl p-8 flex flex-col md:flex-row items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Dashboard Konselor 👨‍⚕️
            </h1>
            <p className="text-gray-600">
              Kelola jadwal, verifikasi klien, dan pantau sesi konseling
            </p>
          </div>

          <div className="mt-6 md:mt-0 flex gap-3 text-sm">
            <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full font-semibold">
              Verifikasi Klien
            </span>
            →
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
              Konseling
            </span>
          </div>
        </motion.div>

        {/* ================= SUMMARY ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* TOTAL JADWAL */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-500 text-white rounded-2xl flex items-center justify-center">
                <CalendarDays size={28} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Jadwal</p>
                <p className="text-2xl font-bold text-blue-700">
                  {summary.totalJadwal}
                </p>
              </div>
            </div>
          </motion.div>

          {/* TOTAL KLIEN */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 text-white rounded-2xl flex items-center justify-center">
                <Users size={28} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Klien</p>
                <p className="text-2xl font-bold text-green-700">
                  {summary.totalKlien}
                </p>
              </div>
            </div>
          </motion.div>

          {/* SESI HARI INI */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-orange-400 text-white rounded-2xl flex items-center justify-center">
                <Clock size={28} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Sesi Hari Ini</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {summary.sesiHariIni}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ================= MENU ================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/dashboard-konselor/data-klien"
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6 text-center"
          >
            <h3 className="font-semibold text-lg text-blue-600 mb-2">
              Data Klien
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              Verifikasi & lihat data klien konseling.
            </p>
            <div className="flex justify-center items-center gap-2 text-blue-600 font-semibold text-sm group-hover:gap-3 transition-all">
              Buka
              <ArrowRight size={16} />
            </div>
          </Link>

          <Link
            to="/dashboard-konselor/jadwal"
            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition p-6 text-center"
          >
            <h3 className="font-semibold text-lg text-blue-600 mb-2">
              Kelola Jadwal
            </h3>
            <p className="text-gray-500 text-sm mb-4">
              Atur jadwal ketersediaan konseling.
            </p>
            <div className="flex justify-center items-center gap-2 text-blue-600 font-semibold text-sm group-hover:gap-3 transition-all">
              Buka
              <ArrowRight size={16} />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
