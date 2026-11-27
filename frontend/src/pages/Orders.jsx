import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice } from "../utils/format";

const statusColors = {
  Placed: "bg-blue-100 text-blue-700",
  Processing: "bg-yellow-100 text-yellow-700",
  Shipped: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my")
      .then((res) => setOrders(res.data.orders))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader full />;

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Your Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white shadow-card rounded-md p-10 text-center">
          <p className="text-gray-600 mb-3">You haven't placed any orders yet.</p>
          <Link to="/search" className="text-link hover:underline">Start shopping →</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="bg-white shadow-card hover:shadow-cardHover rounded-md p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 transition-shadow"
            >
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-gray-400 text-xs">Order placed</p>
                  <p className="text-gray-700">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Total</p>
                  <p className="text-gray-700 font-medium">{formatPrice(order.totalPrice)}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Items</p>
                  <p className="text-gray-700">{order.orderItems.length}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-xs">Order #</p>
                  <p className="text-gray-700 truncate">{order._id.slice(-8).toUpperCase()}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold w-fit ${statusColors[order.status] || "bg-gray-100 text-gray-700"}`}>
                {order.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
