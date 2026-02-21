/**
 * BOUTIQUE CLOTHING HOUSE - CART ENGINE
 */

document.addEventListener("DOMContentLoaded", function () {
    console.log('🚀 Fashion Cart Engine Started');
    if (document.getElementById("cartItemsContainer")) {
        loadCart();
    }

    const checkoutBtn = document.getElementById("btnCheckout");
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", proceedToCheckout);
    }
});

/**
 * Load and Render Boutique Selections
 */
function loadCart() {
    const token = localStorage.getItem("token");
    const container = document.getElementById("cartItemsContainer");
    if (!container) return;

    if (!token) {
        showEmptyBag("SignIn to unlock your curated bag");
        return;
    }

    fetch("/api/cart", {
        headers: { "Authorization": "Bearer " + token }
    })
        .then(res => res.json())
        .then(res => {
            if (!res.success || !res.data) {
                showEmptyBag("Unable to retrieve your selection");
                return;
            }

            const items = res.data.cartItems || [];
            container.innerHTML = "";

            if (items.length === 0) {
                showEmptyBag("Your boutique bag is currently empty");
                updateSummary(0);
                return;
            }

            items.forEach(item => {
                const variantHtml = (item.color || item.size) ? `
                <div class="item-meta mt-2">
                    ${item.color ? `<span class="cart-badge-text">${item.color}</span>` : ''}
                    ${item.size ? `<span class="cart-badge-outline">${item.size}</span>` : ''}
                </div>
            ` : '';

                const rowHtml = `
                <tr id="cart-item-${item.id}" class="align-middle">
                    <td class="ps-4 py-4" data-label="Selection">
                        <div class="d-flex align-items-center gap-3">
                            <div class="table-img-box">
                                <img src="${item.productImageUrl}" class="table-img" onerror="this.src='/images/no-image.png'">
                            </div>
                            <div>
                                <h4 class="table-item-name mb-0">${item.productName}</h4>
                                ${variantHtml}
                            </div>
                        </div>
                    </td>
                    <td class="table-item-price fw-bold" data-label="Price">₹${item.price}</td>
                    <td data-label="Quantity">
                        <div class="item-qty-box">
                            <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity - 1})">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="qty-val">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity + 1})">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                    </td>
                    <td class="table-item-total text-end pe-4" data-label="Total">₹${item.subTotal}</td>
                    <td class="text-center">
                        <button class="btn-remove-pro" onclick="removeItem(${item.id})" title="Remove Selection">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
                container.insertAdjacentHTML('beforeend', rowHtml);
            });

            updateSummary(res.data.totalAmount || 0);
        })
        .catch(err => {
            console.error("Cart Error:", err);
            showEmptyBag("Gallery connection failed.");
        });
}

function updateSummary(totalAmount) {
    const subtotalEl = document.getElementById("summarySubtotal");
    const totalEl = document.getElementById("summaryTotal");
    const shippingEl = document.getElementById("summaryShipping");

    const FREE_SHIPPING_THRESHOLD = 5000;
    const SHIPPING_COST = 150;

    if (subtotalEl) subtotalEl.innerText = `₹${totalAmount}`;

    let shippingCost = totalAmount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    if (totalAmount === 0) shippingCost = 0;

    if (shippingEl) {
        shippingEl.innerText = shippingCost === 0 ? "COMPLIMENTARY" : `₹${shippingCost}`;
        shippingEl.className = shippingCost === 0 ? "text-success fw-bold" : "";
    }

    if (totalEl) totalEl.innerText = `₹${totalAmount + shippingCost}`;
}

function updateQty(cartItemId, qty) {
    if (qty < 1) return;
    fetch("/api/cart/update", {
        method: "PUT",
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token"),
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ CartItemId: cartItemId, Quantity: qty })
    })
        .then(res => res.json())
        .then(res => { if (res.success) loadCart(); if (typeof updateCartCount === 'function') updateCartCount(); });
}

function removeItem(cartItemId) {
    const row = document.getElementById(`cart-item-${cartItemId}`);
    if (row) row.classList.add('opacity-0');

    fetch("/api/cart/remove/" + cartItemId, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
    })
        .then(() => { loadCart(); if (typeof updateCartCount === 'function') updateCartCount(); });
}

function clearCart() {
    if (!confirm("Clear your boutique gallery?")) return;
    fetch("/api/cart/clear", {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + localStorage.getItem("token") }
    })
        .then(() => { loadCart(); if (typeof updateCartCount === 'function') updateCartCount(); });
}

function showEmptyBag(message) {
    const container = document.getElementById("cartItemsContainer");
    if (container) {
        container.innerHTML = `
            <tr>
                <td colspan="5" class="text-center py-5">
                    <div class="empty-table-state py-5">
                        <i class="fas fa-shopping-bag mb-4 d-block text-muted opacity-10" style="font-size: 5rem;"></i>
                        <h2 class="text-dark fw-black mb-3">${message}</h2>
                        <a href="/Product" class="pro-btn-checkout" style="width: auto; display: inline-flex; padding: 15px 40px;">Explore Gallery</a>
                    </div>
                </td>
            </tr>
        `;
    }
}

function proceedToCheckout() {
    window.location.href = "/Checkout";
}


// Boutique Welcome Modal
function showBoutiqueModal() {
    const modal = document.getElementById('boutiqueWelcomeModal');
    if (modal && !sessionStorage.getItem('boutiqueWelcomeShown')) {
        setTimeout(() => {
            modal.classList.remove('d-none');
            sessionStorage.setItem('boutiqueWelcomeShown', 'true');
        }, 800);
    }
}

function closeBoutiqueModal() {
    const modal = document.getElementById('boutiqueWelcomeModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => modal.classList.add('d-none'), 300);
    }
}

// Auto-show modal on page load
document.addEventListener('DOMContentLoaded', function () {
    showBoutiqueModal();
});

