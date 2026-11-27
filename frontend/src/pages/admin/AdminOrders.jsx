import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import { formatPrice } from "../../utils/format";

const STATUS_OPTIONS = ["Placed", "Processing", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

const statusColors = {
  Placed: "bg-blue-100 text-blue-700",
  Processing: "bg-yellow-100 text-yellow-700",
  Shipped: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/orders");
      setOrders(data.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      toast.success("Order status updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Loader full />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-5">Orders</h1>

      <div className="bg-white shadow-card rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-600">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Date</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((o) => (
              <tr key={o._id} className="hover:bg-gray-50">
                <td className="p-3 font-medium text-gray-800">{o._id.slice(-8).toUpperCase()}</td>
                <td className="p-3 text-gray-600">
                  {o.user?.name}
                  <br />
                  <span className="text-xs text-gray-400">{o.user?.email}</span>
                </td>
                <td className="p-3 text-gray-600">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="p-3 font-medium text-gray-800">{formatPrice(o.totalPrice)}</td>
                <td className="p-3 text-gray-600">{o.paymentMethod}</td>
                <td className="p-3">
                  <select
                    value={o.status}
                    disabled={updatingId === o._id}
                    onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    className={`text-xs font-semibold rounded-full px-3 py-1.5 border-0 cursor-pointer ${statusColors[o.status] || "bg-gray-100 text-gray-700"}`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">No orders yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
