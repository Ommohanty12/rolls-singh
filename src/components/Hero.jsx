import { SITE_INFO, formatOpenTill } from "../data/siteConfig";
import { MediaSlot } from "./MediaSlot";

export function Hero({ settings }) {
  const whatsappDirectUrl = `https://wa.me/${settings.whatsappNumber}`;

  return (
    <section className="hero section">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-brand-row">
            <MediaSlot
              src="images/logo.png"
              alt="Rolls Singh"
              placeholder="images/logo.png"
              className="logo-slot logo-slot--hero"
            />
            <span className="hours-badge">
              <span className="hours-dot" aria-hidden="true" />
              {formatOpenTill(settings.closingTime, settings.openingTime)}
            </span>
          </div>

          <p className="hero-kicker">Bistupur, Jamshedpur &middot; Outer Circle Road</p>
          <h1 className="hero-title">{SITE_INFO.tagline}</h1>
          <p className="hero-sub">
            Flame-grilled kathi rolls, double-filler specials, crispy burgers, loaded grilled sandwiches, and golden fries — rolled fresh to order and served hot till late night.
          </p>
          <p className="hero-detail">
            Order any item solo or upgrade to a Meal combo with fries &amp; a chilled drink, then send your order straight to our counter on WhatsApp.
          </p>

          <div className="hero-actions">
            <a href="#menu" className="btn btn--yellow btn--lg">
              See full menu
            </a>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline btn--lg"
            >
              Order on WhatsApp
            </a>
          </div>

          <ul className="hero-highlights" aria-label="Highlights">
            <li>Freshly rolled on order</li>
            <li>Item &amp; Meal combos</li>
            <li>Direct counter WhatsApp</li>
          </ul>
        </div>

        <div className="hero-media">
          <div className="hero-media-frame">
            <MediaSlot
              src="images/hero-rolls.jpg"
              alt="Rolls Singh signature wraps in Bistupur, Jamshedpur"
              placeholder="Add photo: images/hero-rolls.jpg"
              className="media-slot media-slot--hero"
            />
            <div className="hero-media-caption">
              <span className="hero-caption-title">Hot off the tawa</span>
              <span className="hero-caption-tag">Veg &amp; Non-Veg</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
