import { Link } from "react-router-dom";

const CategoryCard = ({ title, image, linkText = "Shop now", to }) => (
  <div className="bg-white shadow-card rounded-md p-4 flex flex-col gap-3">
    <h3 className="font-bold text-lg text-gray-800">{title}</h3>
    <Link to={to} className="block overflow-hidden rounded">
      <img src={image} alt={title} className="w-full h-40 object-cover hover:scale-105 transition-transform duration-300" />
    </Link>
    <Link to={to} className="text-link text-sm hover:underline hover:text-priceRed mt-auto">
      {linkText}
    </Link>
  </div>
);

export default CategoryCard;
