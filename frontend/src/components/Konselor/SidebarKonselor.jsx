// components/SidebarKonselor.jsx
import { Link } from "react-router-dom";

export default function SidebarKonselor() {
  return (
    <div className="w-64 h-screen bg-blue-900 text-white flex flex-col">
      <h2 className="text-center text-xl font-bold py-6 border-b border-blue-700">
        Konselor Dashboard
      </h2>
      <nav className="flex-1 px-4 space-y-3 mt-4">
        <Link to="/konselor/data-klien" className="block py-2 px-3 rounded hover:bg-blue-800">
          📋 Data Klien
        </Link>
        <Link to="/konselor/jadwal" className="block py-2 px-3 rounded hover:bg-blue-800">
          🗓 Jadwal Konselor
        </Link>
      </nav>
    </div>
  );
}
