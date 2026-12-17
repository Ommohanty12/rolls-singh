import { SHOP_CONFIG } from "../data/menuData";

export function OrderOnline() {
  return (
    <section id="order-online" className="section section--bordered">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Order online</h2>
          <p className="section-subtitle">
            Prefer delivery apps? Find Rolls Singh Bistupur on Zomato and Swiggy.
          </p>
        </div>

        <div className="platform-grid">
          <a
            href={SHOP_CONFIG.zomatoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="platform-card"
          >
            <div>
              <span className="platform-label">Delivery Partner</span>
              <strong className="platform-name">Order on Zomato</strong>
            </div>
            <span className="btn btn--yellow btn--sm">Open Zomato</span>
          </a>

          <a
            href={SHOP_CONFIG.swiggyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="platform-card"
          >
            <div>
              <span className="platform-label">Delivery Partner</span>
              <strong className="platform-name">Order on Swiggy</strong>
            </div>
            <span className="btn btn--yellow btn--sm">Open Swiggy</span>
          </a>
        </div>
      </div>
    </section>
  );
}
