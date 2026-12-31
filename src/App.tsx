import { useCallback, useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero, Marquee } from "@/components/Hero";
import { Ritual, Treasures, Virtues } from "@/components/Story";
import { PowerUp } from "@/components/PowerUp";
import { Archive } from "@/components/Archive";
import { Faq, Footer, Reviews, Talk } from "@/components/Counsel";
import { OrderModal } from "@/components/OrderModal";
import { TrackModal } from "@/components/TrackModal";
import { getProducts } from "@/lib/api";
import { FALLBACK_PRODUCTS } from "@/lib/data";
import type { Product } from "@/lib/types";

export default function App() {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [order, setOrder] = useState<{ open: boolean; initial: { slug: string; variant: string } | null }>({
    open: false,
    initial: null,
  });
  const [track, setTrack] = useState(false);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  const openOrder = useCallback((slug?: string, variant?: string) => {
    setOrder({ open: true, initial: slug ? { slug, variant: variant ?? "" } : null });
  }, []);
  const closeOrder = useCallback(() => setOrder((o) => ({ ...o, open: false })), []);
  const closeTrack = useCallback(() => setTrack(false), []);

  const majun = products.find((p) => p.slug === "maharaja-majun") ?? products[0];
  const power = products.find((p) => p.slug === "power-up") ?? products[1] ?? products[0];

  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar onOrder={() => openOrder()} onTrack={() => setTrack(true)} />
      <main>
        <Hero product={majun} onBuy={openOrder} />
        <Marquee />
        <Treasures />
        <Virtues />
        <Ritual />
        <PowerUp product={power} onBuy={openOrder} />
        <Archive />
        <Reviews products={products} />
        <Faq />
        <Talk products={products} />
      </main>
      <Footer onTrack={() => setTrack(true)} />

      <OrderModal open={order.open} onClose={closeOrder} products={products} initial={order.initial} />
      <TrackModal open={track} onClose={closeTrack} />
    </div>
  );
}
