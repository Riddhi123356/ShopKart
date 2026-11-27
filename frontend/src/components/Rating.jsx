import { FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";

const Rating = ({ value = 0, numReviews, size = "text-sm" }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (value >= i) stars.push(<FaStar key={i} />);
    else if (value >= i - 0.5) stars.push(<FaStarHalfAlt key={i} />);
    else stars.push(<FaRegStar key={i} />);
  }
  return (
    <div className={`flex items-center gap-1 ${size}`}>
      <div className="flex text-accent-dark">{stars}</div>
      {numReviews !== undefined && (
        <span className="text-link hover:underline hover:text-priceRed cursor-pointer">
          {numReviews.toLocaleString()}
        </span>
      )}
    </div>
  );
};

export default Rating;
