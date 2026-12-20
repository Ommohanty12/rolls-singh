// This is the only file to change for storage/backend logic.
// Public pages import only the read functions; only the signed-in owner writes from admin.

import { initFirebase, isFirebaseConfigured } from "./firebase-config.js";
import { MENU_SEED, SETTINGS_SEED } from "./menu-seed.js";

const MENU_CACHE_KEY = "rolls_singh_menu_cache_v1";
const SETTINGS_CACHE_KEY = "rolls_singh_settings_cache_v1";

let menuReadPromise = null;
let settingsReadPromise = null;
let remoteMenuStatus = "unknown"; // "unknown" | "exists" | "missing" | "error" | "unconfigured"
let remoteSettingsStatus = "unknown";

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

function parseUpdatedAt(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (value && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function normalizeCategory(cat, index) {
  if (!cat || typeof cat !== "object") return null;
  const id = typeof cat.id === "string" ? cat.id.trim() : "";
  const name = typeof cat.name === "string" ? cat.name.trim() : "";
  const order = Number(cat.order);
  if (!id || !name) return null;
  return {
    id,
    name,
    order: Number.isFinite(order) ? order : index + 1
  };
}

function normalizeItem(item, validCategoryIds) {
  if (!item || typeof item !== "object") return null;
  const id = typeof item.id === "string" ? item.id.trim() : "";
  const name = typeof item.name === "string" ? item.name.trim() : "";
  const categoryId =
    typeof item.categoryId === "string" ? item.categoryId.trim() : "";
  const price = Number(item.price);
  if (!id || !name || !categoryId || !validCategoryIds.has(categoryId)) {
    return null;
  }
  if (!Number.isFinite(price) || price <= 0) {
    return null;
  }

  const normalized = {
    id,
    name,
    categoryId,
    veg: Boolean(item.veg),
    price,
    available: item.available !== false
  };

  if (
    item.mealPrice !== undefined &&
    item.mealPrice !== null &&
    item.mealPrice !== ""
  ) {
    const mealPrice = Number(item.mealPrice);
    if (Number.isFinite(mealPrice) && mealPrice > 0) {
      normalized.mealPrice = mealPrice;
    }
  }

  if (typeof item.note === "string" && item.note.trim() !== "") {
    normalized.note = item.note.trim();
  }

  return normalized;
}

function validateAndNormalizeMenu(raw) {
  if (!raw || typeof raw !== "object") return null;
  if (!Array.isArray(raw.categories) || !Array.isArray(raw.items)) return null;

  const seenCatIds = new Set();
  const categories = raw.categories
    .map((cat, idx) => normalizeCategory(cat, idx))
    .filter((cat) => {
      if (!cat || seenCatIds.has(cat.id)) return false;
      seenCatIds.add(cat.id);
      return true;
    })
    .sort((a, b) => a.order - b.order)
    .map((cat, idx) => ({ ...cat, order: idx + 1 }));

  if (categories.length === 0) return null;

  const validCategoryIds = new Set(categories.map((c) => c.id));
  const seenItemIds = new Set();
  const items = raw.items
    .map((item) => normalizeItem(item, validCategoryIds))
    .filter((item) => {
      if (!item || seenItemIds.has(item.id)) return false;
      seenItemIds.add(item.id);
      return true;
    });

  return {
    categories,
    items,
    updatedAt: parseUpdatedAt(raw.updatedAt)
  };
}

function normalizeSettings(raw) {
  if (!raw || typeof raw !== "object") {
    return { ...cloneData(SETTINGS_SEED), updatedAt: 0 };
  }
  const pick = (key) => {
    const val = typeof raw[key] === "string" ? raw[key].trim() : "";
    return val || SETTINGS_SEED[key];
  };
  return {
    whatsappNumber:
      pick("whatsappNumber").replace(/[^\d]/g, "") ||
      SETTINGS_SEED.whatsappNumber,
    phone: pick("phone"),
    address: pick("address"),
    openingTime: pick("openingTime"),
    closingTime: pick("closingTime"),
    updatedAt: parseUpdatedAt(raw.updatedAt)
  };
}

function readLocalCache(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeLocalCache(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore localStorage quota or private-mode failures.
  }
}

function friendlyFirestoreError(err) {
  const code = err && typeof err === "object" ? String(err.code || "") : "";
  if (code === "permission-denied") {
    return "Permission denied. Make sure you are signed in with the owner account and Firestore rules use your UID.";
  }
  if (code === "unauthenticated") {
    return "Please sign in again before saving changes.";
  }
  if (code === "unavailable" || code === "failed-precondition") {
    return "Unable to reach Firebase right now. Check your internet connection and try again.";
  }
  return err instanceof Error ? err.message : "Could not connect to Firebase.";
}

/**
 * Synchronous cached menu reader for instant first paint (cache -> seed).
 */
export function getCachedMenu() {
  const cached = validateAndNormalizeMenu(readLocalCache(MENU_CACHE_KEY));
  if (cached) {
    return cached;
  }
  return { ...cloneData(MENU_SEED), updatedAt: 0 };
}

/**
 * Synchronous cached settings reader for instant first paint (cache -> seed).
 */
export function getCachedSettings() {
  const raw = readLocalCache(SETTINGS_CACHE_KEY);
  if (raw && typeof raw === "object") {
    return normalizeSettings(raw);
  }
  return { ...cloneData(SETTINGS_SEED), updatedAt: 0 };
}

export function getRemoteMenuStatus() {
  return remoteMenuStatus;
}

export function getRemoteSettingsStatus() {
  return remoteSettingsStatus;
}

/**
 * Fetch the menu from Firestore (site/menu) with at most 1 read per page load unless forced.
 * Falls back cleanly to localStorage cache or MENU_SEED if offline, empty, or unreachable.
 */
export async function getMenu({ forceRefresh = false } = {}) {
  const cached = getCachedMenu();

  if (!isFirebaseConfigured()) {
    remoteMenuStatus = "unconfigured";
    return cached;
  }

  if (!forceRefresh && menuReadPromise) {
    return menuReadPromise;
  }

  const task = (async () => {
    try {
      const fb = await initFirebase();
      if (!fb) {
        remoteMenuStatus = "error";
        return cached;
      }
      const { doc, getDoc } = fb.firestoreSdk;
      const snap = await getDoc(doc(fb.db, "site", "menu"));
      if (!snap.exists()) {
        remoteMenuStatus = "missing";
        return cached;
      }
      const remote = validateAndNormalizeMenu(snap.data());
      if (!remote) {
        remoteMenuStatus = "error";
        return cached;
      }
      remoteMenuStatus = "exists";
      writeLocalCache(MENU_CACHE_KEY, remote);
      return cloneData(remote);
    } catch {
      remoteMenuStatus = "error";
      return cached;
    }
  })();

  menuReadPromise = task;
  return task;
}

/**
 * Fetch shop settings from Firestore (site/settings) with at most 1 read per page load unless forced.
 * Falls back cleanly to localStorage cache or SETTINGS_SEED if offline, empty, or unreachable.
 */
export async function getSettings({ forceRefresh = false } = {}) {
  const cached = getCachedSettings();

  if (!isFirebaseConfigured()) {
    remoteSettingsStatus = "unconfigured";
    return cached;
  }

  if (!forceRefresh && settingsReadPromise) {
    return settingsReadPromise;
  }

  const task = (async () => {
    try {
      const fb = await initFirebase();
      if (!fb) {
        remoteSettingsStatus = "error";
        return cached;
      }
      const { doc, getDoc } = fb.firestoreSdk;
      const snap = await getDoc(doc(fb.db, "site", "settings"));
      if (!snap.exists()) {
        remoteSettingsStatus = "missing";
        return cached;
      }
      const remote = normalizeSettings(snap.data());
      remoteSettingsStatus = "exists";
      writeLocalCache(SETTINGS_CACHE_KEY, remote);
      return cloneData(remote);
    } catch {
      remoteSettingsStatus = "error";
      return cached;
    }
  })();

  settingsReadPromise = task;
  return task;
}

/**
 * Save menu to Firestore (site/menu). Admin only (requires signed-in owner).
 */
export async function saveMenu(menu) {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      error: "Firebase is not configured yet. Paste firebaseConfig in firebase-config.js."
    };
  }

  const fb = await initFirebase();
  if (!fb) {
    return {
      ok: false,
      error: "Unable to connect to Firebase. Check your internet connection."
    };
  }
  if (!fb.auth.currentUser) {
    return { ok: false, error: "Please sign in as the owner before saving." };
  }

  const normalized = validateAndNormalizeMenu(menu);
  if (!normalized) {
    return { ok: false, error: "Invalid menu structure." };
  }

  const payload = {
    categories: normalized.categories,
    items: normalized.items,
    updatedAt: Date.now()
  };

  try {
    const { doc, setDoc } = fb.firestoreSdk;
    await setDoc(doc(fb.db, "site", "menu"), payload);
    remoteMenuStatus = "exists";
    writeLocalCache(MENU_CACHE_KEY, payload);
    menuReadPromise = Promise.resolve(cloneData(payload));
    return { ok: true, menu: cloneData(payload) };
  } catch (err) {
    return { ok: false, error: friendlyFirestoreError(err) };
  }
}

