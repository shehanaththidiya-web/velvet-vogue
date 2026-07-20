/* ==========================================================
   VELVET VOGUE — MAIN JAVASCRIPT
========================================================== */

"use strict";

const VV_STORAGE_KEYS = {
    cart: "velvet-vogue-cart",
    wishlist: "velvet-vogue-wishlist",
    buyNow: "velvet-vogue-buy-now"
};

const VV_CURRENCY = "LKR";

let cart = loadStorage(VV_STORAGE_KEYS.cart, []);
let wishlist = loadStorage(VV_STORAGE_KEYS.wishlist, []);

/* ----------------------------------------------------------
   HELPERS
---------------------------------------------------------- */

function loadStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : fallback;
    } catch (error) {
        console.warn(`Could not read ${key} from localStorage.`, error);
        return fallback;
    }
}

function saveStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn(`Could not save ${key} to localStorage.`, error);
    }
}

function getProducts() {
    if (typeof products !== "undefined" && Array.isArray(products)) {
        return products;
    }

    console.error(
        "Velvet Vogue products were not found. Check that js/products.js loads before js/main.js."
    );

    return [];
}

function getProductById(productId) {
    return getProducts().find((product) => Number(product.id) === Number(productId));
}

function formatPrice(value) {
    const amount = Number(value) || 0;
    return `${VV_CURRENCY} ${amount.toLocaleString("en-LK")}`;
}

function escapeHTML(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function setBodyScrollLocked(locked) {
    document.body.classList.toggle("no-scroll", locked);
}

function isWishlistProduct(productId) {
    return wishlist.some((id) => Number(id) === Number(productId));
}

/* ----------------------------------------------------------
   STARTUP
---------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    initialiseAnnouncementBar();
    initialiseMobileMenu();
    initialiseSearch();
    initialiseDrawers();
    initialiseQuickView();
    initialiseNewsletter();
    initialiseBackToTop();
    initialiseBestSellerControls();
    initialiseReviewControls();
    updateCurrentYear();
    initialiseScrollReveals();

    renderHomeProducts();
    renderCartDrawer();
    renderWishlistDrawer();
    updateHeaderCounts();
});

/* ----------------------------------------------------------
   ANNOUNCEMENT BAR
---------------------------------------------------------- */

function initialiseAnnouncementBar() {
    const messageElement = document.querySelector(".announcement-message p");
    const previousButton = document.querySelector(".announcement-prev");
    const nextButton = document.querySelector(".announcement-next");

    if (!messageElement) return;

    const announcements = [
        "Complimentary delivery on orders over <strong>LKR 15,000</strong>",
        "Easy islandwide delivery across Sri Lanka",
        "New season styles are now available"
    ];

    let currentIndex = 0;

    function showAnnouncement(index) {
        currentIndex = (index + announcements.length) % announcements.length;
        messageElement.innerHTML = announcements[currentIndex];
    }

    previousButton?.addEventListener("click", () => {
        showAnnouncement(currentIndex - 1);
    });

    nextButton?.addEventListener("click", () => {
        showAnnouncement(currentIndex + 1);
    });
}

/* ----------------------------------------------------------
   MOBILE MENU
---------------------------------------------------------- */

function initialiseMobileMenu() {
    const menuButton = document.getElementById("mobile-menu-button");
    const navigation = document.getElementById("primary-navigation");

    if (!menuButton || !navigation) return;

    menuButton.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("active");

        menuButton.classList.toggle("active", isOpen);
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navigation.classList.remove("active");
            menuButton.classList.remove("active");
            menuButton.setAttribute("aria-expanded", "false");
        });
    });
}

/* ----------------------------------------------------------
   SEARCH
---------------------------------------------------------- */

