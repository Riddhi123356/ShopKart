import { useState, useEffect } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const slides = [
  {
    title: "Great Freedom Sale",
    subtitle: "Up to 75% off on Electronics, Fashion & more",
    cta: "Shop the sale",
    href: "/search?sort=price_asc",
    bg: "from-[#2E7D32] to-[#1B5E20]",
  },
  {
    title: "New Season Fashion",
    subtitle: "Starting ₹299 — Deals on fashion & beauty",
    cta: "Explore fashion",
    href: "/category/Fashion",
    bg: "from-[#4A148C] to-[#311B92]",
  },
  {
    title: "Upgrade Your Setup",
    subtitle: "Top deals on laptops, monitors & accessories",
    cta: "Shop electronics",
    href: "/category/Electronics",
    bg: "from-[#0D47A1] to-[#01579B]",
  },
];

const Hero = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[index];

  return (
    <div className={`relative bg-gradient-to-r ${slide.bg} transition-colors duration-700`}>
      <div className="max-w-[1500px] mx-auto px-6 sm:px-10 py-14 sm:py-20 flex flex-col items-start gap-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white max-w-xl leading-tight">
          {slide.title}
        </h1>
        <p className="text-white/90 text-lg max-w-md">{slide.subtitle}</p>
        <a
          href={slide.href}
          className="mt-2 bg-accent hover:bg-accent-dark text-navy font-semibold px-6 py-2.5 rounded-full transition-colors"
        >
          {slide.cta}
        </a>
      </div>

      <button
        onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full"
        aria-label="Previous slide"
      >
        <FaChevronLeft />
      </button>
      <button
        onClick={() => setIndex((i) => (i + 1) % slides.length)}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full"
        aria-label="Next slide"
      >
        <FaChevronRight />
      </button>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`w-2 h-2 rounded-full transition-colors ${i === index ? "bg-accent" : "bg-white/40"}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default Hero;
