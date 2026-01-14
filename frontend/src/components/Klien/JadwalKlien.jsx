import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JadwalKlien() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [jadwal, setJadwal] = useState([]);

  useEffect(() => {
    if (!user) return;

    fetch("http://localhost:4000/api/pemesanan")
      .then(res => {
        if (!res.ok) throw new Error("Gagal fetch");
        return res.json();
      })
      .then(data => {
        const filtered = data.filter(j => j.user_id === user.id);
        setJadwal(filtered);
      })
      .catch(err => {
        console.error(err);
        alert("Gagal memuat jadwal");
      });
  }, []);

  const statusBadge = (text, type) => {
    const styles = {
      wait: "bg-yellow-100 text-yellow-700",
      ok: "bg-green-100 text-green-700",
      paid: "bg-blue-100 text-blue-700",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles[type]}`}>
        {text}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 pt-24 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-6">

        <h2 className="text-2xl font-bold text-blue-700 mb-6">
          Jadwal Konseling Saya
        </h2>

        {jadwal.length === 0 ? (
          <p className="text-gray-500 text-center">
            Anda belum memiliki pemesanan konseling.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="p-3 text-left">Tanggal</th>
                  <th className="p-3 text-left">Waktu</th>
                  <th className="p-3 text-left">Konselor</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Pembayaran</th>
                  <th className="p-3 text-left">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {jadwal.map(item => (
                  <tr key={item.id} className="border-b hover:bg-blue-50">
                    <td className="p-3">{item.tanggal}</td>
                    <td className="p-3">{item.waktu}</td>
                    <td className="p-3 font-medium">{item.konselor}</td>

                    <td className="p-3">
                      {item.status === "Menunggu Verifikasi"
                        ? statusBadge("Menunggu", "wait")
                        : statusBadge("Terverifikasi", "ok")}
                    </td>

                    <td className="p-3">
                      {item.pembayaran === "Sudah"
                        ? statusBadge("Sudah Dibayar", "paid")
                        : statusBadge("Belum Dibayar", "wait")}
                    </td>

                    {/* AKSI */}
                    <td className="p-3">
                      {item.status === "Terverifikasi" && item.pembayaran !== "Sudah" ? (
                        <button
                          onClick={() =>
                            navigate(`/dashboard-klien/pembayaran?pemesanan_id=${item.id}`)
                          }
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded-lg text-xs"
                        >
                          Bayar
                        </button>
                      ) : item.pembayaran === "Sudah" ? (
                        <span className="text-gray-400 text-xs italic">
                          Menunggu verifikasi admin
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs italic">
                          Menunggu konselor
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
