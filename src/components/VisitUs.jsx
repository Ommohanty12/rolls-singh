import {
  formatClosesText,
  formatTelHref,
  getMapsDirectionsUrl,
  getMapsEmbedUrl
} from "../data/siteConfig";

export function VisitUs({ settings }) {
  const telHref = formatTelHref(settings.phone, settings.whatsappNumber);
  const directionsUrl = getMapsDirectionsUrl(settings.address);
  const embedUrl = getMapsEmbedUrl(settings.address);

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
              <p className="visit-value">{settings.address}</p>
            </div>

            <div className="visit-meta-row">
              <div className="visit-block">
                <span className="visit-label">Hours</span>
                <p className="visit-value visit-value--highlight">
                  {formatClosesText(settings.closingTime, settings.openingTime)}
                </p>
              </div>
              <div className="visit-block">
                <span className="visit-label">Phone</span>
                <p className="visit-value">
                  <a href={telHref} className="phone-link">
                    {settings.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="visit-actions">
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--yellow"
              >
                Get directions
              </a>
              <a href={telHref} className="btn btn--outline">
                Call {settings.phone}
              </a>
            </div>
          </div>

          <div className="map-card">
            <iframe
              title="Rolls Singh Bistupur Jamshedpur Map"
              src={embedUrl}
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
