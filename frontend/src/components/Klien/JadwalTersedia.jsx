import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function JadwalTersedia() {
  const [jadwal, setJadwal] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:4000/api/jadwal/tersedia")
      .then((res) => res.json())
      .then((data) => {
        setJadwal(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil jadwal:", err);
        setLoading(false);
      });
  }, []);

  const pesanJadwal = (j) => {
    navigate(
      `/dashboard-klien/pemesanan?tanggal=${j.tanggal}&waktu=${j.waktu}&konselor=${j.konselor_name}`
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-12 pt-20">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-xl border pt-6">
        <h2 className="text-3xl font-bold text-center text-blue-700 mb-6">
          Jadwal Konseling Tersedia
        </h2>

        {loading ? (
          <p className="text-center text-gray-600">Memuat jadwal...</p>
        ) : jadwal.length === 0 ? (
          <p className="text-center text-gray-600">Tidak ada jadwal tersedia.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white rounded-xl overflow-hidden shadow-md">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-3 px-4 text-left">Tanggal</th>
                  <th className="py-3 px-4 text-left">Waktu</th>
                  <th className="py-3 px-4 text-left">Konselor</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {jadwal.map((j) => (
                  <tr key={j.id} className="border-b hover:bg-blue-50 transition">
                    <td className="py-3 px-4">{j.tanggal}</td>
                    <td className="py-3 px-4">{j.waktu}</td>
                    <td className="py-3 px-4">{j.konselor_name}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => pesanJadwal(j)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition"
                      >
                        Pesan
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
  );
}

export default JadwalTersedia;
