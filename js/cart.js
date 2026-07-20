"use strict";

const CART_KEYS = {
    cart: "velvet-vogue-cart",
    wishlist: "velvet-vogue-wishlist",
    selection: "velvet-vogue-cart-selection"
};

let cartItems = readJSON(CART_KEYS.cart, []);
let selectedKeys = new Set();
let pendingRemoveKey = "";

function readJSON(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch (error) {
        console.warn(`Unable to read ${key}.`, error);
        return fallback;
    }
}

function saveJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function productOf(id) {
    return products.find((product) => Number(product.id) === Number(id));
}

function money(value) {
    return `LKR ${(Number(value) || 0).toLocaleString("en-LK")}`;
}

function escapeHTML(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function keyOf(item) {
    return `${Number(item.id)}::${item.size || "Standard"}::${item.color || "Signature"}`;
}

function normaliseCart() {
    const merged = new Map();

    (Array.isArray(cartItems) ? cartItems : []).forEach((item) => {
        const product = productOf(item.id);
        if (!product) return;

        const normalised = {
            id: Number(item.id),
            size: item.size || product.sizes?.[0] || "Standard",
            color: item.color || product.colors?.[0]?.name || "Signature",
            quantity: Math.max(1, Number(item.quantity) || 1)
        };

        const key = keyOf(normalised);
        const existing = merged.get(key);
        if (existing) existing.quantity += normalised.quantity;
        else merged.set(key, normalised);
    });

    cartItems = [...merged.values()];
    saveJSON(CART_KEYS.cart, cartItems);
}

function detailedItems() {
    return cartItems
        .map((item) => ({ ...item, key: keyOf(item), product: productOf(item.id) }))
        .filter((item) => item.product);
}

function persistSelection() {
    saveJSON(CART_KEYS.selection, [...selectedKeys]);
}

function initialiseSelection() {
    const keys = detailedItems().map((item) => item.key);
    const stored = readJSON(CART_KEYS.selection, []);
    const valid = Array.isArray(stored) ? stored.filter((key) => keys.includes(key)) : [];
    selectedKeys = new Set(valid.length ? valid : keys);
    persistSelection();
}

function updateHeader() {
    const quantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const count = document.getElementById("cart-count");
    const heroCount = document.getElementById("cart-hero-count");
    if (count) count.textContent = String(quantity);
    if (heroCount) heroCount.textContent = String(quantity);
}

function renderCart() {
    const items = detailedItems();
    const layout = document.getElementById("cart-layout");
    const toolbar = document.getElementById("cart-toolbar");
    const empty = document.getElementById("cart-empty-state");
    const list = document.getElementById("cart-items-list");

    updateHeader();
    if (!layout || !toolbar || !empty || !list) return;

    if (!items.length) {
        layout.hidden = true;
        toolbar.hidden = true;
        empty.hidden = false;
        selectedKeys.clear();
        persistSelection();
        return;
    }

    layout.hidden = false;
    toolbar.hidden = false;
    empty.hidden = true;

    list.innerHTML = items.map(({ product, quantity, size, color, key }, index) => `
        <article
            class="cart-item-card ${selectedKeys.has(key) ? "is-selected" : ""}"
            data-cart-key="${escapeHTML(key)}"
            style="--cart-delay:${index * 70}ms"
        >
            <label class="cart-item-select">
                <input
                    type="checkbox"
                    data-select-key="${escapeHTML(key)}"
                    ${selectedKeys.has(key) ? "checked" : ""}
                >
                <span class="visually-hidden">Select ${escapeHTML(product.name)}</span>
            </label>

            <a href="product.html?id=${product.id}" class="cart-item-image-link">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="cart-item-image">
                ${product.badge ? `<span class="cart-item-badge">${escapeHTML(product.badge)}</span>` : ""}
            </a>

            <div class="cart-item-info">
                <p class="cart-item-category">${escapeHTML(product.category)}</p>
                <h3><a href="product.html?id=${product.id}">${escapeHTML(product.name)}</a></h3>
                <p class="cart-item-description">${escapeHTML(product.description)}</p>

                <div class="cart-item-meta">
                    <span>Colour: <strong>${escapeHTML(color)}</strong></span>
                    <span>Size: <strong>${escapeHTML(size)}</strong></span>
                </div>

                <div class="cart-item-mobile-price">${money(product.price)}</div>

                <div class="cart-item-actions">
                    <div class="cart-quantity-control" aria-label="Quantity controls">
                        <button type="button" data-qty="-1" data-key="${escapeHTML(key)}" ${quantity <= 1 ? "disabled" : ""}>−</button>
                        <span aria-live="polite">${quantity}</span>
                        <button type="button" data-qty="1" data-key="${escapeHTML(key)}">+</button>
                    </div>

                    <button type="button" class="cart-action-link" data-wishlist-key="${escapeHTML(key)}">
                        Move to wishlist
                    </button>

                    <button type="button" class="cart-action-link remove" data-remove-key="${escapeHTML(key)}">
                        Remove
                    </button>
                </div>
            </div>

            <div class="cart-item-price-column">
                <span>Unit price</span>
                <strong>${money(product.price)}</strong>
                <span>Item total</span>
                <strong>${money(product.price * quantity)}</strong>
            </div>
        </article>
    `).join("");

    renderSummary();
}

function renderSummary() {
    const items = detailedItems();
    const chosen = items.filter((item) => selectedKeys.has(item.key));
    const quantity = chosen.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = chosen.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const delivery = subtotal === 0 ? 0 : subtotal >= 15000 ? 0 : 750;
    const total = subtotal + delivery;

    document.getElementById("selected-items-label").textContent = `${quantity} item${quantity === 1 ? "" : "s"} selected`;
    document.getElementById("summary-selected-count").textContent = String(quantity);
    document.getElementById("summary-subtotal").textContent = money(subtotal);
    document.getElementById("summary-delivery").textContent = subtotal === 0 ? "—" : delivery ? money(delivery) : "Free";
    document.getElementById("summary-total").textContent = money(total);

    const selectAll = document.getElementById("select-all-items");
    const allSelected = items.length > 0 && items.every((item) => selectedKeys.has(item.key));
    selectAll.checked = allSelected;
    selectAll.indeterminate = !allSelected && selectedKeys.size > 0;
    document.getElementById("proceed-checkout-button").disabled = selectedKeys.size === 0;
}

function changeQuantity(key, delta) {
    const item = cartItems.find((entry) => keyOf(entry) === key);
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    saveJSON(CART_KEYS.cart, cartItems);
    renderCart();
}

function removeItem(key) {
    const previousLength = cartItems.length;
    cartItems = cartItems.filter((item) => keyOf(item) !== key);

    if (cartItems.length === previousLength) {
        showToast("Unable to find that cart item. Please refresh and try again.");
        return;
    }

    selectedKeys.delete(key);
    saveJSON(CART_KEYS.cart, cartItems);
    persistSelection();
    renderCart();
    showToast("Item removed from your cart.");
}

function showToast(message) {
    const toast = document.getElementById("cart-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function openRemoveModal(key) {
    pendingRemoveKey = key;
    const modal = document.getElementById("remove-confirm-modal");
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    document.getElementById("confirm-remove-button")?.focus();
}

function closeRemoveModal() {
    const modal = document.getElementById("remove-confirm-modal");
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    pendingRemoveKey = "";
    document.body.classList.remove("no-scroll");
}

document.addEventListener("DOMContentLoaded", () => {
    normaliseCart();
    initialiseSelection();
    renderCart();

    const year = document.getElementById("current-year");
    if (year) year.textContent = String(new Date().getFullYear());

    document.getElementById("select-all-items")?.addEventListener("change", (event) => {
        selectedKeys = event.target.checked
            ? new Set(detailedItems().map((item) => item.key))
            : new Set();
        persistSelection();
        renderCart();
    });

    document.getElementById("proceed-checkout-button")?.addEventListener("click", () => {
        persistSelection();
        window.location.href = "checkout.html?mode=cart";
    });

    document.querySelectorAll("[data-cancel-remove]").forEach((button) => {
        button.addEventListener("click", closeRemoveModal);
    });

    document.getElementById("confirm-remove-button")?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const key = pendingRemoveKey;
        if (!key) {
            closeRemoveModal();
            showToast("Unable to remove that item. Please try again.");
            return;
        }

        closeRemoveModal();
        removeItem(key);
    });
});

