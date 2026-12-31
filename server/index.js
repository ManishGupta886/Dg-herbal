import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { Product, Order, Review, Callback } from "./models.js";
import { products as seedProducts } from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dgherbal";

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json({ limit: "50kb" }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false }));

const api = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const isMobile = (v) => /^[6-9]\d{9}$/.test(String(v).replace(/\D/g, "").slice(-10));
const normMobile = (v) => String(v).replace(/\D/g, "").slice(-10);
const bad = (res, message, status = 400) => res.status(status).json({ ok: false, message });

/* ── Health ── */
api.get("/health", (_req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" })
);

/* ── Products ── */
api.get(
  "/products",
  wrap(async (_req, res) => {
    const items = await Product.find({ active: true }).sort({ createdAt: 1 }).lean();
    res.json({ ok: true, products: items });
  })
);

/* ── Delivery estimate by pincode ── */
api.get("/delivery/:pincode", (req, res) => {
  const pin = req.params.pincode;
  if (!/^[1-9]\d{5}$/.test(pin)) return bad(res, "Enter a valid 6-digit pincode.");
  // Simple zone logic: Punjab/Haryana/Delhi (1,3 prefix) are fastest
  const zone = pin[0];
  const days = ["1", "3"].includes(zone) ? [2, 4] : ["2", "4", "5"].includes(zone) ? [4, 6] : [5, 8];
  const fmt = (d) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + d);
    return dt.toISOString();
  };
  res.json({ ok: true, pincode: pin, from: fmt(days[0]), to: fmt(days[1]), serviceable: true });
});

/* ── Orders ── */
const genOrderNumber = () =>
  "DG" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);

