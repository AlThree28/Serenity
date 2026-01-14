import { useEffect, useState } from "react";

export default function DataKlien() {
  const user = JSON.parse(localStorage.getItem("user"));
  const [klien, setKlien] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH DATA =================
  const fetchKlien = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/konselor/klien/${user.id}`);
      const data = await res.json();
      setKlien(data);
    } catch (err) {
      console.error("Gagal mengambil data klien", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKlien();
  }, []);

  // ================= VERIFIKASI PEMESANAN =================
  const verifikasi = async (id) => {
    const ok = window.confirm("Yakin ingin memverifikasi pemesanan ini?");
    if (!ok) return;

    try {
      const res = await fetch(`http://localhost:4000/api/konselor/pemesanan/${id}`, {
        method: "PUT",
      });

      const result = await res.json();
      alert(result.message || "Pemesanan diverifikasi");
      fetchKlien();
    } catch (err) {
      alert("Gagal memverifikasi pemesanan");
    }
  };

  // ================= BADGE =================
  const badge = (text, color) => (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${color}`}>
      {text}
    </span>
  );

  // ================= RENDER =================
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 pt-24 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-2xl font-bold text-blue-700 mb-6">
          Data Klien Konseling
        </h2>

        {loading ? (
          <p className="text-center text-gray-500">Memuat data...</p>
        ) : klien.length === 0 ? (
          <p className="text-gray-500 text-center">
            Belum ada pemesanan dari klien.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="p-3 text-left">Nama Klien</th>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Waktu</th>
                  <th className="p-3 text-left">Catatan</th>
                  <th className="p-3 text-left">Status Pemesanan</th>
                  <th className="p-3 text-left">Status Pembayaran</th>
                  <th className="p-3 text-left">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {klien.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-blue-50">
                    <td className="p-3 font-medium">{item.nama}</td>
                    <td className="p-3">{item.tanggal}</td>
                    <td className="p-3">{item.waktu}</td>
                    <td className="p-3 text-gray-600">{item.catatan || "-"}</td>

                    {/* STATUS PEMESANAN */}
                    <td className="p-3">
                      {item.status === "Menunggu Verifikasi"
                        ? badge("Menunggu Verifikasi", "bg-yellow-100 text-yellow-700")
                        : badge("Terverifikasi", "bg-green-100 text-green-700")}
                    </td>

                    {/* STATUS PEMBAYARAN */}
                    <td className="p-3">
                      {item.pembayaran === "Sudah"
                        ? badge("Sudah Dibayar", "bg-blue-100 text-blue-700")
                        : badge("Belum Dibayar", "bg-red-100 text-red-700")}
                    </td>

                    {/* AKSI */}
                    <td className="p-3">
                      {item.status === "Menunggu Verifikasi" ? (
                        <button
                          onClick={() => verifikasi(item.id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded-lg text-xs"
                        >
                          Verifikasi
                        </button>
                      ) : (
                        <span className="text-gray-400 text-xs italic">
                          Sudah diverifikasi
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
