import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-10 mb-16 px-4">
      <div className="bg-white shadow-card rounded-md p-6">
        <Link to="/" className="block text-center text-2xl font-bold text-navy mb-4">
          Shop<span className="text-accent-dark">Kart</span>
        </Link>
        <h1 className="text-xl font-bold text-gray-800 mb-4">Create account</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-sm font-semibold text-gray-700">Your name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field mt-1"
            />
            <p className="text-xs text-gray-400 mt-1">At least 6 characters</p>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Confirm password</label>
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input-field mt-1"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-accent hover:bg-accent-dark disabled:opacity-60 text-navy font-semibold py-2 rounded-md text-sm mt-2 transition-colors"
          >
            {submitting ? "Creating account…" : "Create your ShopKart account"}
          </button>
        </form>
      </div>

      <div className="bg-white shadow-card rounded-md p-4 mt-4 text-center text-sm">
        Already have an account?{" "}
        <Link to="/login" className="text-link hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default Register;
