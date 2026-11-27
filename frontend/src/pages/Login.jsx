import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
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
        <h1 className="text-xl font-bold text-gray-800 mb-4">Sign in</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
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
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-accent hover:bg-accent-dark disabled:opacity-60 text-navy font-semibold py-2 rounded-md text-sm mt-2 transition-colors"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-500 leading-relaxed">
          Demo accounts:
          <br />Admin — admin@example.com / admin123
          <br />Customer — customer@example.com / customer123
        </div>

        <p className="text-xs text-gray-500 mt-4">
          By continuing, you agree to ShopKart's Conditions of Use and Privacy Notice.
        </p>
      </div>

      <div className="bg-white shadow-card rounded-md p-4 mt-4 text-center text-sm">
        New to ShopKart?{" "}
        <Link to="/register" className="text-link hover:underline">
          Create your account
        </Link>
      </div>
    </div>
  );
};

export default Login;
