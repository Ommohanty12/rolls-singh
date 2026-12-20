import {
  initFirebase,
  isFirebaseConfigured,
  isOwnerEmailConfigured,
  OWNER_EMAIL
} from "../firebase-config.js";

let firebaseCtx = null;
import { MENU_SEED, SETTINGS_SEED } from "../menu-seed.js";
import {
  getCachedMenu,
  getCachedSettings,
  getMenu,
  getRemoteMenuStatus,
  getRemoteSettingsStatus,
  getSettings,
  resetMenu,
  saveMenu,
  saveSettings
} from "../storage.js";

const appEl = document.getElementById("adminApp");

const state = {
  authReady: false,
  user: null,
  loggingIn: false,
  sendingReset: false,
  loginError: "",
  loginSuccess: "",
  showPassword: false,
  activeSection: "menu", // "menu" | "categories" | "settings"
  menu: getCachedMenu(),
  settings: getCachedSettings(),
  loadingData: false,
  needsInitialUpload: false,
  globalError: "",
  saving: false,
  searchQuery: "",
  categoryFilter: "all",
  quickEditItemId: null,
  quickEditValue: "",
  quickEditError: "",
  modal: null,
  newCategoryName: "",
  categoryError: "",
  renamingCategoryId: null,
  renameCategoryValue: "",
  confirmDeleteCategoryId: null,
  settingsError: "",
  passwordError: "",
  passwordSuccess: "",
  changingPassword: false,
  backupError: "",
  confirmReset: false,
  resetConfirmInput: "",
  toastMessage: "",
  toastTimer: null
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function maskEmail(email) {
  const parts = String(email || "").split("@");
  if (parts.length !== 2) return "owner email";
  const [local, domain] = parts;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}****@${domain}`;
}

function friendlyAuthError(err, fallback = "Sign in failed. Please try again.") {
  const code = err && typeof err === "object" ? String(err.code || "") : "";
  if (
    code === "auth/wrong-password" ||
    code === "auth/invalid-credential" ||
    code === "auth/invalid-login-credentials" ||
    code === "auth/user-not-found"
  ) {
    return "Galat password, dobara try karein";
  }
  if (code === "auth/too-many-requests") {
    return "Too many failed attempts. Please wait a few minutes and try again.";
  }
  if (code === "auth/network-request-failed") {
    return "No internet connection. Please check your network and try again.";
  }
  if (code === "auth/invalid-api-key" || code === "auth/configuration-not-found") {
    return "Firebase Authentication is not configured properly. Check firebase-config.js.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 8 characters.";
  }
  if (code === "auth/requires-recent-login") {
    return "Please sign out and sign in again before changing your password.";
  }
  return fallback;
}

function slugifyId(text, existingIds) {
  const base =
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item";
  let candidate = base;
  let counter = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

function showSavedToast(message = "Saved. Your website is updated.") {
  if (state.toastTimer) {
    clearTimeout(state.toastTimer);
  }
  state.toastMessage = message;
  state.toastTimer = setTimeout(() => {
    state.toastMessage = "";
    renderToast();
  }, 3200);
}

function renderToast() {
  const existing = document.getElementById("saveToast");
  if (!state.toastMessage) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    existing.textContent = state.toastMessage;
    return;
  }
  const el = document.createElement("div");
  el.id = "saveToast";
  el.className = "save-toast";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.textContent = state.toastMessage;
  document.body.appendChild(el);
}

function sortedCategories() {
  return [...state.menu.categories].sort((a, b) => a.order - b.order);
}

async function persistMenu(nextMenu) {
  state.saving = true;
  state.globalError = "";
  const res = await saveMenu(nextMenu);
  state.saving = false;
  if (!res.ok) {
    state.globalError = res.error || "Could not save menu.";
    return res;
  }
  state.menu = res.menu;
  state.needsInitialUpload = false;
  showSavedToast();
  return { ok: true };
}

function validateImportedPayload(data) {
  if (!data || typeof data !== "object") {
    return { ok: false, error: "File must contain a valid JSON object." };
  }

  const menuCandidate =
    data.menu && typeof data.menu === "object" ? data.menu : data;

  if (
    !Array.isArray(menuCandidate.categories) ||
    !Array.isArray(menuCandidate.items)
  ) {
    return {
      ok: false,
      error: "JSON must include 'categories' and 'items' arrays."
    };
  }

  if (menuCandidate.categories.length === 0) {
    return {
      ok: false,
      error: "Imported menu must have at least one category."
    };
  }

  const seenCatIds = new Set();
  const seenCatNames = new Set();
  const categories = [];

  for (let i = 0; i < menuCandidate.categories.length; i += 1) {
    const c = menuCandidate.categories[i];
    if (!c || typeof c !== "object") {
      return { ok: false, error: `Category at index ${i} is invalid.` };
    }
    const id = typeof c.id === "string" ? c.id.trim() : "";
    const name = typeof c.name === "string" ? c.name.trim() : "";
    const order = Number(c.order);
    if (!id || !name) {
      return {
        ok: false,
        error: `Category at index ${i} must have a non-empty id and name.`
      };
    }
    if (seenCatIds.has(id)) {
      return { ok: false, error: `Duplicate category id: ${id}.` };
    }
    if (seenCatNames.has(name.toLowerCase())) {
      return { ok: false, error: `Duplicate category name: ${name}.` };
    }
    seenCatIds.add(id);
    seenCatNames.add(name.toLowerCase());
    categories.push({
      id,
      name,
      order: Number.isFinite(order) ? order : i + 1
    });
  }

  const seenItemIds = new Set();
  const seenNamesByCat = new Map();
  const items = [];

  for (let i = 0; i < menuCandidate.items.length; i += 1) {
    const it = menuCandidate.items[i];
    if (!it || typeof it !== "object") {
      return { ok: false, error: `Item at index ${i} is invalid.` };
    }
    const id = typeof it.id === "string" ? it.id.trim() : "";
    const name = typeof it.name === "string" ? it.name.trim() : "";
    const categoryId =
      typeof it.categoryId === "string" ? it.categoryId.trim() : "";
    const price = Number(it.price);

    if (!id || !name) {
      return {
        ok: false,
        error: `Item at index ${i} must have a non-empty id and name.`
      };
    }
    if (!seenCatIds.has(categoryId)) {
      return {
        ok: false,
        error: `Item "${name}" references unknown category "${categoryId}".`
      };
    }
    if (!Number.isFinite(price) || price <= 0) {
      return {
        ok: false,
        error: `Item "${name}" must have a positive price.`
      };
    }
    if (seenItemIds.has(id)) {
      return { ok: false, error: `Duplicate item id: ${id}.` };
    }
    seenItemIds.add(id);

    if (!seenNamesByCat.has(categoryId)) {
      seenNamesByCat.set(categoryId, new Set());
    }
    const catNames = seenNamesByCat.get(categoryId);
    if (catNames.has(name.toLowerCase())) {
      return {
        ok: false,
        error: `Duplicate item name "${name}" inside the same category.`
      };
    }
    catNames.add(name.toLowerCase());

    const normalizedItem = {
      id,
      name,
      categoryId,
      veg: typeof it.veg === "boolean" ? it.veg : Boolean(it.veg),
      price,
      available: it.available !== false
    };

    if (
      it.mealPrice !== undefined &&
      it.mealPrice !== null &&
      it.mealPrice !== ""
    ) {
      const mealPrice = Number(it.mealPrice);
      if (!Number.isFinite(mealPrice) || mealPrice <= 0) {
        return {
          ok: false,
          error: `Item "${name}" has an invalid meal price.`
        };
      }
      normalizedItem.mealPrice = mealPrice;
    }

    if (typeof it.note === "string" && it.note.trim() !== "") {
      normalizedItem.note = it.note.trim();
    }

    items.push(normalizedItem);
  }

  let settingsCandidate = null;
  if (data.settings && typeof data.settings === "object") {
    const whatsappNumber = String(data.settings.whatsappNumber || "")
      .replace(/[^\d]/g, "")
      .trim();
    const phone = String(data.settings.phone || "").trim();
    const address = String(data.settings.address || "").trim();
    const openingTime = String(data.settings.openingTime || "").trim();
    const closingTime = String(data.settings.closingTime || "").trim();
    if (whatsappNumber && phone && address && closingTime) {
      settingsCandidate = {
        whatsappNumber,
        phone,
        address,
        openingTime: openingTime || SETTINGS_SEED.openingTime,
        closingTime
      };
    }
  }

  return {
    ok: true,
    menu: { categories, items },
    settings: settingsCandidate
  };
}

function renderAuthChecking() {
  appEl.innerHTML = `
    <div class="login-shell">
      <div class="login-card">
        <img src="../images/logo.png" alt="Rolls Singh" class="login-logo" />
        <h1 class="login-title">Menu Admin</h1>
        <p class="login-sub">Checking sign-in status...</p>
      </div>
    </div>
  `;
}

function renderLogin() {
  const configured = isFirebaseConfigured() && isOwnerEmailConfigured();
  appEl.innerHTML = `
    <div class="login-shell">
      <form class="login-card" id="loginForm" novalidate>
        <img src="../images/logo.png" alt="Rolls Singh" class="login-logo" />
        <h1 class="login-title">Menu Admin</h1>
        <p class="login-sub">Sign in to edit the live Rolls Singh menu and shop details.</p>

        ${
          !configured
            ? `<div class="inline-alert inline-alert--warn" role="note">
                Firebase config or owner email is not pasted in <code>firebase-config.js</code> yet.
              </div>`
            : ""
        }

        ${
          state.loginError
            ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
                state.loginError
              )}</div>`
            : ""
        }

        ${
          state.loginSuccess
            ? `<div class="inline-alert inline-alert--success" role="status">${escapeHtml(
                state.loginSuccess
              )}</div>`
            : ""
        }

        <div class="field">
          <label class="field-label" for="adminPassword">Password</label>
          <div class="password-wrap">
            <input
              id="adminPassword"
              type="${state.showPassword ? "text" : "password"}"
              class="input"
              placeholder="Enter password"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="btn btn--ghost btn--sm"
              id="togglePwBtn"
            >
              ${state.showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          class="btn btn--yellow"
          style="width: 100%;"
          ${state.loggingIn ? "disabled" : ""}
        >
          ${state.loggingIn ? "Signing in..." : "Sign in"}
        </button>

        <div class="login-extra-actions">
          <button
            type="button"
            class="text-link-btn"
            id="forgotPasswordBtn"
            ${state.sendingReset || state.loggingIn ? "disabled" : ""}
          >
            ${state.sendingReset ? "Sending reset email..." : "Forgot password?"}
          </button>
        </div>
      </form>
    </div>
  `;

  const pwInput = document.getElementById("adminPassword");
  const togglePwBtn = document.getElementById("togglePwBtn");
  const loginForm = document.getElementById("loginForm");
  const forgotBtn = document.getElementById("forgotPasswordBtn");

  togglePwBtn?.addEventListener("click", () => {
    const currentVal = pwInput.value;
    state.showPassword = !state.showPassword;
    render();
    const nextPw = document.getElementById("adminPassword");
    if (nextPw) {
      nextPw.value = currentVal;
      nextPw.focus();
    }
  });

  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const password = pwInput?.value || "";
    state.loginError = "";
    state.loginSuccess = "";

    if (!isFirebaseConfigured() || !isOwnerEmailConfigured()) {
      state.loginError =
        "Paste your firebaseConfig and OWNER_EMAIL into firebase-config.js first.";
      render();
      return;
    }

    if (!password) {
      state.loginError = "Please enter your password.";
      render();
      document.getElementById("adminPassword")?.focus();
      return;
    }

    state.loggingIn = true;
    render();

    try {
      const fb = firebaseCtx || (await initFirebase());
      if (!fb) {
        state.loggingIn = false;
        state.loginError =
          "No internet connection or Firebase could not load. Please check your network and try again.";
        render();
        return;
      }
      firebaseCtx = fb;
      await fb.authSdk.signInWithEmailAndPassword(
        fb.auth,
        OWNER_EMAIL,
        password
      );
      state.loggingIn = false;
      state.loginError = "";
    } catch (err) {
      state.loggingIn = false;
      state.loginError = friendlyAuthError(err);
      render();
      document.getElementById("adminPassword")?.focus();
    }
  });

  forgotBtn?.addEventListener("click", async () => {
    state.loginError = "";
    state.loginSuccess = "";

    if (!isFirebaseConfigured() || !isOwnerEmailConfigured()) {
      state.loginError =
        "Paste your firebaseConfig and OWNER_EMAIL into firebase-config.js first.";
      render();
      return;
    }

    state.sendingReset = true;
    render();

    try {
      const fb = firebaseCtx || (await initFirebase());
      if (!fb) {
        state.sendingReset = false;
        state.loginError =
          "No internet connection or Firebase could not load. Please check your network and try again.";
        render();
        return;
      }
      firebaseCtx = fb;
      await fb.authSdk.sendPasswordResetEmail(fb.auth, OWNER_EMAIL);
      state.sendingReset = false;
      state.loginSuccess = `Password reset email sent to ${maskEmail(
        OWNER_EMAIL
      )}. Check your inbox or spam folder.`;
      render();
    } catch (err) {
      state.sendingReset = false;
      state.loginError = friendlyAuthError(
        err,
        "Could not send reset email. Please try again."
      );
      render();
    }
  });
}

