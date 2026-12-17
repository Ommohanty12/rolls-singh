import { SHOP_CONFIG } from "../data/menuData";
import { MediaSlot } from "./MediaSlot";

export function Hero() {
  const whatsappDirectUrl = `https://wa.me/${SHOP_CONFIG.whatsappNumber}`;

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
            <span className="hours-badge">{SHOP_CONFIG.hours}</span>
          </div>

          <p className="hero-kicker">Bistupur, Jamshedpur</p>
          <h1 className="hero-title">{SHOP_CONFIG.tagline}</h1>
          <p className="hero-sub">
            Rolls, Burgers, Sandwiches, and Fries made fresh until late night on Outer Circle Road.
          </p>

          <div className="hero-actions">
            <a href="#menu" className="btn btn--yellow btn--lg">
              See menu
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
        </div>

        <div className="hero-media">
          <MediaSlot
            src="images/hero-rolls.jpg"
            alt="Rolls Singh signature wraps in Bistupur, Jamshedpur"
            placeholder="Add photo: images/hero-rolls.jpg"
            className="media-slot media-slot--hero"
          />
        </div>
      </div>
    </section>
  );
}