function initialiseSearch() {
    const openButton = document.getElementById("search-toggle-button");
    const closeButton = document.getElementById("search-close-button");
    const panel = document.getElementById("search-panel");
    const form = document.getElementById("site-search-form");
    const input = document.getElementById("site-search-input");
    const results = document.getElementById("search-results");

    if (!panel) return;

    function openSearch() {
        panel.classList.add("active");
        panel.setAttribute("aria-hidden", "false");
        input?.focus();
    }

    function closeSearch() {
        panel.classList.remove("active");
        panel.setAttribute("aria-hidden", "true");

        if (results) {
            results.innerHTML = "";
        }
    }

    openButton?.addEventListener("click", openSearch);
    closeButton?.addEventListener("click", closeSearch);

    form?.addEventListener("submit", (event) => {
        event.preventDefault();

        const query = input?.value.trim().toLowerCase() || "";

        if (!results) return;

        if (!query) {
            results.innerHTML =
                '<p class="search-empty-message">Please enter a product name or category.</p>';
            return;
        }

        const matches = getProducts().filter((product) => {
            const searchableText = [
                product.name,
                product.category,
                product.brand,
                product.description
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(query);
        });

        if (!matches.length) {
            results.innerHTML =
                '<p class="search-empty-message">No matching products were found.</p>';
            return;
        }

        results.innerHTML = `
            <div class="search-results-grid">
                ${matches
                    .slice(0, 6)
                    .map(
                        (product) => `
                            <button
                                type="button"
                                class="search-result-item"
                                data-quick-view="${product.id}"
                            >
                                <img
                                    src="${escapeHTML(product.image)}"
                                    alt="${escapeHTML(product.name)}"
                                >
                                <span>
                                    <strong>${escapeHTML(product.name)}</strong>
                                    <small>${formatPrice(product.price)}</small>
                                </span>
                            </button>
                        `
                    )
                    .join("")}
            </div>
        `;
    });
}

/* ----------------------------------------------------------
   PRODUCT RENDERING
---------------------------------------------------------- */

function renderHomeProducts() {
    const allProducts = getProducts();

    const newArrivalsGrid = document.getElementById("new-arrivals-grid");
    const bestSellersSlider = document.getElementById("best-sellers-slider");

    if (newArrivalsGrid) {
        const arrivals = allProducts.filter((product) => {
            const badge = String(product.badge || "").toLowerCase();
            return badge.includes("new");
        });

        const productsToRender =
            arrivals.length >= 4 ? arrivals.slice(0, 4) : allProducts.slice(0, 4);

        newArrivalsGrid.innerHTML = productsToRender.length
            ? productsToRender.map(createProductCard).join("")
            : createProductErrorMessage();
    }

    if (bestSellersSlider) {
        const bestSellers = allProducts.filter((product) => {
            const badge = String(product.badge || "").toLowerCase();
            return (
                badge.includes("best") ||
                badge.includes("popular") ||
                Number(product.rating) >= 4.9
            );
        });

        const productsToRender =
            bestSellers.length >= 4
                ? bestSellers.slice(0, 8)
                : allProducts.slice(4, 8);

        bestSellersSlider.innerHTML = productsToRender.length
            ? productsToRender.map(createProductCard).join("")
            : createProductErrorMessage();
    }
}

function createProductErrorMessage() {
    return `
        <p class="products-loading-message">
            Products could not be loaded. Please check js/products.js.
        </p>
    `;
}

function createProductCard(product) {
    const productId = Number(product.id);
    const inWishlist = isWishlistProduct(productId);

    const oldPrice =
        product.oldPrice && Number(product.oldPrice) > Number(product.price)
            ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>`
            : "";

    const badge = product.badge
        ? `<span class="product-badge">${escapeHTML(product.badge)}</span>`
        : "";

    return `
        <article class="product-card" data-product-id="${productId}">
            <div class="product-image-wrapper">
                <img
                    class="product-image"
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                >

                ${badge}

                <button
                    type="button"
                    class="product-wishlist-button ${inWishlist ? "active" : ""}"
                    data-wishlist-product="${productId}"
                    aria-label="${
                        inWishlist ? "Remove from wishlist" : "Add to wishlist"
                    }"
                    aria-pressed="${inWishlist}"
                >
                    <span aria-hidden="true">${inWishlist ? "♥" : "♡"}</span>
                </button>

            </div>

            <div class="product-content">
                <p class="product-category">
                    ${escapeHTML(product.category || "Fashion")}
                </p>

                <h3 class="product-title">
                    <a href="product.html?id=${productId}">
                        ${escapeHTML(product.name)}
                    </a>
                </h3>

                <div class="product-price-row">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    ${oldPrice}
                </div>

                <div class="product-card-actions product-card-quick-action">
                    <button
                        type="button"
                        class="button button-primary product-card-quick-button"
                        data-quick-view="${productId}"
                        aria-label="Choose options for ${escapeHTML(product.name)}"
                    >
                        <span>Quick view</span>
                        <span aria-hidden="true">→</span>
                    </button>
                </div>
            </div>
        </article>
    `;
}

/* ----------------------------------------------------------
   GLOBAL PRODUCT BUTTON EVENTS
---------------------------------------------------------- */

document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    const buyNowButton = event.target.closest("[data-buy-now]");
    const wishlistButton = event.target.closest("[data-wishlist-product]");
    const quickViewButton = event.target.closest("[data-quick-view]");
    const quantityButton = event.target.closest("[data-cart-quantity]");
    const removeCartButton = event.target.closest("[data-remove-cart-item]");
    const removeWishlistButton = event.target.closest("[data-remove-wishlist-item]");
    const moveToCartButton = event.target.closest("[data-move-to-cart]");

    if (addButton) {
        addToCart(Number(addButton.dataset.addToCart));
    }

    if (buyNowButton) {
        buyNow(Number(buyNowButton.dataset.buyNow));
    }

    if (wishlistButton) {
        toggleWishlist(Number(wishlistButton.dataset.wishlistProduct));
    }

    if (quickViewButton) {
        openQuickView(Number(quickViewButton.dataset.quickView));
    }

    if (quantityButton) {
        changeCartQuantity(
            Number(quantityButton.dataset.cartQuantity),
            Number(quantityButton.dataset.change)
        );
    }

    if (removeCartButton) {
        removeFromCart(Number(removeCartButton.dataset.removeCartItem));
    }

    if (removeWishlistButton) {
        toggleWishlist(Number(removeWishlistButton.dataset.removeWishlistItem));
    }

    if (moveToCartButton) {
        const productId = Number(moveToCartButton.dataset.moveToCart);
        addToCart(productId);
        toggleWishlist(productId);
    }
});

/* ----------------------------------------------------------
   CART
---------------------------------------------------------- */

function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);

    if (!product) return;

    const existingItem = cart.find(
        (item) => Number(item.id) === Number(productId)
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: Number(product.id),
            quantity: quantity
        });
    }

    saveStorage(VV_STORAGE_KEYS.cart, cart);
    updateHeaderCounts();
    renderCartDrawer();
    showCartToast(product.name, quantity);
}


function showCartToast(productName, quantity = 1) {
    let toast = document.getElementById("global-cart-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "global-cart-toast";
        toast.className = "global-cart-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="global-cart-toast-icon">✓</span><span><strong>${escapeHTML(productName)}</strong><small>${quantity} item${quantity > 1 ? "s" : ""} added to your shopping bag.</small></span><a href="cart.html">View bag →</a>`;
    toast.classList.remove("is-visible");
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    clearTimeout(window.__vvCartToastTimer);
    window.__vvCartToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3500);
}

