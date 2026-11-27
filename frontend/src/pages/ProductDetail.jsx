import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { FaArrowDown } from "react-icons/fa";
import api from "../api/axios";
import Rating from "../components/Rating";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import { formatPrice } from "../utils/format";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

 const [product, setProduct] = useState(null);
  const [priceDrop, setPriceDrop] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setPriceDrop(data.priceDrop);
      setActiveImg(0);
      setQty(1);
      const relRes = await api.get(`/products/${data.product._id}/related`);
      setRelated(relRes.data.products);
    } catch {
      toast.error("Product not found");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAddToCart = () => addToCart(product, qty);

  const handleBuyNow = async () => {
    await addToCart(product, qty);
    navigate("/cart");
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to leave a review");
      navigate("/login");
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Thanks for your review!");
      setReviewComment("");
      setReviewRating(5);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <Loader full />;
  if (!product) return null;

  return (
    <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-6">
      <nav className="text-xs text-gray-500 mb-4 flex gap-1 flex-wrap">
        <Link to="/" className="hover:text-link hover:underline">Home</Link> /
        <Link to={`/category/${encodeURIComponent(product.category)}`} className="hover:text-link hover:underline">
          {product.category}
        </Link>{" "}
        / <span className="text-gray-700 line-clamp-1">{product.title}</span>
      </nav>

      <div className="bg-white shadow-card rounded-md p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gallery */}
        <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
          <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`w-14 h-14 shrink-0 border rounded overflow-hidden ${
                  activeImg === i ? "border-accent border-2" : "border-gray-200"
                }`}
              >
                <img src={img} alt={`thumbnail ${i + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1 aspect-square bg-gray-50 rounded flex items-center justify-center overflow-hidden">
            <img
              src={product.images[activeImg]}
              alt={product.title}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <p className="text-link text-sm hover:underline cursor-pointer">{product.brand}</p>
          <h1 className="text-xl font-medium text-gray-900">{product.title}</h1>
          <Rating value={product.rating} numReviews={product.numReviews} />
          <hr className="my-2" />
        <div className="flex items-baseline gap-2">
            {product.discountPercent > 0 && (
              <span className="text-priceRed font-medium">-{product.discountPercent}%</span>
            )}
            <span className="text-2xl font-semibold text-gray-900">{formatPrice(product.price)}</span>
          </div>
          {priceDrop && (
            <p className="flex items-center gap-1 text-success text-sm font-medium">
              <FaArrowDown size={11} /> Price dropped {priceDrop.dropPercent}% from {formatPrice(priceDrop.previousPrice)} this week
            </p>
          )}
          {product.mrp > product.price && (
            <p className="text-sm text-gray-500">
              M.R.P.: <span className="line-through">{formatPrice(product.mrp)}</span>
            </p>
          )}
          <p className="text-sm text-success font-medium">Inclusive of all taxes</p>

          {product.bulletPoints?.length > 0 && (
            <ul className="list-disc list-inside text-sm text-gray-700 mt-3 space-y-1">
              {product.bulletPoints.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}

          {product.specifications?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold text-sm text-gray-800 mb-2">Specifications</h3>
              <table className="text-sm w-full">
                <tbody>
                  {product.specifications.map((s, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-gray-50" : ""}>
                      <td className="py-1.5 px-2 font-medium text-gray-600 w-1/3">{s.key}</td>
                      <td className="py-1.5 px-2 text-gray-700">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Buy box */}
        <div className="lg:col-span-3">
          <div className="border border-gray-200 rounded-md p-4 flex flex-col gap-3 sticky top-32">
            <p className="text-2xl font-semibold text-gray-900">{formatPrice(product.price)}</p>
            <p className="text-sm text-success">FREE delivery on orders over ₹499</p>
            {product.stock > 0 ? (
              <p className="text-success font-medium">In Stock</p>
            ) : (
              <p className="text-priceRed font-medium">Out of Stock</p>
            )}

            {product.stock > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="qty" className="text-sm">Qty:</label>
                <select
                  id="qty"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="border border-gray-300 rounded px-2 py-1 text-sm"
                >
                  {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="bg-accent hover:bg-accent-dark disabled:bg-gray-200 disabled:text-gray-400 text-navy font-semibold py-2 rounded-full text-sm transition-colors"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="bg-[#ffa41c] hover:bg-[#e0921a] disabled:bg-gray-200 disabled:text-gray-400 text-navy font-semibold py-2 rounded-full text-sm transition-colors"
            >
              Buy Now
            </button>
            <p className="text-xs text-gray-500 mt-1">Secure transaction · Ships from ShopKart Fulfillment</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white shadow-card rounded-md p-4 sm:p-6 mt-6">
        <h2 className="font-bold text-lg text-gray-800 mb-3">Product description</h2>
        <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>
      </div>

      {/* Price history */}
      {product.priceHistory?.length > 1 && (
        <div className="bg-white shadow-card rounded-md p-4 sm:p-6 mt-6">
          <h2 className="font-bold text-lg text-gray-800 mb-1">Price History</h2>
          <p className="text-xs text-gray-500 mb-4">
            Track how this product's price has changed recently — something you won't find on most shopping sites.
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={product.priceHistory.map((h) => ({
              date: new Date(h.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
              price: h.price,
            }))}>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize: 11 }} stroke="#9CA3AF" tickFormatter={(v) => `₹${v}`} width={60} />
              <Tooltip formatter={(value) => [formatPrice(value), "Price"]} />
              <Line type="monotone" dataKey="price" stroke="#f3a847" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    

      {/* Reviews */}
      <div className="bg-white shadow-card rounded-md p-4 sm:p-6 mt-6">
        <h2 className="font-bold text-lg text-gray-800 mb-4">Customer Reviews</h2>
        <div className="flex items-center gap-3 mb-6">
          <Rating value={product.rating} size="text-lg" />
          <span className="text-sm text-gray-500">
            {product.rating?.toFixed(1)} out of 5 · {product.numReviews} reviews
          </span>
        </div>

        {product.reviews?.length > 0 ? (
          <div className="flex flex-col gap-4 mb-8">
            {product.reviews.map((r) => (
              <div key={r._id} className="border-b border-gray-100 pb-4">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-gray-800">{r.name}</span>
                </div>
                <Rating value={r.rating} size="text-xs" />
                <p className="text-sm text-gray-700 mt-1">{r.comment}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-6">No reviews yet. Be the first to review this product.</p>
        )}

        <form onSubmit={submitReview} className="border-t border-gray-100 pt-4 flex flex-col gap-3 max-w-md">
          <h3 className="font-semibold text-sm text-gray-800">Write a customer review</h3>
          <select
            value={reviewRating}
            onChange={(e) => setReviewRating(Number(e.target.value))}
            className="border border-gray-300 rounded px-2 py-1.5 text-sm w-40"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>
            ))}
          </select>
          <textarea
            required
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="What did you like or dislike?"
            rows={3}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-link"
          />
          <button
            type="submit"
            disabled={submittingReview}
            className="bg-navy hover:bg-navy-light text-white text-sm font-semibold py-2 rounded-md w-40 disabled:opacity-60"
          >
            {submittingReview ? "Submitting…" : "Submit review"}
          </button>
        </form>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="bg-white shadow-card rounded-md p-4 sm:p-6 mt-6">
          <h2 className="font-bold text-lg text-gray-800 mb-4">Related products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
