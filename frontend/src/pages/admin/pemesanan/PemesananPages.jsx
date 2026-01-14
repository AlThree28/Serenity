import React, { useEffect, useState } from "react";
import SidebarAdmin from "../../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../../components/admin/TopbarAdmin";
import axios from "axios";

export default function PemesananPage() {
  const adminName = JSON.parse(localStorage.getItem("user"))?.name || "Admin";

  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  // GET DATA API
  const fetchPemesanan = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:4000/api/pemesanan");
      setData(res.data);
    } catch (error) {
      console.error("Gagal mengambil data pemesanan:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPemesanan();
  }, []);

  // UPDATE STATUS
  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:4000/api/pemesanan/${id}`, {
        status: newStatus,
      });

      // Refresh data setelah update
      fetchPemesanan();

      // Update detail di panel kanan
      setSelected((prev) => ({ ...prev, status: newStatus }));
    } catch (error) {
      console.error("Gagal update status:", error);
    }
  };

  return (
    <div className="flex">
      <SidebarAdmin />

      <div className="ml-64 w-full">
        <TopbarAdmin adminName={adminName} />

        <div className="p-8 mt-20">
          <h1 className="text-3xl font-bold mb-6">Manajemen Pemesanan Konseling</h1>

          {loading ? (
            <p className="text-gray-500">Memuat data...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* LIST */}
              <div className="col-span-2 bg-white shadow rounded-xl p-6">
                <table className="w-full text-sm border">
                  <thead className="bg-indigo-600 text-white">
                    <tr>
                      <th className="px-3 py-2 text-left">Nama</th>
                      <th className="px-3 py-2 text-left">Konselor</th>
                      <th className="px-3 py-2 text-left">Tanggal</th>
                      <th className="px-3 py-2 text-left">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelected(item)}
                        className="cursor-pointer hover:bg-gray-100 border-b"
                      >
                        <td className="px-3 py-2">{item.name}</td>
                        <td className="px-3 py-2">{item.konselor}</td>
                        <td className="px-3 py-2">{item.tanggal}</td>
                        <td className="px-3 py-2">{item.catatan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* DETAIL */}
              <div className="bg-white shadow rounded-xl p-6">
                <h2 className="text-xl font-bold mb-3">Detail Pemesanan</h2>

                {!selected ? (
                  <p className="text-gray-500">Klik salah satu pemesanan untuk melihat detail.</p>
                ) : (
                  <div className="space-y-3">
                    <p><strong>Nama:</strong> {selected.name}</p>
                    <p><strong>Konselor:</strong> {selected.konselor}</p>
                    <p><strong>Tanggal:</strong> {selected.tanggal}</p>
                    <p><strong>Waktu:</strong> {selected.waktu}</p>
                    <p><strong>Status:</strong> {selected.catatan}</p>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