function renderDashboard(categories) {
  const totalItems = state.menu.items.length;
  const soldOutCount = state.menu.items.filter(
    (i) => i.available === false
  ).length;

  return `
    ${
      state.needsInitialUpload
        ? `
          <div class="seed-upload-banner" role="region" aria-label="First-time setup">
            <div>
              <p class="seed-upload-title">First-time setup: Upload original menu</p>
              <p class="seed-upload-sub">
                Your Firebase database has no live menu yet. Upload the starting Rolls Singh menu once to publish it for visitors.
              </p>
            </div>
            <button
              type="button"
              class="btn btn--yellow"
              id="uploadInitialMenuBtn"
              ${state.saving ? "disabled" : ""}
            >
              ${state.saving ? "Uploading..." : "Upload original menu"}
            </button>
          </div>
        `
        : ""
    }

    ${
      state.globalError
        ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
            state.globalError
          )}</div>`
        : ""
    }

    <section class="dashboard-section" aria-label="Dashboard summary">
      <div class="summary-grid">
        <div class="summary-card">
          <span class="summary-label">Categories</span>
          <strong class="summary-value">${categories.length}</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">Items</span>
          <strong class="summary-value">${totalItems}</strong>
        </div>
        <div class="summary-card ${
          soldOutCount > 0 ? "summary-card--alert" : ""
        }">
          <span class="summary-label">Sold out</span>
          <strong class="summary-value">${soldOutCount}</strong>
        </div>
      </div>

      <div class="quick-actions">
        <button type="button" class="btn btn--yellow" id="dashAddItemBtn">
          + Add item
        </button>
        <button type="button" class="btn btn--outline" id="dashAddCatBtn">
          + Add category
        </button>
        <a
          href="../"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn--ghost"
          id="viewWebsiteBtn"
        >
          View website
        </a>
      </div>
    </section>
  `;
}

function renderMenuManager(categories) {
  const query = state.searchQuery.trim().toLowerCase();
  const visibleCats = categories.filter((c) => {
    if (state.categoryFilter !== "all" && c.id !== state.categoryFilter) {
      return false;
    }
    return true;
  });

  const groupsHtml = visibleCats
    .map((cat) => {
      const catItems = state.menu.items.filter((item) => {
        if (item.categoryId !== cat.id) return false;
        if (query) {
          const matchesName = item.name.toLowerCase().includes(query);
          const matchesNote = (item.note || "").toLowerCase().includes(query);
          return matchesName || matchesNote;
        }
        return true;
      });

      if (query && catItems.length === 0) {
        return "";
      }

      const itemsHtml =
        catItems.length === 0
          ? `<div class="empty-box">No items in ${escapeHtml(
              cat.name
            )} yet. Tap "+ Add" to create one.</div>`
          : catItems
              .map((item) => {
                const isEditingPrice = state.quickEditItemId === item.id;
                const isAvailable = item.available !== false;

                return `
                  <div class="item-row ${
                    !isAvailable ? "item-row--soldout" : ""
                  }" data-item-id="${escapeHtml(item.id)}">
                    <div
                      class="item-row-main"
                      role="button"
                      tabindex="0"
                      data-action="open-edit"
                      data-item-id="${escapeHtml(item.id)}"
                      aria-label="Edit ${escapeHtml(item.name)}"
                    >
                      <div class="item-row-title-wrap">
                        <div class="item-name-line">
                          <span
                            class="diet-marker ${
                              item.veg
                                ? "diet-marker--veg"
                                : "diet-marker--nonveg"
                            }"
                            title="${item.veg ? "Veg" : "Non-veg"}"
                          ></span>
                          <span class="item-name">${escapeHtml(item.name)}</span>
                          ${
                            item.note
                              ? `<span class="item-note-pill">${escapeHtml(
                                  item.note
                                )}</span>`
                              : ""
                          }
                          ${
                            !isAvailable
                              ? `<span class="soldout-pill">Sold out</span>`
                              : ""
                          }
                        </div>
                      </div>
                      <span class="edit-hint">Edit</span>
                    </div>

                    <div class="item-row-controls">
                      <div class="price-cluster">
                        ${
                          isEditingPrice
                            ? `
                              <div class="quick-price-edit">
                                <input
                                  type="number"
                                  min="1"
                                  step="1"
                                  class="quick-price-input"
                                  id="quickPriceInput"
                                  value="${escapeHtml(state.quickEditValue)}"
                                  aria-label="New price for ${escapeHtml(
                                    item.name
                                  )}"
                                />
                                <button
                                  type="button"
                                  class="btn btn--yellow btn--sm"
                                  data-action="save-quick-price"
                                  data-item-id="${escapeHtml(item.id)}"
                                  ${state.saving ? "disabled" : ""}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  class="btn btn--ghost btn--sm"
                                  data-action="cancel-quick-price"
                                >
                                  Cancel
                                </button>
                              </div>
                            `
                            : `
                              <button
                                type="button"
                                class="quick-price-btn"
                                data-action="start-quick-price"
                                data-item-id="${escapeHtml(item.id)}"
                                title="Tap to edit price in place"
                              >
                                &#8377;${escapeHtml(item.price)}
                              </button>
                            `
                        }
                        <span class="meal-price-text">
                          ${
                            item.mealPrice
                              ? `Meal: &#8377;${escapeHtml(item.mealPrice)}`
                              : "No meal"
                          }
                        </span>
                      </div>

                      <button
                        type="button"
                        class="avail-toggle ${
                          isAvailable ? "avail-toggle--on" : "avail-toggle--off"
                        }"
                        data-action="toggle-avail"
                        data-item-id="${escapeHtml(item.id)}"
                        aria-pressed="${isAvailable ? "true" : "false"}"
                        ${state.saving ? "disabled" : ""}
                      >
                        <span class="avail-dot"></span>
                        <span>${isAvailable ? "Available" : "Sold out"}</span>
                      </button>
                    </div>
                    ${
                      isEditingPrice && state.quickEditError
                        ? `<div class="inline-alert inline-alert--error" style="margin:0;">${escapeHtml(
                            state.quickEditError
                          )}</div>`
                        : ""
                    }
                  </div>
                `;
              })
              .join("");

      return `
        <div class="cat-group">
          <div class="cat-group-head">
            <div class="cat-group-title-wrap">
              <h2 class="cat-group-title">${escapeHtml(cat.name)}</h2>
              <span class="cat-group-count">${catItems.length}</span>
            </div>
            <button
              type="button"
              class="btn btn--outline btn--sm"
              data-action="add-in-category"
              data-category-id="${escapeHtml(cat.id)}"
            >
              + Add
            </button>
          </div>
          <div class="item-list">
            ${itemsHtml}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <section aria-label="Menu manager">
      <div class="filter-bar">
        <div class="search-row">
          <input
            type="search"
            id="adminSearchInput"
            class="input"
            placeholder="Search menu items..."
            value="${escapeHtml(state.searchQuery)}"
            aria-label="Search menu items"
          />
          ${
            state.searchQuery
              ? `<button type="button" class="btn btn--ghost btn--sm" id="clearAdminSearchBtn">Clear</button>`
              : ""
          }
        </div>
        <select
          id="categoryFilterSelect"
          class="select"
          aria-label="Filter by category"
        >
          <option value="all" ${
            state.categoryFilter === "all" ? "selected" : ""
          }>All categories</option>
          ${categories
            .map(
              (c) => `
              <option value="${escapeHtml(c.id)}" ${
                state.categoryFilter === c.id ? "selected" : ""
              }>
                ${escapeHtml(c.name)}
              </option>
            `
            )
            .join("")}
        </select>
      </div>

      ${
        groupsHtml.trim()
          ? groupsHtml
          : `<div class="empty-box">No items match your search.</div>`
      }
    </section>
  `;
}

function renderCategoriesManager(categories) {
  return `
    <section class="panel-card" aria-label="Categories manager">
      <h2 class="panel-title">Categories</h2>
      <p class="panel-sub">
        Add, rename, reorder, or remove categories shown on your website.
      </p>

      ${
        state.categoryError
          ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
              state.categoryError
            )}</div>`
          : ""
      }

      <form class="add-cat-form" id="addCategoryForm" novalidate>
        <input
          type="text"
          id="newCategoryInput"
          class="input"
          placeholder="New category name (e.g. Momos)"
          value="${escapeHtml(state.newCategoryName)}"
        />
        <button type="submit" class="btn btn--yellow" ${
          state.saving ? "disabled" : ""
        }>Add category</button>
      </form>

      <div class="cat-manage-list">
        ${categories
          .map((cat, idx) => {
            const itemCount = state.menu.items.filter(
              (i) => i.categoryId === cat.id
            ).length;
            const isRenaming = state.renamingCategoryId === cat.id;
            const isConfirmingDelete = state.confirmDeleteCategoryId === cat.id;

            return `
              <div class="cat-manage-row" data-category-id="${escapeHtml(
                cat.id
              )}">
                <div class="cat-manage-top">
                  <div>
                    <div class="cat-manage-name">${escapeHtml(cat.name)}</div>
                    <div class="cat-manage-meta">${itemCount} ${
              itemCount === 1 ? "item" : "items"
            }</div>
                  </div>
                  <div class="cat-manage-actions">
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      data-action="move-cat-up"
                      data-category-id="${escapeHtml(cat.id)}"
                      ${idx === 0 || state.saving ? "disabled" : ""}
                      aria-label="Move ${escapeHtml(cat.name)} up"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      data-action="move-cat-down"
                      data-category-id="${escapeHtml(cat.id)}"
                      ${
                        idx === categories.length - 1 || state.saving
                          ? "disabled"
                          : ""
                      }
                      aria-label="Move ${escapeHtml(cat.name)} down"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      class="btn btn--outline btn--sm"
                      data-action="start-rename-cat"
                      data-category-id="${escapeHtml(cat.id)}"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      class="btn btn--danger-outline btn--sm"
                      data-action="ask-delete-cat"
                      data-category-id="${escapeHtml(cat.id)}"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                ${
                  isRenaming
                    ? `
                      <form class="cat-inline-form" data-action="save-rename-cat" data-category-id="${escapeHtml(
                        cat.id
                      )}">
                        <input
                          type="text"
                          class="input"
                          id="renameCatInput"
                          value="${escapeHtml(state.renameCategoryValue)}"
                          aria-label="New category name"
                        />
                        <button type="submit" class="btn btn--yellow btn--sm" ${
                          state.saving ? "disabled" : ""
                        }>Save</button>
                        <button
                          type="button"
                          class="btn btn--ghost btn--sm"
                          data-action="cancel-rename-cat"
                        >
                          Cancel
                        </button>
                      </form>
                    `
                    : ""
                }

                ${
                  isConfirmingDelete
                    ? `
                      <div class="confirm-box" role="alert">
                        <p class="confirm-box-text">
                          ${
                            itemCount > 0
                              ? `Warning: "${escapeHtml(
                                  cat.name
                                )}" still has ${itemCount} ${
                                  itemCount === 1 ? "item" : "items"
                                }. Deleting this category will also remove those items.`
                              : `Delete empty category "${escapeHtml(
                                  cat.name
                                )}"?`
                          }
                        </p>
                        <div class="confirm-box-actions">
                          <button
                            type="button"
                            class="btn btn--danger btn--sm"
                            data-action="confirm-delete-cat"
                            data-category-id="${escapeHtml(cat.id)}"
                            ${state.saving ? "disabled" : ""}
                          >
                            Yes, delete category
                          </button>
                          <button
                            type="button"
                            class="btn btn--ghost btn--sm"
                            data-action="cancel-delete-cat"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    `
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function extractTenDigits(raw) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits.slice(-10);
}

function formatIndianPhoneDisplay(tenDigits) {
  return `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;
}

