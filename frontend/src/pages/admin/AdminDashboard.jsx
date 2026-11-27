import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBoxOpen, FaUsers, FaClipboardList, FaRupeeSign, FaExclamationTriangle } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import { formatPrice } from "../../utils/format";

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white shadow-card rounded-md p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader full />;
  if (!stats) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-5">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={<FaBoxOpen />} label="Total Products" value={stats.totalProducts} color="bg-blue-500" />
        <StatCard icon={<FaUsers />} label="Total Customers" value={stats.totalUsers} color="bg-purple-500" />
        <StatCard icon={<FaClipboardList />} label="Total Orders" value={stats.totalOrders} color="bg-orange-500" />
        <StatCard icon={<FaRupeeSign />} label="Total Revenue" value={formatPrice(stats.totalRevenue)} color="bg-green-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white shadow-card rounded-md p-5">
          <h2 className="font-bold text-gray-800 mb-3">Orders by status</h2>
          <div className="flex flex-col gap-2">
            {Object.entries(stats.statusCounts).length === 0 && (
              <p className="text-sm text-gray-500">No orders yet.</p>
            )}
            {Object.entries(stats.statusCounts).map(([status, count]) => (
              <div key={status} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{status}</span>
                <span className="font-semibold text-gray-800">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white shadow-card rounded-md p-5">
          <h2 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <FaExclamationTriangle className="text-accent-dark" /> Low stock alerts
          </h2>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-gray-500">All products are well stocked.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {stats.lowStockProducts.map((p) => (
                <Link
                  key={p._id}
                  to={`/admin/products/${p._id}/edit`}
                  className="flex items-center gap-3 text-sm hover:bg-gray-50 p-2 rounded"
                >
                  <img src={p.images?.[0]} alt={p.title} className="w-10 h-10 object-contain bg-gray-50 rounded" />
                  <span className="flex-1 line-clamp-1 text-gray-700">{p.title}</span>
                  <span className="text-priceRed font-semibold">{p.stock} left</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
