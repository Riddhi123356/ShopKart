import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEdit, FaTrash, FaPlus, FaSearch } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import { formatPrice } from "../../utils/format";

const AdminProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const load = async (q = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: { keyword: q, limit: 100 } });
      setProducts(data.products);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(keyword);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeletingId(id);
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <Link
          to="/admin/products/new"
          className="flex items-center gap-2 bg-accent hover:bg-accent-dark text-navy font-semibold px-4 py-2 rounded-md text-sm"
        >
          <FaPlus size={12} /> Add Product
        </Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4 max-w-sm">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search products…"
          className="input-field"
        />
        <button type="submit" className="bg-navy hover:bg-navy-light text-white px-3 rounded-md">
          <FaSearch />
        </button>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <div className="bg-white shadow-card rounded-md overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Rating</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="p-3 flex items-center gap-3 min-w-[220px]">
                    <img src={p.images?.[0]} alt={p.title} className="w-10 h-10 object-contain bg-gray-50 rounded" />
                    <span className="line-clamp-1 text-gray-800">{p.title}</span>
                  </td>
                  <td className="p-3 text-gray-600">{p.category}</td>
                  <td className="p-3 font-medium text-gray-800">{formatPrice(p.price)}</td>
                  <td className="p-3">
                    <span className={p.stock <= 5 ? "text-priceRed font-semibold" : "text-gray-700"}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3 text-gray-600">{p.rating?.toFixed(1) || "—"}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link to={`/admin/products/${p._id}/edit`} className="text-link hover:text-priceRed" title="Edit">
                        <FaEdit />
                      </Link>
                      <button
                        onClick={() => handleDelete(p._id)}
                        disabled={deletingId === p._id}
                        className="text-priceRed hover:opacity-70 disabled:opacity-40"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProductList;