document.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-select-key]");
    if (!checkbox) return;

    if (checkbox.checked) selectedKeys.add(checkbox.dataset.selectKey);
    else selectedKeys.delete(checkbox.dataset.selectKey);

    persistSelection();
    renderCart();
});

document.addEventListener("click", (event) => {
    const quantityButton = event.target.closest("[data-qty]");
    const removeButton = event.target.closest("[data-remove-key]");
    const wishlistButton = event.target.closest("[data-wishlist-key]");

    if (quantityButton) {
        event.preventDefault();
        changeQuantity(quantityButton.dataset.key, Number(quantityButton.dataset.qty));
        return;
    }

    if (removeButton) {
        event.preventDefault();
        openRemoveModal(removeButton.dataset.removeKey);
        return;
    }

    if (wishlistButton) {
        event.preventDefault();
        const key = wishlistButton.dataset.wishlistKey;
        const item = cartItems.find((entry) => keyOf(entry) === key);
        const list = readJSON(CART_KEYS.wishlist, []);

        if (item && !list.map(Number).includes(item.id)) {
            list.push(item.id);
            saveJSON(CART_KEYS.wishlist, list);
        }

        removeItem(key);
        showToast("Moved to your wishlist.");
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.getElementById("remove-confirm-modal")?.hidden) {
        closeRemoveModal();
    }
});
