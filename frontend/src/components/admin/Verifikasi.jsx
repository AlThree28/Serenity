import React, { useEffect, useState } from "react";

function Verifikasi() {
  const [pembayaranList, setPembayaranList] = useState([]);

  // Ambil data pembayaran dari backend
  useEffect(() => {
    const fetchPembayaran = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/pembayaran");
        const data = await res.json();
        setPembayaranList(data);
      } catch (err) {
        console.error("Gagal memuat data pembayaran:", err);
      }
    };
    fetchPembayaran();
  }, []);

  // Fungsi untuk memverifikasi pembayaran
  const handleVerifikasi = async (id) => {
    try {
      const res = await fetch(`http://localhost:4000/api/pembayaran/${id}/verifikasi`, {
        method: "PUT",
      });
      const data = await res.json();

      alert(data.message);

      // Update status di frontend tanpa reload
      setPembayaranList((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, status: "Terverifikasi" } : p
        )
      );
    } catch (err) {
      console.error("Gagal memverifikasi pembayaran:", err);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Verifikasi Pembayaran</h2>
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr className="bg-indigo-100">
            <th className="border border-gray-300 p-2">No</th>
            <th className="border border-gray-300 p-2">Nama Klien</th>
            <th className="border border-gray-300 p-2">Jadwal</th>
            <th className="border border-gray-300 p-2">Bukti Pembayaran</th>
            <th className="border border-gray-300 p-2">Status</th>
            <th className="border border-gray-300 p-2">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {pembayaranList.length > 0 ? (
            pembayaranList.map((p, index) => (
              <tr key={p.id}>
                <td className="border border-gray-300 p-2 text-center">{index + 1}</td>
                <td className="border border-gray-300 p-2">{p.nama_klien}</td>
                <td className="border border-gray-300 p-2">{p.jadwal}</td>
                <td className="border border-gray-300 p-2 text-center">
                  {p.bukti ? (
                    <a
                      href={`http://localhost:4000/uploads/${p.bukti}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline"
                    >
                      Lihat Bukti
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td
                  className={`border border-gray-300 p-2 font-semibold ${
                    p.status === "Terverifikasi" ? "text-green-600" : "text-yellow-600"
                  }`}
                >
                  {p.status}
                </td>
                <td className="border border-gray-300 p-2 text-center">
                  {p.status !== "Terverifikasi" && (
                    <button
                      onClick={() => handleVerifikasi(p.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Verifikasi
                    </button>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="text-center p-4 text-gray-500">
                Tidak ada data pembayaran.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Verifikasi;
