/* ==========================================================
   VELVET VOGUE — SHOP PAGE
========================================================== */

"use strict";

const SHOP_PAGE_SIZE = 6;

const shopState = {
    category: "all",
    collections: [],
    price: "all",
    rating: "all",
    sort: "featured",
    visibleCount: SHOP_PAGE_SIZE
};

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("shop-product-grid")) return;

    initialiseShopFilters();
    initialiseShopDrawer();
    applyURLFilters();
    renderShopProducts();
    renderRecentlyViewed();
});

function initialiseShopFilters() {
    document.querySelectorAll('#shop-filter-panel input').forEach((input) => {
        input.addEventListener("change", () => {
            readFilterControls();
            shopState.visibleCount = SHOP_PAGE_SIZE;

            if (window.innerWidth > 900) {
                renderShopProducts();
            }
        });
    });

    document.getElementById("shop-sort")?.addEventListener("change", (event) => {
        shopState.sort = event.target.value;
        shopState.visibleCount = SHOP_PAGE_SIZE;
        renderShopProducts();
    });

    document.getElementById("apply-filters-button")?.addEventListener("click", () => {
        readFilterControls();
        shopState.visibleCount = SHOP_PAGE_SIZE;
        renderShopProducts();
        closeShopFilters();
    });

    document.getElementById("clear-filters-button")?.addEventListener("click", clearShopFilters);
    document.getElementById("empty-clear-filters")?.addEventListener("click", clearShopFilters);

    document.getElementById("load-more-button")?.addEventListener("click", () => {
        shopState.visibleCount += SHOP_PAGE_SIZE;
        renderShopProducts();
    });

    document.getElementById("active-filter-chips")?.addEventListener("click", (event) => {
        const chip = event.target.closest("[data-remove-filter]");
        if (!chip) return;

        removeFilter(chip.dataset.removeFilter, chip.dataset.filterValue || "");
    });
}

function initialiseShopDrawer() {
    document.getElementById("filter-toggle-button")?.addEventListener("click", openShopFilters);
    document.getElementById("filter-panel-close")?.addEventListener("click", closeShopFilters);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeShopFilters();
    });
}

function openShopFilters() {
    const panel = document.getElementById("shop-filter-panel");
    const button = document.getElementById("filter-toggle-button");
    if (!panel) return;

    panel.classList.add("active");
    button?.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
}

function closeShopFilters() {
    const panel = document.getElementById("shop-filter-panel");
    const button = document.getElementById("filter-toggle-button");
    if (!panel) return;

    panel.classList.remove("active");
    button?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
}

function applyURLFilters() {
    const params = new URLSearchParams(window.location.search);
    const gender = params.get("gender");
    const category = params.get("category");
    const filter = params.get("filter");
    const collection = params.get("collection");

    if (["Men", "Women"].includes(gender)) {
        setCheckedValue("category", gender);
    }

    if (category === "Accessories") {
        setCheckedValue("category", "Accessories");
    }

    if (["new-arrivals", "sale"].includes(filter)) {
        setCheckboxValue("collection", filter, true);
    }

    if (collection) {
        setCheckboxValue("collection", "signature", true);
    }

    readFilterControls();
}

function readFilterControls() {
    shopState.category = document.querySelector('input[name="category"]:checked')?.value || "all";
    shopState.collections = Array.from(
        document.querySelectorAll('input[name="collection"]:checked')
    ).map((input) => input.value);
    shopState.price = document.querySelector('input[name="price"]:checked')?.value || "all";
    shopState.rating = document.querySelector('input[name="rating"]:checked')?.value || "all";
}

function getFilteredProducts() {
    let result = [...getProducts()];

    if (shopState.category !== "all") {
        result = result.filter((product) => product.category === shopState.category);
    }

    if (shopState.collections.length) {
        result = result.filter((product) => {
            const badge = String(product.badge || "").toLowerCase();

            return shopState.collections.some((collection) => {
                if (collection === "new-arrivals") return badge.includes("new");
                if (collection === "best-sellers") return badge.includes("best") || badge.includes("popular");
                if (collection === "sale") return badge.includes("sale") || Number(product.oldPrice) > Number(product.price);
                if (collection === "signature") return [1, 2, 5, 6, 7, 11].includes(Number(product.id));
                return false;
            });
        });
    }

    result = result.filter((product) => productMatchesPrice(product));

    if (shopState.rating !== "all") {
        result = result.filter((product) => Number(product.rating) >= Number(shopState.rating));
    }

    return sortShopProducts(result);
}

function productMatchesPrice(product) {
    const price = Number(product.price);

    switch (shopState.price) {
        case "under-10000":
            return price < 10000;
        case "10000-15000":
            return price >= 10000 && price <= 15000;
        case "15000-20000":
            return price > 15000 && price <= 20000;
        case "over-20000":
            return price > 20000;
        default:
            return true;
    }
}

