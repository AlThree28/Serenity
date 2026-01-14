import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Banknote, Wallet } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function PembayaranKlien() {
  const [bukti, setBukti] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusPembayaran, setStatusPembayaran] = useState("Belum Dibayar");

  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);
  const pemesanan_id = query.get("pemesanan_id");

  const user = JSON.parse(localStorage.getItem("user"));
  const user_id = user?.id;

  const hargaLayanan = 50000;

  /* =======================
     VALIDASI AKSES
  ========================*/
  useEffect(() => {
    if (!pemesanan_id || !user_id) {
      navigate("/dashboard-klien");
      return;
    }

    fetch(`http://localhost:4000/api/pemesanan/${pemesanan_id}`)
      .then(res => res.json())
      .then(data => {
        if (data.user_id !== user_id) {
          navigate("/dashboard-klien");
          return;
        }

        if (data.status !== "Terverifikasi") {
          alert("Pemesanan belum diverifikasi konselor");
          navigate("/dashboard-klien");
          return;
        }

        setStatusPembayaran(data.pembayaran || "Belum Dibayar");
      })
      .catch(() => {
        alert("Gagal memuat data pemesanan");
        navigate("/dashboard-klien");
      });
  }, []);

  /* =======================
     SUBMIT PEMBAYARAN
  ========================*/
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bukti) {
      alert("Silakan upload bukti pembayaran");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("user_id", user_id);
    formData.append("pemesanan_id", pemesanan_id);
    formData.append("bukti", bukti);

    try {
      const res = await fetch("http://localhost:4000/api/pembayaran", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result.message || "Gagal upload pembayaran");
        return;
      }

      alert("✅ Bukti pembayaran berhasil dikirim");
      navigate("/dashboard-klien"); // ⬅️ LANGSUNG KE DASHBOARD
    } catch {
      alert("Terjadi kesalahan server");
    } finally {
      setLoading(false);
    }
  };

  /* =======================
     UI
  ========================*/
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 pt-24 p-6 flex justify-center">
      <div className="w-full max-w-xl space-y-6">

        {/* TITLE */}
        <motion.h2
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gray-800 flex items-center gap-3 justify-center"
        >
          <CreditCard className="text-blue-700" />
          Pembayaran Konseling
        </motion.h2>

        {/* INFO BIAYA */}
        <div className="bg-white rounded-2xl shadow p-6">
          <p className="text-sm text-gray-500">Total Pembayaran</p>
          <p className="text-3xl font-bold text-green-600">
            Rp {hargaLayanan.toLocaleString("id-ID")}
          </p>

          <p className="mt-2 text-sm text-gray-600">
            ID Pemesanan:
            <span className="ml-2 font-semibold text-blue-700">
              {pemesanan_id}
            </span>
          </p>
        </div>

        {/* METODE PEMBAYARAN */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="font-semibold mb-4 text-gray-700">
            Metode Pembayaran
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 border rounded-xl p-3">
              <Banknote className="text-blue-600" />
              <div>
                <p className="font-semibold">BCA</p>
                <p className="text-xs text-gray-500">1234567890</p>
              </div>
            </div>

            <div className="flex items-center gap-3 border rounded-xl p-3">
              <Banknote className="text-green-600" />
              <div>
                <p className="font-semibold">Mandiri</p>
                <p className="text-xs text-gray-500">0987654321</p>
              </div>
            </div>

            <div className="flex items-center gap-3 border rounded-xl p-3">
              <Wallet className="text-purple-600" />
              <p className="font-semibold">DANA</p>
            </div>

            <div className="flex items-center gap-3 border rounded-xl p-3">
              <Wallet className="text-indigo-600" />
              <p className="font-semibold">OVO</p>
            </div>
          </div>
        </div>

        {/* FORM UPLOAD */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow p-6 space-y-4"
        >
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              Upload Bukti Pembayaran
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBukti(e.target.files[0])}
              className="mt-2 w-full border rounded-lg p-2"
            />
          </label>

          {bukti && (
            <p className="text-xs text-gray-500">
              File dipilih: <b>{bukti.name}</b>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-xl text-white font-semibold transition
              ${loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90"}`}
          >
            {loading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
          </button>

          <p className="text-center text-sm font-medium">
            Status:
            <span className="ml-2 text-red-600">{statusPembayaran}</span>
          </p>
        </form>
      </div>
    </div>
  );
}
