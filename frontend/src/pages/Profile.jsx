import { useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.put("/auth/profile", password ? { name, password } : { name });
      setUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
      setPassword("");
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Login &amp; Security</h1>
      <div className="bg-white shadow-card rounded-md p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input-field mt-1" required />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <input value={user?.email} disabled className="input-field mt-1 bg-gray-100 text-gray-500" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">New password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              minLength={6}
              className="input-field mt-1"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-navy hover:bg-navy-light text-white text-sm font-semibold py-2 rounded-md disabled:opacity-60"
          >
            {submitting ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
