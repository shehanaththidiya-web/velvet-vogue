"use strict";

let adminUser;
let productFormOpen = false;

const money = (value) => `LKR ${(Number(value) || 0).toLocaleString("en-LK")}`;
const read = (key, fallback) => VVAuth.read(key, fallback);
const write = (key, value) => VVAuth.write(key, value);
const baseProducts = () => (typeof products !== "undefined" ? products : []);
const orders = () => read(VVAuth.keys.orders, []);
const users = () => read(VVAuth.keys.users, []).filter((user) => user.role !== "admin");
const messages = () => read(VVAuth.keys.messages, []);
const customProducts = () => read(VVAuth.keys.customProducts, []);
const deletedProducts = () => read(VVAuth.keys.deletedProducts, []).map(String);

function allProducts() {
    const removed = deletedProducts();
    return [...baseProducts(), ...customProducts()].filter(
        (product) => !removed.includes(String(product.id))
    );
}

function metrics() {
    const currentOrders = orders();
    const revenue = currentOrders
        .filter((order) => order.status !== "Cancelled")
        .reduce((sum, order) => sum + order.total, 0);

    return `
        <div class="admin-metrics">
            <article>
                <small>Total revenue</small>
                <strong>${money(revenue)}</strong>
                <span>Across active orders</span>
            </article>
            <article>
                <small>Total orders</small>
                <strong>${currentOrders.length}</strong>
                <span>${currentOrders.filter((order) => order.status === "Processing").length} processing</span>
            </article>
            <article>
                <small>Customers</small>
                <strong>${users().length}</strong>
                <span>Registered accounts</span>
            </article>
            <article>
                <small>Products</small>
                <strong>${allProducts().length}</strong>
                <span>Store catalogue</span>
            </article>
        </div>
    `;
}

function dashboard() {
    const recentOrders = orders().slice().reverse().slice(0, 5);

    return `
        ${metrics()}
        <div class="admin-dashboard-grid">
            <section class="dashboard-panel">
                <div class="panel-heading">
                    <h2>Recent orders</h2>
                    <button data-admin-view="orders">View all</button>
                </div>
                ${orderTable(recentOrders, false)}
            </section>

            <section class="dashboard-panel">
                <div class="panel-heading"><h2>Store activity</h2></div>
                <div class="activity-list">
                    <span><strong>${messages().filter((message) => !message.read).length}</strong> unread messages</span>
                    <span><strong>${customProducts().length}</strong> custom products added</span>
                    <span><strong>${orders().filter((order) => order.status === "Processing").length}</strong> orders need attention</span>
                </div>
            </section>
        </div>
    `;
}

