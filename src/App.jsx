import { useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { WhatWeServe } from "./components/WhatWeServe";
import { MenuSection } from "./components/MenuSection";
import { OrderOnline } from "./components/OrderOnline";
import { VisitUs } from "./components/VisitUs";
import { Footer } from "./components/Footer";
import { OrderDock } from "./components/OrderDock";

export function App() {
  const [activeTab, setActiveTab] = useState("rolls");
  const [diet, setDiet] = useState("veg");
  const [format, setFormat] = useState("single");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(() => new Map());
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleSelectServingCategory(menuTab) {
    setActiveTab(menuTab);
    setSearch("");
    const el = document.getElementById("menu");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleTabChange(nextTab) {
    setActiveTab(nextTab);
    if (nextTab === "rolls" && diet === "all") {
      setDiet("veg");
    }
  }

  function handleAddToCart(item) {
    setCart((prev) => {
      const next = new Map(prev);
      const existing = next.get(item.key);
      if (existing) {
        next.set(item.key, { ...existing, qty: existing.qty + 1 });
      } else {
        next.set(item.key, {
          key: item.key,
          category: item.category,
          diet: item.diet,
          format: item.format,
          name: item.name,
          price: item.price,
          qty: 1
        });
      }
      return next;
    });
  }

  function handleUpdateQty(key, delta) {
    setCart((prev) => {
      const next = new Map(prev);
      const existing = next.get(key);
      if (!existing) return prev;
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) {
        next.delete(key);
      } else {
        next.set(key, { ...existing, qty: nextQty });
      }
      if (next.size === 0) {
        setDrawerOpen(false);
      }
      return next;
    });
  }

  function handleClearOrder() {
    setCart(new Map());
    setDrawerOpen(false);
  }

  return (
    <>
      <Header />
      <main id="top">
        <Hero />
        <WhatWeServe onSelectCategory={handleSelectServingCategory} />
        <MenuSection
          activeTab={activeTab}
          onTabChange={handleTabChange}
          diet={diet}
          onDietChange={setDiet}
          format={format}
          onFormatChange={setFormat}
          search={search}
          onSearchChange={setSearch}
          cart={cart}
          onAdd={handleAddToCart}
          onUpdateQty={handleUpdateQty}
        />
        <OrderOnline />
        <VisitUs />
      </main>
      <Footer />
      <OrderDock
        cart={cart}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((open) => !open)}
        onCloseDrawer={() => setDrawerOpen(false)}
        onClearOrder={handleClearOrder}
        onUpdateQty={handleUpdateQty}
      />
    </>
  );
}

export default App;
