// src/pages/admin/jadwal/ScheduleManagement.jsx
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import SidebarAdmin from "../../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../../components/admin/TopbarAdmin";

export default function ScheduleManagement() {
  const adminName = JSON.parse(localStorage.getItem("user"))?.name || "Admin";

  const [activeTab, setActiveTab] = useState("pemesanan");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [pemesanan, setPemesanan] = useState([]);
  const [jadwalKonselor, setJadwalKonselor] = useState([]);
  const [jadwalTersedia, setJadwalTersedia] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishForm, setPublishForm] = useState({
    konselor_id: "",
    konselor_name: "",
    tanggal: "",
    waktu: "",
  });

  const API_BASE = "http://localhost:4000";

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, jkRes, jtRes] = await Promise.all([
        axios.get(`${API_BASE}/api/pemesanan`),
        axios.get(`${API_BASE}/api/jadwal_konselor`),
        axios.get(`${API_BASE}/api/jadwal/tersedia`),
      ]);

      setPemesanan(Array.isArray(pRes.data) ? pRes.data : []);
      setJadwalKonselor(Array.isArray(jkRes.data) ? jkRes.data : []);
      setJadwalTersedia(Array.isArray(jtRes.data) ? jtRes.data : []);
    } catch (err) {
      setError(err?.message || "Gagal mengambil data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handlePublish = async (e) => {
    e.preventDefault();
    const { konselor_id, konselor_name, tanggal, waktu } = publishForm;
    if (!konselor_id || !konselor_name || !tanggal || !waktu) {
      alert("Lengkapi semua field!");
      return;
    }
    try {
      await axios.post(`${API_BASE}/api/jadwal/tersedia`, publishForm);
      await fetchAll();
      setShowPublishModal(false);
      setPublishForm({ konselor_id: "", konselor_name: "", tanggal: "", waktu: "" });
    } catch {
      alert("Gagal publish jadwal.");
    }
  };

  const openDetail = (item, type) => {
    setSelectedItem({ ...item, __type: type });
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <SidebarAdmin />

      <div className="ml-64 w-full">
        <TopbarAdmin adminName={adminName} />

        <div className="p-8 mt-20">

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold mb-6"
          >
            Manajemen Jadwal (Admin)
          </motion.h1>

          {/* Tabs */}
          <div className="flex gap-3 mb-6">
            {[
              { id: "pemesanan", label: "Pemesanan" },
              { id: "jadwal_konselor", label: "Jadwal Konselor" },
              { id: "jadwal_tersedia", label: "Jadwal Tersedia" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  modern-tab-btn
                  ${activeTab === tab.id ? "active" : "modern-tab-btn-outline"}
                `}
              >
                {tab.label}
              </button>
            ))}

            {/* Publish Button */}
            <button
              onClick={() => setShowPublishModal(true)}
              className="modern-tab-btn modern-green"
            >
              + Publish Jadwal
            </button>

            {/* Refresh */}
            <button
              onClick={fetchAll}
              className="modern-tab-btn modern-blue"
            >
              Refresh
            </button>

          </div>

          {/* Loading */}
          {loading ? (
            <div className="animate-pulse">
              <div className="h-24 bg-white rounded-xl shadow mb-4"></div>
              <div className="h-72 bg-white rounded-xl shadow"></div>
            </div>
          ) : error ? (
            <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl">
              {error}
            </div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                {/* --------- PEMESANAN ---------- */}
                {activeTab === "pemesanan" && (
                  <motion.div
                    key="pemesanan"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white rounded-xl shadow p-4"
                  >
                    <h2 className="font-semibold mb-3">Daftar Pemesanan</h2>

                    {pemesanan.length === 0 ? (
                      <p className="text-gray-500">Belum ada pemesanan.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="p-2 text-left">Klien</th>
                              <th className="p-2 text-left">Konselor</th>
                              <th className="p-2 text-center">Tanggal</th>
                              <th className="p-2 text-center">Waktu</th>
                              <th className="p-2 text-center">Aksi</th>
                            </tr>
                          </thead>
                          <tbody>
                            {pemesanan.map((p) => (
                              <tr key={p.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{p.name || p.nama}</td>
                                <td className="p-2">{p.konselor}</td>
                                <td className="p-2 text-center">{p.tanggal}</td>
                                <td className="p-2 text-center">{p.waktu}</td>
                                <td className="p-2 text-center">
                                  <button
                                    onClick={() => openDetail(p, "pemesanan")}
                                    className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                                  >
                                    Detail
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* --------- JADWAL KONSELOR -------- */}
                {activeTab === "jadwal_konselor" && (
                  <motion.div
                    key="jadwal_konselor"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white rounded-xl shadow p-4"
                  >
                    <h2 className="font-semibold mb-3">Jadwal Konselor</h2>

                    {jadwalKonselor.length === 0 ? (
                      <p className="text-gray-500">Belum ada jadwal konselor.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="p-2 text-left">Konselor</th>
                              <th className="p-2 text-center">Tanggal</th>
                              <th className="p-2 text-center">Waktu</th>
                              <th className="p-2 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {jadwalKonselor.map((j) => (
                              <tr key={j.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{j.konselor}</td>
                                <td className="p-2 text-center">{j.tanggal}</td>
                                <td className="p-2 text-center">{j.waktu}</td>
                                <td className="p-2 text-center">{j.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* --------- JADWAL TERSEDIA -------- */}
                {activeTab === "jadwal_tersedia" && (
                  <motion.div
                    key="jadwal_tersedia"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white rounded-xl shadow p-4"
                  >
                    <h2 className="font-semibold mb-3">Jadwal Tersedia</h2>

                    {jadwalTersedia.length === 0 ? (
                      <p className="text-gray-500">Belum ada jadwal tersedia.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="p-2 text-left">Konselor</th>
                              <th className="p-2 text-center">Tanggal</th>
                              <th className="p-2 text-center">Waktu</th>
                              <th className="p-2 text-center">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {jadwalTersedia.map((j) => (
                              <tr key={j.id} className="border-b hover:bg-gray-50">
                                <td className="p-2">{j.konselor_name}</td>
                                <td className="p-2 text-center">{j.tanggal}</td>
                                <td className="p-2 text-center">{j.waktu}</td>
                                <td className="p-2 text-center">{j.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ----------- DETAIL PANEL ----------- */}
              {selectedItem && (
                <div className="mt-6 bg-white rounded-xl shadow p-4 border">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">
                        Detail {selectedItem.__type === "pemesanan"
                          ? "Pemesanan"
                          : selectedItem.__type === "jadwal_konselor"
                            ? "Jadwal Konselor"
                            : "Jadwal Tersedia"}
                      </h3>
                      <p className="text-sm text-gray-500">ID: {selectedItem.id}</p>
                    </div>
                    <button onClick={() => setSelectedItem(null)} className="text-gray-500">
                      ✕
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Konselor</p>
                      <p className="font-medium">{selectedItem.konselor || selectedItem.konselor_name || "-"}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Tanggal</p>
                      <p className="font-medium">{selectedItem.tanggal || "-"}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Waktu</p>
                      <p className="font-medium">{selectedItem.waktu || "-"}</p>
                    </div>

                    {selectedItem.__type === "pemesanan" && (
                      <div className="md:col-span-3">
                        <p className="text-sm text-gray-600">Klien</p>
                        <p className="font-medium">{selectedItem.name || selectedItem.nama}</p>

                        <p className="text-sm text-gray-600 mt-2">Catatan</p>
                        <p className="text-sm text-gray-700">{selectedItem.catatan || "-"}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ----------- MODAL PUBLISH ----------- */}
        <AnimatePresence>
          {showPublishModal && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
              >
                <h3 className="text-lg font-semibold mb-4">Publish Jadwal</h3>

                <form onSubmit={handlePublish} className="space-y-3">
                  <div>
                    <label className="block text-sm text-gray-600">Konselor ID</label>
                    <input
                      className="mt-1 w-full border rounded p-2"
                      value={publishForm.konselor_id}
                      onChange={(e) => setPublishForm({ ...publishForm, konselor_id: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600">Nama Konselor</label>
                    <input
                      className="mt-1 w-full border rounded p-2"
                      value={publishForm.konselor_name}
                      onChange={(e) => setPublishForm({ ...publishForm, konselor_name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm text-gray-600">Tanggal</label>
                      <input
                        type="date"
                        className="mt-1 w-full border rounded p-2"
                        value={publishForm.tanggal}
                        onChange={(e) => setPublishForm({ ...publishForm, tanggal: e.target.value })}
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-gray-600">Waktu</label>
                      <input
                        type="time"
                        className="mt-1 w-full border rounded p-2"
                        value={publishForm.waktu}
                        onChange={(e) => setPublishForm({ ...publishForm, waktu: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setShowPublishModal(false)}
                      className="px-4 py-2 rounded border"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
                    >
                      Publish
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
