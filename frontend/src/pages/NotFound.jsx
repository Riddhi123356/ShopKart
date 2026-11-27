import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="max-w-lg mx-auto text-center px-4 py-20">
    <h1 className="text-6xl font-bold text-navy mb-3">404</h1>
    <p className="text-gray-600 mb-6">
      We're sorry — the page you're looking for doesn't exist or has moved.
    </p>
    <Link to="/" className="text-link hover:underline font-medium">
      Go back to ShopKart home →
    </Link>
  </div>
);

export default NotFound;
