import { SERVING_CATEGORIES } from "../data/siteConfig";
import { MediaSlot } from "./MediaSlot";

export function WhatWeServe({ onSelectCategory }) {
  return (
    <section id="serve" className="section section--bordered">
      <div className="container">
        <div className="section-head">
          <h2 className="section-title">What we serve</h2>
          <p className="section-subtitle">
            Tap Rolls, Burgers, Sandwiches, or Fries to jump straight to prices. Momos &amp; Chinese are available at the counter.
          </p>
        </div>

        <div className="serve-grid">
          {SERVING_CATEGORIES.map((cat) => {
            const hasMenu = Boolean(cat.targetCategoryId);
            const CardTag = hasMenu ? "button" : "article";

            return (
              <CardTag
                key={cat.id}
                type={hasMenu ? "button" : undefined}
                className={`serve-card ${hasMenu ? "serve-card--interactive" : ""}`}
                onClick={hasMenu ? () => onSelectCategory(cat.targetCategoryId) : undefined}
              >
                <MediaSlot
                  src={cat.image}
                  alt={`${cat.name} at Rolls Singh`}
                  placeholder={cat.placeholderLabel}
                  className="media-slot media-slot--cat"
                />
                <div className="serve-card-body">
                  <div>
                    <h3 className="serve-name">{cat.name}</h3>
                    <p className={hasMenu ? "serve-note" : "serve-note serve-note--counter"}>
                      {cat.note}
                    </p>
                  </div>
                  {hasMenu && (
                    <span className="serve-arrow" aria-hidden="true">
                      Menu &rarr;
                    </span>
                  )}
                </div>
              </CardTag>
            );
          })}
        </div>
      </div>
    </section>
  );
}
