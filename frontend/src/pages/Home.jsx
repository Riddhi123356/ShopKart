import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Hero from "../components/Hero";
import CategoryCard from "../components/CategoryCard";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const categoryImages = {
  Electronics: "https://loremflickr.com/400/300/electronics,gadgets",
  Fashion: "https://loremflickr.com/400/300/fashion,clothing",
  "Home & Kitchen": "https://loremflickr.com/400/300/kitchen,home",
  Appliances: "https://loremflickr.com/400/300/appliances,refrigerator",
  Beauty: "https://loremflickr.com/400/300/cosmetics,makeup",
  Books: "https://loremflickr.com/400/300/books,library",
  "Sports & Outdoors": "https://loremflickr.com/400/300/sports,fitness",
  "Toys & Games": "https://loremflickr.com/400/300/toys,kids",
};


const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, catRes, latestRes] = await Promise.all([
          api.get("/products/featured"),
          api.get("/products/categories"),
          api.get("/products?sort=newest&limit=8"),
        ]);
        setFeatured(featRes.data.products);
        setCategories(catRes.data.categories);
        setLatest(latestRes.data.products);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader full />;

  return (
    <div className="bg-[#eaeded]">
      <Hero />

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 -mt-10 sm:-mt-16 relative z-10 pb-10">
        {/* Category tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {categories.slice(0, 4).map((cat) => (
            <CategoryCard
              key={cat}
              title={cat}
              image={categoryImages[cat] || "https://picsum.photos/seed/cat/400/300"}
              to={`/category/${encodeURIComponent(cat)}`}
            />
          ))}
        </div>

        {/* Featured rail */}
        {featured.length > 0 && (
          <section className="bg-white shadow-card rounded-md p-4 sm:p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Deals for you</h2>
              <Link to="/search?sort=price_asc" className="text-link text-sm hover:underline hover:text-priceRed">
                See all deals
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {featured.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Second category row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {categories.slice(4, 8).map((cat) => (
            <CategoryCard
              key={cat}
              title={cat}
              image={categoryImages[cat] || "https://picsum.photos/seed/cat/400/300"}
              to={`/category/${encodeURIComponent(cat)}`}
            />
          ))}
        </div>

        {/* Latest arrivals */}
        {latest.length > 0 && (
          <section className="bg-white shadow-card rounded-md p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">New arrivals</h2>
              <Link to="/search?sort=newest" className="text-link text-sm hover:underline hover:text-priceRed">
                See more
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {latest.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Home;
