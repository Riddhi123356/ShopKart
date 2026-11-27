import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import Rating from "./Rating";
import { formatPrice } from "../utils/format";
import { useCart } from "../context/CartContext";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group bg-white rounded-md shadow-card hover:shadow-cardHover transition-shadow duration-200 flex flex-col overflow-hidden border border-transparent hover:border-gray-200"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50 p-4">
        {product.discountPercent > 0 && (
          <span className="absolute top-2 left-2 bg-priceRed text-white text-xs font-bold px-2 py-1 rounded z-10">
            -{product.discountPercent}%
          </span>
        )}
        <img
          src={product.images?.[0]}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-3 flex flex-col flex-1 gap-1">
        <p className="text-xs text-gray-500 uppercase tracking-wide">{product.brand}</p>
        <h3 className="text-sm text-gray-800 line-clamp-2 min-h-[2.5rem] group-hover:text-link">
          {product.title}
        </h3>
        <Rating value={product.rating} numReviews={product.numReviews} size="text-xs" />
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-lg font-semibold text-priceRed">{formatPrice(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.mrp)}</span>
          )}
        </div>
        {product.stock === 0 ? (
          <p className="text-xs text-priceRed font-medium mt-1">Out of stock</p>
        ) : product.stock <= 5 ? (
          <p className="text-xs text-priceRed font-medium mt-1">Only {product.stock} left</p>
        ) : (
          <p className="text-xs text-success font-medium mt-1">In stock</p>
        )}
        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-auto pt-2 flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-navy text-sm font-semibold py-1.5 rounded-full transition-colors"
        >
          <FaShoppingCart size={12} /> Add to Cart
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
