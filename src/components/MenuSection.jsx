import {
  BURGERS_MENU,
  FRIES_MENU,
  MENU_TABS,
  ROLLS_MENU,
  SANDWICHES_MENU
} from "../data/menuData";
import { DietMarker } from "./DietMarker";

function makeItemKey(item) {
  return `${item.category}|${item.diet}|${item.format}|${item.name}`;
}

function MenuItemCard({ item, cart, onAdd, onUpdateQty }) {
  const key = makeItemKey(item);
  const inCart = cart.get(key);

  return (
    <article className={`menu-card ${inCart ? "menu-card--in-cart" : ""}`}>
      <div className="menu-card-info">
        <div className="menu-card-name-row">
          <DietMarker diet={item.diet} />
          <h4 className="menu-card-name">{item.name}</h4>
        </div>
        <p className="menu-card-meta">
          <span className="menu-card-price">&#8377;{item.price}</span>
          <span> &middot; {item.subtitle}</span>
        </p>
      </div>

      <div className="menu-card-action">
        {!inCart ? (
          <button
            type="button"
            className="add-btn"
            aria-label={`Add ${item.name}`}
            onClick={() => onAdd({ ...item, key })}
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

function getAllSearchableItems(format, rollDiet) {
  const isMeal = format === "meal";
  const results = [];

  ["veg", "nonveg"].forEach((d) => {
    const rollMenu = ROLLS_MENU[d];
    rollMenu.groups.forEach((group) => {
      const price = isMeal ? group.mealPrice : group.singlePrice;
      group.items.forEach((name) => {
        results.push({
          category: "rolls",
          groupLabel: `${rollMenu.label} Rolls · ${group.tier}`,
          diet: d,
          format,
          name,
          price,
          subtitle: isMeal ? "Meal (Roll + fries + cold drink)" : "Roll only"
        });
      });
    });
  });

  BURGERS_MENU.items.forEach((item) => {
    results.push({
      category: "burgers",
      groupLabel: `Burgers · ${item.diet === "veg" ? "Veg" : "Non-veg"}`,
      diet: item.diet,
      format,
      name: item.name,
      price: isMeal ? item.mealPrice : item.singlePrice,
      subtitle: isMeal ? "Meal (Burger + fries + cold drink)" : "Burger only"
    });
  });

  SANDWICHES_MENU.items.forEach((item) => {
    results.push({
      category: "sandwiches",
      groupLabel: `Sandwiches · ${item.diet === "veg" ? "Veg" : "Non-veg"}`,
      diet: item.diet,
      format,
      name: item.name,
      price: isMeal ? item.mealPrice : item.singlePrice,
      subtitle: isMeal ? "Meal (Sandwich + fries + cold drink)" : "Sandwich only"
    });
  });

  FRIES_MENU.items.forEach((item) => {
    results.push({
      category: "fries",
      groupLabel: "Fries",
      diet: item.diet,
      format: "rate",
      name: item.name,
      price: item.singlePrice,
      subtitle: "Regular portion"
    });
  });

  return results;
}

export function MenuSection({
  activeTab,
  onTabChange,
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
  const isMeal = format === "meal";
  const query = search.trim().toLowerCase();
  const effectiveRollDiet = diet === "nonveg" ? "nonveg" : "veg";

  const singleLabel =
    activeTab === "burgers"
      ? "Burger only"
      : activeTab === "sandwiches"
        ? "Sandwich only"
        : "Roll only";

  const mealNote =
    activeTab === "rolls"
      ? ROLLS_MENU[effectiveRollDiet].mealComboNote
      : activeTab === "burgers"
        ? BURGERS_MENU.mealComboNote
        : activeTab === "sandwiches"
          ? SANDWICHES_MENU.mealComboNote
          : "All Fries are served at single rate (Taxes extra)";

  function renderRollsContent() {
    const rollMenu = ROLLS_MENU[effectiveRollDiet];
    return (
      <>
        <div className="menu-status" aria-live="polite">
          Showing {rollMenu.label} Rolls &middot;{" "}
          {isMeal ? rollMenu.mealComboNote : "Single roll prices"}
        </div>

        <div className="menu-groups">
          {rollMenu.groups.map((group) => {
            const price = isMeal ? group.mealPrice : group.singlePrice;
            return (
              <div className="tier-block" key={group.tier}>
                <div className="tier-header">
                  <h3 className="tier-title">{group.tier}</h3>
                  <span className="tier-price-tag">
                    &#8377;{price} ({isMeal ? "Meal" : "Roll"})
                  </span>
                </div>
                <div className="tier-grid">
                  {group.items.map((name) => (
                    <MenuItemCard
                      key={name}
                      item={{
                        category: "rolls",
                        diet: effectiveRollDiet,
                        format,
                        name,
                        price,
                        subtitle: isMeal
                          ? "Meal (1 roll + fries + cold drink)"
                          : "Roll only"
                      }}
                      cart={cart}
                      onAdd={onAdd}
                      onUpdateQty={onUpdateQty}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="addons-section">
          <div className="addons-head">
            <h3 className="addons-title">Add-ons</h3>
            <span className="addons-sub">For {rollMenu.label} rolls</span>
          </div>
          <div className="addons-grid">
            {rollMenu.addons.map((addon) => (
              <MenuItemCard
                key={addon.id}
                item={{
                  category: "addon",
                  diet: addon.diet,
                  format: "addon",
                  name: addon.name,
                  price: addon.price,
                  subtitle: "Roll add-on"
                }}
                cart={cart}
                onAdd={onAdd}
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  function renderBurgersOrSandwiches(menuData, categoryId, singularLabel) {
    const filtered = menuData.items.filter((item) => {
      if (diet === "veg" || diet === "nonveg") {
        return item.diet === diet;
      }
      return true;
    });

    const vegItems = filtered.filter((i) => i.diet === "veg");
    const nonVegItems = filtered.filter((i) => i.diet === "nonveg");

    const sections = [
      { label: "Veg", items: vegItems },
      { label: "Non-veg", items: nonVegItems }
    ].filter((s) => s.items.length > 0);

    return (
      <>
        <div className="menu-status" aria-live="polite">
          Showing {filtered.length} {categoryId} &middot;{" "}
          {isMeal ? menuData.mealComboNote : `${singularLabel} prices`}
        </div>

        <div className="menu-groups">
          {sections.map((sec) => (
            <div className="tier-block" key={sec.label}>
              <div className="tier-header">
                <h3 className="tier-title">{sec.label}</h3>
                <span className="tier-price-tag">
                  {isMeal ? "Meal Combo" : singularLabel}
                </span>
              </div>
              <div className="tier-grid">
                {sec.items.map((item) => (
                  <MenuItemCard
                    key={item.name}
                    item={{
                      category: categoryId,
                      diet: item.diet,
                      format,
                      name: item.name,
                      price: isMeal ? item.mealPrice : item.singlePrice,
                      subtitle: isMeal
                        ? `Meal (${singularLabel.toLowerCase()} + fries + cold drink)`
                        : singularLabel
                    }}
                    cart={cart}
                    onAdd={onAdd}
                    onUpdateQty={onUpdateQty}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="addons-section">
          <div className="addons-head">
            <h3 className="addons-title">Add-ons</h3>
            <span className="addons-sub">For Burgers &amp; Sandwiches</span>
          </div>
          <div className="addons-grid">
            {menuData.addons.map((addon) => (
              <MenuItemCard
                key={addon.id}
                item={{
                  category: "addon",
                  diet: addon.diet,
                  format: "addon",
                  name: addon.name,
                  price: addon.price,
                  subtitle: "Burger / Sandwich add-on"
                }}
                cart={cart}
                onAdd={onAdd}
                onUpdateQty={onUpdateQty}
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  function renderFriesContent() {
    return (
      <>
        <div className="menu-status" aria-live="polite">
          Showing {FRIES_MENU.items.length} Fries options &middot; Veg
        </div>
        <div className="menu-groups">
          <div className="tier-block">
            <div className="tier-header">
              <h3 className="tier-title">Fries Menu</h3>
              <span className="tier-price-tag">Rate</span>
            </div>
            <div className="tier-grid">
              {FRIES_MENU.items.map((item) => (
                <MenuItemCard
                  key={item.name}
                  item={{
                    category: "fries",
                    diet: item.diet,
                    format: "rate",
                    name: item.name,
                    price: item.singlePrice,
                    subtitle: "Regular portion"
                  }}
                  cart={cart}
                  onAdd={onAdd}
                  onUpdateQty={onUpdateQty}
                />
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  function renderSearchContent() {
    const allItems = getAllSearchableItems(format, effectiveRollDiet).filter(
      (item) => {
        const matchesQuery =
          item.name.toLowerCase().includes(query) ||
          item.groupLabel.toLowerCase().includes(query);
        if (!matchesQuery) return false;
        if (diet === "veg" || diet === "nonveg") {
          return item.diet === diet;
        }
        return true;
      }
    );

    const grouped = new Map();
    allItems.forEach((item) => {
      if (!grouped.has(item.groupLabel)) {
        grouped.set(item.groupLabel, []);
      }
      grouped.get(item.groupLabel).push(item);
    });

    return (
      <>
        <div className="menu-status" aria-live="polite">
          Found {allItems.length} {allItems.length === 1 ? "item" : "items"} across
          menu matching &ldquo;{search.trim()}&rdquo;
        </div>

        {allItems.length === 0 ? (
          <div className="empty-state">
            No menu items match &ldquo;{search.trim()}&rdquo;. Try clearing search
            or switching Veg / Non-veg.
          </div>
        ) : (
          <div className="menu-groups">
            {Array.from(grouped.entries()).map(([groupLabel, items]) => (
              <div className="tier-block" key={groupLabel}>
                <div className="tier-header">
                  <h3 className="tier-title">{groupLabel}</h3>
                  <span className="tier-price-tag">
                    {items.length} {items.length === 1 ? "match" : "matches"}
                  </span>
                </div>
                <div className="tier-grid">
                  {items.map((item) => (
                    <MenuItemCard
                      key={`${item.groupLabel}-${item.name}`}
                      item={item}
                      cart={cart}
                      onAdd={onAdd}
                      onUpdateQty={onUpdateQty}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <section id="menu" className="section section--bordered">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Full Menu</h2>
          <p className="section-subtitle">
            Browse Rolls, Burgers, Sandwiches, and Fries. Build your order and send it straight on WhatsApp.
          </p>
        </div>

        <div className="category-tabs" role="tablist" aria-label="Menu categories">
          {MENU_TABS.map((tab) => {
            const isActive = activeTab === tab.id && query === "";
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`category-tab ${isActive ? "is-active" : ""}`}
                onClick={() => {
                  onTabChange(tab.id);
                  if (query !== "") onSearchChange("");
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="menu-controls" aria-label="Menu filters">
          <div className="controls-top">
            {activeTab !== "fries" && (
              <div
                className={`switch-group ${
                  activeTab === "rolls" ? "switch-group--2" : "switch-group--3"
                }`}
                role="group"
                aria-label="Diet filter"
              >
                {activeTab !== "rolls" && (
                  <button
                    type="button"
                    className={`switch-btn ${diet === "all" ? "is-active" : ""}`}
                    aria-pressed={diet === "all"}
                    onClick={() => onDietChange("all")}
                  >
                    All
                  </button>
                )}
                <button
                  type="button"
                  className={`switch-btn ${
                    (activeTab === "rolls" ? effectiveRollDiet : diet) === "veg"
                      ? "is-active"
                      : ""
                  }`}
                  aria-pressed={
                    (activeTab === "rolls" ? effectiveRollDiet : diet) === "veg"
                  }
                  onClick={() => onDietChange("veg")}
                >
                  <DietMarker diet="veg" />
                  <span>Veg</span>
                </button>
                <button
                  type="button"
                  className={`switch-btn ${
                    (activeTab === "rolls" ? effectiveRollDiet : diet) === "nonveg"
                      ? "is-active"
                      : ""
                  }`}
                  aria-pressed={
                    (activeTab === "rolls" ? effectiveRollDiet : diet) === "nonveg"
                  }
                  onClick={() => onDietChange("nonveg")}
                >
                  <DietMarker diet="nonveg" />
                  <span>Non-veg</span>
                </button>
              </div>
            )}

            <div className="format-wrap">
              {activeTab !== "fries" && (
                <div
                  className="switch-group switch-group--2"
                  role="group"
                  aria-label="Single or Meal"
                >
                  <button
                    type="button"
                    className={`switch-btn ${format === "single" ? "is-active" : ""}`}
                    aria-pressed={format === "single"}
                    onClick={() => onFormatChange("single")}
                  >
                    {singleLabel}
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
              )}
              <p className="format-note">{mealNote}</p>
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
              placeholder="Search rolls, burgers, sandwiches, or fries..."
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

        {query !== ""
          ? renderSearchContent()
          : activeTab === "rolls"
            ? renderRollsContent()
            : activeTab === "burgers"
              ? renderBurgersOrSandwiches(BURGERS_MENU, "burgers", "Burger")
              : activeTab === "sandwiches"
                ? renderBurgersOrSandwiches(
                    SANDWICHES_MENU,
                    "sandwiches",
                    "Sandwich"
                  )
                : renderFriesContent()}
      </div>
    </section>
  );
}