function buyNow(productId) {
    const product = getProductById(productId);

    if (!product) return;

    const checkoutItem = {
        id: Number(product.id),
        quantity: 1
    };

    try {
        localStorage.setItem(
            VV_STORAGE_KEYS.buyNow,
            JSON.stringify(checkoutItem)
        );
    } catch (error) {
        console.warn("Could not prepare Buy Now checkout.", error);
    }

    window.location.href = "checkout.html?mode=buy-now";
}

function changeCartQuantity(productId, change) {
    const item = cart.find((cartItem) => Number(cartItem.id) === Number(productId));

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(
            (cartItem) => Number(cartItem.id) !== Number(productId)
        );
    }

    saveStorage(VV_STORAGE_KEYS.cart, cart);
    updateHeaderCounts();
    renderCartDrawer();
}

function removeFromCart(productId) {
    cart = cart.filter((item) => Number(item.id) !== Number(productId));

    saveStorage(VV_STORAGE_KEYS.cart, cart);
    updateHeaderCounts();
    renderCartDrawer();
}

function getCartTotalQuantity() {
    return cart.reduce(
        (total, item) => total + Math.max(0, Number(item.quantity) || 0),
        0
    );
}

function getCartSubtotal() {
    return cart.reduce((total, item) => {
        const product = getProductById(item.id);

        if (!product) return total;

        return total + Number(product.price) * Number(item.quantity);
    }, 0);
}

