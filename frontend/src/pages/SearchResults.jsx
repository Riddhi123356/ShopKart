import { useEffect, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const SORT_OPTIONS = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Avg. Customer Review" },
];

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { category: categoryParam } = useParams();

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [minRating, setMinRating] = useState(searchParams.get("minRating") || "");

  const keyword = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "";
  const category = categoryParam || searchParams.get("category") || "";

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 15 };
        if (keyword) params.keyword = keyword;
        if (category) params.category = category;
        if (sort) params.sort = sort;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (minRating) params.minRating = minRating;

        const { data } = await api.get("/products", { params });
        setProducts(data.products);
        setPages(data.pages);
        setTotal(data.total);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [keyword, category, sort, page, minPrice, maxPrice, minRating]);

  useEffect(() => setPage(1), [keyword, category, sort, minPrice, maxPrice, minRating]);

  const applyFilters = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    minPrice ? next.set("minPrice", minPrice) : next.delete("minPrice");
    maxPrice ? next.set("maxPrice", maxPrice) : next.delete("maxPrice");
    minRating ? next.set("minRating", minRating) : next.delete("minRating");
    setSearchParams(next);
  };

  const changeSort = (value) => {
    const next = new URLSearchParams(searchParams);
    value ? next.set("sort", value) : next.delete("sort");
    setSearchParams(next);
  };

  return (
    <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Filters sidebar */}
        <aside className="w-full md:w-64 shrink-0 bg-white shadow-card rounded-md p-4 h-fit">
          <h3 className="font-bold text-gray-800 mb-3">Filters</h3>
          <form onSubmit={applyFilters} className="flex flex-col gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700">Price range (₹)</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="0"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-link"
                />
                <span className="text-gray-400">–</span>
                <input
                  type="number"
                  min="0"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-link"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-700">Minimum rating</label>
              <div className="flex flex-col gap-1 mt-1">
                {[4, 3, 2, 1].map((r) => (
                  <label key={r} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      checked={String(minRating) === String(r)}
                      onChange={() => setMinRating(String(r))}
                    />
                    {r}★ &amp; up
                  </label>
                ))}
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input type="radio" name="rating" checked={!minRating} onChange={() => setMinRating("")} />
                  Any rating
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="bg-navy hover:bg-navy-light text-white text-sm font-semibold py-2 rounded-md transition-colors"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="bg-white shadow-card rounded-md p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-600">
              {loading
                ? "Searching…"
                : `${total} result${total !== 1 ? "s" : ""}${keyword ? ` for "${keyword}"` : ""}${
                    category ? ` in ${category}` : ""
                  }`}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="sort" className="text-gray-600">
                Sort by:
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => changeSort(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-link"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <Loader />
          ) : products.length === 0 ? (
            <div className="bg-white shadow-card rounded-md p-10 text-center text-gray-500">
              No products matched your search. Try different keywords or clear your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-md text-sm font-medium transition-colors ${
                    p === page ? "bg-navy text-white" : "bg-white text-gray-700 hover:bg-gray-100 shadow-card"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
