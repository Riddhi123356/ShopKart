import { Link, useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";
import Loader from "../components/Loader";

const Cart = () => {
  const { items, loading, updateQty, removeFromCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  };

  if (loading) return <Loader full />;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="bg-white shadow-card rounded-md p-10 text-center">
          <p className="text-gray-600 mb-4">Your ShopKart cart is empty.</p>
          <Link to="/search" className="text-link hover:underline">Continue shopping →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white shadow-card rounded-md p-4 sm:p-6 flex flex-col divide-y divide-gray-100">
            {items.map(({ product, qty }) => (
              <div key={product._id} className="flex gap-4 py-4">
                <Link to={`/product/${product.slug}`} className="w-24 h-24 sm:w-32 sm:h-32 shrink-0 bg-gray-50 rounded overflow-hidden">
                  <img src={product.images?.[0]} alt={product.title} className="w-full h-full object-contain" />
                </Link>
                <div className="flex-1 flex flex-col gap-1">
                  <Link to={`/product/${product.slug}`} className="text-sm font-medium text-gray-800 hover:text-link line-clamp-2">
                    {product.title}
                  </Link>
                  <p className="text-success text-xs font-medium">In Stock</p>
                  <p className="text-lg font-semibold text-priceRed">{formatPrice(product.price)}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <select
                      value={qty}
                      onChange={(e) => updateQty(product._id, Number(e.target.value))}
                      className="border border-gray-300 rounded px-2 py-1 text-sm"
                    >
                      {Array.from({ length: Math.min(product.stock || 10, 10) }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>Qty: {n}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => removeFromCart(product._id)}
                      className="flex items-center gap-1 text-link hover:text-priceRed text-sm"
                    >
                      <FaTrash size={12} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white shadow-card rounded-md p-4 sm:p-6 h-fit flex flex-col gap-3">
            <p className="text-lg">
              Subtotal ({cartCount} item{cartCount > 1 ? "s" : ""}):{" "}
              <span className="font-bold">{formatPrice(cartTotal)}</span>
            </p>
            <p className="text-xs text-gray-500">
              {cartTotal > 499 ? "Your order qualifies for FREE delivery." : `Add ${formatPrice(499 - cartTotal)} more for FREE delivery.`}
            </p>
            <button
              onClick={handleCheckout}
              className="bg-accent hover:bg-accent-dark text-navy font-semibold py-2 rounded-full text-sm transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