function renderCartDrawer() {
    const content = document.getElementById("cart-drawer-content");
    const footer = document.getElementById("cart-drawer-footer");
    const subtotalElement = document.getElementById("cart-subtotal");

    if (!content) return;

    const validItems = cart
        .map((item) => ({
            ...item,
            product: getProductById(item.id)
        }))
        .filter((item) => item.product);

    if (!validItems.length) {
        content.innerHTML = `
            <div class="drawer-empty-state">
                <img
                    src="images/illustrations/empty-cart.png"
                    alt=""
                >
                <h3>Your bag is empty</h3>
                <p>Discover something special and add it to your bag.</p>
                <a href="shop.html" class="button button-primary">
                    Start shopping
                </a>
            </div>
        `;

        if (footer) footer.hidden = true;
        return;
    }

    content.innerHTML = `
        <div class="drawer-item-list">
            ${validItems
                .map(({ product, quantity }) => {
                    return `
                        <article class="drawer-product">
                            <img
                                class="drawer-product-image"
                                src="${escapeHTML(product.image)}"
                                alt="${escapeHTML(product.name)}"
                            >

                            <div class="drawer-product-details">
                                <p class="drawer-product-category">
                                    ${escapeHTML(product.category || "")}
                                </p>

                                <h3>${escapeHTML(product.name)}</h3>

                                <p class="drawer-product-price">
                                    ${formatPrice(product.price)}
                                </p>

                                <div class="drawer-product-bottom">
                                    <div class="quantity-control">
                                        <button
                                            type="button"
                                            data-cart-quantity="${product.id}"
                                            data-change="-1"
                                            aria-label="Decrease quantity"
                                        >
                                            −
                                        </button>

                                        <span>${quantity}</span>

                                        <button
                                            type="button"
                                            data-cart-quantity="${product.id}"
                                            data-change="1"
                                            aria-label="Increase quantity"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        class="drawer-remove-button"
                                        data-remove-cart-item="${product.id}"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </article>
                    `;
                })
                .join("")}
        </div>
    `;

    if (footer) footer.hidden = false;

    if (subtotalElement) {
        subtotalElement.textContent = formatPrice(getCartSubtotal());
    }
}

/* ----------------------------------------------------------
   WISHLIST
---------------------------------------------------------- */

function toggleWishlist(productId) {
    const exists = isWishlistProduct(productId);

    if (exists) {
        wishlist = wishlist.filter((id) => Number(id) !== Number(productId));
    } else {
        wishlist.push(Number(productId));
    }

    saveStorage(VV_STORAGE_KEYS.wishlist, wishlist);
    updateHeaderCounts();
    renderWishlistDrawer();
    renderHomeProducts();
}

function renderWishlistDrawer() {
    const content = document.getElementById("wishlist-drawer-content");

    if (!content) return;

    const wishlistProducts = wishlist
        .map((id) => getProductById(id))
        .filter(Boolean);

    if (!wishlistProducts.length) {
        content.innerHTML = `
            <div class="drawer-empty-state">
                <div class="empty-heart-icon" aria-hidden="true">♡</div>
                <h3>Your wishlist is empty</h3>
                <p>Save your favourite pieces and return to them anytime.</p>
                <a href="shop.html" class="button button-primary">
                    Explore products
                </a>
            </div>
        `;
        return;
    }

    content.innerHTML = `
        <div class="drawer-item-list">
            ${wishlistProducts
                .map(
                    (product) => `
                        <article class="drawer-product">
                            <img
                                class="drawer-product-image"
                                src="${escapeHTML(product.image)}"
                                alt="${escapeHTML(product.name)}"
                            >

                            <div class="drawer-product-details">
                                <p class="drawer-product-category">
                                    ${escapeHTML(product.category || "")}
                                </p>

                                <h3>${escapeHTML(product.name)}</h3>

                                <p class="drawer-product-price">
                                    ${formatPrice(product.price)}
                                </p>

                                <div class="wishlist-item-actions">
                                    <button
                                        type="button"
                                        class="button button-primary"
                                        data-move-to-cart="${product.id}"
                                    >
                                        Add to bag
                                    </button>

                                    <button
                                        type="button"
                                        class="drawer-remove-button"
                                        data-remove-wishlist-item="${product.id}"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </article>
                    `
                )
                .join("")}
        </div>
    `;
}

/* ----------------------------------------------------------
   HEADER COUNTS
---------------------------------------------------------- */

