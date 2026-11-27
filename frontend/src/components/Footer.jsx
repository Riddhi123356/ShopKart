import { Link } from "react-router-dom";
import { FaFacebook, FaTwitter, FaInstagram } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-navy-light text-white mt-10">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="w-full bg-[#37475a] hover:bg-[#485769] text-sm py-3 transition-colors"
      >
        Back to top
      </button>

      <div className="max-w-[1100px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-6 py-10 text-sm">
        <div>
          <h4 className="font-bold mb-3">Get to Know Us</h4>
          <ul className="space-y-2 text-gray-300">
            <li><Link to="/about" className="hover:underline">About ShopKart</Link></li>
            <li><Link to="/careers" className="hover:underline">Careers</Link></li>
            <li><Link to="/press" className="hover:underline">Press Releases</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Connect with Us</h4>
          <ul className="space-y-2 text-gray-300">
            <li className="flex items-center gap-2"><FaFacebook /> Facebook</li>
            <li className="flex items-center gap-2"><FaTwitter /> Twitter</li>
            <li className="flex items-center gap-2"><FaInstagram /> Instagram</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Make Money with Us</h4>
          <ul className="space-y-2 text-gray-300">
            <li><Link to="/sell" className="hover:underline">Sell on ShopKart</Link></li>
            <li><Link to="/admin" className="hover:underline">Become a Seller</Link></li>
            <li><Link to="/affiliate" className="hover:underline">Affiliate Program</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Let Us Help You</h4>
          <ul className="space-y-2 text-gray-300">
            <li><Link to="/orders" className="hover:underline">Your Orders</Link></li>
            <li><Link to="/returns" className="hover:underline">Returns Centre</Link></li>
            <li><Link to="/help" className="hover:underline">Help Centre</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-gray-400 px-4">
        <div className="flex justify-center gap-2 mb-2 text-lg font-bold text-white">
          Shop<span className="text-accent">Kart</span>
        </div>
        <p>Conditions of Use &nbsp;|&nbsp; Privacy Notice &nbsp;|&nbsp; Interest-Based Ads</p>
        <p className="mt-1">© {new Date().getFullYear()} ShopKart.in — a demo storefront built with the MERN stack.</p>
      </div>
    </footer>
  );
};

export default Footer;
