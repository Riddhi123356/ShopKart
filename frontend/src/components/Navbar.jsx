import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUserCircle, FaBars, FaMapMarkerAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Appliances",
  "Beauty",
  "Books",
  "Sports & Outdoors",
  "Toys & Games",
];

const Navbar = () => {
  const [keyword, setKeyword] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(keyword.trim() ? `/search?q=${encodeURIComponent(keyword.trim())}` : "/search");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Top bar */}
      <div className="bg-navy text-white">
        <div className="max-w-[1500px] mx-auto flex items-center gap-2 px-2 sm:px-4 py-2">
          <button
            className="lg:hidden p-2 hover:outline hover:outline-1 hover:outline-white rounded"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open menu"
          >
            <FaBars size={18} />
          </button>

          <Link
            to="/"
            className="flex items-center gap-1 px-2 py-1 border border-transparent hover:border-white rounded shrink-0"
          >
            <span className="text-xl sm:text-2xl font-bold tracking-tight">
              Shop<span className="text-accent">Kart</span>
            </span>
          </Link>

          <div className="hidden md:flex flex-col justify-center px-2 py-1 border border-transparent hover:border-white rounded cursor-pointer">
            <span className="text-[11px] text-gray-300 flex items-center gap-1">
              <FaMapMarkerAlt size={10} /> Deliver to
            </span>
            <span className="text-sm font-semibold">India</span>
          </div>

          {/* Search bar */}
          <form onSubmit={submitSearch} className="flex-1 flex mx-1 sm:mx-2 rounded-md overflow-hidden">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search ShopKart.in"
              className="flex-1 min-w-0 px-3 py-2 text-black text-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-accent"
            />
            <button
              type="submit"
              className="bg-accent hover:bg-accent-dark px-4 flex items-center justify-center"
              aria-label="Search"
            >
              <FaSearch className="text-navy" />
            </button>
          </form>

          {/* Account */}
          <div className="relative hidden sm:block" ref={accountRef}>
            <button
              onClick={() => setAccountOpen((o) => !o)}
              className="flex flex-col justify-center px-2 py-1 border border-transparent hover:border-white rounded text-left"
            >
              <span className="text-[11px] text-gray-300">
                {user ? `Hello, ${user.name.split(" ")[0]}` : "Hello, sign in"}
              </span>
              <span className="text-sm font-semibold">Account &amp; Lists</span>
            </button>
            {accountOpen && (
              <div className="absolute right-0 mt-1 w-64 bg-white text-black rounded shadow-xl border border-gray-200 py-3 z-50 animate-fade-in">
                {!user ? (
                  <div className="px-4 pb-3 border-b border-gray-100">
                    <Link
                      to="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block w-full text-center bg-accent hover:bg-accent-dark text-navy font-semibold py-1.5 rounded"
                    >
                      Sign in
                    </Link>
                    <p className="text-xs text-center mt-2 text-gray-500">
                      New customer?{" "}
                      <Link to="/register" onClick={() => setAccountOpen(false)} className="text-link hover:underline">
                        Start here
                      </Link>
                    </p>
                  </div>
                ) : (
                  <div className="px-4 pb-2 border-b border-gray-100">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                )}
                <div className="px-2 pt-2 flex flex-col text-sm">
                  <Link to="/orders" onClick={() => setAccountOpen(false)} className="px-2 py-1.5 hover:bg-gray-100 rounded">
                    Your Orders
                  </Link>
                  <Link to="/profile" onClick={() => setAccountOpen(false)} className="px-2 py-1.5 hover:bg-gray-100 rounded">
                    Login &amp; Security
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setAccountOpen(false)}
                      className="px-2 py-1.5 hover:bg-gray-100 rounded text-link font-medium"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  {user && (
                    <button
                      onClick={() => {
                        logout();
                        setAccountOpen(false);
                        navigate("/");
                      }}
                      className="text-left px-2 py-1.5 hover:bg-gray-100 rounded text-priceRed"
                    >
                      Sign out
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cart */}
          <Link to="/cart" className="relative flex items-end gap-1 px-2 py-1 border border-transparent hover:border-white rounded">
            <div className="relative">
              <FaShoppingCart size={26} />
              <span className="absolute -top-2 -right-2 bg-accent text-navy text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            </div>
            <span className="hidden sm:inline text-sm font-semibold pb-0.5">Cart</span>
          </Link>
        </div>
      </div>

      {/* Category strip */}
      <nav className="bg-navy-light text-white text-sm hidden lg:block">
        <div className="max-w-[1500px] mx-auto flex items-center gap-1 px-4 py-1.5 overflow-x-auto hide-scrollbar">
          <Link to="/search" className="px-2 py-1 hover:outline hover:outline-1 hover:outline-white rounded flex items-center gap-1 font-semibold">
            <FaBars size={12} /> All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/category/${encodeURIComponent(cat)}`}
              className="px-2 py-1 hover:outline hover:outline-1 hover:outline-white rounded whitespace-nowrap"
            >
              {cat}
            </Link>
          ))}
          <Link to="/search?sort=newest" className="px-2 py-1 hover:outline hover:outline-1 hover:outline-white rounded whitespace-nowrap ml-auto text-accent-light font-medium">
            Today's Deals
          </Link>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-navy-light text-white px-4 py-3 flex flex-col gap-1 text-sm animate-fade-in">
          {!user && (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10 font-semibold text-accent-light">
              Sign in
            </Link>
          )}
          {user && (
            <>
              <Link to="/orders" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">Your Orders</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10">Login & Security</Link>
              {user.role === "admin" && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="py-2 border-b border-white/10 text-accent-light">Admin Dashboard</Link>
              )}
            </>
          )}
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/category/${encodeURIComponent(cat)}`}
              onClick={() => setMenuOpen(false)}
              className="py-2 border-b border-white/10"
            >
              {cat}
            </Link>
          ))}
          {user && (
            <button
              onClick={() => {
                logout();
                setMenuOpen(false);
                navigate("/");
              }}
              className="text-left py-2 text-priceRed font-medium"
            >
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