function renderSettingsAndBackup() {
  const s = state.settings;
  const wa10 = extractTenDigits(s.whatsappNumber);
  const phone10 = extractTenDigits(s.phone);
  return `
    <section class="panel-card" aria-label="Shop settings">
      <h2 class="panel-title">Shop settings</h2>
      <p class="panel-sub">
        Update the WhatsApp number, phone display number, opening and closing times, and shop address shown on your site.
      </p>

      ${
        state.settingsError
          ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
              state.settingsError
            )}</div>`
          : ""
      }

      <form id="shopSettingsForm" novalidate>
        <div class="field-row">
          <div class="field">
            <label class="field-label" for="settingWhatsapp">WhatsApp number</label>
            <div class="phone-prefix-group">
              <span class="phone-prefix-badge" aria-hidden="true">+91</span>
              <input
                id="settingWhatsapp"
                type="tel"
                inputmode="numeric"
                maxlength="10"
                class="phone-prefix-input"
                value="${escapeHtml(wa10)}"
                placeholder="10-digit number"
              />
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="settingPhone">
              Phone display number <span class="field-hint-green">(with country code)</span>
            </label>
            <div class="phone-prefix-group">
              <span class="phone-prefix-badge" aria-hidden="true">+91</span>
              <input
                id="settingPhone"
                type="tel"
                inputmode="numeric"
                maxlength="10"
                class="phone-prefix-input"
                value="${escapeHtml(phone10)}"
                placeholder="10-digit number"
              />
            </div>
          </div>
        </div>

        <div class="field-row">
          <div class="field">
            <label class="field-label" for="settingOpeningTime">Opening time</label>
            <input
              id="settingOpeningTime"
              type="text"
              class="input"
              value="${escapeHtml(s.openingTime || "4 PM")}"
              placeholder="4 PM"
            />
          </div>
          <div class="field">
            <label class="field-label" for="settingClosingTime">Closing time</label>
            <input
              id="settingClosingTime"
              type="text"
              class="input"
              value="${escapeHtml(s.closingTime)}"
              placeholder="4 AM"
            />
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="settingAddress">Shop address</label>
          <textarea
            id="settingAddress"
            class="textarea"
          >${escapeHtml(s.address)}</textarea>
        </div>

        <button type="submit" class="btn btn--yellow" ${
          state.saving ? "disabled" : ""
        }>Save settings</button>
      </form>
    </section>

    <section class="panel-card" aria-label="Change password">
      <h2 class="panel-title">Change password</h2>
      <p class="panel-sub">
        Update your owner login password. Minimum 8 characters.
      </p>

      ${
        state.passwordError
          ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
              state.passwordError
            )}</div>`
          : ""
      }

      ${
        state.passwordSuccess
          ? `<div class="inline-alert inline-alert--success" role="status">${escapeHtml(
              state.passwordSuccess
            )}</div>`
          : ""
      }

      <form id="changePasswordForm" novalidate>
        <div class="field">
          <label class="field-label" for="currentPasswordInput">Current password</label>
          <input
            id="currentPasswordInput"
            type="password"
            class="input"
            autocomplete="current-password"
            placeholder="Enter current password"
          />
        </div>

        <div class="field-row">
          <div class="field">
            <label class="field-label" for="newPasswordInput">New password (min 8 chars)</label>
            <input
              id="newPasswordInput"
              type="password"
              class="input"
              autocomplete="new-password"
              placeholder="At least 8 characters"
            />
          </div>
          <div class="field">
            <label class="field-label" for="confirmNewPasswordInput">Confirm new password</label>
            <input
              id="confirmNewPasswordInput"
              type="password"
              class="input"
              autocomplete="new-password"
              placeholder="Re-enter new password"
            />
          </div>
        </div>

        <button
          type="submit"
          class="btn btn--outline"
          ${state.changingPassword ? "disabled" : ""}
        >
          ${state.changingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </section>

    <section class="panel-card" aria-label="Data safety and backup">
      <h2 class="panel-title">Backup &amp; Reset</h2>
      <p class="panel-sub">
        Export a JSON backup of your menu before big changes, restore from a backup file, or reset to the original menu.
      </p>

      ${
        state.backupError
          ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
              state.backupError
            )}</div>`
          : ""
      }

      <div class="backup-actions">
        <button type="button" class="btn btn--outline" id="exportMenuBtn">
          Export menu
        </button>
        <button type="button" class="btn btn--ghost" id="importMenuBtn" ${
          state.saving ? "disabled" : ""
        }>
          Import menu
        </button>
        <button
          type="button"
          class="btn btn--danger-outline"
          id="askResetMenuBtn"
          ${state.saving ? "disabled" : ""}
        >
          Reset to original menu
        </button>
      </div>

      <input
        type="file"
        id="importFileInput"
        accept=".json,application/json"
        style="display: none;"
      />

      ${
        state.confirmReset
          ? `
            <div class="confirm-box" role="alert" style="margin-top: 14px;">
              <p class="confirm-box-text">
                Reset the live website menu to the original Rolls Singh menu? All custom items, price edits, and category changes will be replaced. Type <strong>RESET</strong> to confirm.
              </p>
              <div class="field" style="margin-bottom: 10px;">
                <input
                  type="text"
                  id="resetConfirmInput"
                  class="input"
                  value="${escapeHtml(state.resetConfirmInput)}"
                  placeholder="Type RESET"
                  autocomplete="off"
                />
              </div>
              <div class="confirm-box-actions">
                <button
                  type="button"
                  class="btn btn--danger btn--sm"
                  id="confirmResetBtn"
                  ${
                    state.resetConfirmInput !== "RESET" || state.saving
                      ? "disabled"
                      : ""
                  }
                >
                  Yes, reset menu
                </button>
                <button type="button" class="btn btn--ghost btn--sm" id="cancelResetBtn">
                  Cancel
                </button>
              </div>
            </div>
          `
          : ""
      }
    </section>
  `;
}

function renderModal(categories) {
  if (!state.modal) return "";
  const { mode, form, error, confirmDelete } = state.modal;

  return `
    <div class="modal-backdrop" id="itemModalBackdrop">
      <div
        class="modal-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="itemModalTitle"
      >
        <div class="modal-head">
          <h2 class="modal-title" id="itemModalTitle">
            ${mode === "add" ? "Add item" : "Edit item"}
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" id="closeModalBtn">
            Close
          </button>
        </div>

        ${
          error
            ? `<div class="inline-alert inline-alert--error" role="alert">${escapeHtml(
                error
              )}</div>`
            : ""
        }

        <form id="itemModalForm" novalidate>
          <div class="field">
            <label class="field-label" for="itemNameInput">Item name</label>
            <input
              id="itemNameInput"
              type="text"
              class="input"
              value="${escapeHtml(form.name)}"
              placeholder="e.g. Paneer Tikka Roll"
              required
            />
          </div>

          <div class="field">
            <label class="field-label" for="itemCategorySelect">Category</label>
            <select id="itemCategorySelect" class="select">
              ${categories
                .map(
                  (c) => `
                  <option value="${escapeHtml(c.id)}" ${
                    form.categoryId === c.id ? "selected" : ""
                  }>
                    ${escapeHtml(c.name)}
                  </option>
                `
                )
                .join("")}
            </select>
          </div>

          <div class="field">
            <span class="field-label">Veg / Non-veg</span>
            <div class="diet-switch">
              <button
                type="button"
                class="diet-choice ${form.veg ? "is-active" : ""}"
                data-action="set-modal-veg"
                data-veg="true"
              >
                <span class="diet-marker diet-marker--veg"></span>
                <span>Veg</span>
              </button>
              <button
                type="button"
                class="diet-choice ${!form.veg ? "is-active" : ""}"
                data-action="set-modal-veg"
                data-veg="false"
              >
                <span class="diet-marker diet-marker--nonveg"></span>
                <span>Non-veg</span>
              </button>
            </div>
          </div>

          <div class="field-row">
            <div class="field">
              <label class="field-label" for="itemPriceInput">Price (&#8377;)</label>
              <input
                id="itemPriceInput"
                type="number"
                min="1"
                step="1"
                class="input"
                value="${escapeHtml(form.price)}"
                placeholder="169"
                required
              />
            </div>
            <div class="field">
              <label class="field-label" for="itemMealPriceInput">Meal price (&#8377;, optional)</label>
              <input
                id="itemMealPriceInput"
                type="number"
                min="1"
                step="1"
                class="input"
                value="${escapeHtml(form.mealPrice)}"
                placeholder="249"
              />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="itemNoteInput">Note (optional)</label>
            <input
              id="itemNoteInput"
              type="text"
              class="input"
              value="${escapeHtml(form.note)}"
              placeholder="e.g. 2 fillers in 1 roll"
            />
          </div>

          <div class="field">
            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
              <input
                type="checkbox"
                id="itemAvailableCheck"
                ${form.available ? "checked" : ""}
                style="width: 20px; height: 20px; accent-color: #FFC914;"
              />
              <span style="font-weight: 600;">Available (uncheck to mark Sold out)</span>
            </label>
          </div>

          ${
            mode === "edit" && confirmDelete
              ? `
                <div class="confirm-box" role="alert">
                  <p class="confirm-box-text">
                    Delete "${escapeHtml(form.name)}" from the menu? This cannot be undone.
                  </p>
                  <div class="confirm-box-actions">
                    <button type="button" class="btn btn--danger btn--sm" id="confirmDeleteItemBtn" ${
                      state.saving ? "disabled" : ""
                    }>
                      Yes, delete item
                    </button>
                    <button type="button" class="btn btn--ghost btn--sm" id="cancelDeleteItemBtn">
                      Cancel
                    </button>
                  </div>
                </div>
              `
              : ""
          }

          <div class="modal-actions">
            ${
              mode === "edit" && !confirmDelete
                ? `<button type="button" class="btn btn--danger-outline" id="askDeleteItemBtn">Delete item</button>`
                : ""
            }
            <button type="button" class="btn btn--ghost" id="cancelModalBtn">Cancel</button>
            <button type="submit" class="btn btn--yellow" ${
              state.saving ? "disabled" : ""
            }>
              ${
                state.saving
                  ? "Saving..."
                  : mode === "add"
                    ? "Add item"
                    : "Save changes"
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function openAddItemModal(preselectedCategoryId) {
  const categories = sortedCategories();
  const fallbackCatId = categories[0]?.id || "";
  const categoryId =
    preselectedCategoryId &&
    categories.some((c) => c.id === preselectedCategoryId)
      ? preselectedCategoryId
      : fallbackCatId;

  const isNonVegCat = categoryId.includes("nonveg");
  state.modal = {
    mode: "add",
    form: {
      name: "",
      categoryId,
      veg: !isNonVegCat,
      price: "",
      mealPrice: "",
      note: "",
      available: true
    },
    error: "",
    confirmDelete: false
  };
  render();
  document.getElementById("itemNameInput")?.focus();
}

function openEditItemModal(itemId) {
  const item = state.menu.items.find((i) => i.id === itemId);
  if (!item) return;

  state.modal = {
    mode: "edit",
    itemId: item.id,
    form: {
      name: item.name,
      categoryId: item.categoryId,
      veg: Boolean(item.veg),
      price: String(item.price),
      mealPrice: item.mealPrice ? String(item.mealPrice) : "",
      note: item.note || "",
      available: item.available !== false
    },
    error: "",
    confirmDelete: false
  };
  render();
  document.getElementById("itemNameInput")?.focus();
}

function syncModalFormInputs() {
  if (!state.modal) return;
  const nameEl = document.getElementById("itemNameInput");
  const catEl = document.getElementById("itemCategorySelect");
  const priceEl = document.getElementById("itemPriceInput");
  const mealPriceEl = document.getElementById("itemMealPriceInput");
  const noteEl = document.getElementById("itemNoteInput");
  const availEl = document.getElementById("itemAvailableCheck");

  if (nameEl) state.modal.form.name = nameEl.value;
  if (catEl) state.modal.form.categoryId = catEl.value;
  if (priceEl) state.modal.form.price = priceEl.value;
  if (mealPriceEl) state.modal.form.mealPrice = mealPriceEl.value;
  if (noteEl) state.modal.form.note = noteEl.value;
  if (availEl) state.modal.form.available = availEl.checked;
}

function attachAuthenticatedEvents(categories) {
  document.getElementById("logoutBtn")?.addEventListener("click", async () => {
    state.modal = null;
    const fb = firebaseCtx || (await initFirebase());
    if (fb) {
      await fb.authSdk.signOut(fb.auth);
    } else {
      state.user = null;
      render();
    }
  });

  document
    .getElementById("uploadInitialMenuBtn")
    ?.addEventListener("click", async () => {
      state.saving = true;
      state.globalError = "";
      render();

      const menuRes = await saveMenu(MENU_SEED);
      if (!menuRes.ok) {
        state.saving = false;
        state.globalError = menuRes.error || "Could not upload menu.";
        render();
        return;
      }
      state.menu = menuRes.menu;

      if (getRemoteSettingsStatus() === "missing") {
        const setRes = await saveSettings(SETTINGS_SEED);
        if (setRes.ok) {
          state.settings = setRes.settings;
        }
      }

      state.saving = false;
      state.needsInitialUpload = false;
      showSavedToast();
      render();
    });

  document.getElementById("dashAddItemBtn")?.addEventListener("click", () => {
    const preferredCat =
      state.categoryFilter !== "all" ? state.categoryFilter : categories[0]?.id;
    openAddItemModal(preferredCat);
  });

  document.getElementById("dashAddCatBtn")?.addEventListener("click", () => {
    state.activeSection = "categories";
    state.categoryError = "";
    render();
    document.getElementById("newCategoryInput")?.focus();
  });

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeSection = btn.getAttribute("data-admin-tab");
      state.quickEditItemId = null;
      state.quickEditError = "";
      render();
    });
  });

  const searchInput = document.getElementById("adminSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const pos = e.target.selectionStart;
      state.searchQuery = e.target.value;
      render();
      const next = document.getElementById("adminSearchInput");
      if (next) {
        next.focus();
        if (typeof pos === "number") {
          next.setSelectionRange(pos, pos);
        }
      }
    });
  }

  document
    .getElementById("clearAdminSearchBtn")
    ?.addEventListener("click", () => {
      state.searchQuery = "";
      render();
      document.getElementById("adminSearchInput")?.focus();
    });

  document
    .getElementById("categoryFilterSelect")
    ?.addEventListener("change", (e) => {
      state.categoryFilter = e.target.value;
      render();
    });

  document
    .querySelectorAll("[data-action='add-in-category']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        openAddItemModal(btn.getAttribute("data-category-id"));
      });
    });

  document.querySelectorAll("[data-action='open-edit']").forEach((el) => {
    const itemId = el.getAttribute("data-item-id");
    el.addEventListener("click", () => openEditItemModal(itemId));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEditItemModal(itemId);
      }
    });
  });

  document
    .querySelectorAll("[data-action='toggle-avail']")
    .forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (state.saving) return;
        const itemId = btn.getAttribute("data-item-id");
        const nextItems = state.menu.items.map((item) =>
          item.id === itemId
            ? { ...item, available: item.available === false }
            : item
        );
        await persistMenu({ ...state.menu, items: nextItems });
        render();
      });
    });

  document
    .querySelectorAll("[data-action='start-quick-price']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        const itemId = btn.getAttribute("data-item-id");
        const item = state.menu.items.find((i) => i.id === itemId);
        if (!item) return;
        state.quickEditItemId = item.id;
        state.quickEditValue = String(item.price);
        state.quickEditError = "";
        render();
        const input = document.getElementById("quickPriceInput");
        if (input) {
          input.focus();
          input.select();
        }
      });
    });

  const saveQuickPrice = async (itemId) => {
    if (state.saving) return;
    const input = document.getElementById("quickPriceInput");
    const raw = input ? input.value : state.quickEditValue;
    const price = Number(raw);
    if (!Number.isFinite(price) || price <= 0) {
      state.quickEditValue = raw;
      state.quickEditError = "Price must be a positive number.";
      render();
      document.getElementById("quickPriceInput")?.focus();
      return;
    }
    const nextItems = state.menu.items.map((item) =>
      item.id === itemId ? { ...item, price } : item
    );
    state.quickEditItemId = null;
    state.quickEditError = "";
    await persistMenu({ ...state.menu, items: nextItems });
    render();
  };

  document
    .querySelectorAll("[data-action='save-quick-price']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        saveQuickPrice(btn.getAttribute("data-item-id"));
      });
    });

  document
    .querySelectorAll("[data-action='cancel-quick-price']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quickEditItemId = null;
        state.quickEditError = "";
        render();
      });
    });

  const quickInput = document.getElementById("quickPriceInput");
  if (quickInput) {
    quickInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        saveQuickPrice(state.quickEditItemId);
      } else if (e.key === "Escape") {
        state.quickEditItemId = null;
        state.quickEditError = "";
        render();
      }
    });
  }

  // Categories manager events
  document
    .getElementById("addCategoryForm")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.saving) return;
      const input = document.getElementById("newCategoryInput");
      const name = (input ? input.value : "").trim();
      state.newCategoryName = name;

      if (!name) {
        state.categoryError = "Category name cannot be empty.";
        render();
        document.getElementById("newCategoryInput")?.focus();
        return;
      }

      const duplicate = state.menu.categories.some(
        (c) => c.name.toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        state.categoryError = `Category "${name}" already exists.`;
        render();
        document.getElementById("newCategoryInput")?.focus();
        return;
      }

      const existingIds = new Set(state.menu.categories.map((c) => c.id));
      const newCat = {
        id: slugifyId(name, existingIds),
        name,
        order: state.menu.categories.length + 1
      };
      state.newCategoryName = "";
      state.categoryError = "";
      await persistMenu({
        ...state.menu,
        categories: [...state.menu.categories, newCat]
      });
      render();
    });

  document
    .querySelectorAll(
      "[data-action='move-cat-up'], [data-action='move-cat-down']"
    )
    .forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (state.saving) return;
        const catId = btn.getAttribute("data-category-id");
        const dir = btn.getAttribute("data-action") === "move-cat-up" ? -1 : 1;
        const ordered = sortedCategories();
        const idx = ordered.findIndex((c) => c.id === catId);
        const swapIdx = idx + dir;
        if (idx < 0 || swapIdx < 0 || swapIdx >= ordered.length) return;
        const nextCats = [...ordered];
        const temp = nextCats[idx];
        nextCats[idx] = nextCats[swapIdx];
        nextCats[swapIdx] = temp;
        const reindexed = nextCats.map((c, i) => ({ ...c, order: i + 1 }));
        state.categoryError = "";
        await persistMenu({ ...state.menu, categories: reindexed });
        render();
      });
    });

  document
    .querySelectorAll("[data-action='start-rename-cat']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-category-id");
        const cat = state.menu.categories.find((c) => c.id === catId);
        if (!cat) return;
        state.renamingCategoryId = cat.id;
        state.renameCategoryValue = cat.name;
        state.confirmDeleteCategoryId = null;
        state.categoryError = "";
        render();
        const input = document.getElementById("renameCatInput");
        if (input) {
          input.focus();
          input.select();
        }
      });
    });

  document
    .querySelectorAll("[data-action='cancel-rename-cat']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        state.renamingCategoryId = null;
        state.categoryError = "";
        render();
      });
    });

  document
    .querySelectorAll("[data-action='save-rename-cat']")
    .forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (state.saving) return;
        const catId = form.getAttribute("data-category-id");
        const input = document.getElementById("renameCatInput");
        const nextName = (input ? input.value : "").trim();
        state.renameCategoryValue = nextName;

        if (!nextName) {
          state.categoryError = "Category name cannot be empty.";
          render();
          document.getElementById("renameCatInput")?.focus();
          return;
        }

        const duplicate = state.menu.categories.some(
          (c) =>
            c.id !== catId && c.name.toLowerCase() === nextName.toLowerCase()
        );
        if (duplicate) {
          state.categoryError = `Category "${nextName}" already exists.`;
          render();
          document.getElementById("renameCatInput")?.focus();
          return;
        }

        const nextCats = state.menu.categories.map((c) =>
          c.id === catId ? { ...c, name: nextName } : c
        );
        state.renamingCategoryId = null;
        state.categoryError = "";
        await persistMenu({ ...state.menu, categories: nextCats });
        render();
      });
    });

  document
    .querySelectorAll("[data-action='ask-delete-cat']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.menu.categories.length <= 1) {
          state.categoryError = "You need at least one category on the menu.";
          render();
          return;
        }
        state.confirmDeleteCategoryId = btn.getAttribute("data-category-id");
        state.renamingCategoryId = null;
        state.categoryError = "";
        render();
      });
    });

  document
    .querySelectorAll("[data-action='cancel-delete-cat']")
    .forEach((btn) => {
      btn.addEventListener("click", () => {
        state.confirmDeleteCategoryId = null;
        render();
      });
    });

  document
    .querySelectorAll("[data-action='confirm-delete-cat']")
    .forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (state.saving) return;
        const catId = btn.getAttribute("data-category-id");
        if (state.menu.categories.length <= 1) {
          state.categoryError = "You need at least one category on the menu.";
          state.confirmDeleteCategoryId = null;
          render();
          return;
        }
        const nextCats = state.menu.categories
          .filter((c) => c.id !== catId)
          .sort((a, b) => a.order - b.order)
          .map((c, idx) => ({ ...c, order: idx + 1 }));
        const nextItems = state.menu.items.filter(
          (item) => item.categoryId !== catId
        );
        if (state.categoryFilter === catId) {
          state.categoryFilter = "all";
        }
        state.confirmDeleteCategoryId = null;
        state.categoryError = "";
        await persistMenu({ categories: nextCats, items: nextItems });
        render();
      });
    });

  // Shop settings form
  ["settingWhatsapp", "settingPhone"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        const cleaned = extractTenDigits(el.value);
        if (el.value !== cleaned) {
          el.value = cleaned;
        }
      });
    }
  });

  document
    .getElementById("shopSettingsForm")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.saving) return;
      const whatsappDigits = extractTenDigits(
        document.getElementById("settingWhatsapp")?.value || ""
      );
      const phoneDigits = extractTenDigits(
        document.getElementById("settingPhone")?.value || ""
      );
      const openingTime = (
        document.getElementById("settingOpeningTime")?.value || ""
      ).trim();
      const closingTime = (
        document.getElementById("settingClosingTime")?.value || ""
      ).trim();
      const address = (
        document.getElementById("settingAddress")?.value || ""
      ).trim();

      if (whatsappDigits.length !== 10) {
        state.settingsError =
          "Enter a valid 10-digit WhatsApp number after +91.";
        render();
        return;
      }
      if (phoneDigits.length !== 10) {
        state.settingsError =
          "Enter a valid 10-digit phone number after +91.";
        render();
        return;
      }
      if (!openingTime) {
        state.settingsError = "Opening time cannot be empty.";
        render();
        return;
      }
      if (!closingTime) {
        state.settingsError = "Closing time cannot be empty.";
        render();
        return;
      }
      if (!address) {
        state.settingsError = "Address cannot be empty.";
        render();
        return;
      }

      state.saving = true;
      render();
      const res = await saveSettings({
        whatsappNumber: `91${whatsappDigits}`,
        phone: formatIndianPhoneDisplay(phoneDigits),
        address,
        openingTime,
        closingTime
      });
      state.saving = false;
      if (!res.ok) {
        state.settingsError = res.error || "Could not save settings.";
        render();
        return;
      }
      state.settings = res.settings;
      state.settingsError = "";
      showSavedToast();
      render();
    });

  // Change password form
  document
    .getElementById("changePasswordForm")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (state.changingPassword) return;

      const currentPw =
        document.getElementById("currentPasswordInput")?.value || "";
      const newPw = document.getElementById("newPasswordInput")?.value || "";
      const confirmPw =
        document.getElementById("confirmNewPasswordInput")?.value || "";

      state.passwordError = "";
      state.passwordSuccess = "";

      if (!currentPw) {
        state.passwordError = "Enter your current password.";
        render();
        return;
      }
      if (newPw.length < 8) {
        state.passwordError = "New password must be at least 8 characters.";
        render();
        return;
      }
      if (newPw !== confirmPw) {
        state.passwordError = "New passwords do not match.";
        render();
        return;
      }

      const fb = firebaseCtx || (await initFirebase());
      const currentUser = fb?.auth?.currentUser;
      if (!fb || !currentUser || !currentUser.email) {
        state.passwordError = "Please sign in again before changing password.";
        render();
        return;
      }

      state.changingPassword = true;
      render();

      try {
        const credential = fb.authSdk.EmailAuthProvider.credential(
          currentUser.email,
          currentPw
        );
        await fb.authSdk.reauthenticateWithCredential(currentUser, credential);
        await fb.authSdk.updatePassword(currentUser, newPw);
        state.changingPassword = false;
        state.passwordSuccess = "Password updated.";
        showSavedToast("Password updated.");
        render();
      } catch (err) {
        state.changingPassword = false;
        state.passwordError = friendlyAuthError(
          err,
          "Could not update password. Please try again."
        );
        render();
      }
    });

  // Backup & Reset events
  document.getElementById("exportMenuBtn")?.addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      menu: state.menu,
      settings: state.settings
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rolls-singh-menu-backup.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  const fileInput = document.getElementById("importFileInput");
  document.getElementById("importMenuBtn")?.addEventListener("click", () => {
    state.backupError = "";
    fileInput?.click();
  });

  fileInput?.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const check = validateImportedPayload(parsed);
        if (!check.ok) {
          state.backupError = check.error;
          render();
          return;
        }
        state.saving = true;
        render();
        const menuRes = await saveMenu(check.menu);
        if (!menuRes.ok) {
          state.saving = false;
          state.backupError = menuRes.error || "Failed to import menu.";
          render();
          return;
        }
        state.menu = menuRes.menu;
        state.needsInitialUpload = false;
        if (check.settings) {
          const setRes = await saveSettings(check.settings);
          if (setRes.ok) {
            state.settings = setRes.settings;
          }
        }
        state.saving = false;
        state.backupError = "";
        state.categoryFilter = "all";
        showSavedToast();
        render();
      } catch {
        state.saving = false;
        state.backupError =
          "Could not read file. Make sure it is a valid Rolls Singh JSON backup.";
        render();
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("askResetMenuBtn")?.addEventListener("click", () => {
    state.confirmReset = true;
    state.resetConfirmInput = "";
    state.backupError = "";
    render();
    document.getElementById("resetConfirmInput")?.focus();
  });

  document.getElementById("cancelResetBtn")?.addEventListener("click", () => {
    state.confirmReset = false;
    state.resetConfirmInput = "";
    render();
  });

  const resetInput = document.getElementById("resetConfirmInput");
  if (resetInput) {
    resetInput.addEventListener("input", (e) => {
      state.resetConfirmInput = e.target.value;
      const btn = document.getElementById("confirmResetBtn");
      if (btn) {
        btn.disabled = state.resetConfirmInput !== "RESET" || state.saving;
      }
    });
  }

  document
    .getElementById("confirmResetBtn")
    ?.addEventListener("click", async () => {
      if (state.saving || state.resetConfirmInput !== "RESET") return;
      state.saving = true;
      render();
      const res = await resetMenu();
      state.saving = false;
      if (!res.ok) {
        state.backupError = res.error || "Could not reset menu.";
        render();
        return;
      }
      state.menu = res.menu;
      state.needsInitialUpload = false;
      state.confirmReset = false;
      state.resetConfirmInput = "";
      state.categoryFilter = "all";
      state.backupError = "";
      showSavedToast();
      render();
    });

  // Modal events
  if (state.modal) {
    const closeModal = () => {
      state.modal = null;
      render();
    };

    document
      .getElementById("closeModalBtn")
      ?.addEventListener("click", closeModal);
    document
      .getElementById("cancelModalBtn")
      ?.addEventListener("click", closeModal);

    document
      .getElementById("itemModalBackdrop")
      ?.addEventListener("click", (e) => {
        if (e.target.id === "itemModalBackdrop") {
          closeModal();
        }
      });

    document
      .querySelectorAll("[data-action='set-modal-veg']")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          syncModalFormInputs();
          state.modal.form.veg = btn.getAttribute("data-veg") === "true";
          render();
        });
      });

    document
      .getElementById("askDeleteItemBtn")
      ?.addEventListener("click", () => {
        syncModalFormInputs();
        state.modal.confirmDelete = true;
        render();
      });

    document
      .getElementById("cancelDeleteItemBtn")
      ?.addEventListener("click", () => {
        syncModalFormInputs();
        state.modal.confirmDelete = false;
        render();
      });

    document
      .getElementById("confirmDeleteItemBtn")
      ?.addEventListener("click", async () => {
        if (state.saving) return;
        const targetId = state.modal.itemId;
        const nextItems = state.menu.items.filter((i) => i.id !== targetId);
        const res = await persistMenu({ ...state.menu, items: nextItems });
        if (!res.ok) {
          state.modal.error = res.error || "Could not delete item.";
          render();
          return;
        }
        state.modal = null;
        render();
      });

    document
      .getElementById("itemModalForm")
      ?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (state.saving) return;
        syncModalFormInputs();

        const form = state.modal.form;
        const trimmedName = form.name.trim();
        const priceNum = Number(form.price);
        const mealRaw = String(form.mealPrice || "").trim();
        const mealNum = mealRaw === "" ? undefined : Number(mealRaw);

        if (!trimmedName) {
          state.modal.error = "Item name cannot be empty.";
          render();
          document.getElementById("itemNameInput")?.focus();
          return;
        }

        if (!Number.isFinite(priceNum) || priceNum <= 0) {
          state.modal.error = "Price must be a positive number.";
          render();
          document.getElementById("itemPriceInput")?.focus();
          return;
        }

        if (mealRaw !== "" && (!Number.isFinite(mealNum) || mealNum <= 0)) {
          state.modal.error = "Meal price must be a positive number.";
          render();
          document.getElementById("itemMealPriceInput")?.focus();
          return;
        }

        const editingId = state.modal.mode === "edit" ? state.modal.itemId : null;
        const duplicateInCat = state.menu.items.some(
          (item) =>
            item.id !== editingId &&
            item.categoryId === form.categoryId &&
            item.name.trim().toLowerCase() === trimmedName.toLowerCase()
        );

        if (duplicateInCat) {
          state.modal.error = `"${trimmedName}" already exists in this category.`;
          render();
          document.getElementById("itemNameInput")?.focus();
          return;
        }

        const nextRecord = {
          id:
            editingId ||
            slugifyId(
              `${form.categoryId}-${trimmedName}`,
              new Set(state.menu.items.map((i) => i.id))
            ),
          name: trimmedName,
          categoryId: form.categoryId,
          veg: Boolean(form.veg),
          price: priceNum,
          available: Boolean(form.available)
        };

        if (mealNum !== undefined) {
          nextRecord.mealPrice = mealNum;
        }
        if (form.note.trim()) {
          nextRecord.note = form.note.trim();
        }

        const nextItems =
          state.modal.mode === "add"
            ? [...state.menu.items, nextRecord]
            : state.menu.items.map((item) =>
                item.id === editingId ? nextRecord : item
              );

        const res = await persistMenu({ ...state.menu, items: nextItems });
        if (!res.ok) {
          state.modal.error = res.error || "Could not save item.";
          render();
          return;
        }

        state.modal = null;
        render();
      });
  }
}

