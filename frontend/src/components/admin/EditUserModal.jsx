// src/components/admin/EditUserModal.jsx
import { useState } from "react";

export default function EditUserModal({ user, setOpen, setUsers }) {
  const [form, setForm] = useState({ ...user });

  const handleSave = () => {
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? form : u))
    );
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl shadow w-96 animate-scaleIn">
        <h2 className="text-xl font-bold mb-4">Edit Pengguna</h2>

        <label className="block mb-2 text-gray-600">Nama</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-2 rounded mb-3"
        />

        <label className="block mb-2 text-gray-600">Email</label>
        <input
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border p-2 rounded mb-3"
        />

        <label className="block mb-2 text-gray-600">Role</label>
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="w-full border p-2 rounded mb-4"
        >
          <option>Admin</option>
          <option>Konselor</option>
          <option>Klien</option>
        </select>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setOpen(false)}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
