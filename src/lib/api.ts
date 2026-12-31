import { FALLBACK_PRODUCTS } from "./data";
import type { Customer, OrderItem, OrderSummary, PaymentMode, Product, Review } from "./types";

const BASE: string =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

/** Server replied, but with an error (validation etc.). Show message to the user. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Server could not be reached → we fall back to local/offline mode. */
class NetworkError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      signal: AbortSignal.timeout(7000),
    });
  } catch {
    throw new NetworkError("offline");
  }
  const json = (await res.json().catch(() => null)) as (T & { ok?: boolean; message?: string }) | null;
  if (!json || typeof json !== "object") throw new NetworkError("offline");
  if (!res.ok || json.ok === false) throw new ApiError(json.message || "Request failed", res.status);
  return json;
}

const post = <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) });

/* ───────── local (offline) store ───────── */
const LS_ORDERS = "dg_orders_v1";
const LS_CALLBACKS = "dg_callbacks_v1";

const readLS = <T>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") as T[];
  } catch {
    return [];
  }
};
const writeLS = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* ignore quota errors */
  }
};

interface LocalOrder extends OrderSummary {
  mobile: string;
}

const digits = (v: string) => v.replace(/\D/g, "").slice(-10);

/* ───────── public API ───────── */
export async function getProducts(): Promise<Product[]> {
  try {
    const r = await request<{ products: Product[] }>("/products");
    return r.products?.length ? r.products : FALLBACK_PRODUCTS;
  } catch {
    return FALLBACK_PRODUCTS;
  }
}

export interface PlaceOrderInput {
  items: { slug: string; variant: string; qty: number }[];
  customer: Customer;
  paymentMode: PaymentMode;
  ageConfirmed: boolean;
}

export async function placeOrder(input: PlaceOrderInput): Promise<{ order: OrderSummary; offline: boolean }> {
  try {
    const r = await post<{ order: OrderSummary }>("/orders", input);
    return { order: r.order, offline: false };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    // Offline fallback: build the order locally with catalogue prices
    const items: OrderItem[] = input.items.map((i) => {
      const p = FALLBACK_PRODUCTS.find((x) => x.slug === i.slug)!;
      const v = p.variants.find((x) => x.label === i.variant) ?? p.variants[0];
      return { slug: p.slug, name: p.name, variant: v.label, price: v.price, qty: i.qty };
    });
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const payNow = input.paymentMode === "full" ? total : Math.ceil(total * 0.1);
    const order: LocalOrder = {
      orderNumber: "DG" + Date.now().toString(36).toUpperCase().slice(-6),
      items,
      total,
      payNow,
      payOnDelivery: total - payNow,
      paymentMode: input.paymentMode,
      status: "placed",
      createdAt: new Date().toISOString(),
      city: input.customer.city,
      mobile: digits(input.customer.mobile),
    };
    writeLS(LS_ORDERS, [order, ...readLS<LocalOrder>(LS_ORDERS)]);
    return { order, offline: true };
  }
}

export async function lookupOrder(orderNumber: string, mobile: string): Promise<OrderSummary> {
  try {
    const r = await post<{ order: OrderSummary }>("/orders/lookup", { orderNumber, mobile });
    return r.order;
  } catch (e) {
    if (e instanceof ApiError && e.status !== 404) throw e;
    const local = readLS<LocalOrder>(LS_ORDERS).find(
      (o) => o.orderNumber === orderNumber.trim().toUpperCase() && o.mobile === digits(mobile)
    );
    if (local) return local;
    if (e instanceof ApiError) throw e;
    throw new ApiError("No order found with these details.", 404);
  }
}

export async function cancelOrder(orderNumber: string, mobile: string): Promise<void> {
  try {
    await post("/orders/cancel", { orderNumber, mobile });
  } catch (e) {
    if (e instanceof ApiError && e.status !== 404) throw e;
    const all = readLS<LocalOrder>(LS_ORDERS);
    const idx = all.findIndex((o) => o.orderNumber === orderNumber.trim().toUpperCase() && o.mobile === digits(mobile));
    if (idx === -1) throw e instanceof ApiError ? e : new ApiError("No order found.", 404);
    all[idx].status = "cancelled";
    writeLS(LS_ORDERS, all);
  }
}

export async function getReviews(): Promise<{ reviews: Review[]; count: number; average: number }> {
  try {
    return await request("/reviews");
  } catch {
    return { reviews: [], count: 0, average: 0 };
  }
}

export async function postReview(input: {
  orderNumber: string;
  mobile: string;
  productSlug: string;
  rating: number;
  comment: string;
  name: string;
}): Promise<void> {
  try {
    await post("/reviews", input);
  } catch (e) {
    if (e instanceof NetworkError)
      throw new ApiError("Reviews need a connection to our server. Please try again shortly.", 503);
    throw e;
  }
}

export async function requestCallback(input: {
  name: string;
  mobile: string;
  preferredTime: string;
  interest: string;
  message: string;
}): Promise<{ offline: boolean }> {
  try {
    await post("/callbacks", input);
    return { offline: false };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    writeLS(LS_CALLBACKS, [{ ...input, at: new Date().toISOString() }, ...readLS(LS_CALLBACKS)]);
    return { offline: true };
  }
}

export async function checkDelivery(pincode: string): Promise<{ from: string; to: string }> {
  try {
    const r = await request<{ from: string; to: string }>(`/delivery/${pincode}`);
    return { from: r.from, to: r.to };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (!/^[1-9]\d{5}$/.test(pincode)) throw new ApiError("Enter a valid 6-digit pincode.", 400);
    const z = pincode[0];
    const d = ["1", "3"].includes(z) ? [2, 4] : ["2", "4", "5"].includes(z) ? [4, 6] : [5, 8];
    const at = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
    return { from: at(d[0]), to: at(d[1]) };
  }
}