function updateHeaderCounts() {
    const cartCount = document.getElementById("cart-count");
    const wishlistCount = document.getElementById("wishlist-count");

    if (cartCount) {
        cartCount.textContent = String(getCartTotalQuantity());
    }

    if (wishlistCount) {
        wishlistCount.textContent = String(wishlist.length);
    }
}

/* ----------------------------------------------------------
   DRAWERS
---------------------------------------------------------- */

function initialiseDrawers() {
    const cartOpenButton = document.getElementById("cart-toggle-button");
    const wishlistOpenButton = document.getElementById("wishlist-toggle-button");
    const cartCloseButton = document.getElementById("cart-drawer-close");
    const wishlistCloseButton = document.getElementById("wishlist-drawer-close");
    const overlay = document.getElementById("drawer-overlay");

    cartOpenButton?.addEventListener("click", () => { window.location.href = "cart.html"; });
    wishlistOpenButton?.addEventListener("click", () => openDrawer("wishlist"));
    cartCloseButton?.addEventListener("click", closeDrawers);
    wishlistCloseButton?.addEventListener("click", closeDrawers);
    overlay?.addEventListener("click", closeDrawers);
}

function openDrawer(type) {
    const cartDrawer = document.getElementById("cart-drawer");
    const wishlistDrawer = document.getElementById("wishlist-drawer");
    const overlay = document.getElementById("drawer-overlay");

    closeDrawers(false);

    const drawer = type === "wishlist" ? wishlistDrawer : cartDrawer;

    if (!drawer || !overlay) return;

    overlay.hidden = false;
    drawer.classList.add("active");
    drawer.setAttribute("aria-hidden", "false");
    setBodyScrollLocked(true);
}

function closeDrawers(unlockBody = true) {
    document.querySelectorAll(".side-drawer").forEach((drawer) => {
        drawer.classList.remove("active");
        drawer.setAttribute("aria-hidden", "true");
    });

    const overlay = document.getElementById("drawer-overlay");

    if (overlay) {
        overlay.hidden = true;
    }

    if (unlockBody) {
        setBodyScrollLocked(false);
    }
}

/* ----------------------------------------------------------
   QUICK VIEW
---------------------------------------------------------- */

function initialiseQuickView() {
    const modal = document.getElementById("quick-view-modal");
    const closeButton = document.getElementById("quick-view-close");

    closeButton?.addEventListener("click", closeQuickView);

    modal?.querySelectorAll("[data-close-modal]").forEach((element) => {
        element.addEventListener("click", closeQuickView);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeQuickView();
            closeDrawers();
        }
    });
}

