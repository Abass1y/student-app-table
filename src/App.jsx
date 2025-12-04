import { useEffect, useState } from "react";

const API_BASE = "https://68a04cea6e38a02c58184c4b.mockapi.io/users";

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  // Only fields present in the provided API are used: id, name, avatar, createdAt
  const [form, setForm] = useState({ id: null, name: "", avatar: "" });
  const [isEditing, setIsEditing] = useState(false);

  // Tailwind classes (we use className directly below)

  // Fetch all students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const data = await res.json();
      setStudents(data || []);
    } catch (err) {
      setError(err.message || "Error while loading students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Start add
  const startAdd = () => {
    setIsEditing(false);
    setForm({ id: null, name: "", avatar: "" });
  };

  // Start edit
  const startEdit = (student) => {
    setIsEditing(true);
    setForm({ id: student.id, name: student.name || "", avatar: student.avatar || "" });
  };

  // Submit (add or update) — align with the API schema
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required");

    try {
      setLoading(true);
      setError("");
      const payload = { name: form.name.trim(), avatar: form.avatar.trim() || undefined };

      if (isEditing && form.id) {
        const res = await fetch(`${API_BASE}/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Failed to update: ${res.status}`);
        const updated = await res.json();
        setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } else {
        const res = await fetch(API_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Failed to create: ${res.status}`);
        const created = await res.json();
        setStudents((prev) => [created, ...prev]);
      }
      // Reset form
      startAdd();
    } catch (err) {
      setError(err.message || "Error while submitting");
    } finally {
      setLoading(false);
    }
  };

  // Delete student
  const handleDelete = async (id) => {
    const ok = window.confirm("Are you sure you want to delete this student?");
    if (!ok) return;

    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Failed to delete: ${res.status}`);
      setStudents((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message || "Error while deleting student");
    } finally {
      setLoading(false);
    }
  };

  // Filtered list by search
  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.id || "").toString().includes(q) ||
      (s.avatar || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto mt-6 p-4 font-sans">
      <h2 className="text-2xl font-semibold mb-4">Student Management</h2>

      {error && (
        <div className="text-red-600 mb-3">Error: {error}</div>
      )}

      {/* Search + Add */}
      <div className="flex gap-3 items-center mb-4">
        <input
          type="text"
          placeholder="Search by name, id, or avatar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring"
        />
        <button type="button" onClick={startAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded">New student</button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="border p-4 rounded mb-4 bg-white dark:bg-gray-800">
        <h3 className="text-lg font-medium mb-2">{isEditing ? "Edit Student" : "Add Student"}</h3>
        <div className="flex gap-3 mb-3">
          <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring" />
          <input name="avatar" placeholder="Avatar URL (optional)" value={form.avatar} onChange={handleChange} className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring" />
        </div>
        <div className="flex gap-2 items-center">
          <button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded">{loading ? "Saving..." : isEditing ? "Update" : "Add"}</button>
          {isEditing && (
            <button type="button" onClick={startAdd} className="ml-2 bg-gray-200 hover:bg-gray-300 px-3 py-1.5 rounded">Cancel</button>
          )}
        </div>
      </form>

      {/* Table */}
      {loading && students.length === 0 ? (
        <p>Loading students...</p>
      ) : (
        <table className="w-full table-auto">
          <thead>
            <tr>
              <th className="text-left border-b px-3 py-2">ID</th>
              <th className="text-left border-b px-3 py-2">Avatar</th>
              <th className="text-left border-b px-3 py-2">Name</th>
              <th className="text-left border-b px-3 py-2">Created</th>
              <th className="text-left border-b px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center p-3">No students found</td>
              </tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-3 border-b">{s.id}</td>
                  <td className="px-3 py-3 border-b">
                    {s.avatar ? (
                      <img src={s.avatar} alt={s.name} className="w-10 h-10 rounded-md object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-md bg-gray-200" />
                    )}
                  </td>
                  <td className="px-3 py-3 border-b">{s.name}</td>
                  <td className="px-3 py-3 border-b">{s.createdAt ? new Date(s.createdAt).toLocaleString() : '-'}</td>
                  <td className="px-3 py-3 border-b">
                    <button className="bg-yellow-400 hover:bg-yellow-500 px-2 py-1 rounded mr-2" onClick={() => startEdit(s)}>Edit</button>
                    <button className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDelete(s.id)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}