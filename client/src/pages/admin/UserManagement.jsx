import { useState } from "react";
import "./UserManagement.css";
import "../../styles/admin/admin-modals.css";

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "Student",
  department: "Computer Engineering",
  status: "Active",
  studentId: "",
};

const INITIAL_USERS = [
  {
    _id: "u1",
    name: "R. Amarasekara",
    email: "r.amarasekara@uniedtrack.com",
    role: "Student",
    department: "Computer Engineering",
    status: "Active",
    studentId: "s2201",
    lastLogin: "2026-12-05T10:15:00Z",
  },
  {
    _id: "u2",
    name: "Dr. Sarah Alwis",
    email: "s.alwis@uniedtrack.com",
    role: "Coordinator",
    department: "Computer Engineering",
    status: "Active",
    studentId: "",
    lastLogin: "2026-12-04T15:40:00Z",
  },
];

function formatDate(iso) {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Never";
  return d.toISOString().split("T")[0];
}

const UserManagement = ({ searchQuery = "" }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    if (!normalizedQuery) return true;
    return (
      user.name.toLowerCase().includes(normalizedQuery) ||
      user.email.toLowerCase().includes(normalizedQuery) ||
      user.role.toLowerCase().includes(normalizedQuery) ||
      user.department.toLowerCase().includes(normalizedQuery) ||
      user.status.toLowerCase().includes(normalizedQuery) ||
      (user.studentId && user.studentId.toLowerCase().includes(normalizedQuery))
    );
  });

  const openAddModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "Student",
      department: user.department || "Computer Engineering",
      status: user.status || "Active",
      studentId: user.studentId || "",
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      department: form.department.trim(),
      status: form.status,
      studentId: form.role === "Student" ? form.studentId.trim() : "",
    };

    if (editingUser) {
      const updatedUser = {
        ...editingUser,
        ...payload,
      };
      setUsers((prev) =>
        prev.map((u) => (u._id === editingUser._id ? updatedUser : u))
      );
      setFeedback({ type: "success", message: `Updated ${updatedUser.name}` });
    } else {
      const newUser = {
        _id: `user-${Date.now()}`,
        ...payload,
        lastLogin: null,
      };
      setUsers((prev) => [newUser, ...prev]);
      setFeedback({ type: "success", message: `Added ${newUser.name}` });
    }

    setSaving(false);
    setModalOpen(false);
  };

  const handleDelete = (user) => {
    if (!window.confirm(`Delete user ${user.name} (${user.email})?`)) return;
    setFeedback(null);
    setUsers((prev) => prev.filter((u) => u._id !== user._id));
    setFeedback({ type: "success", message: `Deleted ${user.name}` });
  };

  return (
    <div className="users-container">
      {/* ===== PAGE HEADER ===== */}
      <div className="users-header">
        <div>
          <h1>User Management</h1>
          <p>Manage system users and their roles</p>
        </div>

        <button type="button" className="add-user-btn" onClick={openAddModal}>
          <img
            src="https://img.icons8.com/?size=22&id=3220&format=png&color=FFFFFF"
            alt="Add"
            className="btn-icon"
          />
          Add User
        </button>
      </div>

      {feedback && (
        <div className={`admin-feedback ${feedback.type}`}>
          {feedback.message}
        </div>
      )}

      {/* ===== USERS TABLE CARD ===== */}
      <div className="users-card">
        <h3>System Users</h3>
        <p className="card-subtitle">All registered users in the system</p>

        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  {normalizedQuery
                    ? `No users match "${searchQuery}".`
                    : "No users found."}
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{user.department}</td>
                  <td>{user.status}</td>
                  <td>{formatDate(user.lastLogin)}</td>
                  <td className="action-icons">
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Edit user"
                      onClick={() => openEditModal(user)}
                    >
                      <img
                        src="https://img.icons8.com/?size=22&id=15042&format=png&color=1A1A1A"
                        alt="Edit"
                        className="table-icon"
                      />
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn"
                      title="Delete user"
                      onClick={() => handleDelete(user)}
                    >
                      <img
                        src="https://img.icons8.com/?size=22&id=G3ke6AwujrRv&format=png&color=1A1A1A"
                        alt="Delete"
                        className="table-icon"
                      />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setModalOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingUser ? "Edit User" : "Add User"}</h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-form-grid">
              <div className="admin-form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>
                  {editingUser
                    ? "New Password (leave blank to keep current)"
                    : "Password (defaults to User@123 if blank)"}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="Student">Student</option>
                  <option value="Coordinator">Coordinator</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Locked">Locked</option>
                </select>
              </div>

              {form.role === "Student" && (
                <div className="admin-form-group">
                  <label>Student ID (optional)</label>
                  <input
                    type="text"
                    value={form.studentId}
                    onChange={(e) =>
                      setForm({ ...form, studentId: e.target.value })
                    }
                    placeholder="e.g. s2207"
                  />
                </div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                    ? "Update User"
                    : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;