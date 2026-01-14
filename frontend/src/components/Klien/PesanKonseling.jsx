import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PesanKonseling() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [konselorList, setKonselorList] = useState([]);
  const [form, setForm] = useState({
    konselor: "",
    tanggal: "",
    waktu: "",
    catatan: "",
  });

  useEffect(() => {
    fetch("http://localhost:4000/api/konselor")
      .then(res => res.json())
      .then(setKonselorList);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:4000/api/pemesanan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        name: user.name,
        konselor: form.konselor,
        tanggal: form.tanggal,
        waktu: form.waktu,
        catatan: form.catatan,
      }),
    });

    if (res.ok) {
      alert("✅ Pemesanan berhasil!\nMenunggu verifikasi konselor.");
      navigate("/dashboard-klien");
    } else {
      alert("❌ Gagal menyimpan pemesanan.");
    }
  };

  return (
    // 🔑 pt-24 untuk menghindari tertutup navbar fixed
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 pt-24 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-xl p-8">
        
        <h2 className="text-2xl font-bold text-blue-700 mb-2">
          Pesan Konseling
        </h2>

        <p className="text-gray-600 mb-6 text-sm">
          Silakan isi form di bawah ini. Setelah dikirim, Anda perlu menunggu
          konselor memverifikasi pemesanan sebelum melakukan pembayaran.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Konselor */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Pilih Konselor
            </label>
            <select
              required
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
              onChange={e => setForm({ ...form, konselor: e.target.value })}
            >
              <option value="">-- Pilih Konselor --</option>
              {konselorList.map(k => (
                <option key={k.id} value={k.name}>
                  {k.name} – {k.specialty}
                </option>
              ))}
            </select>
          </div>

          {/* Tanggal */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Tanggal Konseling
            </label>
            <input
              type="date"
              required
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
              onChange={e => setForm({ ...form, tanggal: e.target.value })}
            />
          </div>

          {/* Waktu */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Waktu Konseling
            </label>
            <input
              type="time"
              required
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
              onChange={e => setForm({ ...form, waktu: e.target.value })}
            />
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Catatan (Opsional)
            </label>
            <textarea
              rows="3"
              placeholder="Ceritakan secara singkat keluhan Anda..."
              className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-400 outline-none"
              onChange={e => setForm({ ...form, catatan: e.target.value })}
            />
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm p-3 rounded-lg">
            ⏳ Pemesanan akan berstatus <b>Menunggu Verifikasi</b> hingga konselor
            menyetujuinya.
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
          >
            Kirim Pemesanan
          </button>
        </form>
      </div>
    </div>
  );
}
