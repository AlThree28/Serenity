import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SidebarAdmin from "../../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../../components/admin/TopbarAdmin";
import axios from "axios";

export default function VerifikasiKonselor() {
  const adminName = JSON.parse(localStorage.getItem("user"))?.name || "Admin";

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [rejectModal, setRejectModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "http://localhost:4000/api/admin/konselor/pending"
      );
      if (!res.ok) throw new Error("Gagal mengambil data konselor");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    if (!window.confirm("Verifikasi konselor ini?")) return;

    await fetch(`http://localhost:4000/api/admin/konselor/${id}/verify`, {
      method: "PUT",
    });

    fetchData();
  };

  const handleReject = async () => {
    if (!reason.trim()) return alert("Alasan penolakan wajib diisi");

    await fetch(`http://localhost:4000/api/admin/konselor/${selected.id}/reject`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });

    setRejectModal(false);
    setReason("");
    fetchData();
  };

  return (
    <motion.div className="flex bg-gray-50 min-h-screen">
      <SidebarAdmin />

      <div className="ml-64 w-full">
        <TopbarAdmin adminName={adminName} />

        <div className="p-10 mt-20">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">
            Verifikasi Konselor
          </h1>

          {loading ? (
            <p className="text-gray-500 animate-pulse">Memuat data...</p>
          ) : error ? (
            <div className="bg-red-100 p-4 rounded text-red-700">{error}</div>
          ) : data.length === 0 ? (
            <p className="text-gray-500">Tidak ada konselor pending.</p>
          ) : (
            <div className="overflow-x-auto bg-white rounded-xl shadow border">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Nama</th>
                    <th className="p-3 text-left">Email</th>
                    <th className="p-3 text-left">Dokumen</th>
                    <th className="p-3 text-left">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((k) => (
                    <tr
                      key={k.id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      <td className="p-3">{k.name}</td>
                      <td className="p-3">{k.email}</td>
                      <td className="p-3">
                        {k.document ? (
                          <a
                            href={`http://localhost:4000/uploads/${k.document}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 hover:underline"
                          >
                            Lihat Dokumen
                          </a>
                        ) : (
                          <span className="text-gray-400">
                            Tidak ada dokumen
                          </span>
                        )}
                      </td>
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => handleApprove(k.id)}
                          className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          Terima
                        </button>
                        <button
                          onClick={() => {
                            setSelected(k);
                            setRejectModal(true);
                          }}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Tolak
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ================= MODAL TOLAK ================= */}
      <AnimatePresence>
        {rejectModal && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white p-6 rounded-xl shadow-lg w-96"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <h2 className="text-lg font-semibold mb-4 text-red-600">
                Tolak Konselor
              </h2>

              <p className="text-sm mb-2">
                Alasan penolakan untuk{" "}
                <strong>{selected?.name}</strong>
              </p>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                className="w-full border rounded p-2 mb-4"
                placeholder="Masukkan alasan penolakan..."
              />

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setRejectModal(false)}
                  className="px-3 py-1 border rounded"
                >
                  Batal
                </button>
                <button
                  onClick={handleReject}
                  className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Tolak
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
