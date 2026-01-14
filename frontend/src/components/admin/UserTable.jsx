// src/components/admin/UserTable.jsx
import { useState } from "react";
import EditUserModal from "./EditUserModal";
import DeleteUserModal from "./DeleteUserModal";

export default function UserTable({ users, setUsers }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const openEdit = (user) => {
    setSelectedUser(user);
    setEditOpen(true);
  };

  const openDelete = (user) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  return (
    <div className="bg-white shadow p-6 rounded-xl">
      <table className="w-full text-left">
        <thead>
          <tr>
            <th className="border-b p-3">Nama</th>
            <th className="border-b p-3">Email</th>
            <th className="border-b p-3">Role</th>
            <th className="border-b p-3">Aksi</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="p-3 border-b">{user.name}</td>
              <td className="p-3 border-b">{user.email}</td>
              <td className="p-3 border-b">{user.role}</td>
              <td className="p-3 border-b flex gap-3">
                <button
                  onClick={() => openEdit(user)}
                  className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => openDelete(user)}
                  className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editOpen && (
        <EditUserModal
          user={selectedUser}
          setOpen={setEditOpen}
          setUsers={setUsers}
        />
      )}

      {deleteOpen && (
        <DeleteUserModal
          user={selectedUser}
          setOpen={setDeleteOpen}
          setUsers={setUsers}
        />
      )}
    </div>
  );
}