/**
 * Reset Firestore (site/menu) back to MENU_SEED. Admin only.
 */
export async function resetMenu() {
  return saveMenu(cloneData(MENU_SEED));
}

/**
 * Save shop settings to Firestore (site/settings). Admin only (requires signed-in owner).
 */
export async function saveSettings(settings) {
  if (!isFirebaseConfigured()) {
    return {
      ok: false,
      error: "Firebase is not configured yet. Paste firebaseConfig in firebase-config.js."
    };
  }

  const fb = await initFirebase();
  if (!fb) {
    return {
      ok: false,
      error: "Unable to connect to Firebase. Check your internet connection."
    };
  }
  if (!fb.auth.currentUser) {
    return { ok: false, error: "Please sign in as the owner before saving." };
  }

  const normalized = normalizeSettings(settings);
  const payload = {
    whatsappNumber: normalized.whatsappNumber,
    phone: normalized.phone,
    address: normalized.address,
    openingTime: normalized.openingTime,
    closingTime: normalized.closingTime,
    updatedAt: Date.now()
  };

  try {
    const { doc, setDoc } = fb.firestoreSdk;
    await setDoc(doc(fb.db, "site", "settings"), payload);
    remoteSettingsStatus = "exists";
    writeLocalCache(SETTINGS_CACHE_KEY, payload);
    settingsReadPromise = Promise.resolve(cloneData(payload));
    return { ok: true, settings: cloneData(payload) };
  } catch (err) {
    return { ok: false, error: friendlyFirestoreError(err) };
  }
}
