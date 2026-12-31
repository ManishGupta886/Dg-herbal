import "dotenv/config";
import mongoose from "mongoose";
import { Product } from "./models.js";
import { products } from "./seedData.js";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dgherbal";

await mongoose.connect(uri);
for (const p of products) {
  await Product.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true });
}
console.log(`Seeded ${products.length} products into ${uri}`);
await mongoose.disconnect();
