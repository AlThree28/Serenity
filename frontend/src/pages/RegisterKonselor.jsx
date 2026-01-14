import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function RegisterKonselor() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    experience: "",
  });

  const [dokumen, setDokumen] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setDokumen(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("password", formData.password);
    data.append("phone", formData.phone);
    data.append("specialization", formData.specialization);
    data.append("experience", formData.experience);
    data.append("dokumen", dokumen);

    try {
      const res = await fetch("http://localhost:4000/api/register-konselor", {
        method: "POST",
        body: data,
      });

      const result = await res.json();

      if (!res.ok) {
        alert(result.message || "Pendaftaran gagal");
      } else {
        alert("Pendaftaran berhasil! Akun Anda menunggu verifikasi admin.");
        navigate("/");
      }
    } catch (err) {
      console.error("REGISTER ERROR:", err);
      alert("Terjadi kesalahan server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-8"
      >
        <h2 className="text-2xl font-bold text-center text-blue-700 mb-6">
          Pendaftaran Konselor
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Nama Lengkap"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="text"
            name="phone"
            placeholder="No. Telepon"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
          />

          <input
            type="text"
            name="specialization"
            placeholder="Spesialisasi (contoh: Psikologi Klinis)"
            value={formData.specialization}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <textarea
            name="experience"
            placeholder="Pengalaman Kerja / Praktik"
            value={formData.experience}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Upload Dokumen Pendukung (PDF/JPG)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              required
              className="w-full"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? "Mengirim..." : "Daftar sebagai Konselor"}
          </button>
        </form>

        <p className="text-xs text-center text-gray-500 mt-4">
          * Akun konselor akan aktif setelah diverifikasi oleh admin
        </p>
      </motion.div>
    </div>
  );
}