function openQuickView(productId) {
    const modal = document.getElementById("quick-view-modal");
    const content = document.getElementById("quick-view-content");
    const product = getProductById(productId);

    if (!modal || !content || !product) return;

    const oldPrice =
        product.oldPrice && Number(product.oldPrice) > Number(product.price)
            ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>`
            : "";

    content.innerHTML = `
        <div class="quick-view-grid">
            <div class="quick-view-image-wrapper">
                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                    class="quick-view-image"
                >
            </div>

            <div class="quick-view-details">
                <p class="section-eyebrow">
                    ${escapeHTML(product.category || "Velvet Vogue")}
                </p>

                <h2 id="quick-view-title">
                    ${escapeHTML(product.name)}
                </h2>

                <div class="product-price-row quick-view-price">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    ${oldPrice}
                </div>

                <p class="quick-view-description">
                    ${escapeHTML(
                        product.description ||
                            "A refined Velvet Vogue piece created for modern everyday style."
                    )}
                </p>

                <div class="quick-view-meta">
                    <span>Rating: ${Number(product.rating || 0).toFixed(1)} / 5</span>
                    <span>${Number(product.reviews || 0)} reviews</span>
                </div>

                <div class="quick-view-actions quick-view-actions-purchase">
                    <button
                        type="button"
                        class="button button-secondary"
                        data-add-to-cart="${product.id}"
                    >
                        Add to bag
                    </button>

                    <button
                        type="button"
                        class="button button-primary"
                        data-buy-now="${product.id}"
                    >
                        Buy now
                    </button>
                </div>

                <button
                    type="button"
                    class="quick-view-wishlist-link"
                    data-wishlist-product="${product.id}"
                >
                    ${isWishlistProduct(product.id) ? "Remove from wishlist" : "Add to wishlist"}
                </button>

                <a
                    href="product.html?id=${product.id}"
                    class="text-link"
                >
                    View full product
                    <span aria-hidden="true">→</span>
                </a>
            </div>
        </div>
    `;

    modal.hidden = false;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    setBodyScrollLocked(true);
}

function closeQuickView() {
    const modal = document.getElementById("quick-view-modal");

    if (!modal || modal.hidden) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    modal.hidden = true;
    setBodyScrollLocked(false);
}

/* ----------------------------------------------------------
   BEST SELLER SLIDER
---------------------------------------------------------- */

function initialiseBestSellerControls() {
    const slider = document.getElementById("best-sellers-slider");
    const previousButton = document.getElementById("best-sellers-prev");
    const nextButton = document.getElementById("best-sellers-next");

    if (!slider) return;

    function getScrollAmount() {
        const card = slider.querySelector(".product-card");
        return card ? card.getBoundingClientRect().width + 28 : 320;
    }

    previousButton?.addEventListener("click", () => {
        slider.scrollBy({
            left: -getScrollAmount(),
            behavior: "smooth"
        });
    });

    nextButton?.addEventListener("click", () => {
        slider.scrollBy({
            left: getScrollAmount(),
            behavior: "smooth"
        });
    });
}

/* ----------------------------------------------------------
   REVIEW CONTROLS
---------------------------------------------------------- */

function initialiseReviewControls() {
    const grid = document.querySelector(".reviews-grid");
    const cards = Array.from(document.querySelectorAll(".review-card"));
    const previousButton = document.getElementById("reviews-prev");
    const nextButton = document.getElementById("reviews-next");
    const dotsContainer = document.getElementById("review-dots");

    if (!grid || !cards.length) return;

    let activeIndex = 0;

    if (dotsContainer) {
        dotsContainer.innerHTML = cards
            .map(
                (_, index) => `
                    <button
                        type="button"
                        class="review-dot ${index === 0 ? "active" : ""}"
                        data-review-index="${index}"
                        aria-label="Show review ${index + 1}"
                    ></button>
                `
            )
            .join("");
    }

    function showReview(index) {
        activeIndex = (index + cards.length) % cards.length;

        if (window.innerWidth <= 860) {
            cards[activeIndex].scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "center"
            });
        }

        dotsContainer
            ?.querySelectorAll(".review-dot")
            .forEach((dot, dotIndex) => {
                dot.classList.toggle("active", dotIndex === activeIndex);
            });
    }

    previousButton?.addEventListener("click", () => showReview(activeIndex - 1));
    nextButton?.addEventListener("click", () => showReview(activeIndex + 1));

    dotsContainer?.addEventListener("click", (event) => {
        const dot = event.target.closest("[data-review-index]");

        if (dot) {
            showReview(Number(dot.dataset.reviewIndex));
        }
    });
}

/* ----------------------------------------------------------
   NEWSLETTER
---------------------------------------------------------- */

function initialiseNewsletter() {
    const form = document.getElementById("newsletter-form");
    const message = document.getElementById("newsletter-message");

    if (!form) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const emailInput = document.getElementById("newsletter-email");
        const email = emailInput?.value.trim();

        if (!email) return;

        if (message) {
            message.textContent =
                "Thank you for joining the Velvet Vogue community.";
        }

        form.reset();
    });
}

/* ----------------------------------------------------------
   BACK TO TOP
---------------------------------------------------------- */

function initialiseBackToTop() {
    const button = document.getElementById("back-to-top-button");

    if (!button) return;

    function updateButtonVisibility() {
        button.classList.toggle("visible", window.scrollY > 500);
    }

    window.addEventListener("scroll", updateButtonVisibility, {
        passive: true
    });

    button.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    updateButtonVisibility();
}


function initialiseScrollReveals() {
    const targets = document.querySelectorAll(
        ".section, .signature-section, .sale-section, .benefits-section, .newsletter-section, .site-footer"
    );
    targets.forEach((el, index) => {
        el.classList.add("vv-reveal");
        el.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
    });
    if (!("IntersectionObserver" in window)) {
        targets.forEach(el => el.classList.add("is-visible"));
        return;
    }
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    targets.forEach(el => observer.observe(el));
}

/* ----------------------------------------------------------
   CURRENT YEAR
---------------------------------------------------------- */

function updateCurrentYear() {
    const yearElement = document.getElementById("current-year");

    if (yearElement) {
        yearElement.textContent = String(new Date().getFullYear());
    }
}


/* ==========================================================
   PRODUCT OPTIONS & CONFIGURABLE CART OVERRIDES
========================================================== */
let vvQuickViewIntent = "cart";

function vvItemKey(item) {
    return `${Number(item.id)}::${item.size || "Standard"}::${item.color || "Signature"}`;
}

function vvDefaultOptions(product) {
    return {
        size: product.sizes?.[0] || "Standard",
        color: product.colors?.[0]?.name || "Signature",
        quantity: 1
    };
}

function addConfiguredItem(productId, options = {}, showToast = true) {
    const product = getProductById(productId);
    if (!product) return;
    const chosen = { ...vvDefaultOptions(product), ...options };
    const candidate = { id: Number(product.id), size: chosen.size, color: chosen.color, quantity: Math.max(1, Number(chosen.quantity) || 1) };
    const key = vvItemKey(candidate);
    const existing = cart.find((item) => vvItemKey(item) === key);
    if (existing) existing.quantity += candidate.quantity;
    else cart.push(candidate);
    saveStorage(VV_STORAGE_KEYS.cart, cart);
    updateHeaderCounts();
    renderCartDrawer();
    if (showToast) showCartToast(product.name, candidate.quantity, candidate.size, candidate.color, product.image);
}

function addToCart(productId, quantity = 1, options = null) {
    if (!options) {
        vvQuickViewIntent = "cart";
        openQuickView(productId, "cart");
        return;
    }
    addConfiguredItem(productId, { ...options, quantity });
}

function buyNow(productId, options = null) {
    if (!options) {
        vvQuickViewIntent = "buy";
        openQuickView(productId, "buy");
        return;
    }
    const product = getProductById(productId);
    if (!product) return;
    const chosen = { ...vvDefaultOptions(product), ...options };
    localStorage.setItem(VV_STORAGE_KEYS.buyNow, JSON.stringify({
        id: Number(product.id), size: chosen.size, color: chosen.color, quantity: Math.max(1, Number(chosen.quantity) || 1)
    }));
    window.location.href = "checkout.html?mode=buy-now";
}

function showCartToast(productName, quantity = 1, size = "", color = "", image = "") {
    let toast = document.getElementById("global-cart-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "global-cart-toast";
        toast.className = "global-cart-toast global-cart-toast-pro";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }
    toast.innerHTML = `
      ${image ? `<img src="${escapeHTML(image)}" alt="">` : `<span class="global-cart-toast-icon">✓</span>`}
      <span class="toast-copy"><strong>Added to cart</strong><small>${escapeHTML(productName)}${size ? ` · ${escapeHTML(size)}` : ""}${color ? ` · ${escapeHTML(color)}` : ""}</small></span>
      <a href="cart.html">View Cart</a>
      <i aria-hidden="true"></i>`;
    toast.classList.remove("is-visible"); void toast.offsetWidth; toast.classList.add("is-visible");
    clearTimeout(window.__vvCartToastTimer);
    window.__vvCartToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

function openQuickView(productId, intent = "cart") {
    const modal = document.getElementById("quick-view-modal");
    const content = document.getElementById("quick-view-content");
    const product = getProductById(productId);
    if (!modal || !content || !product) return;
    vvQuickViewIntent = intent;
    const sizes = product.sizes || ["Standard"];
    const colors = product.colors || [{ name: "Signature", value: "#147d7a" }];
    content.innerHTML = `
      <div class="quick-view-grid quick-view-configurable" data-config-product="${product.id}">
        <div class="quick-view-image-wrapper"><img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="quick-view-image"></div>
        <div class="quick-view-details">
          <p class="section-eyebrow">${escapeHTML(product.category)}</p>
          <h2 id="quick-view-title">${escapeHTML(product.name)}</h2>
          <div class="quick-view-rating">★ ${Number(product.rating).toFixed(1)} <span>(${product.reviews} reviews)</span></div>
          <div class="product-price-row quick-view-price"><span class="product-price">${formatPrice(product.price)}</span>${product.oldPrice ? `<span class="product-old-price">${formatPrice(product.oldPrice)}</span>` : ""}</div>
          <p class="quick-view-description">${escapeHTML(product.description)}</p>
          <fieldset class="product-option-group"><legend>Size <span data-selected-size>${escapeHTML(sizes[0])}</span></legend><div class="size-options">${sizes.map((size,i)=>`<button type="button" class="option-size ${i===0?'active':''}" data-option-size="${escapeHTML(size)}">${escapeHTML(size)}</button>`).join('')}</div></fieldset>
          <fieldset class="product-option-group"><legend>Colour <span data-selected-color>${escapeHTML(colors[0].name)}</span></legend><div class="colour-options">${colors.map((color,i)=>`<button type="button" class="option-colour ${i===0?'active':''}" data-option-color="${escapeHTML(color.name)}" aria-label="${escapeHTML(color.name)}" title="${escapeHTML(color.name)}"><i style="background:${escapeHTML(color.value)}"></i></button>`).join('')}</div></fieldset>
          <div class="quick-view-purchase-row"><div class="product-quantity"><button type="button" data-option-qty="-1">−</button><span data-option-qty-value>1</span><button type="button" data-option-qty="1">+</button></div><span class="option-message" data-option-message aria-live="polite"></span></div>
          <div class="quick-view-actions"><button type="button" class="button button-secondary" data-config-add="${product.id}">Add to Cart</button><button type="button" class="button button-primary" data-config-buy="${product.id}">Buy Now</button></div>
          <a href="product.html?id=${product.id}" class="text-link" data-full-product>View Full Product <span aria-hidden="true">→</span></a>
        </div>
      </div>`;
    modal.hidden = false; modal.classList.add("active"); modal.setAttribute("aria-hidden","false"); setBodyScrollLocked(true);
}

function getConfiguredChoice(container) {
    return {
      size: container.querySelector('[data-option-size].active')?.dataset.optionSize || "Standard",
      color: container.querySelector('[data-option-color].active')?.dataset.optionColor || "Signature",
      quantity: Number(container.querySelector('[data-option-qty-value]')?.textContent) || 1
    };
}

document.addEventListener("click", (event) => {
    const fullProductLink = event.target.closest('[data-full-product]');
    if (fullProductLink) {
        event.preventDefault();
        event.stopPropagation();
        window.location.href = fullProductLink.href;
        return;
    }

    const container = event.target.closest('[data-config-product]');
    if (!container) return;
    const size = event.target.closest('[data-option-size]');
    const color = event.target.closest('[data-option-color]');
    const qty = event.target.closest('[data-option-qty]');
    const add = event.target.closest('[data-config-add]');
    const buy = event.target.closest('[data-config-buy]');
    if (size) { container.querySelectorAll('[data-option-size]').forEach(b=>b.classList.remove('active')); size.classList.add('active'); container.querySelector('[data-selected-size]').textContent=size.dataset.optionSize; }
    if (color) { container.querySelectorAll('[data-option-color]').forEach(b=>b.classList.remove('active')); color.classList.add('active'); container.querySelector('[data-selected-color]').textContent=color.dataset.optionColor; }
    if (qty) { const value=container.querySelector('[data-option-qty-value]'); value.textContent=String(Math.max(1,(Number(value.textContent)||1)+Number(qty.dataset.optionQty))); }
    if (add) { const choice=getConfiguredChoice(container); addConfiguredItem(Number(add.dataset.configAdd), choice); closeQuickView(); }
    if (buy) { buyNow(Number(buy.dataset.configBuy), getConfiguredChoice(container)); }
});

function changeCartQuantity(productId, change) {
    const item = cart.find((entry) => Number(entry.id) === Number(productId));
    if (!item) return;
    item.quantity = Math.max(1, Number(item.quantity || 1) + change);
    saveStorage(VV_STORAGE_KEYS.cart, cart); updateHeaderCounts(); renderCartDrawer();
}

function getCartSubtotal() {
    return cart.reduce((total,item)=>{ const product=getProductById(item.id); return product ? total + Number(product.price)*(Number(item.quantity)||1) : total; },0);
}


document.addEventListener("touchend", (event) => {
    const fullProductLink = event.target.closest('[data-full-product]');
    if (!fullProductLink) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    window.location.assign(fullProductLink.getAttribute("href"));
}, { passive: false, capture: true });
