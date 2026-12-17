import { SHOP_CONFIG } from "../data/menuData";

function formatCartItemLabel(item) {
  if (item.format === "addon") {
    return `${item.name} (Add-on)`;
  }
  if (item.format === "meal") {
    return `${item.name} (Meal)`;
  }
  if (item.category === "rolls") {
    return `${item.name} (Roll)`;
  }
  return item.name;
}

function buildWhatsappMessage(items, total) {
  const lines = ["Hi Rolls Singh, I would like to order:"];
  items.forEach((item) => {
    lines.push(
      `- ${item.qty}x ${formatCartItemLabel(item)} - \u20B9${item.price * item.qty}`
    );
  });
  lines.push("");
  lines.push(`Total: \u20B9${total} (Taxes extra)`);
  return lines.join("\n");
}

export function OrderDock({
  cart,
  drawerOpen,
  onToggleDrawer,
  onCloseDrawer,
  onClearOrder,
  onUpdateQty
}) {
  const items = Array.from(cart.values());
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const hasItems = count > 0;

  const whatsappHref = hasItems
    ? `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encodeURIComponent(
        buildWhatsappMessage(items, total)
      )}`
    : "#menu";

  const telHref = `tel:+${SHOP_CONFIG.whatsappNumber}`;

  return (
    <div className="bottom-dock" id="bottomDock">
      {drawerOpen && hasItems && (
        <div className="order-drawer" id="orderDrawer" aria-label="Order items">
          <div className="container order-drawer-inner">
            <div className="order-drawer-head">
              <h3 className="order-drawer-title">Your order</h3>
              <div className="order-drawer-controls">
                <button
                  type="button"
                  className="text-btn"
                  id="clearOrderBtn"
                  onClick={onClearOrder}
                >
                  Clear all
                </button>
                <button
                  type="button"
                  className="text-btn"
                  id="closeDrawerBtn"
                  onClick={onCloseDrawer}
                >
                  Close
                </button>
              </div>
            </div>

            <ul className="order-list" id="orderList">
              {items.map((item) => (
                <li className="order-list-item" key={item.key}>
                  <div className="order-item-info">
                    <span className="order-item-name">
                      {formatCartItemLabel(item)}
                    </span>
                    <span className="order-item-sub">
                      &#8377;{item.price} x {item.qty} = &#8377;
                      {item.price * item.qty}
                    </span>
                  </div>

                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => onUpdateQty(item.key, -1)}
                    >
                      -
                    </button>
                    <span className="qty-val">{item.qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label={`Add one ${item.name}`}
                      onClick={() => onUpdateQty(item.key, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="order-drawer-note">Taxes extra</p>
          </div>
        </div>
      )}

      <div className="order-bar" id="orderBar" aria-live="polite">
        <div className="container order-bar-inner">
          <button
            type="button"
            className="order-summary-btn"
            id="toggleDrawerBtn"
            disabled={!hasItems}
            aria-expanded={drawerOpen && hasItems}
            aria-controls="orderDrawer"
            onClick={onToggleDrawer}
          >
            <span className="order-count" id="orderCount">
              {count === 1 ? "1 item" : `${count} items`}
            </span>
            <span className="order-total-wrap">
              <strong className="order-total" id="orderTotal">
                &#8377;{total}
              </strong>
              <span className="order-tax-note">Taxes extra</span>
            </span>
          </button>

          <a
            href={whatsappHref}
            id="sendWhatsappBtn"
            target={hasItems ? "_blank" : undefined}
            rel={hasItems ? "noopener noreferrer" : undefined}
            className={`btn btn--yellow order-wa-btn ${
              !hasItems ? "is-disabled" : ""
            }`}
            aria-disabled={!hasItems}
            onClick={(e) => {
              if (!hasItems) {
                e.preventDefault();
                const el = document.getElementById("menu");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }
            }}
          >
            Send on WhatsApp
          </a>
        </div>
      </div>

      <div className="mobile-actions" aria-label="Quick actions">
        <a href={telHref} className="mobile-action-btn mobile-action-btn--call">
          Call
        </a>
        <a
          href={SHOP_CONFIG.mapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mobile-action-btn mobile-action-btn--dir"
        >
          Directions
        </a>
      </div>
    </div>
  );
}
