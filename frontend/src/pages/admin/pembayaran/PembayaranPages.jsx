import React, { useEffect, useState } from "react";
import SidebarAdmin from "../../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../../components/admin/TopbarAdmin";
import axios from "axios";

export default function PembayaranPage() {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================= FETCH PEMBAYARAN (ADMIN) =================
  const fetchPembayaran = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/admin/pembayaran");
      setData(res.data);
    } catch (err) {
      console.error("Error ambil pembayaran:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPembayaran();
  }, []);

  // ================= UPDATE STATUS PEMBAYARAN =================
  const verifikasiPembayaran = async (id) => {
    try {
      await axios.put(`http://localhost:4000/api/admin/pembayaran/${id}`);
      fetchPembayaran();
      setSelected(null);
    } catch (err) {
      console.error("Gagal verifikasi pembayaran:", err);
    }
  };

  return (
    <div className="flex w-full h-screen bg-gray-100 overflow-hidden">
      <SidebarAdmin />

      <div className="flex flex-col flex-1 ml-[260px]">
        <TopbarAdmin />

        <div className="p-8 overflow-y-auto h-full">
          <h1 className="text-3xl font-semibold text-gray-800 mb-6">
            Manajemen Pembayaran
          </h1>

          <div className="bg-white shadow-md rounded-xl p-6">
            {loading ? (
              <div className="text-center py-6 text-gray-500">
                Memuat data pembayaran...
              </div>
            ) : data.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                Belum ada pembayaran.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left">ID</th>
                      <th className="px-4 py-3 text-left">User ID</th>
                      <th className="px-4 py-3 text-left">Tanggal</th>
                      <th className="px-4 py-3 text-left">Bukti</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3">{p.id}</td>
                        <td className="px-4 py-3">{p.user_id}</td>
                        <td className="px-4 py-3">
                          {p.created_at
                            ? new Date(p.created_at).toLocaleDateString("id-ID")
                            : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelected(p)}
                            className="text-blue-600 hover:text-blue-800 underline"
                          >
                            Lihat Bukti
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 text-sm font-semibold rounded-full
                              ${
                                p.status === "Terverifikasi"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => setSelected(p)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                          >
                            Review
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
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white w-96 rounded-xl shadow-lg p-6 animate-fadeIn">
            <h2 className="text-xl font-semibold mb-3">Detail Pembayaran</h2>

            <p className="text-sm text-gray-600 mb-2">
              <strong>User ID:</strong> {selected.user_id}
            </p>

            <img
              src={`http://localhost:4000/uploads/${selected.bukti}`}
              alt="Bukti Pembayaran"
              className="w-full rounded-lg border mb-4"
            />

            <div className="flex justify-between mt-4">
              {selected.status === "Menunggu Verifikasi Admin" && (
                <>
                  <button
                    onClick={() => verifikasiPembayaran(selected.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Verifikasi
                  </button>
                </>
              )}

              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn .25s ease-out;
        }
      `}</style>
    </div>
  );
}
