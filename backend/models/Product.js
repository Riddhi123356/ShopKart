const mongoose = require("mongoose");
const slugify = require("slugify");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    slug: { type: String, unique: true },
    brand: { type: String, trim: true, default: "Generic" },
    description: { type: String, required: [true, "Description is required"] },
    bulletPoints: [{ type: String }],
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    subCategory: { type: String, trim: true },
    images: [{ type: String, required: true }],
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    priceHistory: [
    {
      price: { type: Number, required: true },
      date: { type: Date, default: Date.now },
    },
   ],
    mrp: { type: Number, min: 0 },
    discountPercent: { type: Number, default: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, unique: true, sparse: true },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    reviews: [reviewSchema],
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
    specifications: [{ key: String, value: String }],
  },
  { timestamps: true }
);

productSchema.index({ title: "text", description: "text", brand: "text", category: "text" });

productSchema.pre("save", function (next) {
  if (this.isModified("title") || !this.slug) {
    this.slug = `${slugify(this.title, { lower: true, strict: true })}-${Date.now()
      .toString()
      .slice(-6)}`;
  }
  if (this.mrp && this.mrp > this.price) {
    this.discountPercent = Math.round(((this.mrp - this.price) / this.mrp) * 100);
  } else {
    this.discountPercent = 0;
  }
  // Record every price change (including the initial price on creation) so
  // we can show a price-history graph and detect recent price drops.
  if (this.isNew || this.isModified("price")) {
    const lastEntry = this.priceHistory[this.priceHistory.length - 1];
    if (!lastEntry || lastEntry.price !== this.price) {
      this.priceHistory.push({ price: this.price, date: new Date() });
    }
  }
  next();
});
module.exports = mongoose.model("Product", productSchema);
