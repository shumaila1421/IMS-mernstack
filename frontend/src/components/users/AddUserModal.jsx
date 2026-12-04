import { useState } from "react";
import toast from "react-hot-toast";
import { createUser } from "../../services/user.service";
import Modal from "../ui/Modal";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-green-700";

const emptyForm = { name: "", email: "", password: "", role: "staff" };

export default function AddUserModal({ onClose, onCreated }) {
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await createUser(formData);

      toast.success(res.message);
      onCreated(res.user);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Add User" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Enter full name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="Enter email address"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Temporary Password
          </label>
          <input
            type="text"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
            className={inputClass}
            placeholder="At least 6 characters"
          />
          <p className="mt-1 text-xs text-gray-500">
            Share this with the user. They can change it from Settings after
            logging in.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className={`${inputClass} capitalize`}
          >
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Saving..." : "Add User"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
