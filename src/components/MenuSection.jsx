import { useEffect, useMemo, useRef, useState } from "react";
import { DietMarker } from "./DietMarker";

const ROLL_TIERS = [
  "Classic",
  "Favourites",
  "Signature",
  "Supreme",
  "Special",
  "2 fillers in 1 roll"
];

function makeCartKey(itemId, effectiveFormat) {
  return `${itemId}::${effectiveFormat}`;
}

function MenuItemCard({
  item,
  format,
  cart,
  onAdd,
  onUpdateQty,
  hideTierNote
}) {
  const hasMeal = typeof item.mealPrice === "number" && item.mealPrice > 0;
  const effectiveFormat = format === "meal" && hasMeal ? "meal" : "single";
  const activePrice = effectiveFormat === "meal" ? item.mealPrice : item.price;
  const key = makeCartKey(item.id, effectiveFormat);
  const inCart = cart.get(key);
  const isAvailable = item.available !== false;

  const altPriceHint = hasMeal
    ? effectiveFormat === "meal"
      ? `Meal (Item ₹${item.price})`
      : `Meal ₹${item.mealPrice}`
    : "Single rate";

  return (
    <article
      className={`menu-card ${inCart && isAvailable ? "menu-card--in-cart" : ""} ${
        !isAvailable ? "menu-card--sold-out" : ""
      }`}
    >
      <div className="menu-card-info">
        <div className="menu-card-name-row">
          <DietMarker diet={item.veg ? "veg" : "nonveg"} />
          <h4 className="menu-card-name">{item.name}</h4>
        </div>
        <p className="menu-card-meta">
          <span className="menu-card-price">&#8377;{activePrice}</span>
          <span> &middot; {altPriceHint}</span>
        </p>
        {item.note && !hideTierNote && (
          <p className="menu-card-note">{item.note}</p>
        )}
      </div>

      <div className="menu-card-action">
        {!isAvailable ? (
          <span className="sold-out-badge" aria-label={`${item.name} is sold out`}>
            Sold out
          </span>
        ) : !inCart ? (
          <button
            type="button"
            className="add-btn"
            aria-label={`Add ${item.name}`}
            onClick={() =>
              onAdd({
                key,
                itemId: item.id,
                format: effectiveFormat,
                name: item.name,
                price: activePrice
              })
            }
          >
            Add
          </button>
        ) : (
          <div className="qty-stepper">
            <button
              type="button"
              className="qty-btn"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => onUpdateQty(key, -1)}
            >
              -
            </button>
            <span className="qty-val">{inCart.qty}</span>
            <button
              type="button"
              className="qty-btn"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => onUpdateQty(key, 1)}
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function groupCategoryItems(items) {
  const tierSet = new Set(ROLL_TIERS.map((t) => t.toLowerCase()));
  const hasTierNotes = items.some(
    (item) => item.note && tierSet.has(item.note.trim().toLowerCase())
  );

  if (!hasTierNotes) {
    return [{ label: null, items, isTierGroup: false }];
  }

  const map = new Map();
  items.forEach((item) => {
    const rawNote = (item.note || "").trim();
    const isKnownTier = rawNote && tierSet.has(rawNote.toLowerCase());
    const key = isKnownTier ? rawNote : "More";
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(item);
  });

  const groups = [];
  ROLL_TIERS.forEach((tier) => {
    for (const [k, list] of map.entries()) {
      if (k.toLowerCase() === tier.toLowerCase()) {
        groups.push({ label: k, items: list, isTierGroup: true });
        map.delete(k);
      }
    }
  });
  for (const [k, list] of map.entries()) {
    groups.push({ label: k, items: list, isTierGroup: true });
  }
  return groups;
}

export function MenuSection({
  menu,
  diet,
  onDietChange,
  format,
  onFormatChange,
  search,
  onSearchChange,
  cart,
  onAdd,
  onUpdateQty
}) {
  const sortedCategories = useMemo(
    () => [...menu.categories].sort((a, b) => a.order - b.order),
    [menu.categories]
  );

  const [activeCategoryId, setActiveCategoryId] = useState(
    () => sortedCategories[0]?.id || ""
  );
  const tabBarRef = useRef(null);

  const query = search.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    return sortedCategories
      .map((cat) => {
        const catItems = menu.items.filter((item) => {
          if (item.categoryId !== cat.id) return false;
          if (diet === "veg" && !item.veg) return false;
          if (diet === "nonveg" && item.veg) return false;
          if (query) {
            const nameMatch = item.name.toLowerCase().includes(query);
            const noteMatch = (item.note || "").toLowerCase().includes(query);
            const catMatch = cat.name.toLowerCase().includes(query);
            return nameMatch || noteMatch || catMatch;
          }
          return true;
        });

        return {
          category: cat,
          items: catItems,
          groups: groupCategoryItems(catItems)
        };
      })
      .filter((sec) => {
        if (query || diet !== "all") {
          return sec.items.length > 0;
        }
        return true;
      });
  }, [sortedCategories, menu.items, diet, query]);

  useEffect(() => {
    if (
      visibleSections.length > 0 &&
      !visibleSections.some((s) => s.category.id === activeCategoryId)
    ) {
      setActiveCategoryId(visibleSections[0].category.id);
    }
  }, [visibleSections, activeCategoryId]);

  useEffect(() => {
    if (visibleSections.length === 0) return;

    function handleScroll() {
      const offset = 165;
      let currentId = visibleSections[0].category.id;
      for (const sec of visibleSections) {
        const el = document.getElementById(`cat-${sec.category.id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          currentId = sec.category.id;
        }
      }
      setActiveCategoryId(currentId);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [visibleSections]);

  useEffect(() => {
    const navEl = tabBarRef.current;
    if (!navEl || !activeCategoryId) return;
    const activeBtn = navEl.querySelector(`[data-cat-pill="${activeCategoryId}"]`);
    if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
      activeBtn.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center"
      });
    }
  }, [activeCategoryId]);

  function handleScrollToCategory(catId) {
    setActiveCategoryId(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const totalMatches = visibleSections.reduce(
    (sum, sec) => sum + sec.items.length,
    0
  );

  return (
    <section id="menu" className="section section--bordered">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Full Menu</h2>
          <p className="section-subtitle">
            Browse Rolls, Burgers, Sandwiches, Fries &amp; Add-ons. Build your order and send it straight on WhatsApp.
          </p>
        </div>

        <div className="menu-controls" aria-label="Menu filters">
          <div className="controls-top">
            <div
              className="switch-group switch-group--3"
              role="group"
              aria-label="Diet filter"
            >
              <button
                type="button"
                className={`switch-btn ${diet === "all" ? "is-active" : ""}`}
                aria-pressed={diet === "all"}
                onClick={() => onDietChange("all")}
              >
                All
              </button>
              <button
                type="button"
                className={`switch-btn ${diet === "veg" ? "is-active" : ""}`}
                aria-pressed={diet === "veg"}
                onClick={() => onDietChange("veg")}
              >
                <DietMarker diet="veg" />
                <span>Veg</span>
              </button>
              <button
                type="button"
                className={`switch-btn ${diet === "nonveg" ? "is-active" : ""}`}
                aria-pressed={diet === "nonveg"}
                onClick={() => onDietChange("nonveg")}
              >
                <DietMarker diet="nonveg" />
                <span>Non-veg</span>
              </button>
            </div>

            <div className="format-wrap">
              <div
                className="switch-group switch-group--2"
                role="group"
                aria-label="Item or Meal price"
              >
                <button
                  type="button"
                  className={`switch-btn ${format === "single" ? "is-active" : ""}`}
                  aria-pressed={format === "single"}
                  onClick={() => onFormatChange("single")}
                >
                  Item
                </button>
                <button
                  type="button"
                  className={`switch-btn ${format === "meal" ? "is-active" : ""}`}
                  aria-pressed={format === "meal"}
                  onClick={() => onFormatChange("meal")}
                >
                  Meal
                </button>
              </div>
              <p className="format-note">
                Meal = Item + Fries + Cold Drink (where available)
              </p>
            </div>
          </div>

          <div className="search-wrap">
            <label htmlFor="menuSearch" className="sr-only">
              Search menu
            </label>
            <input
              type="search"
              id="menuSearch"
              className="search-input"
              placeholder="Search rolls, burgers, sandwiches, fries, or add-ons..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              autoComplete="off"
            />
            {search.length > 0 && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {visibleSections.length > 0 && (
        <div className="sticky-category-nav" ref={tabBarRef}>
          <div className="container">
            <div
              className="category-tabs-scroll"
              role="navigation"
              aria-label="Menu categories"
            >
              {visibleSections.map(({ category }) => {
                const isActive = activeCategoryId === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    data-cat-pill={category.id}
                    className={`category-pill ${isActive ? "is-active" : ""}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => handleScrollToCategory(category.id)}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="container">
        {query !== "" && (
          <div className="menu-status" aria-live="polite">
            Found {totalMatches} {totalMatches === 1 ? "item" : "items"} matching &ldquo;
            {search.trim()}&rdquo;
          </div>
        )}

        {visibleSections.length === 0 ? (
          <div className="empty-state">
            No menu items match your filters. Try clearing search or switching Veg / Non-veg.
          </div>
        ) : (
          <div className="menu-categories-stack">
            {visibleSections.map(({ category, items, groups }) => (
              <div
                key={category.id}
                id={`cat-${category.id}`}
                className="category-section"
              >
                <div className="category-section-head">
                  <h3 className="category-section-title">{category.name}</h3>
                  <span className="category-section-count">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="empty-state">
                    No items in this category yet.
                  </div>
                ) : (
                  <div className="menu-groups">
                    {groups.map((grp) => (
                      <div
                        className="tier-block"
                        key={grp.label || "default"}
                      >
                        {grp.label && (
                          <div className="tier-header">
                            <h4 className="tier-title">{grp.label}</h4>
                            <span className="tier-price-tag">
                              {grp.items.length}{" "}
                              {grp.items.length === 1 ? "option" : "options"}
                            </span>
                          </div>
                        )}
                        <div className="tier-grid">
                          {grp.items.map((item) => (
                            <MenuItemCard
                              key={item.id}
                              item={item}
                              format={format}
                              cart={cart}
                              onAdd={onAdd}
                              onUpdateQty={onUpdateQty}
                              hideTierNote={
                                grp.isTierGroup &&
                                grp.label &&
                                grp.label.toLowerCase() !== "2 fillers in 1 roll"
                              }
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
