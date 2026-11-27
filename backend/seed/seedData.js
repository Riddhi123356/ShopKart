const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Cart = require("../models/Cart");

// LoremFlickr returns real Flickr photos matching the given keyword(s),
// so products actually look like what they are (unlike random picsum photos).
const img = (keywords) => `https://loremflickr.com/600/600/${keywords}`;

const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

// Fetches real, keyword-matched product photos from Unsplash. Falls back
// silently (keeps the placeholder already on the product) if no API key is
// set, the request fails, or no results are found — the seed never crashes
// because of an image lookup problem.
const fetchUnsplashImages = async (query, count = 2) => {
  if (!UNSPLASH_ACCESS_KEY) return null;
  try {
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
        query
      )}&per_page=${count}&orientation=squarish&client_id=${UNSPLASH_ACCESS_KEY}`
    );
    if (!res.ok) {
      console.warn(`  ⚠ Unsplash request failed for "${query}" (status ${res.status})`);
      return null;
    }
    const data = await res.json();
    const urls = (data.results || []).map((r) => `${r.urls.regular}&w=600&h=600&fit=crop`);
    return urls.length > 0 ? urls : null;
  } catch (err) {
    console.warn(`  ⚠ Unsplash fetch error for "${query}": ${err.message}`);
    return null;
  }
};

// Generates a realistic-looking price history that trends downward toward
// the product's current price, so the price-drop badge and chart have
// something interesting to show immediately after seeding.
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const buildPriceHistory = (currentPrice) => [
  { price: Math.round(currentPrice * 1.18), date: daysAgo(21) },
  { price: Math.round(currentPrice * 1.1), date: daysAgo(14) },
  { price: Math.round(currentPrice * 1.05), date: daysAgo(7) },
  { price: currentPrice, date: daysAgo(1) },
];

const users = [
  { name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin" },
  { name: "Test Customer", email: "customer@example.com", password: "customer123", role: "customer" },
];

const products = [
  {
    title: "Wireless Bluetooth Earbuds with Active Noise Cancellation",
    brand: "SoundCore",
    description:
      "Experience immersive sound with these true wireless earbuds featuring active noise cancellation, 30-hour battery life with the charging case, and IPX5 water resistance. Perfect for workouts, commutes, and calls.",
    bulletPoints: [
      "Active Noise Cancellation blocks up to 98% of ambient noise",
      "30 hours total playback with charging case",
      "IPX5 sweat and water resistant",
      "Bluetooth 5.3 for stable, low-latency connection",
      "Touch controls and voice assistant support",
    ],
    category: "Electronics",
    subCategory: "Headphones",
    imageQuery: "wireless earbuds",
    images: ["https://loremflickr.com/600/600/earbuds"],
    price: 1999,
    mrp: 4999,
    stock: 150,
    isFeatured: true,
    tags: ["earbuds", "wireless", "audio"],
    specifications: [
      { key: "Battery Life", value: "8h (earbuds) + 22h (case)" },
      { key: "Connectivity", value: "Bluetooth 5.3" },
      { key: "Water Resistance", value: "IPX5" },
    ],
  },
  {
    title: "27-inch QHD IPS Monitor, 165Hz, HDR10",
    brand: "ViewMax",
    description:
      "A 27-inch QHD (2560x1440) IPS gaming monitor with 165Hz refresh rate, 1ms response time, and HDR10 support. Ideal for gaming, design work, and productivity with a tilt-adjustable stand.",
    bulletPoints: [
      "2560x1440 QHD IPS panel with 99% sRGB",
      "165Hz refresh rate, 1ms MPRT response time",
      "HDR10 support for vivid contrast",
      "Tilt, height and swivel adjustable stand",
      "HDMI 2.0 x2, DisplayPort 1.4",
    ],
    category: "Electronics",
    subCategory: "Monitors",
    imageQuery: "computer monitor gaming",
    images: ["https://loremflickr.com/600/600/monitor"],
    price: 15999,
    mrp: 22999,
    stock: 40,
    isFeatured: true,
    tags: ["monitor", "gaming", "display"],
    specifications: [
      { key: "Resolution", value: "2560x1440" },
      { key: "Refresh Rate", value: "165Hz" },
      { key: "Panel Type", value: "IPS" },
    ],
  },
  {
    title: "Smart Fitness Watch with Heart Rate & SpO2 Monitor",
    brand: "PulseFit",
    description:
      "Track your health round the clock with this smart watch featuring continuous heart rate monitoring, SpO2 tracking, 100+ sports modes, and up to 10 days of battery life. Compatible with Android and iOS.",
    bulletPoints: [
      "1.43-inch AMOLED always-on display",
      "24/7 heart rate & SpO2 monitoring",
      "100+ sports modes with GPS tracking",
      "Up to 10 days battery on single charge",
      "5ATM water resistance",
    ],
    category: "Electronics",
    subCategory: "Wearables",
    imageQuery: "smartwatch fitness tracker",
    images: ["https://loremflickr.com/600/600/smartwatch"],
    price: 2499,
    mrp: 6999,
    stock: 200,
    isFeatured: true,
    tags: ["watch", "fitness", "wearable"],
  },
  {
    title: "10000mAh Fast Charging Power Bank, 22.5W",
    brand: "PowerJuice",
    description:
      "Never run out of battery with this compact 10000mAh power bank supporting 22.5W fast charging. Dual USB-A and one USB-C port let you charge multiple devices simultaneously.",
    bulletPoints: [
      "10000mAh high-capacity battery",
      "22.5W fast charging output",
      "Dual USB-A + USB-C ports",
      "LED digital display for battery status",
      "Compact and travel-friendly design",
    ],
    category: "Electronics",
    subCategory: "Accessories",
    imageQuery: "power bank charger",
    images: ["https://loremflickr.com/600/600/powerbank"],
    price: 899,
    mrp: 1999,
    stock: 300,
    tags: ["powerbank", "charging"],
  },
  {
    title: "Men's Classic Fit Cotton T-Shirt (Pack of 3)",
    brand: "UrbanThread",
    description:
      "Soft, breathable 100% cotton t-shirts in a classic fit. This pack of 3 comes in versatile everyday colors, perfect for casual wear or layering.",
    bulletPoints: [
      "100% combed cotton fabric",
      "Classic regular fit, crew neck",
      "Machine washable, colorfast",
      "Pack of 3 in assorted colors",
    ],
    category: "Fashion",
    subCategory: "Men's Clothing",
    imageQuery: "mens t-shirt",
    images: ["https://loremflickr.com/600/600/tshirt"],
    price: 799,
    mrp: 1499,
    stock: 500,
    isFeatured: true,
    tags: ["tshirt", "men", "clothing"],
  },
  {
    title: "Women's Summer Floral Maxi Dress",
    brand: "Blossom & Co.",
    description:
      "A flowy, lightweight maxi dress with a floral print, perfect for summer outings, beach days, or casual brunches. Features an adjustable waist tie and breathable fabric.",
    bulletPoints: [
      "Lightweight breathable fabric",
      "Adjustable waist tie for a flattering fit",
      "Machine washable",
      "Available in multiple sizes",
    ],
    category: "Fashion",
    subCategory: "Women's Clothing",
    imageQuery: "womens summer dress",
    images: ["https://loremflickr.com/600/600/dress"],
    price: 1299,
    mrp: 2999,
    stock: 120,
    isFeatured: true,
    tags: ["dress", "women", "summer"],
  },
  {
    title: "Running Shoes - Lightweight Breathable Sneakers",
    brand: "StrideX",
    description:
      "Engineered for comfort and performance, these lightweight running shoes feature breathable mesh uppers, cushioned soles, and durable rubber outsoles for daily training or casual wear.",
    bulletPoints: [
      "Breathable mesh upper",
      "Cushioned EVA midsole for shock absorption",
      "Durable rubber outsole with good grip",
      "Lightweight design for all-day comfort",
    ],
    category: "Fashion",
    subCategory: "Footwear",
    imageQuery: "running shoes sneakers",
    images: ["https://loremflickr.com/600/600/shoes"],
    price: 1799,
    mrp: 3499,
    stock: 180,
    isFeatured: true,
    tags: ["shoes", "running", "sneakers"],
  },
  {
    title: "Non-Stick Cookware Set (5 Pieces)",
    brand: "HomeChef",
    description:
      "A complete 5-piece non-stick cookware set including frying pan, saucepan with lid, and kadhai. Even heat distribution and durable coating make cooking and cleaning effortless.",
    bulletPoints: [
      "5-piece set: frying pan, saucepan, kadhai with lids",
      "PFOA-free non-stick coating",
      "Compatible with gas and induction stoves",
      "Ergonomic heat-resistant handles",
    ],
    category: "Home & Kitchen",
    subCategory: "Cookware",
    imageQuery: "cookware set kitchen",
    images: ["https://loremflickr.com/600/600/cookware"],
    price: 2199,
    mrp: 4499,
    stock: 90,
    isFeatured: true,
    tags: ["cookware", "kitchen", "nonstick"],
  },
  {
    title: "Memory Foam Bed Pillow (Set of 2)",
    brand: "SleepWell",
    description:
      "Ergonomically designed memory foam pillows that contour to your neck and shoulders for optimal spinal alignment and a restful night's sleep. Includes breathable, removable covers.",
    bulletPoints: [
      "Contouring memory foam for neck support",
      "Removable, machine-washable cover",
      "Hypoallergenic materials",
      "Set of 2 standard-size pillows",
    ],
    category: "Home & Kitchen",
    subCategory: "Bedding",
    imageQuery: "bed pillow",
    images: ["https://loremflickr.com/600/600/pillow"],
    price: 1099,
    mrp: 2199,
    stock: 150,
    tags: ["pillow", "bedding", "sleep"],
  },
  {
    title: "Split Air Conditioner 1.5 Ton, 5 Star Inverter",
    brand: "CoolBreeze",
    description:
      "Stay cool efficiently with this 1.5 ton 5-star inverter split AC. Features fast cooling mode, dust filtration, and low noise operation for year-round home comfort.",
    bulletPoints: [
      "1.5 Ton capacity, suitable for rooms up to 150 sq ft",
      "5-star energy rating for efficient cooling",
      "Inverter compressor with variable speed",
      "Anti-bacterial dust filter",
      "Turbo cooling mode",
    ],
    category: "Appliances",
    subCategory: "Air Conditioners",
    imageQuery: "air conditioner unit",
    images: ["https://loremflickr.com/600/600/airconditioner"],
    price: 32999,
    mrp: 45999,
    stock: 25,
    isFeatured: true,
    tags: ["ac", "appliance", "cooling"],
  },
  {
    title: "Double Door Refrigerator 260L Frost Free",
    brand: "CoolBreeze",
    description:
      "A spacious 260L frost-free double door refrigerator with adjustable shelves, a large vegetable crisper, and energy-efficient cooling technology for the modern kitchen.",
    bulletPoints: [
      "260L capacity, ideal for families of 3-4",
      "Frost-free technology, no manual defrosting",
      "Toughened glass shelves, adjustable",
      "Stabilizer-free operation",
    ],
    category: "Appliances",
    subCategory: "Refrigerators",
    imageQuery: "refrigerator kitchen",
    images: ["https://loremflickr.com/600/600/refrigerator"],
    price: 24999,
    mrp: 32999,
    stock: 30,
    tags: ["refrigerator", "appliance", "kitchen"],
  },
  {
    title: "Front Load Fully Automatic Washing Machine 7kg",
    brand: "WashPro",
    description:
      "A 7kg front-load fully automatic washing machine with multiple wash programs, in-built heater, and a quiet inverter motor for efficient, gentle cleaning of your clothes.",
    bulletPoints: [
      "7kg wash capacity",
      "15 wash programs including quick wash",
      "In-built water heater",
      "Inverter motor for quiet operation and durability",
    ],
    category: "Appliances",
    subCategory: "Washing Machines",
    imageQuery: "washing machine",
    images: ["https://loremflickr.com/600/600/washingmachine"],
    price: 21999,
    mrp: 28999,
    stock: 20,
    tags: ["washing machine", "appliance"],
  },
  {
    title: "Matte Lipstick Set (6 Shades)",
    brand: "GlowUp Cosmetics",
    description:
      "A set of 6 richly pigmented matte lipsticks in versatile shades from nude to bold red. Long-lasting, smudge-proof formula enriched with vitamin E for smooth application.",
    bulletPoints: [
      "6 highly pigmented matte shades",
      "Long-lasting, transfer-proof formula",
      "Enriched with Vitamin E",
      "Cruelty-free, dermatologically tested",
    ],
    category: "Beauty",
    subCategory: "Makeup",
    imageQuery: "lipstick makeup",
    images: ["https://loremflickr.com/600/600/lipstick"],
    price: 649,
    mrp: 1299,
    stock: 250,
    isFeatured: true,
    tags: ["lipstick", "makeup", "beauty"],
  },
  {
    title: "Vitamin C Brightening Face Serum, 30ml",
    brand: "GlowUp Cosmetics",
    description:
      "A lightweight vitamin C serum formulated to brighten skin tone, reduce dark spots, and boost collagen production. Suitable for all skin types, non-greasy formula.",
    bulletPoints: [
      "20% Vitamin C for visible brightening",
      "Reduces dark spots and hyperpigmentation",
      "Lightweight, fast-absorbing formula",
      "Suitable for all skin types",
    ],
    category: "Beauty",
    subCategory: "Skincare",
    imageQuery: "skincare serum bottle",
    images: ["https://loremflickr.com/600/600/serum"],
    price: 549,
    mrp: 999,
    stock: 200,
    tags: ["serum", "skincare", "beauty"],
  },
  {
    title: "The Silent Path — A Bestselling Mystery Novel",
    brand: "PageTurner Press",
    description:
      "A gripping mystery novel that follows detective Elena Cross as she unravels a decades-old disappearance in a small coastal town. A page-turner full of twists until the very last chapter.",
    bulletPoints: [
      "Bestselling mystery/thriller",
      "Paperback edition, 384 pages",
      "Perfect for fans of psychological thrillers",
    ],
    category: "Books",
    subCategory: "Fiction",
    imageQuery: "book novel",
    images: ["https://loremflickr.com/600/600/book"],
    price: 349,
    mrp: 599,
    stock: 400,
    tags: ["book", "fiction", "mystery"],
  },
  {
    title: "Yoga Mat with Carrying Strap, 6mm Thick",
    brand: "FlexFit",
    description:
      "A high-density, non-slip yoga mat that provides excellent cushioning and grip for yoga, pilates, and floor exercises. Comes with a convenient carrying strap.",
    bulletPoints: [
      "6mm thick for extra cushioning",
      "Non-slip textured surface",
      "Lightweight and easy to carry",
      "Includes carrying strap",
    ],
    category: "Sports & Outdoors",
    subCategory: "Fitness",
    imageQuery: "yoga mat",
    images: ["https://loremflickr.com/600/600/yogamat"],
    price: 599,
    mrp: 1199,
    stock: 220,
    isFeatured: true,
    tags: ["yoga", "fitness", "mat"],
  },
  {
    title: "Adjustable Dumbbell Set 20kg (Pair)",
    brand: "IronCore",
    description:
      "A space-saving adjustable dumbbell pair with a total weight of 20kg. Quickly change weight plates for a full range of strength training exercises at home.",
    bulletPoints: [
      "Adjustable from 2.5kg to 10kg per dumbbell",
      "Space-saving design for home gyms",
      "Durable cast iron plates with secure locking",
    ],
    category: "Sports & Outdoors",
    subCategory: "Fitness Equipment",
    imageQuery: "dumbbell weights",
    images: ["https://loremflickr.com/600/600/dumbbell"],
    price: 2999,
    mrp: 4999,
    stock: 60,
    tags: ["dumbbell", "fitness", "gym"],
  },
  {
    title: "Remote Control Stunt Car for Kids",
    brand: "PlayZone",
    description:
      "An exciting RC stunt car that performs 360-degree flips and rotations. Durable shockproof design with rechargeable battery, perfect for kids aged 6 and up.",
    bulletPoints: [
      "360-degree flips and stunts",
      "Rechargeable battery included",
      "Durable shockproof body",
      "Recommended for ages 6+",
    ],
    category: "Toys & Games",
    subCategory: "Remote Control Toys",
    imageQuery: "remote control toy car",
    images: ["https://loremflickr.com/600/600/rccar"],
    price: 999,
    mrp: 1999,
    stock: 150,
    isFeatured: true,
    tags: ["toy", "rc car", "kids"],
  },
  {
    title: "Wooden Building Blocks Set (100 Pieces)",
    brand: "PlayZone",
    description:
      "A classic 100-piece wooden building blocks set that encourages creativity and fine motor skill development. Made from smooth, non-toxic, child-safe wood.",
    bulletPoints: [
      "100 pieces in various shapes and colors",
      "Non-toxic, child-safe wood",
      "Encourages creativity and motor skills",
      "Comes with a storage bag",
    ],
    category: "Toys & Games",
    subCategory: "Building Toys",
    imageQuery: "wooden building blocks toy",
    images: ["https://loremflickr.com/600/600/blocks"],
    price: 799,
    mrp: 1499,
    stock: 180,
    tags: ["toy", "blocks", "kids"],
  },
  {
    title: "Stainless Steel Insulated Water Bottle, 1L",
    brand: "HydroLife",
    description:
      "Keep drinks cold for 24 hours or hot for 12 hours with this double-wall vacuum insulated stainless steel bottle. Leak-proof lid and durable powder-coated exterior.",
    bulletPoints: [
      "1L capacity, double-wall vacuum insulation",
      "Keeps cold 24h / hot 12h",
      "Leak-proof lid design",
      "BPA-free stainless steel",
    ],
    category: "Home & Kitchen",
    subCategory: "Drinkware",
    imageQuery: "steel water bottle",
    images: ["https://loremflickr.com/600/600/bottle"],
    price: 549,
    mrp: 999,
    stock: 300,
    tags: ["bottle", "hydration", "steel"],
  },
  {
    title: "Leather Laptop Backpack, Water Resistant",
    brand: "UrbanCarry",
    description:
      "A stylish and functional water-resistant laptop backpack with padded compartments for laptops up to 15.6 inches, multiple organizer pockets, and a comfortable padded back panel.",
    bulletPoints: [
      "Fits laptops up to 15.6 inches",
      "Water-resistant fabric",
      "Multiple compartments and organizer pockets",
      "Padded, breathable back panel",
    ],
    category: "Fashion",
    subCategory: "Bags",
    imageQuery: "laptop backpack",
    images: ["https://loremflickr.com/600/600/backpack"],
    price: 1499,
    mrp: 2999,
    stock: 130,
    isFeatured: true,
    tags: ["backpack", "bag", "laptop"],
  },
  {
    title: "Mechanical Gaming Keyboard with RGB Backlight",
    brand: "GameGear",
    description:
      "A durable mechanical gaming keyboard with customizable RGB backlighting, tactile blue switches, and anti-ghosting technology for a competitive edge.",
    bulletPoints: [
      "Tactile mechanical blue switches",
      "Customizable per-key RGB lighting",
      "Anti-ghosting with N-key rollover",
      "Durable aluminum top plate",
    ],
    category: "Electronics",
    subCategory: "Computer Accessories",
    imageQuery: "mechanical gaming keyboard",
    images: ["https://loremflickr.com/600/600/keyboard"],
    price: 2299,
    mrp: 3999,
    stock: 90,
    tags: ["keyboard", "gaming", "rgb"],
  },
  {
    title: "Wireless Gaming Mouse, 16000 DPI",
    brand: "GameGear",
    description:
      "A high-precision wireless gaming mouse with up to 16000 DPI, customizable RGB lighting, and a 70-hour battery life for extended gaming sessions.",
    bulletPoints: [
      "Up to 16000 DPI precision sensor",
      "70-hour battery life on a single charge",
      "6 programmable buttons",
      "Lightweight ergonomic design",
    ],
    category: "Electronics",
    subCategory: "Computer Accessories",
    imageQuery: "computer mouse gaming",
    images: ["https://loremflickr.com/600/600/mouse"],
    price: 1299,
    mrp: 2499,
    stock: 110,
    tags: ["mouse", "gaming", "wireless"],
  },
];

const importData = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.create(users);
    const adminUser = createdUsers.find((u) => u.role === "admin");

    const sampleProducts = products.map((p) => ({ ...p, priceHistory: buildPriceHistory(p.price) }));

    if (UNSPLASH_ACCESS_KEY) {
      console.log("Fetching real product photos from Unsplash…");
      for (const p of sampleProducts) {
        if (!p.imageQuery) continue;
        const realImages = await fetchUnsplashImages(p.imageQuery, 2);
        if (realImages) {
          p.images = realImages;
          console.log(`  ✓ ${p.imageQuery}`);
        } else {
          console.log(`  ✗ ${p.imageQuery} — using placeholder instead`);
        }
      }
    } else {
      console.log(
        "ℹ No UNSPLASH_ACCESS_KEY found in .env — using generic placeholder images instead of real photos."
      );
    }

    // Use create() (not insertMany) so the pre("save") hook that generates
    // each product's unique slug actually runs.
    await Product.create(sampleProducts);

    console.log("=================================");
    console.log("Data Imported Successfully!");
    console.log(`Admin login   -> email: admin@example.com | password: admin123`);
    console.log(`Customer login-> email: customer@example.com | password: customer123`);
    console.log("=================================");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Cart.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log("Data Destroyed!");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  destroyData();
} else {
  importData();
}
