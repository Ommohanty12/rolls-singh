import { formatTelHref } from "../data/siteConfig";
import { MediaSlot } from "./MediaSlot";

export function Header({ settings }) {
  const telHref = formatTelHref(settings.phone, settings.whatsappNumber);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand-link" aria-label="Rolls Singh home">
          <MediaSlot
            src="images/logo.png"
            alt="Rolls Singh"
            placeholder="images/logo.png"
            className="logo-slot logo-slot--header"
          />
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#menu" className="nav-link">
            Menu
          </a>
          <a href="#visit" className="nav-link">
            Visit
          </a>
        </nav>

        <a href={telHref} className="btn btn--yellow btn--sm header-cta">
          Call to order
        </a>
      </div>
      <div className="shop-awning" aria-hidden="true" />
    </header>
  );
}
