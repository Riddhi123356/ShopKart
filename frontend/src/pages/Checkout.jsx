import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

const Checkout = () => {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const shipping = cartTotal > 499 ? 0 : 49;
  const tax = Number((cartTotal * 0.02).toFixed(2));
  const total = Number((cartTotal + shipping + tax).toFixed(2));

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

 const placeOrderCOD = async () => {
    const orderItems = items.map((i) => ({ product: i.product._id, qty: i.qty }));
    const { data } = await api.post("/orders", {
      orderItems,
      shippingAddress: address,
      paymentMethod,
    });
    return data.order;
  };

  const placeOrderOnline = async () => {
    const orderItems = items.map((i) => ({ product: i.product._id, qty: i.qty }));
    const { data: paymentOrder } = await api.post("/payment/create-order", { orderItems });

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "ShopKart",
        description: "Order payment",
        order_id: paymentOrder.razorpayOrderId,
        prefill: { name: address.fullName, contact: address.phone },
        theme: { color: "#131921" },
        handler: async (response) => {
          try {
            const { data } = await api.post("/orders", {
              orderItems,
              shippingAddress: address,
              paymentMethod,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            resolve(data.order);
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment popup closed before completing payment")),
        },
      });
      rzp.on("payment.failed", () => reject(new Error("Payment failed. Please try again.")));
      rzp.open();
    });
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setPlacing(true);
    try {
      const order = paymentMethod === "COD" ? await placeOrderCOD() : await placeOrderOnline();
      await clearCart();
      toast.success("Order placed successfully!");
      navigate(`/orders/${order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-10 text-center">
        <p className="text-gray-600">Your cart is empty. Add items before checking out.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Checkout</h1>
      <form onSubmit={placeOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
            <h2 className="font-bold text-lg text-gray-800 mb-4">1. Shipping address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required name="fullName" placeholder="Full name" value={address.fullName} onChange={handleChange} className="input-field" />
              <input required name="phone" placeholder="Phone number" value={address.phone} onChange={handleChange} className="input-field" />
              <input required name="line1" placeholder="Address line 1" value={address.line1} onChange={handleChange} className="input-field sm:col-span-2" />
              <input name="line2" placeholder="Address line 2 (optional)" value={address.line2} onChange={handleChange} className="input-field sm:col-span-2" />
              <input required name="city" placeholder="City" value={address.city} onChange={handleChange} className="input-field" />
              <input required name="state" placeholder="State" value={address.state} onChange={handleChange} className="input-field" />
              <input required name="postalCode" placeholder="Postal code" value={address.postalCode} onChange={handleChange} className="input-field" />
              <input required name="country" placeholder="Country" value={address.country} onChange={handleChange} className="input-field" />
            </div>
          </div>

          <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
            <h2 className="font-bold text-lg text-gray-800 mb-4">2. Payment method</h2>
            <div className="flex flex-col gap-2">
              {[
                { value: "COD", label: "Cash on Delivery" },
                { value: "Card", label: "Credit / Debit Card" },
                { value: "UPI", label: "UPI" },
                { value: "NetBanking", label: "Net Banking" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === opt.value}
                    onChange={() => setPaymentMethod(opt.value)}
                  />
                  {opt.label}
                </label>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">
              This is a demo storefront — no real payment is processed regardless of the option selected.
            </p>
          </div>

          <div className="bg-white shadow-card rounded-md p-4 sm:p-6">
            <h2 className="font-bold text-lg text-gray-800 mb-4">3. Review items</h2>
            <div className="flex flex-col divide-y divide-gray-100">
              {items.map(({ product, qty }) => (
                <div key={product._id} className="flex items-center gap-3 py-3">
                  <img src={product.images?.[0]} alt={product.title} className="w-14 h-14 object-contain bg-gray-50 rounded" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-800 line-clamp-1">{product.title}</p>
                    <p className="text-xs text-gray-500">Qty: {qty}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(product.price * qty)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white shadow-card rounded-md p-4 sm:p-6 h-fit flex flex-col gap-2">
          <h2 className="font-bold text-lg text-gray-800 mb-2">Order Summary</h2>
          <div className="flex justify-between text-sm"><span>Items:</span><span>{formatPrice(cartTotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Shipping:</span><span>{shipping === 0 ? "FREE" : formatPrice(shipping)}</span></div>
          <div className="flex justify-between text-sm"><span>Tax:</span><span>{formatPrice(tax)}</span></div>
          <hr className="my-2" />
          <div className="flex justify-between text-lg font-bold text-priceRed"><span>Order total:</span><span>{formatPrice(total)}</span></div>
          <button
            type="submit"
            disabled={placing}
            className="mt-3 bg-accent hover:bg-accent-dark disabled:opacity-60 text-navy font-semibold py-2.5 rounded-full text-sm transition-colors"
          >
            {placing ? "Placing order…" : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
