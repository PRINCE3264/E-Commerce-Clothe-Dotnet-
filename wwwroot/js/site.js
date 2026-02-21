// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

// ==========================================
// PRODUCT CARD INTERACTIVITY EXTENSIONS
// ==========================================

// Handle chip selection on product cards
window.selectCardOption = function (element, productId, type, value) {
    // 1. Visually update chips
    const containerId = type === 'size' ? `#size-container-${productId}` : `#color-container-${productId}`;
    const chips = document.querySelectorAll(`${containerId} .${type}-chip`);

    chips.forEach(chip => {
        chip.classList.remove('active');
        chip.style.backgroundColor = '#ffffff';
        chip.style.color = '#444';
        chip.style.borderColor = '#e1e1e1';
    });

    element.classList.add('active');
    element.style.backgroundColor = '#ff6b6b'; // Updated active color
    element.style.color = '#ffffff';
    element.style.borderColor = '#ff6b6b';

    // 2. Store selection on the card element
    if (!window.cardSelections) window.cardSelections = {};
    if (!window.cardSelections[productId]) window.cardSelections[productId] = {};

    window.cardSelections[productId][type] = value;

    console.log(`Selected ${type}: ${value} for product ${productId}`);
};

// Add to Cart from Card
window.addToCartFromCard = function (productId) {
    if (typeof addToCart === 'function') {
        // Use the premium version if available
        const selections = window.cardSelections && window.cardSelections[productId] ? window.cardSelections[productId] : {};
        addToCart(productId, 1, selections.color, selections.size);
        return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/Account/Login"; // Fixed path
        return;
    }

    // ... (rest of old code as fallback) ...
    const selections = window.cardSelections && window.cardSelections[productId] ? window.cardSelections[productId] : {};

    // Call API (Basic fallback)
    fetch("/api/cart/add", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({
            ProductId: parseInt(productId),
            Quantity: 1,
            Color: selections.color || "",
            Size: selections.size || ""
        })
    })
        .then(res => res.json())
        .then(data => {
            if (typeof updateCartCount === 'function') updateCartCount();
            alert("Added to Cart!");
        })
        .catch(err => console.error(err));
};
// ==========================================
// WISHLIST GLOBAL MANAGEMENT
// ==========================================
window.initWishlistIcons = async function () {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
        const response = await fetch('/api/wishlist', {
            headers: { "Authorization": "Bearer " + token }
        });
        if (!response.ok) return;

        const result = await response.json();
        if (!result.data) return;

        const wishlistProductIds = result.data.map(item => item.productId || item.product?.id);

        wishlistProductIds.forEach(id => {
            // Find all instances of this product across the page (cards, lists, etc.)
            const buttons = document.querySelectorAll(`button[onclick*="addToWishlist(${id},"]`);
            buttons.forEach(btn => {
                const icon = btn.querySelector('i');
                if (icon) {
                    icon.classList.remove('far');
                    icon.classList.add('fas');
                    icon.style.color = '#ff4757';
                }
            });
        });
    } catch (err) {
        console.error("Error initializing wishlist icons:", err);
    }
};

$(document).ready(function () {
    window.initWishlistIcons();
});
