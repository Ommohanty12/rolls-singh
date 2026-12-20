import { SETTINGS_SEED } from "../../menu-seed.js";

export const SITE_INFO = {
  name: "Rolls Singh",
  tagline: "Food that makes you happy.",
  defaultMapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Rolls+Singh,+Gurdwara+Colony,+Outer+Circle+Road,+South+Park,+Bistupur,+Jamshedpur,+Jharkhand+831001",
  defaultMapsEmbedUrl:
    "https://maps.google.com/maps?q=Rolls%20Singh%2C%20Gurdwara%20Colony%2C%20Outer%20Circle%20Road%2C%20South%20Park%2C%20Bistupur%2C%20Jamshedpur%2C%20Jharkhand%20831001&t=&z=16&ie=UTF8&iwloc=&output=embed"
};

export const SERVING_CATEGORIES = [
  {
    id: "rolls",
    name: "Rolls",
    note: "Veg & Non-Veg · Item & Meal",
    targetCategoryId: "veg-rolls",
    image: "images/hero-rolls.jpg",
    placeholderLabel: "Add photo: images/hero-rolls.jpg"
  },
  {
    id: "burgers",
    name: "Burgers",
    note: "Veg & Chicken · Item & Meal",
    targetCategoryId: "burgers",
    image: "images/cat-burgers.jpg",
    placeholderLabel: "Add photo: images/cat-burgers.jpg"
  },
  {
    id: "sandwiches",
    name: "Sandwiches",
    note: "Grilled · Item & Meal",
    targetCategoryId: "sandwiches",
    image: "images/cat-sandwiches.jpg",
    placeholderLabel: "Add photo: images/cat-sandwiches.jpg"
  },
  {
    id: "fries",
    name: "Fries",
    note: "Salted, Peri Peri & Cheesy",
    targetCategoryId: "fries",
    image: "images/cat-fries.jpg",
    placeholderLabel: "Add photo: images/cat-fries.jpg"
  },
  {
    id: "momos",
    name: "Momos",
    note: "Ask at the counter",
    targetCategoryId: null,
    image: "images/cat-momos.jpg",
    placeholderLabel: "Add photo: images/cat-momos.jpg"
  },
  {
    id: "chinese",
    name: "Chinese",
    note: "Ask at the counter",
    targetCategoryId: null,
    image: "images/cat-chinese.jpg",
    placeholderLabel: "Add photo: images/cat-chinese.jpg"
  }
];

export function formatTelHref(phone, whatsappNumber) {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  if (cleaned) return `tel:${cleaned}`;
  const wa = String(whatsappNumber || "").replace(/[^\d]/g, "");
  return wa ? `tel:+${wa}` : "tel:";
}

export function formatOpenTill(closingTime, openingTime) {
  const closeVal = String(closingTime || "").trim() || "4 AM";
  const openVal = String(openingTime || "").trim();
  if (openVal) {
    return `Open ${openVal} – ${closeVal}`;
  }
  if (/^open\b/i.test(closeVal)) return closeVal;
  return `Open till ${closeVal}`;
}

export function formatClosesText(closingTime, openingTime) {
  const closeVal = String(closingTime || "").trim() || "4 AM";
  const openVal = String(openingTime || "").trim();
  if (openVal) {
    return `${openVal} – ${closeVal}`;
  }
  if (/^(closes|open)\b/i.test(closeVal)) return closeVal;
  return `Closes ${closeVal}`;
}

export function getMapsDirectionsUrl(address) {
  const trimmed = String(address || "").trim();
  if (!trimmed || trimmed === SETTINGS_SEED.address) {
    return SITE_INFO.defaultMapsDirectionsUrl;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `Rolls Singh, ${trimmed}`
  )}`;
}

export function getMapsEmbedUrl(address) {
  const trimmed = String(address || "").trim();
  if (!trimmed || trimmed === SETTINGS_SEED.address) {
    return SITE_INFO.defaultMapsEmbedUrl;
  }
  return `https://maps.google.com/maps?q=${encodeURIComponent(
    `Rolls Singh, ${trimmed}`
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}
