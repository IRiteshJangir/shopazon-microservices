import mongoose from "mongoose";
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    discountPrice: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    brand: {
      type: String,
      default: "Generic",
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, "Stock is required"],
      default: 0,
      min: 0,
    },
    images: [
      {
        type: String,
      },
    ],
    attributes: {
      // Flexible attributes: TV ke liye screenSize, Shirt ke liye size/color
      type: Map,
      of: String,
      default: {},
    },
    rating: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: String, // Auth Service se aane wali admin ki user ID
    },
  },
  { timestamps: true },
);
// Search fast karne ke liye text index
productSchema.index({
  name: "text",
  description: "text",
  category: "text",
  brand: "text",
});

const Product = mongoose.model("Product", productSchema);
export default Product;
