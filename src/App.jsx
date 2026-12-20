import { useEffect, useMemo, useState } from "react";
import {
  getCachedMenu,
  getCachedSettings,
  getMenu,
  getSettings
} from "../storage.js";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { WhatWeServe } from "./components/WhatWeServe";
import { MenuSection } from "./components/MenuSection";
import { VisitUs } from "./components/VisitUs";
import { Footer } from "./components/Footer";
import { OrderDock } from "./components/OrderDock";

function isMenuChanged(prev, next) {
  if (!next) return false;
  if (next.updatedAt && prev.updatedAt && next.updatedAt > prev.updatedAt) {
    return true;
  }
  return (
    JSON.stringify(prev.categories) !== JSON.stringify(next.categories) ||
    JSON.stringify(prev.items) !== JSON.stringify(next.items)
  );
}

function isSettingsChanged(prev, next) {
  if (!next) return false;
  if (next.updatedAt && prev.updatedAt && next.updatedAt > prev.updatedAt) {
    return true;
  }
  return (
    prev.whatsappNumber !== next.whatsappNumber ||
    prev.phone !== next.phone ||
    prev.address !== next.address ||
    prev.openingTime !== next.openingTime ||
    prev.closingTime !== next.closingTime
  );
}

export function App() {
  const [menu, setMenu] = useState(() => getCachedMenu());
  const [settings, setSettings] = useState(() => getCachedSettings());
  const [diet, setDiet] = useState("all");
  const [format, setFormat] = useState("single");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(() => new Map());
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadLive() {
      const [remoteMenu, remoteSettings] = await Promise.all([
        getMenu(),
        getSettings()
      ]);
      if (cancelled) return;
      setMenu((prev) => (isMenuChanged(prev, remoteMenu) ? remoteMenu : prev));
      setSettings((prev) =>
        isSettingsChanged(prev, remoteSettings) ? remoteSettings : prev
      );
    }

    loadLive();
    return () => {
      cancelled = true;
    };
  }, []);

  const resolvedCartItems = useMemo(() => {
    const itemsById = new Map(menu.items.map((item) => [item.id, item]));
    const resolved = [];
    cart.forEach((entry) => {
      const liveItem = itemsById.get(entry.itemId);
      if (!liveItem || liveItem.available === false) return;
      const isMeal =
        entry.format === "meal" &&
        typeof liveItem.mealPrice === "number" &&
        liveItem.mealPrice > 0;
      const price = isMeal ? liveItem.mealPrice : liveItem.price;
      resolved.push({
        key: entry.key,
        itemId: liveItem.id,
        format: isMeal ? "meal" : "single",
        name: liveItem.name,
        price,
        qty: entry.qty
      });
    });
    return resolved;
  }, [cart, menu.items]);

  function handleSelectServingCategory(targetCategoryId) {
    setSearch("");
    setDiet("all");
    requestAnimationFrame(() => {
      const el =
        document.getElementById(`cat-${targetCategoryId}`) ||
        document.getElementById("menu");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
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
          itemId: item.itemId,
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
      <Header settings={settings} />
      <main id="top">
        <Hero settings={settings} />
        <WhatWeServe onSelectCategory={handleSelectServingCategory} />
        <MenuSection
          menu={menu}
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
        <VisitUs settings={settings} />
      </main>
      <Footer settings={settings} />
      <OrderDock
        cartItems={resolvedCartItems}
        settings={settings}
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
