// src/components/admin/DeleteUserModal.jsx
export default function DeleteUserModal({ user, setOpen, setUsers }) {
  const handleDelete = () => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl shadow w-96 animate-scaleIn">
        <h2 className="text-xl font-bold mb-4">Hapus Pengguna?</h2>
        <p className="text-gray-600 mb-6">
          Apakah Anda yakin ingin menghapus <b>{user.name}</b>?
        </p>

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setOpen(false)}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
