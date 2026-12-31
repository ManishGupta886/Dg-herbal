export interface Variant {
  label: string;
  price: number;
}

export interface Ingredient {
  name: string;
  qty: string;
}

export interface Product {
  slug: string;
  name: string;
  tagline?: string;
  description?: string;
  badge?: string;
  variants: Variant[];
  highlights: string[];
  usage?: string;
  caution?: string;
  storage?: string;
  ingredients: Ingredient[];
}

export interface OrderItem {
  slug: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
}

export type PaymentMode = "full" | "advance10";
export type OrderStatus = "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderSummary {
  orderNumber: string;
  items: OrderItem[];
  total: number;
  payNow: number;
  payOnDelivery: number;
  paymentMode: PaymentMode;
  status: OrderStatus;
  createdAt: string;
  city?: string;
}

export interface Customer {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Review {
  _id?: string;
  productSlug: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}
