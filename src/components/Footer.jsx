import { formatClosesText, formatTelHref } from "../data/siteConfig";
import { MediaSlot } from "./MediaSlot";

export function Footer({ settings }) {
  const telHref = formatTelHref(settings.phone, settings.whatsappNumber);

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
              Open {formatClosesText(settings.closingTime, settings.openingTime)} &middot;{" "}
              <a href={telHref}>{settings.phone}</a>
            </p>
          </div>
        </div>
        <p className="footer-disclaimer">Fresh rolls, burgers, sandwiches &amp; fries</p>
      </div>
    </footer>
  );
}
