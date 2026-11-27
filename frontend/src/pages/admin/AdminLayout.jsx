import { NavLink, Outlet } from "react-router-dom";
import { FaTachometerAlt, FaBoxOpen, FaClipboardList, FaPlusCircle } from "react-icons/fa";

const links = [
  { to: "/admin", label: "Dashboard", icon: <FaTachometerAlt />, end: true },
  { to: "/admin/products", label: "Products", icon: <FaBoxOpen /> },
  { to: "/admin/products/new", label: "Add Product", icon: <FaPlusCircle /> },
  { to: "/admin/orders", label: "Orders", icon: <FaClipboardList /> },
];

const AdminLayout = () => {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-6">
      <aside className="md:w-56 shrink-0 bg-white shadow-card rounded-md p-3 h-fit">
        <h2 className="font-bold text-navy px-2 py-2 text-lg">Admin Panel</h2>
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-md text-sm whitespace-nowrap transition-colors ${
                  isActive ? "bg-navy text-white" : "text-gray-700 hover:bg-gray-100"
                }`
              }
            >
              {l.icon} {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
