import mongoose from "mongoose";

const { Schema, model } = mongoose;

/* ───────────── Product ───────────── */
const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    tagline: String,
    description: String,
    badge: String,
    variants: [
      {
        _id: false,
        label: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
      },
    ],
    highlights: [String],
    usage: String,
    caution: String,
    storage: String,
    ingredients: [{ _id: false, name: String, qty: String }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

/* ───────────── Order ───────────── */
const orderSchema = new Schema(
  {
    orderNumber: { type: String, unique: true, index: true },
    items: [
      {
        _id: false,
        slug: String,
        name: String,
        variant: String,
        price: Number,
        qty: Number,
      },
    ],
    customer: {
      name: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, index: true },
      email: { type: String, trim: true, lowercase: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    subtotal: Number,
    shipping: { type: Number, default: 0 },
    total: Number,
    paymentMode: { type: String, enum: ["full", "advance10"], default: "advance10" },
    payNow: Number,
    payOnDelivery: Number,
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    status: {
      type: String,
      enum: ["placed", "confirmed", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
    ageConfirmed: { type: Boolean, default: false },
    note: String,
  },
  { timestamps: true }
);

/* ───────────── Review (verified buyers only) ───────────── */
const reviewSchema = new Schema(
  {
    productSlug: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true, trim: true, maxlength: 800 },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);
reviewSchema.index({ productSlug: 1, orderNumber: 1 }, { unique: true });

/* ───────────── Callback request ───────────── */
const callbackSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true },
    preferredTime: { type: String, default: "Anytime" },
    interest: { type: String, default: "Not sure" },
    message: { type: String, maxlength: 500 },
    status: { type: String, enum: ["new", "called", "closed"], default: "new" },
  },
  { timestamps: true }
);

export const Product = model("Product", productSchema);
export const Order = model("Order", orderSchema);
export const Review = model("Review", reviewSchema);
export const Callback = model("Callback", callbackSchema);
