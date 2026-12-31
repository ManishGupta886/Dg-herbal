import type { Product } from "./types";

/** Used when the API is unreachable, so the storefront always renders. */
export const FALLBACK_PRODUCTS: Product[] = [
  {
    slug: "maharaja-majun",
    name: "Maharaja Majun",
    tagline: "Rooted in Tradition. Crafted with Care.",
    description:
      "An Ayurvedic herbal paste with 30+ herbs and 6+ bhasmas, as printed on the label.",
    badge: "Signature",
    variants: [
      { label: "500g", price: 15000 },
      { label: "1kg", price: 30000 },
    ],
    highlights: [
      "Boosts Energy & Stamina",
      "Boosts Immunity & Vitality",
      "Supports Mental & Sexual Wellness",
    ],
    usage:
      "Take 5g to 10g twice daily with warm milk or water. Use consistently for 3 months for best results.",
    caution: "For men 18+ years only. To be taken under medical supervision only.",
    storage: "Store in a cool, dry & dark place. Protect from light. Keep tightly closed.",
    ingredients: [],
  },
  {
    slug: "power-up",
    name: "Power Up",
    tagline: "Last Longer, Stay Stronger",
    description: "Herbal tablets — preservative free.",
    badge: "New",
    variants: [{ label: "30 tablets", price: 5500 }],
    highlights: ["Boost stamina", "Stronger erections", "Improve fertility", "Preservative free", "100% safe"],
    usage:
      "Take 5g to 10g twice daily with warm milk or water. Use consistently for 3 months for best results.",
    caution: "To be taken under medical supervision only.",
    storage: "Cool, dry & dark place. Protect from light & moisture. Keep tightly closed.",
    ingredients: [
      { name: "Vang Bhasma", qty: "2.5g" },
      { name: "Abhrak Bhasma", qty: "2.5g" },
      { name: "Trivang Bhasma", qty: "2.5g" },
      { name: "Rumi Mastagi", qty: "2.5g" },
      { name: "Shilajit", qty: "2.5g" },
      { name: "Badh Milk", qty: "3g" },
      { name: "Pipal Phal", qty: "3g" },
      { name: "Bahman Safed", qty: "3g" },
      { name: "Pan Jadd", qty: "4.5g" },
      { name: "Talmakhana", qty: "5g" },
      { name: "Choti Elaichi", qty: "5g" },
      { name: "Salam Panja", qty: "5g" },
      { name: "Kah Ajwain", qty: "5g" },
      { name: "Kamarkas", qty: "5g" },
      { name: "Sat Biroja", qty: "5g" },
      { name: "Beej Band", qty: "6g" },
      { name: "Imli Beej", qty: "6g" },
      { name: "Dal Chini", qty: "6g" },
      { name: "Isabgol Bhusi", qty: "9g" },
      { name: "Dhaga Mishri", qty: "17g" },
    ],
  },
];

export interface FaqGroup {
  title: string;
  items: { q: string; a: string }[];
}

export const FAQ: FaqGroup[] = [
  {
    title: "Orders & payment",
    items: [
      {
        q: "How does 10% cash on delivery work?",
        a: "You can pay the full amount online, or pay 10% of the order total online to confirm the order. The rest is paid in cash or UPI when the parcel arrives. Checkout shows the exact split before you pay. Cash on delivery without the 10% advance is not available.",
      },
      {
        q: "Is it safe to pay online?",
        a: "Yes. Payments are handled by our payment partner on their secure page. Your card, UPI and bank details never reach our servers.",
      },
      {
        q: "Can I cancel or change my order?",
        a: "You can cancel free of charge before the order ships, using Track order (order number + mobile number) or by messaging us. Anything paid online is refunded to the original payment method. Once shipped, an order can't be changed or cancelled; our returns policy applies.",
      },
      {
        q: "Do I need an account to order?",
        a: "No. You can check out as a guest — just your name, mobile number and address.",
      },
    ],
  },
  {
    title: "Delivery & tracking",
    items: [
      {
        q: "How long will my order take?",
        a: "Enter your pincode in the delivery checker on this page to see the expected date range.",
      },
      {
        q: "How do I track my order?",
        a: "We send a tracking link on WhatsApp when your order ships. You can also use Track order with your order number and mobile number.",
      },
      { q: "Is shipping free?", a: "Any shipping fee is shown at checkout before you pay." },
    ],
  },
  {
    title: "Returns & refunds",
    items: [
      {
        q: "What if my product arrives damaged or wrong?",
        a: "Tell us within 48 hours of delivery on WhatsApp or email with your order number and photos. We send a free replacement or refund you.",
      },
      {
        q: "Can I return a product I opened?",
        a: "Opened herbal products can't be returned for a change of mind, for hygiene and safety reasons. Unopened, sealed products follow our returns policy.",
      },
      {
        q: "How long do refunds take?",
        a: "Online payments are refunded to the original payment method as per our returns policy timing.",
      },
    ],
  },
  {
    title: "Products",
    items: [
      {
        q: "Should I check with a doctor before use?",
        a: "Please read the label first. If you are pregnant, nursing, taking medication or have a medical condition, consult a qualified doctor before use.",
      },
    ],
  },
];

export const STATES = [
  "Andhra Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Delhi","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jammu & Kashmir","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra",
  "Odisha","Punjab","Rajasthan","Tamil Nadu","Telangana","Uttar Pradesh","Uttarakhand","West Bengal","Other",
];