api.post(
  "/orders",
  wrap(async (req, res) => {
    const { items, customer = {}, paymentMode = "advance10", ageConfirmed, note } = req.body || {};
    if (!Array.isArray(items) || !items.length) return bad(res, "Your order is empty.");
    if (!ageConfirmed) return bad(res, "Please confirm that you are 18+ years of age.");

    const name = clean(customer.name, 80);
    const mobile = normMobile(customer.mobile);
    const address = clean(customer.address, 300);
    const city = clean(customer.city, 60);
    const state = clean(customer.state, 60);
    const pincode = clean(customer.pincode, 6);
    if (name.length < 2) return bad(res, "Please enter your name.");
    if (!isMobile(mobile)) return bad(res, "Enter a valid 10-digit mobile number.");
    if (address.length < 6 || !city || !state) return bad(res, "Please enter your full address.");
    if (!/^[1-9]\d{5}$/.test(pincode)) return bad(res, "Enter a valid 6-digit pincode.");

    // Prices always come from the database – never trust the client.
    const orderItems = [];
    for (const it of items) {
      const product = await Product.findOne({ slug: clean(it.slug, 60), active: true });
      if (!product) return bad(res, "A product in your order is no longer available.");
      const variant = product.variants.find((v) => v.label === it.variant);
      if (!variant) return bad(res, `Invalid size for ${product.name}.`);
      const qty = Math.min(Math.max(parseInt(it.qty, 10) || 1, 1), 10);
      orderItems.push({ slug: product.slug, name: product.name, variant: variant.label, price: variant.price, qty });
    }

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = 0;
    const total = subtotal + shipping;
    const mode = paymentMode === "full" ? "full" : "advance10";
    const payNow = mode === "full" ? total : Math.ceil(total * 0.1);
    const payOnDelivery = total - payNow;

    const order = await Order.create({
      orderNumber: genOrderNumber(),
      items: orderItems,
      customer: { name, mobile, email: clean(customer.email, 120), address, city, state, pincode },
      subtotal,
      shipping,
      total,
      paymentMode: mode,
      payNow,
      payOnDelivery,
      ageConfirmed: true,
      note: clean(note, 300),
    });

    res.status(201).json({
      ok: true,
      order: {
        orderNumber: order.orderNumber,
        items: order.items,
        subtotal,
        shipping,
        total,
        paymentMode: mode,
        payNow,
        payOnDelivery,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  })
);

const findOwnOrder = async (orderNumber, mobile) =>
  Order.findOne({ orderNumber: clean(orderNumber, 20).toUpperCase(), "customer.mobile": normMobile(mobile) });

api.post(
  "/orders/lookup",
  wrap(async (req, res) => {
    const { orderNumber, mobile } = req.body || {};
    if (!orderNumber || !mobile) return bad(res, "Enter order number and mobile number.");
    const order = await findOwnOrder(orderNumber, mobile);
    if (!order) return bad(res, "No order found with these details.", 404);
    res.json({
      ok: true,
      order: {
        orderNumber: order.orderNumber,
        items: order.items,
        total: order.total,
        payNow: order.payNow,
        payOnDelivery: order.payOnDelivery,
        paymentMode: order.paymentMode,
        status: order.status,
        city: order.customer.city,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  })
);

api.post(
  "/orders/cancel",
  wrap(async (req, res) => {
    const { orderNumber, mobile } = req.body || {};
    const order = await findOwnOrder(orderNumber, mobile);
    if (!order) return bad(res, "No order found with these details.", 404);
    if (["shipped", "delivered"].includes(order.status))
      return bad(res, "This order has already shipped and can't be cancelled.", 409);
    order.status = "cancelled";
    await order.save();
    res.json({ ok: true, status: order.status });
  })
);

/* ── Reviews (verified buyers only) ── */
api.get(
  "/reviews",
  wrap(async (_req, res) => {
    const reviews = await Review.find().sort({ createdAt: -1 }).limit(30).select("-orderNumber").lean();
    const count = reviews.length;
    const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
    res.json({ ok: true, reviews, count, average });
  })
);

api.post(
  "/reviews",
  wrap(async (req, res) => {
    const { orderNumber, mobile, productSlug, rating, comment, name } = req.body || {};
    const order = await findOwnOrder(orderNumber, mobile);
    if (!order) return bad(res, "We couldn't verify this order. Check order number and mobile.", 404);
    if (order.status !== "delivered") return bad(res, "You can review once your order is delivered.", 403);
    if (!order.items.some((i) => i.slug === productSlug)) return bad(res, "That product isn't in this order.");
    const r = Number(rating);
    if (!(r >= 1 && r <= 5)) return bad(res, "Pick a rating between 1 and 5.");
    if (clean(comment, 800).length < 10) return bad(res, "Please write at least a few words.");
    try {
      const review = await Review.create({
        productSlug,
        orderNumber: order.orderNumber,
        name: clean(name, 60) || order.customer.name.split(" ")[0],
        rating: r,
        comment: clean(comment, 800),
      });
      res.status(201).json({ ok: true, id: review._id });
    } catch (e) {
      if (e.code === 11000) return bad(res, "You've already reviewed this product.", 409);
      throw e;
    }
  })
);

/* ── Callback requests ── */
api.post(
  "/callbacks",
  wrap(async (req, res) => {
    const { name, mobile, preferredTime, interest, message } = req.body || {};
    if (clean(name, 80).length < 2) return bad(res, "Please enter your name.");
    if (!isMobile(mobile)) return bad(res, "Enter a valid 10-digit mobile number.");
    const cb = await Callback.create({
      name: clean(name, 80),
      mobile: normMobile(mobile),
      preferredTime: clean(preferredTime, 40) || "Anytime",
      interest: clean(interest, 60) || "Not sure",
      message: clean(message, 500),
    });
    res.status(201).json({ ok: true, id: cb._id });
  })
);

app.use("/api", api);
app.use("/api", (_req, res) => bad(res, "Not found", 404));

/* ── Serve the built React app in production ── */
const dist = path.resolve(__dirname, "../dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ ok: false, message: "Something went wrong. Please try again." });
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    console.log("✔ MongoDB connected");
    if ((await Product.countDocuments()) === 0) {
      await Product.insertMany(seedProducts);
      console.log("✔ Seeded default products");
    }
    app.listen(PORT, () => console.log(`✔ API running on http://localhost:${PORT}/api`));
  } catch (e) {
    console.error("✘ Could not connect to MongoDB:", e.message);
    console.error("  Set MONGODB_URI in server/.env (local mongod or MongoDB Atlas).");
    process.exit(1);
  }
}
start();
