import { SHOP_CONFIG } from "../data/menuData";
import { MediaSlot } from "./MediaSlot";

export function Footer() {
  const telHref = `tel:+${SHOP_CONFIG.whatsappNumber}`;

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <MediaSlot
            src="images/logo.png"
            alt="Rolls Singh"
            placeholder="images/logo.png"
            className="logo-slot logo-slot--footer"
          />
          <div className="footer-info">
            <p className="footer-title">Rolls Singh — Bistupur, Jamshedpur</p>
            <p className="footer-meta">
              {SHOP_CONFIG.closesText} &middot;{" "}
              <a href={telHref}>{SHOP_CONFIG.phoneDisplay}</a>
            </p>
          </div>
        </div>
        <p className="footer-disclaimer">Demo concept, not the official website</p>
      </div>
    </footer>
  );
}
