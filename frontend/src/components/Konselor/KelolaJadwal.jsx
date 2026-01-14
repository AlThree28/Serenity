import React, { useEffect, useState } from "react";
import { CalendarPlus, Trash, Edit, Save } from "lucide-react";

function KelolaJadwal() {
  const [jadwal, setJadwal] = useState([]);
  const [form, setForm] = useState({ tanggal: "", waktu: "" });
  const [editId, setEditId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const konselorName = user.name;
  const konselorId = user.id;

  // ======================= LOAD DATA =======================
  const loadData = () => {
    fetch(`http://localhost:4000/api/konselor/${konselorId}/jadwal`)
      .then((res) => res.json())
      .then((data) => {
        console.log("DATA JADWAL:", data); // debug
        setJadwal(data);
      })
      .catch((err) => console.error("ERROR LOAD:", err));
  };

  useEffect(() => {
    loadData();
  }, []);

  // ======================= ADD =======================
  const handleAdd = async (e) => {
    e.preventDefault();

    const payload = {
      konselor_id: konselorId,
      konselor: konselorName,
      tanggal: form.tanggal,
      waktu: form.waktu,
    };

    await fetch("http://localhost:4000/api/konselor/jadwal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setForm({ tanggal: "", waktu: "" });
    loadData();
  };

  // ======================= DELETE =======================
  const handleDelete = async (id) => {
    await fetch(`http://localhost:4000/api/konselor/jadwal/${id}`, {
      method: "DELETE",
    });

    loadData();
  };

  // ======================= EDIT =======================
  const handleEdit = (j) => {
    setEditId(j.id);
    setForm({ tanggal: j.tanggal, waktu: j.waktu });
  };

  const handleSaveEdit = async () => {
    await fetch(`http://localhost:4000/api/konselor/jadwal/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tanggal: form.tanggal,
        waktu: form.waktu,
      }),
    });

    setEditId(null);
    setForm({ tanggal: "", waktu: "" });
    loadData();
  };

  // ======================= UI =======================
  return (
    <div className="min-h-screen p-10 bg-gradient-to-br from-blue-50 to-blue-100">
      <h2 className="text-3xl font-bold text-blue-700 mb-8 flex gap-2 items-center">
        <CalendarPlus /> Kelola Jadwal Konselor
      </h2>

      {/* FORM */}
      <div className="bg-white p-6 rounded-xl shadow-md border max-w-md mb-8">
        <h3 className="font-bold text-blue-600 mb-4">
          {editId ? "Edit Jadwal" : "Tambah Jadwal Baru"}
        </h3>

        <form onSubmit={handleAdd} className="space-y-4">
          <input
            type="date"
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            className="w-full border p-2 rounded-lg"
            required
          />
          <input
            type="time"
            value={form.waktu}
            onChange={(e) => setForm({ ...form, waktu: e.target.value })}
            className="w-full border p-2 rounded-lg"
            required
          />

          {editId ? (
            <button
              type="button"
              onClick={handleSaveEdit}
              className="w-full bg-green-600 text-white p-2 rounded-lg flex justify-center items-center gap-2"
            >
              <Save /> Simpan Perubahan
            </button>
          ) : (
            <button
              type="submit"
              className="w-full bg-blue-600 text-white p-2 rounded-lg"
            >
              Tambah Jadwal
            </button>
          )}
        </form>
      </div>

      {/* LIST JADWAL */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jadwal.map((j) => (
          <div
            key={j.id}
            className="bg-white p-6 rounded-xl shadow-lg border flex justify-between items-center"
          >
            <div>
              <p className="text-lg font-semibold">{j.tanggal}</p>
              <p className="text-gray-600">{j.waktu}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleEdit(j)}
                className="text-yellow-600 hover:text-yellow-800"
              >
                <Edit size={24} />
              </button>

              <button
                onClick={() => handleDelete(j.id)}
                className="text-red-600 hover:text-red-800"
              >
                <Trash size={24} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {jadwal.length === 0 && (
        <p className="text-center text-gray-500 mt-10">
          Belum ada jadwal. Tambahkan jadwal baru.
        </p>
      )}
    </div>
  );
}

export default KelolaJadwal;