function render() {
  if (!state.authReady) {
    renderAuthChecking();
    return;
  }

  if (!state.user) {
    renderLogin();
    renderToast();
    return;
  }

  const categories = sortedCategories();

  appEl.innerHTML = `
    <header class="admin-header">
      <div class="container admin-header-inner">
        <div class="brand-group">
          <img src="../images/logo.png" alt="Rolls Singh" class="admin-logo" />
          <span class="admin-badge">Menu Admin</span>
        </div>
        <button type="button" class="btn btn--outline btn--sm" id="logoutBtn">
          Logout
        </button>
      </div>
      <div class="shop-awning" aria-hidden="true"></div>
    </header>

    <main class="admin-main">
      <div class="container">
        ${renderDashboard(categories)}

        <div class="admin-tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected="${state.activeSection === "menu"}"
            class="admin-tab ${state.activeSection === "menu" ? "is-active" : ""}"
            data-admin-tab="menu"
          >
            Menu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${state.activeSection === "categories"}"
            class="admin-tab ${
              state.activeSection === "categories" ? "is-active" : ""
            }"
            data-admin-tab="categories"
          >
            Categories
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${state.activeSection === "settings"}"
            class="admin-tab ${
              state.activeSection === "settings" ? "is-active" : ""
            }"
            data-admin-tab="settings"
          >
            Settings &amp; Backup
          </button>
        </div>

        ${
          state.activeSection === "menu"
            ? renderMenuManager(categories)
            : state.activeSection === "categories"
              ? renderCategoriesManager(categories)
              : renderSettingsAndBackup()
        }
      </div>
    </main>

    ${renderModal(categories)}
  `;

  attachAuthenticatedEvents(categories);
  renderToast();
}

