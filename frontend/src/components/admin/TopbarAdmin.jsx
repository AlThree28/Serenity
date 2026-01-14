// src/components/admin/TopbarAdmin.jsx
export default function TopbarAdmin({ adminName }) {
  return (
    <div className="w-full bg-white shadow fixed left-64 top-0 h-16 flex items-center justify-end px-8">
      <span className="text-gray-700 mr-4">Hai, {adminName}</span>
      <button
        onClick={() => { localStorage.clear(); window.location.href = "/"; }}
        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
      >
        Logout
      </button>
    </div>
  );
}
