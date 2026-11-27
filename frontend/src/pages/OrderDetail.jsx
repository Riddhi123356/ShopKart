import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice } from "../utils/format";
import toast from "react-hot-toast";

const STEPS = ["Placed", "Processing", "Shipped", "Out for Delivery", "Delivered"];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

const handleCancel = async () => {
  if (!window.confirm("Are you sure you want to cancel this order?")) return;
  setCancelling(true);
  try {
    const { data } = await api.put(`/orders/${id}/cancel`);
    setOrder(data.order);
    toast.success("Order cancelled");
  } catch (err) {
    toast.error(err.response?.data?.message || "Could not cancel order");
  } finally {
    setCancelling(false);
  }
};

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader full />;
  if (!order) return null;

  const currentStep = order.status === "Cancelled" ? -1 : STEPS.indexOf(order.status);

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-6">
      <Link to="/orders" className="text-link text-sm hover:underline">← Back to orders</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-2 mb-1">Order #{order._id.slice(-8).toUpperCase()}</h1>
      <p className="text-sm text-gray-500 mb-6">Placed on {new Date(order.createdAt).toLocaleString()}</p>
      {["Placed", "Processing"].includes(order.status) && (
  <button
    onClick={handleCancel}
    disabled={cancelling}
    className="mb-6 text-sm text-priceRed border border-priceRed hover:bg-red-50 px-4 py-1.5 rounded-md disabled:opacity-60"
  >
    {cancelling ? "Cancelling…" : "Cancel Order"}
  </button>
)}
      {order.status === "Cancelled" ? (
        <div className="bg-red-50 text-priceRed rounded-md p-4 mb-6 font-medium">This order was cancelled.</div>
      ) : (
        <div className="bg-white shadow-card rounded-md p-6 mb-6">
          <div className="flex justify-between items-center">
            {STEPS.map((step, i) => (
              <div key={step} className="flex-1 flex flex-col items-center relative">
                {i > 0 && (
                  <div
                    className={`absolute top-3 -left-1/2 w-full h-0.5 ${i <= currentStep ? "bg-success" : "bg-gray-200"}`}
                  />
                )}
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold z-10 ${
                    i <= currentStep ? "bg-success text-white" : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {i + 1}
                </div>
                <p className="text-[11px] text-center mt-2 text-gray-600 max-w-[70px]">{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
          <h2 className="font-bold text-gray-800 mb-2">Shipping address</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {order.shippingAddress?.fullName}<br />
            {order.shippingAddress?.line1}{order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ""}<br />
            {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}<br />
            {order.shippingAddress?.country}<br />
            Phone: {order.shippingAddress?.phone}
          </p>
        </div>
        <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
          <h2 className="font-bold text-gray-800 mb-2">Payment</h2>
          <p className="text-sm text-gray-600">Method: {order.paymentMethod}</p>
          <p className="text-sm text-gray-600">Status: {order.isPaid ? "Paid" : "Pending (Cash on Delivery)"}</p>
          <hr className="my-3" />
          <div className="text-sm flex flex-col gap-1">
            <div className="flex justify-between"><span>Items</span><span>{formatPrice(order.itemsPrice)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{order.shippingPrice === 0 ? "FREE" : formatPrice(order.shippingPrice)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{formatPrice(order.taxPrice)}</span></div>
            <div className="flex justify-between font-bold text-priceRed text-base mt-1"><span>Total</span><span>{formatPrice(order.totalPrice)}</span></div>
          </div>
        </div>
      </div>

      <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
        <h2 className="font-bold text-gray-800 mb-3">Items</h2>
        <div className="flex flex-col divide-y divide-gray-100">
          {order.orderItems.map((item, i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <img src={item.image} alt={item.title} className="w-16 h-16 object-contain bg-gray-50 rounded" />
              <div className="flex-1">
                <p className="text-sm text-gray-800 line-clamp-1">{item.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.qty}</p>
              </div>
              <p className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