async function bootstrapAuth() {
  if (!isFirebaseConfigured()) {
    state.authReady = true;
    render();
    return;
  }

  const fb = await initFirebase();
  if (!fb) {
    state.authReady = true;
    state.loginError =
      "Could not reach Firebase right now. Check your internet connection and refresh.";
    render();
    return;
  }

  firebaseCtx = fb;
  fb.authSdk.onAuthStateChanged(fb.auth, async (user) => {
    state.authReady = true;

    if (
      user &&
      isOwnerEmailConfigured() &&
      user.email &&
      user.email.toLowerCase() !== OWNER_EMAIL.toLowerCase()
    ) {
      await fb.authSdk.signOut(fb.auth);
      state.user = null;
      state.loginError = "Only the shop owner account can access Menu Admin.";
      render();
      return;
    }

    state.user = user;
    if (!user) {
      state.modal = null;
      render();
      return;
    }

    state.loadingData = true;
    render();

    const [menu, settings] = await Promise.all([
      getMenu({ forceRefresh: true }),
      getSettings({ forceRefresh: true })
    ]);

    state.menu = menu;
    state.settings = settings;
    state.needsInitialUpload = getRemoteMenuStatus() === "missing";
    state.loadingData = false;
    render();
  });
}

render();
bootstrapAuth();
