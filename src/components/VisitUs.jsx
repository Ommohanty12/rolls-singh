import { SHOP_CONFIG } from "../data/menuData";

export function VisitUs() {
  const telHref = `tel:+${SHOP_CONFIG.whatsappNumber}`;

  return (
    <section id="visit" className="section section--bordered">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">Visit us</h2>
          <p className="section-subtitle">
            Drop by the counter in Bistupur or call ahead.
          </p>
        </div>

        <div className="visit-grid">
          <div className="visit-card">
            <div className="visit-block">
              <span className="visit-label">Address</span>
              <p className="visit-value">{SHOP_CONFIG.address}</p>
            </div>

            <div className="visit-meta-row">
              <div className="visit-block">
                <span className="visit-label">Hours</span>
                <p className="visit-value visit-value--highlight">
                  {SHOP_CONFIG.closesText}
                </p>
              </div>
              <div className="visit-block">
                <span className="visit-label">Phone</span>
                <p className="visit-value">
                  <a href={telHref} className="phone-link">
                    {SHOP_CONFIG.phoneDisplay}
                  </a>
                </p>
              </div>
            </div>

            <div className="visit-actions">
              <a
                href={SHOP_CONFIG.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--yellow"
              >
                Get directions
              </a>
              <a href={telHref} className="btn btn--outline">
                Call {SHOP_CONFIG.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="map-card">
            <iframe
              title="Rolls Singh Bistupur Jamshedpur Map"
              src={SHOP_CONFIG.mapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