function orderTable(data, showActions = false) {
    if (!data.length) {
        return '<div class="dashboard-empty">No orders have been placed yet.</div>';
    }

    return `
        <div class="dashboard-table-wrap">
            <table class="dashboard-table admin-orders-table">
                <thead>
                    <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        ${showActions ? "<th>Action</th>" : ""}
                    </tr>
                </thead>
                <tbody>
                    ${data.map((order) => {
                        const canDelete = ["Delivered", "Cancelled"].includes(order.status);

                        return `
                            <tr class="admin-order-row" data-order-row="${order.orderId}">
                                <td>
                                    <strong>${order.orderId}</strong>
                                    <small>${new Date(order.createdAt).toLocaleDateString()}</small>
                                </td>
                                <td>${order.customerName || order.customerEmail}</td>
                                <td>${money(order.total)}</td>
                                <td>
                                    <select data-order-status="${order.orderId}">
                                        ${["Processing", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"]
                                            .map(
                                                (status) =>
                                                    `<option ${status === order.status ? "selected" : ""}>${status}</option>`
                                            )
                                            .join("")}
                                    </select>
                                </td>
                                ${showActions ? `
                                    <td>
                                        ${canDelete
                                            ? `<button type="button" class="text-button danger admin-order-delete" data-delete-order="${order.orderId}">Delete</button>`
                                            : '<span class="admin-order-locked" title="Complete or cancel this order before deleting it">Locked</span>'}
                                    </td>
                                ` : ""}
                            </tr>
                        `;
                    }).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function productForm() {
    return `
        <div class="admin-create-product-view">
            <div class="admin-form-intro">
                <div>
                    <span class="system-badge">New catalogue item</span>
                    <h2>Add a product</h2>
                    <p>Enter the product information below. The item will appear in the store after saving.</p>
                </div>
                <button type="button" class="button button-secondary" data-close-product-form>Back to products</button>
            </div>

            <form class="dashboard-form admin-inline-form" id="admin-product-form">
                <div class="form-grid">
                    <label>Product name<input id="admin-product-name" required></label>
                    <label>Category
                        <select id="admin-product-category">
                            <option>Women</option>
                            <option>Men</option>
                            <option>Accessories</option>
                        </select>
                    </label>
                </div>

                <div class="form-grid">
                    <label>Price<input id="admin-product-price" type="number" min="1" required></label>
                    <label>Stock<input id="admin-product-stock" type="number" min="0" required></label>
                </div>

                <label>Image URL<input id="admin-product-image" type="url" required></label>
                <label>Description<textarea id="admin-product-description" required></textarea></label>

                <div class="admin-form-actions">
                    <button class="button button-primary">Save product</button>
                    <button type="button" class="button button-secondary" data-close-product-form>Cancel</button>
                </div>
            </form>
        </div>
    `;
}

function productsView() {
    if (productFormOpen) {
        return `<section class="dashboard-panel admin-product-form-panel">${productForm()}</section>`;
    }

    const productList = allProducts();

    return `
        <section class="dashboard-panel">
            <div class="panel-heading">
                <div>
                    <h2>Products</h2>
                    <p>Select catalogue items to remove, or create a new product.</p>
                </div>
                <button class="button button-primary" data-open-product-form>Add product</button>
            </div>

            <div class="admin-bulk-toolbar">
                <label class="form-check">
                    <input class="form-check-input" type="checkbox" id="select-all-products">
                    <span class="form-check-label">Select all products</span>
                </label>
                <button type="button" class="button button-secondary danger" id="delete-selected-products" disabled>
                    Delete selected
                </button>
            </div>

            <div class="dashboard-product-grid">
                ${productList.map((product) => `
                    <article class="admin-product-card">
                        <label class="admin-product-select">
                            <input type="checkbox" data-product-select="${product.id}" aria-label="Select ${product.name}">
                        </label>
                        <img src="${product.image}" alt="${product.name}">
                        <div>
                            <small>${product.category}</small>
                            <h3>${product.name}</h3>
                            <strong>${money(product.price)}</strong>
                            <span>${product.stock ?? 12} in stock</span>
                            <button class="text-button danger" data-delete-product="${product.id}">Delete</button>
                        </div>
                    </article>
                `).join("")}
            </div>
        </section>
    `;
}

function ordersView() {
    return `
        <section class="dashboard-panel">
            <div class="panel-heading">
                <div>
                    <h2>Orders</h2>
                    <p>Update each order step by step. Delivered or cancelled orders can be deleted.</p>
                </div>
                <span>${orders().length} total</span>
            </div>
            ${orderTable(orders().slice().reverse(), true)}
        </section>
    `;
}

function customersView() {
    const customerList = users();

    return `
        <section class="dashboard-panel">
            <div class="panel-heading">
                <div>
                    <h2>Customers</h2>
                    <p>Registered customer accounts and their activity.</p>
                </div>
                <span>${customerList.length} registered</span>
            </div>

            <div class="dashboard-table-wrap">
                <table class="dashboard-table">
                    <thead>
                        <tr>
                            <th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Total spent</th><th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${customerList.map((user) => {
                            const customerOrders = orders().filter(
                                (order) => order.customerEmail?.toLowerCase() === user.email.toLowerCase()
                            );

                            return `
                                <tr>
                                    <td>
                                        <strong>${user.firstName} ${user.lastName}</strong>
                                        <small>${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ""} · ${user.accountSource === "checkout" ? "Checkout account" : "Registered account"}</small>
                                    </td>
                                    <td>${user.email}</td>
                                    <td>${user.phone || "—"}</td>
                                    <td>${customerOrders.length}</td>
                                    <td>${money(customerOrders.reduce((sum, order) => sum + order.total, 0))}</td>
                                    <td><button class="text-button danger" data-delete-customer="${user.id}">Remove</button></td>
                                </tr>
                            `;
                        }).join("")}
                    </tbody>
                </table>
            </div>
        </section>
    `;
}

function messagesView() {
    const messageList = messages().slice().reverse();

    return `
        <section class="dashboard-panel">
            <div class="panel-heading">
                <h2>Customer messages</h2>
                <span>${messageList.filter((message) => !message.read).length} unread</span>
            </div>

            <div class="admin-message-list">
                ${messageList.map((message) => `
                    <article class="${message.read ? "" : "unread"}">
                        <div>
                            <small>${message.topic || "General enquiry"} · ${new Date(message.createdAt).toLocaleDateString()}</small>
                            <h3>${message.name}</h3>
                            <a href="mailto:${message.email}">${message.email}</a>
                            <p>${message.message}</p>
                            ${message.reply ? `
                                <div class="admin-saved-reply">
                                    <strong>Your reply</strong>
                                    <p>${message.reply}</p>
                                </div>
                            ` : ""}
                        </div>
                        <div class="admin-message-actions">
                            <button data-reply-message="${message.id}" class="text-button">Reply</button>
                            <button data-toggle-message="${message.id}" class="text-button">${message.read ? "Mark unread" : "Mark read"}</button>
                            <button data-delete-message="${message.id}" class="text-button danger">Delete</button>
                        </div>
                    </article>
                `).join("")}
            </div>

            ${messageList.length ? "" : '<div class="dashboard-empty">No contact messages yet.</div>'}
            <div id="message-reply-slot"></div>
        </section>
    `;
}

function replyForm(message) {
    return `
        <form class="dashboard-form admin-reply-form" id="admin-reply-form">
            <input type="hidden" id="reply-message-id" value="${message.id}">
            <h3>Reply to ${message.name}</h3>
            <p>${message.email}</p>
            <label>Reply<textarea id="reply-message-text" required placeholder="Write your response..."></textarea></label>
            <div>
                <button class="button button-primary">Save reply & open email</button>
                <button type="button" class="button button-secondary" data-cancel-reply>Cancel</button>
            </div>
        </form>
    `;
}

function faqsView() {
    const faqList = read(VVAuth.keys.faqs, []);

    return `
        <section class="dashboard-panel">
            <div class="panel-heading">
                <div>
                    <h2>FAQ management</h2>
                    <p>Add extra questions for the public help centre.</p>
                </div>
                <button class="button button-primary" data-open-faq-form>Add FAQ</button>
            </div>
            <div id="faq-form-slot"></div>
            <div class="admin-faq-list">
                ${faqList.map((faq) => `
                    <article>
                        <div><small>${faq.category}</small><h3>${faq.question}</h3><p>${faq.answer}</p></div>
                        <button data-delete-faq="${faq.id}" class="text-button danger">Delete</button>
                    </article>
                `).join("")}
            </div>
            ${faqList.length ? "" : '<div class="dashboard-empty">No custom FAQ questions yet.</div>'}
        </section>
    `;
}

function faqForm() {
    return `
        <form class="dashboard-form admin-inline-form" id="admin-faq-form">
            <label>Category
                <select id="admin-faq-category">
                    <option>Orders</option><option>Delivery</option><option>Returns</option><option>Products</option><option>Payment</option>
                </select>
            </label>
            <label>Question<input id="admin-faq-question" required></label>
            <label>Answer<textarea id="admin-faq-answer" required></textarea></label>
            <div>
                <button class="button button-primary">Save FAQ</button>
                <button type="button" class="button button-secondary" data-close-faq-form>Cancel</button>
            </div>
        </form>
    `;
}

function show(view) {
    const names = {
        dashboard: "Dashboard overview",
        products: "Product management",
        orders: "Order management",
        customers: "Customer management",
        messages: "Contact messages",
        faqs: "FAQ management"
    };

    if (view !== "products") {
        productFormOpen = false;
    }

    document.getElementById("admin-view-title").textContent = names[view];
    document.querySelectorAll("[data-admin-view]").forEach((button) => {
        button.classList.toggle("active", button.dataset.adminView === view);
    });

    const viewFunctions = {
        dashboard,
        products: productsView,
        orders: ordersView,
        customers: customersView,
        messages: messagesView,
        faqs: faqsView
    };

    const viewElement = document.getElementById("admin-view");
    viewElement.innerHTML = (viewFunctions[view] || dashboard)();
    viewElement.classList.remove("admin-view-enter");
    requestAnimationFrame(() => viewElement.classList.add("admin-view-enter"));
    document.body.classList.remove("admin-menu-open");
}

function deleteProductById(id) {
    const custom = customProducts();

    if (custom.some((product) => String(product.id) === id)) {
        write(
            VVAuth.keys.customProducts,
            custom.filter((product) => String(product.id) !== id)
        );
    } else {
        write(VVAuth.keys.deletedProducts, [...new Set([...deletedProducts(), id])]);
    }
}

function updateBulkButton() {
    const checks = [...document.querySelectorAll("[data-product-select]")];
    const deleteButton = document.getElementById("delete-selected-products");
    const selectAll = document.getElementById("select-all-products");

    if (deleteButton) {
        deleteButton.disabled = !checks.some((checkbox) => checkbox.checked);
    }

    if (selectAll) {
        selectAll.checked = checks.length > 0 && checks.every((checkbox) => checkbox.checked);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    adminUser = VVAuth.require("admin");
    if (!adminUser) return;

    document.getElementById("admin-date").textContent = new Date().toLocaleDateString("en-LK", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

    show("dashboard");

    document.getElementById("admin-logout").addEventListener("click", VVAuth.logout);
    document.getElementById("admin-menu-toggle").addEventListener("click", () => {
        document.body.classList.toggle("admin-menu-open");
    });

    document.addEventListener("click", (event) => {
        const navigationButton = event.target.closest("[data-admin-view]");
        if (navigationButton) {
            show(navigationButton.dataset.adminView);
            return;
        }

        if (event.target.closest("[data-open-product-form]")) {
            productFormOpen = true;
            show("products");
            return;
        }

        if (event.target.closest("[data-close-product-form]")) {
            productFormOpen = false;
            show("products");
            return;
        }

        const deleteProductButton = event.target.closest("[data-delete-product]");
        if (deleteProductButton && confirm("Delete this product from the store?")) {
            deleteProductById(deleteProductButton.dataset.deleteProduct);
            show("products");
            return;
        }

        if (event.target.closest("[data-product-select]")) {
            updateBulkButton();
        }

        if (event.target.id === "select-all-products") {
            document.querySelectorAll("[data-product-select]").forEach((checkbox) => {
                checkbox.checked = event.target.checked;
            });
            updateBulkButton();
        }

        if (event.target.id === "delete-selected-products") {
            const ids = [...document.querySelectorAll("[data-product-select]:checked")].map(
                (checkbox) => checkbox.dataset.productSelect
            );

            if (ids.length && confirm(`Delete ${ids.length} selected product(s)?`)) {
                ids.forEach(deleteProductById);
                show("products");
            }
        }

        const deleteOrderButton = event.target.closest("[data-delete-order]");
        if (deleteOrderButton) {
            const orderId = deleteOrderButton.dataset.deleteOrder;
            const selectedOrder = orders().find((order) => order.orderId === orderId);

            if (!selectedOrder || !["Delivered", "Cancelled"].includes(selectedOrder.status)) {
                alert("Only delivered or cancelled orders can be deleted.");
                return;
            }

            if (confirm(`Delete order ${orderId}? This cannot be undone.`)) {
                const row = document.querySelector(`[data-order-row="${CSS.escape(orderId)}"]`);
                row?.classList.add("admin-row-removing");

                setTimeout(() => {
                    write(
                        VVAuth.keys.orders,
                        orders().filter((order) => order.orderId !== orderId)
                    );
                    show("orders");
                }, 260);
            }
            return;
        }

        const deleteCustomerButton = event.target.closest("[data-delete-customer]");
        if (deleteCustomerButton && confirm("Remove this customer account?")) {
            write(
                VVAuth.keys.users,
                read(VVAuth.keys.users, []).filter(
                    (user) => user.id !== deleteCustomerButton.dataset.deleteCustomer
                )
            );
            show("customers");
        }

        const replyButton = event.target.closest("[data-reply-message]");
        if (replyButton) {
            const message = messages().find(
                (item) => item.id === replyButton.dataset.replyMessage
            );
            document.getElementById("message-reply-slot").innerHTML = replyForm(message);
            document.getElementById("message-reply-slot").scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }

        if (event.target.closest("[data-cancel-reply]")) {
            document.getElementById("message-reply-slot").innerHTML = "";
        }

        const toggleMessageButton = event.target.closest("[data-toggle-message]");
        if (toggleMessageButton) {
            write(
                VVAuth.keys.messages,
                messages().map((message) =>
                    message.id === toggleMessageButton.dataset.toggleMessage
                        ? { ...message, read: !message.read }
                        : message
                )
            );
            show("messages");
        }

        const deleteMessageButton = event.target.closest("[data-delete-message]");
        if (deleteMessageButton) {
            write(
                VVAuth.keys.messages,
                messages().filter(
                    (message) => message.id !== deleteMessageButton.dataset.deleteMessage
                )
            );
            show("messages");
        }

        if (event.target.closest("[data-open-faq-form]")) {
            document.getElementById("faq-form-slot").innerHTML = faqForm();
        }

        if (event.target.closest("[data-close-faq-form]")) {
            document.getElementById("faq-form-slot").innerHTML = "";
        }

        const deleteFaqButton = event.target.closest("[data-delete-faq]");
        if (deleteFaqButton) {
            write(
                VVAuth.keys.faqs,
                read(VVAuth.keys.faqs, []).filter(
                    (faq) => faq.id !== deleteFaqButton.dataset.deleteFaq
                )
            );
            show("faqs");
        }
    });

    document.addEventListener("change", (event) => {
        if (!event.target.matches("[data-order-status]")) return;

        const orderId = event.target.dataset.orderStatus;
        const newStatus = event.target.value;

        write(
            VVAuth.keys.orders,
            orders().map((order) =>
                order.orderId === orderId ? { ...order, status: newStatus } : order
            )
        );

        event.target.classList.add("updated");
        setTimeout(() => event.target.classList.remove("updated"), 500);

        // Refresh the row so the delete action appears only when eligible.
        setTimeout(() => show("orders"), 550);
    });

    document.addEventListener("submit", (event) => {
        if (event.target.id === "admin-reply-form") {
            event.preventDefault();
            const id = document.getElementById("reply-message-id").value;
            const text = document.getElementById("reply-message-text").value.trim();
            const message = messages().find((item) => item.id === id);

            write(
                VVAuth.keys.messages,
                messages().map((item) =>
                    item.id === id
                        ? { ...item, reply: text, read: true, repliedAt: new Date().toISOString() }
                        : item
                )
            );

            window.location.href = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(
                `Re: ${message.topic || "Your Velvet Vogue enquiry"}`
            )}&body=${encodeURIComponent(text)}`;
            show("messages");
        }

        if (event.target.id === "admin-product-form") {
            event.preventDefault();
            const productList = customProducts();

            productList.push({
                id: Date.now(),
                name: document.getElementById("admin-product-name").value,
                category: document.getElementById("admin-product-category").value,
                price: Number(document.getElementById("admin-product-price").value),
                stock: Number(document.getElementById("admin-product-stock").value),
                image: document.getElementById("admin-product-image").value,
                description: document.getElementById("admin-product-description").value,
                rating: 5,
                reviews: 0,
                badge: "New",
                sizes: ["S", "M", "L"],
                colors: [{ name: "Black", value: "#111111" }]
            });

            write(VVAuth.keys.customProducts, productList);
            productFormOpen = false;
            show("products");
        }

        if (event.target.id === "admin-faq-form") {
            event.preventDefault();
            const faqList = read(VVAuth.keys.faqs, []);

            faqList.push({
                id: `faq-${Date.now()}`,
                category: document.getElementById("admin-faq-category").value,
                question: document.getElementById("admin-faq-question").value,
                answer: document.getElementById("admin-faq-answer").value
            });

            write(VVAuth.keys.faqs, faqList);
            show("faqs");
        }
    });
});
