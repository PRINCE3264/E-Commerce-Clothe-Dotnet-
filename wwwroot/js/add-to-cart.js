

function addToCart(productId, quantity = 1, color = null, size = null) {

    console.log("ADD TO CART CLICKED:", { productId, quantity, color, size });

    const token = localStorage.getItem("token");

    // 🔐 LOGIN CHECK
    if (!token) {
        // Show professional login required popup
        if (typeof showLoginRequiredPopup === 'function') {
            showLoginRequiredPopup();
        } else {
            alert("Please login to add product to cart");
            window.location.href = "/Account/Login";
        }
        return;
    }

    // Get product details for popup (if available on page)
    const productData = getProductDetailsForPopup(productId, quantity, color, size);

    fetch("/api/cart/add", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            ProductId: productId,
            Quantity: quantity,
            Color: color,
            Size: size
        })
    })
        .then(res => res.json().then(data => ({ status: res.status, body: data })))
        .then(result => {
            if (result.status !== 200) {
                // Show professional error popup
                if (typeof showAddToCartError === 'function') {
                    showAddToCartError(result.body.message || "Failed to add to cart");
                } else {
                    alert(result.body.message || "Failed to add to cart");
                }
            } else {
                // Show professional success popup
                if (typeof showAddToCartSuccess === 'function') {
                    showAddToCartSuccess(productData);
                } else {
                    alert("✅ Product added to cart successfully!");
                }

                // Update cart count
                if (typeof updateCartCount === "function") {
                    updateCartCount();
                }
            }
        })
        .catch(err => {
            console.error("Add to cart error:", err);
            // Show professional error popup
            if (typeof showAddToCartError === 'function') {
                showAddToCartError("Add to cart failed. Please try again.");
            } else {
                alert("Add to cart failed. Please try again.");
            }
        });
}

/**
 * Get product details from the page for popup display
 */
function getProductDetailsForPopup(productId, quantity, color, size) {
    const productData = {
        id: productId,
        quantity: quantity,
        color: color,
        size: size
    };

    // 1. Try to find local data within a product card (for multi-product pages like Home/Index)
    const card = document.querySelector(`.product-card[data-id="${productId}"]`) ||
        document.querySelector(`.product-card-item[data-id="${productId}"]`);

    if (card) {
        const nameEl = card.querySelector('.product-title') || card.querySelector('.pro-name');
        const imgEl = card.querySelector('.product-image img') || card.querySelector('img');
        const priceEl = card.querySelector('.current-price') || card.querySelector('.pro-price');

        if (nameEl) productData.name = nameEl.textContent.trim();
        if (imgEl) productData.image = imgEl.src;
        if (priceEl) productData.price = priceEl.textContent.trim().replace(/[^0-9.]/g, '');

        // Also look for background-image if no img tag
        if (!productData.image) {
            const imgDiv = card.querySelector('.product-image');
            if (imgDiv && imgDiv.style.backgroundImage) {
                productData.image = imgDiv.style.backgroundImage.slice(5, -2);
            }
        }
    }

    // 2. Fallback to global selectors (for Product Details page)
    if (!productData.name) {
        const titleElement = document.querySelector('.pro-title') || document.querySelector('.product-detail-title');
        if (titleElement) productData.name = titleElement.textContent.trim();
    }

    if (!productData.image) {
        const imageElement = document.querySelector('#mainProductImage') || document.querySelector('.main-product-img');
        if (imageElement) productData.image = imageElement.src;
    }

    if (!productData.price) {
        const priceElement = document.querySelector('.pro-price') || document.querySelector('.product-detail-price');
        if (priceElement) {
            productData.price = priceElement.textContent.trim().replace(/[^0-9.]/g, '');
        }
    }

    // Try to get original price if exists
    const originalPriceElement = document.querySelector('.pro-price-original') || (card && card.querySelector('.old-price'));
    if (originalPriceElement) {
        productData.originalPrice = originalPriceElement.textContent.trim().replace(/[^0-9.]/g, '');
    }

    return productData;
}