function sortShopProducts(items) {
    const sorted = [...items];

    switch (shopState.sort) {
        case "newest":
            return sorted.sort((a, b) => Number(b.id) - Number(a.id));
        case "price-low":
            return sorted.sort((a, b) => Number(a.price) - Number(b.price));
        case "price-high":
            return sorted.sort((a, b) => Number(b.price) - Number(a.price));
        case "rating":
            return sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
        default:
            return sorted.sort((a, b) => {
                const score = (product) => {
                    const badge = String(product.badge || "").toLowerCase();
                    if (badge.includes("best")) return 4;
                    if (badge.includes("new")) return 3;
                    if (badge.includes("popular")) return 2;
                    if (badge.includes("sale")) return 1;
                    return 0;
                };
                return score(b) - score(a) || Number(b.rating) - Number(a.rating);
            });
    }
}

function renderShopProducts() {
    const grid = document.getElementById("shop-product-grid");
    const emptyState = document.getElementById("shop-empty-state");
    const loadMoreWrapper = document.getElementById("load-more-wrapper");
    const loadMoreStatus = document.getElementById("load-more-status");
    const summary = document.getElementById("shop-result-summary");
    const totalCount = document.getElementById("shop-total-count");

    if (!grid) return;

    const filtered = getFilteredProducts();
    const visible = filtered.slice(0, shopState.visibleCount);

    grid.innerHTML = visible.map(createProductCard).join("");
    grid.hidden = filtered.length === 0;
    if (emptyState) emptyState.hidden = filtered.length !== 0;

    if (summary) {
        summary.textContent = filtered.length
            ? `Showing ${visible.length} of ${filtered.length} products`
            : "No matching products";
    }

    if (totalCount) totalCount.textContent = String(getProducts().length);

    if (loadMoreWrapper) {
        loadMoreWrapper.hidden = filtered.length === 0 || visible.length >= filtered.length;
    }

    if (loadMoreStatus) {
        loadMoreStatus.textContent = `${visible.length} of ${filtered.length} products`;
    }

    renderActiveFilterChips();
}

function renderActiveFilterChips() {
    const container = document.getElementById("active-filter-chips");
    if (!container) return;

    const chips = [];

    if (shopState.category !== "all") {
        chips.push(createFilterChip("category", shopState.category, shopState.category));
    }

    shopState.collections.forEach((collection) => {
        const labels = {
            "new-arrivals": "New arrivals",
            "best-sellers": "Best sellers",
            signature: "Signature collection",
            sale: "Sale"
        };
        chips.push(createFilterChip("collection", collection, labels[collection]));
    });

    if (shopState.price !== "all") {
        const labels = {
            "under-10000": "Under LKR 10,000",
            "10000-15000": "LKR 10,000–15,000",
            "15000-20000": "LKR 15,000–20,000",
            "over-20000": "Over LKR 20,000"
        };
        chips.push(createFilterChip("price", shopState.price, labels[shopState.price]));
    }

    if (shopState.rating !== "all") {
        chips.push(createFilterChip("rating", shopState.rating, `${shopState.rating}+ stars`));
    }

    container.innerHTML = chips.length
        ? `${chips.join("")}<button type="button" class="clear-filter-link" data-remove-filter="all">Clear all</button>`
        : "";
}

function createFilterChip(type, value, label) {
    return `
        <button
            type="button"
            class="active-filter-chip"
            data-remove-filter="${type}"
            data-filter-value="${value}"
        >
            ${label}<span aria-hidden="true">×</span>
        </button>
    `;
}

function removeFilter(type, value) {
    if (type === "all") {
        clearShopFilters();
        return;
    }

    if (type === "category") setCheckedValue("category", "all");
    if (type === "price") setCheckedValue("price", "all");
    if (type === "rating") setCheckedValue("rating", "all");
    if (type === "collection") setCheckboxValue("collection", value, false);

    readFilterControls();
    shopState.visibleCount = SHOP_PAGE_SIZE;
    renderShopProducts();
}

function clearShopFilters() {
    setCheckedValue("category", "all");
    setCheckedValue("price", "all");
    setCheckedValue("rating", "all");
    document.querySelectorAll('input[name="collection"]').forEach((input) => {
        input.checked = false;
    });

    const sort = document.getElementById("shop-sort");
    if (sort) sort.value = "featured";

    shopState.sort = "featured";
    shopState.visibleCount = SHOP_PAGE_SIZE;
    readFilterControls();
    renderShopProducts();
    closeShopFilters();

    if (window.history?.replaceState) {
        window.history.replaceState({}, "", "shop.html");
    }
}

function setCheckedValue(name, value) {
    const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (input) input.checked = true;
}

function setCheckboxValue(name, value, checked) {
    const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
    if (input) input.checked = checked;
}

function renderRecentlyViewed() {
    const section = document.getElementById("recently-viewed-section");
    const slider = document.getElementById("recently-viewed-slider");
    if (!section || !slider) return;

    let viewedIds = [];

    try {
        viewedIds = JSON.parse(localStorage.getItem("velvet-vogue-recently-viewed")) || [];
    } catch (error) {
        viewedIds = [];
    }

    const viewedProducts = viewedIds.map(getProductById).filter(Boolean).slice(0, 4);

    if (!viewedProducts.length) {
        section.hidden = true;
        return;
    }

    slider.innerHTML = viewedProducts.map(createProductCard).join("");
    section.hidden = false;
}
