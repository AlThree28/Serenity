// src/components/admin/StatCard.jsx
export default function StatCard({ label, value }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition cursor-pointer">
      <p className="text-gray-600">{label}</p>
      <h2 className="text-3xl font-bold text-purple-700 mt-2">{value}</h2>
    </div>
  );
}
