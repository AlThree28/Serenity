// src/pages/admin/pengguna/UserManagement.jsx
import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

import SidebarAdmin from "../../../components/admin/SidebarAdmin";
import TopbarAdmin from "../../../components/admin/TopbarAdmin";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const API_URL = "http://localhost:4000/api/admin/users";

  const getUsers = async () => {
    try {
      const res = await axios.get(API_URL);
      setUsers(res.data);
    } catch (error) {
      console.error("Gagal mengambil data pengguna:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  return (
    <div className="flex">

      <SidebarAdmin />

      <div className="ml-64 w-full">
        <TopbarAdmin />

        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Manajemen Pengguna
          </h1>

          {loading ? (
            <p className="text-gray-600">Memuat data pengguna...</p>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white p-6 rounded-xl shadow-xl border"
            >
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-green-500 text-white">
                    <th className="p-3 text-left">Nama</th>
                    <th className="p-3 text-left">Email</th>
                    <th className="p-3 text-left">Role</th>
                  </tr>
                </thead>

                <tbody>
                  <AnimatePresence>
                    {users.map((user) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 30 }}
                        whileHover={{ scale: 1.01, backgroundColor: "#f8f8f8" }}
                        transition={{ duration: 0.2 }}
                        className="border-b"
                      >
                        <td className="p-3">{user.nama || user.name}</td>
                        <td className="p-3">{user.email}</td>
                        <td className="p-3 capitalize">{user.role}</td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
