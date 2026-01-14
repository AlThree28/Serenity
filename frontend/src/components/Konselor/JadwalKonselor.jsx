import React, { useEffect, useState } from "react";
import { Calendar, Clock, User, Filter, PlusCircle, Edit, Trash2, X } from "lucide-react";

function JadwalKonselor() {
  const [jadwal, setJadwal] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [tanggalFilter, setTanggalFilter] = useState("");

  // state form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formMode, setFormMode] = useState("add"); // add / edit
  const [currentId, setCurrentId] = useState(null);
  const [form, setForm] = useState({
    tanggal: "",
    waktu: "",
    catatan: "",
    status: "tersedia",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return console.warn("User not logged in");
    const user = JSON.parse(storedUser);

    try {
      const res = await fetch("http://localhost:4000/api/jadwal/tersedia");
      const data = await res.json();
      // filter jadwal milik konselor (gunakan id jika tersedia, fallback ke name)
      const my = data.filter(
        (item) =>
          (user.id && item.konselor_id === user.id) ||
          (item.konselor_name && item.konselor_name === user.name)
      );
      setJadwal(my);
      setFiltered(my);
    } catch (err) {
      console.error("Gagal ambil jadwal:", err);
      setJadwal([]);
      setFiltered([]);
    }
  };

  const applyFilter = () => {
    if (!tanggalFilter) return setFiltered(jadwal);
    setFiltered(jadwal.filter((j) => j.tanggal === tanggalFilter));
  };

  const resetFilter = () => {
    setTanggalFilter("");
    setFiltered(jadwal);
  };

  // open modal tambah
  const openAddModal = () => {
    setFormMode("add");
    setCurrentId(null);
    setForm({ tanggal: "", waktu: "", catatan: "", status: "tersedia" });
    setIsModalOpen(true);
  };

  // open modal edit
  const openEditModal = (item) => {
    setFormMode("edit");
    setCurrentId(item.id);
    setForm({
      tanggal: item.tanggal || "",
      waktu: item.waktu || "",
      catatan: "", // catatan bukan bagian dari jadwal table
      status: item.status || "tersedia",
    });
    setIsModalOpen(true);
  };

  // simpan data (tambah/edit)
  const handleSubmit = async () => {
    // ambil user
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("Silakan login terlebih dahulu.");
      return;
    }
    const user = JSON.parse(storedUser);

    if (!form.tanggal || !form.waktu) {
      alert("Tanggal dan waktu wajib diisi!");
      return;
    }

    // cek kemungkinan duplikasi slot sederhana (sama tanggal & waktu)
    const conflict = jadwal.find((j) => j.tanggal === form.tanggal && j.waktu === form.waktu && (formMode === "add" || j.id !== currentId));
    if (conflict) {
      if (!window.confirm("Sudah ada slot dengan tanggal & waktu yang sama. Tetap simpan?")) {
        return;
      }
    }

    try {
      if (formMode === "add") {
        const payload = {
          konselor_id: user.id || null,
          konselor_name: user.name || "",
          tanggal: form.tanggal,
          waktu: form.waktu,
        };

        const res = await fetch("http://localhost:4000/api/jadwal/tersedia", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Gagal tambah jadwal");
      } else {
        // edit
        const payload = {
          tanggal: form.tanggal,
          waktu: form.waktu,
          status: form.status || "tersedia",
        };
        const res = await fetch(`http://localhost:4000/api/jadwal/tersedia/${currentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Gagal update jadwal");
      }

      setIsModalOpen(false);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menyimpan jadwal.");
    }
  };

  // hapus data
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus jadwal ini?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/jadwal/tersedia/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus");
      await fetchData();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus jadwal.");
    }
  };

  return (
    <div className="min-h-screen p-10 bg-gradient-to-br from-blue-50 to-blue-100 pt-28">
      <div className="flex justify-between items-center mb-6 px-3 pt-2">
        <h2 className="text-3xl font-bold text-blue-700 flex gap-2 items-center">
          <Calendar /> Jadwal Konselor
        </h2>

        <button
          onClick={openAddModal}
          className="flex gap-2 items-center bg-blue-600 text-white px-4 py-2 rounded-xl shadow hover:bg-blue-700"
        >
          <PlusCircle /> Tambah Jadwal
        </button>
      </div>

      {/* FILTER */}
      <div className="bg-white p-5 rounded-xl shadow-md border mb-5 flex items-center gap-3">
        <Filter className="text-blue-600" />
        <input
          type="date"
          value={tanggalFilter}
          onChange={(e) => setTanggalFilter(e.target.value)}
          className="border p-2 rounded-lg"
        />
        <button onClick={applyFilter} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Terapkan Filter
        </button>
        <button onClick={resetFilter} className="ml-2 border px-3 py-2 rounded-lg">Reset</button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-xl shadow-lg border">
          <thead className="bg-blue-200">
            <tr>
              <th className="p-3 border">Konselor</th>
              <th className="p-3 border">Tanggal</th>
              <th className="p-3 border">Waktu</th>
              <th className="p-3 border">Status</th>
              <th className="p-3 border text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-6 text-gray-500">Tidak ada jadwal ditemukan</td>
              </tr>
            ) : (
              filtered.map((j) => (
                <tr key={j.id} className="hover:bg-blue-50 transition">
                  <td className="p-3 border flex gap-2 items-center"><User /> {j.konselor_name}</td>
                  <td className="p-3 border">{j.tanggal}</td>
                  <td className="p-3 border flex gap-2 items-center"><Clock /> {j.waktu}</td>
                  <td className="p-3 border">{j.status}</td>

                  {/* ACTION BUTTONS */}
                  <td className="p-3 border text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button onClick={() => openEditModal(j)} className="text-blue-600 hover:text-blue-800"><Edit /></button>
                      <button onClick={() => handleDelete(j.id)} className="text-red-600 hover:text-red-800"><Trash2 /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white w-full max-w-lg p-6 rounded-xl shadow-xl border">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-blue-700">{formMode === "add" ? "Tambah Jadwal" : "Edit Jadwal"}</h3>
              <button onClick={() => setIsModalOpen(false)}><X className="text-gray-600 hover:text-black" /></button>
            </div>

            <div className="space-y-4">
              {/* Konselor ditampilkan (readonly) */}
              <div>
                <label className="font-semibold">Konselor</label>
                <input type="text" className="w-full border p-2 rounded-lg mt-1" value={localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")).name : ""} readOnly />
              </div>

              <div>
                <label className="font-semibold">Tanggal</label>
                <input type="date" className="w-full border p-2 rounded-lg mt-1" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} />
              </div>

              <div>
                <label className="font-semibold">Waktu</label>
                <input type="time" className="w-full border p-2 rounded-lg mt-1" value={form.waktu} onChange={(e) => setForm({ ...form, waktu: e.target.value })} />
              </div>

              <div>
                <label className="font-semibold">Catatan (opsional)</label>
                <textarea className="w-full border p-2 rounded-lg mt-1" rows="3" value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })}></textarea>
                <p className="text-sm text-gray-500 mt-1">Catatan tidak tersimpan ke tabel jadwal; gunakan untuk referensi internal.</p>
              </div>

              <button onClick={handleSubmit} className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700">
                {formMode === "add" ? "Simpan Jadwal" : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JadwalKonselor;
