// ========================================
// PROFESSIONAL PREMIUM QUICK VIEW
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    // Setup Modal Container
    if (!document.querySelector('.quick-view-modal-overlay')) {
        const overlay = document.createElement('div');
        overlay.className = 'quick-view-modal-overlay';
        overlay.id = 'qvOverlay';
        overlay.innerHTML = `
            <div class="quick-view-modal-card">
                <button class="close-quick-view" onclick="closePremiumQuickView()">
                    <i class="fas fa-times"></i>
                </button>
                <div id="qvContainer" style="display: contents;"></div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Click outside to close
        overlay.onclick = function (e) {
            if (e.target === this) closePremiumQuickView();
        };
    }

    // Global listener for Quick View buttons
    document.addEventListener('click', function (e) {
        const qvBtn = e.target.closest('.js-premium-quickview');
        if (qvBtn) {
            e.preventDefault();
            const data = {
                id: qvBtn.dataset.id,
                name: qvBtn.dataset.name,
                image: qvBtn.dataset.image,
                price: qvBtn.dataset.price,
                original: qvBtn.dataset.original,
                category: qvBtn.dataset.category,
                stock: parseInt(qvBtn.dataset.stock) || 0,
                colors: qvBtn.dataset.colors ? qvBtn.dataset.colors.split(',') : [],
                sizes: qvBtn.dataset.sizes ? qvBtn.dataset.sizes.split(',') : []
            };
            openPremiumQuickView(data);
        }
    });
});

function openPremiumQuickView(data) {
    const container = document.getElementById('qvContainer');
    const overlay = document.getElementById('qvOverlay');

    const inStock = data.stock > 0;
    const stockBadge = inStock
        ? `<div style="color: #2ed573; font-size: 13px; font-weight: 600; margin-bottom: 15px;">
            <i class="fas fa-check-circle me-1"></i> In Stock (${data.stock} units available)
           </div>`
        : `<div style="color: #ff4757; font-size: 13px; font-weight: 600; margin-bottom: 15px;">
            <i class="fas fa-times-circle me-1"></i> Currently Out of Stock
           </div>`;

    // Custom Styles for Quick View Chips
    const qvStyles = `
        <style>
            .qv-chip {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 10px 20px;
                border: 1px solid #e0e0e0;
                background: #fff;
                color: #555;
                font-size: 0.85rem;
                font-weight: 600;
                border-radius: 8px; /* Soft square/pill hybrid */
                cursor: pointer;
                transition: all 0.2s ease;
                min-width: 45px;
                box-shadow: 0 2px 5px rgba(0,0,0,0.03);
            }
            .qv-chip:hover {
                border-color: #aaa;
                transform: translateY(-1px);
            }
            .qv-chip.active {
                background: linear-gradient(135deg,  #ff6b6b);
                color: #fff;
                border: none;
                box-shadow: 0 4px 12px rgba(255, 107, 107, 0.4);
            }
            .pro-size-grid, .pro-color-grid {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
            }
        </style>
    `;

    // Generate Sizes HTML
    let sizesHtml = '';
    if (data.sizes && data.sizes.length > 0) {
        sizesHtml = `
            <div class="qv-sizes" style="margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <span class="qv-size-title" style="font-size: 11px; font-weight: 800; color: #999; text-transform: uppercase; letter-spacing: 1px;">STEP 1: SELECT SIZE</span>
                    <a href="javascript:void(0)" onclick="alert('Size guide opening...')" style="font-size: 10px; font-weight: 800; color: #ff4757; text-decoration: underline; text-transform: uppercase; letter-spacing: 0.5px;">SIZE GUIDE</a>
                </div>
                <div class="pro-size-grid">
                    ${data.sizes.map((s, idx) => `<div class="qv-chip pro-size-item ${idx === 0 ? 'active' : ''}" onclick="selectQvOption(this, 'size')">${s}</div>`).join('')}
                </div>
            </div>
        `;
    }

    // Generate Colors HTML
    let colorsHtml = '';
    if (data.colors && data.colors.length > 0) {
        colorsHtml = `
            <div class="qv-colors" style="margin-bottom: 30px;">
                <span class="qv-color-title" style="font-size: 11px; font-weight: 800; color: #999; text-transform: uppercase; letter-spacing: 1px;">STEP 2: SELECT COLOR</span>
                <div class="pro-color-grid">
                    ${data.colors.map((c, idx) => `<div class="qv-chip pro-color-item ${idx === 0 ? 'active' : ''}" onclick="selectQvOption(this, 'color')">${c}</div>`).join('')}
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        ${qvStyles}
        <div class="quick-view-img-side" style="padding: 0; background: #f8f9fa;">
            <img src="${data.image}" alt="${data.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 20px 0 0 20px;" onerror="this.src='/images/no-image.png'">
            ${inStock && data.original > data.price ? '<span style="position: absolute; top: 20px; left: 20px; background: #ff4757; color: white; padding: 5px 12px; font-weight: 800; border-radius: 4px; font-size: 12px; text-transform: uppercase;">SALE</span>' : ''}
        </div>
        <div class="quick-view-info-side" style="padding: 30px; position: relative; display: flex; flex-direction: column;">
            
            <div class="qv-header" style="margin-bottom: 15px;">
                <h2 class="qv-title" style="font-size: 1.6rem; font-weight: 800; color: #1a1a1a; margin: 0 0 8px 0; line-height: 1.2;">${data.name}</h2>
                
                <div class="d-flex align-items-center gap-2 mb-2">
                    <div class="qv-price-box">
                        <span style="font-size: 1.5rem; font-weight: 800; color: #ff4757;">₹${data.price}</span>
                        ${data.original > data.price ? `<span style="text-decoration: line-through; color: #999; font-weight: 600; font-size: 0.95rem;">₹${data.original}</span> <span style="background: #ff9f43; color: white; padding: 2px 6px; border-radius: 4px; font-weight: 700; font-size: 0.75rem; margin-left: 5px;">${Math.round(((data.original - data.price) / data.original) * 100)}% OFF</span>` : ''}
                    </div>
                </div>

                <!-- ⭐ Rating -->
                <div style="color: #f1c40f; font-size: 0.85rem; display: flex; align-items: center; gap: 5px;">
                    <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
                    <span style="color: #999; font-size: 0.75rem; font-weight: 600;">(4.8 Reviews)</span>
                </div>
            </div>

            <!-- Bullet Points -->
            <ul style="list-style: none; padding: 0; margin-bottom: 20px; color: #444; font-size: 0.85rem; line-height: 1.6;">
                <li style="display: flex; align-items: start; gap: 8px; margin-bottom: 6px;"><i class="fas fa-circle" style="font-size: 5px; margin-top: 8px; color: #999;"></i> Cool graphic tee with bold design</li>
                <li style="display: flex; align-items: start; gap: 8px; margin-bottom: 6px;"><i class="fas fa-circle" style="font-size: 5px; margin-top: 8px; color: #999;"></i> Made from 100% premium cotton</li>
                <li style="display: flex; align-items: start; gap: 8px;"><i class="fas fa-circle" style="font-size: 5px; margin-top: 8px; color: #999;"></i> Available in various sizes & colors</li>
            </ul>

            <!-- Selectors -->
            ${sizesHtml}
            ${colorsHtml}

            <!-- Actions -->
            <div class="qv-actions-stack" style="margin-top: auto; display: flex; flex-direction: column; gap: 10px;">
                <button class="qv-btn-cart" onclick="addToCartFromQv(${data.id})" 
                        style="background: #e73232; color: white; border: none; padding: 12px; border-radius: 6px; font-weight: 800; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; width: 100%; box-shadow: 0 4px 12px rgba(231, 50, 50, 0.3); transition: transform 0.2s;"
                        onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'"
                        ${!inStock ? 'disabled style="background: #ccc; cursor: not-allowed;"' : ''}>
                    ${inStock ? 'ADD TO CART' : 'OUT OF STOCK'}
                </button>
                
                <div style="display: flex; gap: 8px;">
                     <button class="qv-btn-buy" onclick="alert('Proceeding to checkout...')" 
                            style="background: linear-gradient(to bottom, #f8f9fa, #e9ecef); color: #333; border: 1px solid #ced4da; padding: 10px; border-radius: 6px; font-weight: 700; font-size: 0.9rem; width: 100%; transition: all 0.2s;">
                        Buy Now
                    </button>
                    <!-- Wishlist Mini -->
                    <button onclick="addToWishlist(${data.id})" style="width: 45px; border: 1px solid #eee; background: white; border-radius: 6px; font-size: 1rem; color: #ff4757; transition: all 0.2s;">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
            </div>

            <!-- Trust Icons (Footer) -->
            <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; color: #555; font-size: 0.75rem; font-weight: 600;">
                <div style="display: flex; align-items: center; gap: 6px;"><i class="fas fa-truck" style="font-size: 1.1em;"></i> Free Shipping</div>
                <div style="display: flex; align-items: center; gap: 6px;"><i class="far fa-heart" style="font-size: 1.1em;"></i> Easy Returns</div>
                <div style="display: flex; align-items: center; gap: 6px;"><i class="fas fa-shield-alt" style="font-size: 1.1em;"></i> Secure Payment</div>
            </div>

        </div>
    `;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function selectQvOption(btn, type) {
    const gridSelector = type === 'size' ? '.pro-size-grid' : '.pro-color-grid';
    const itemSelector = type === 'size' ? '.pro-size-item' : '.pro-color-item';

    // Switch active state within the specific grid
    const container = btn.closest(gridSelector);
    if (!container) return;

    container.querySelectorAll(itemSelector).forEach(item => {
        item.classList.remove('active');
    });

    btn.classList.add('active');
}

function closePremiumQuickView() {
    const overlay = document.getElementById('qvOverlay');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function addToCartFromQv(id) {
    const token = localStorage.getItem("token");

    // 1. Login Check
    if (!token) {
        if (typeof showLoginRequiredPopup === 'function') {
            showLoginRequiredPopup();
        } else {
            alert("Please login to add items to your cart.");
            window.location.href = "/Account/Login";
        }
        return;
    }

    // 2. Add to Cart Logic (REAL API CALL)
    const btn = document.querySelector('.qv-btn-cart');
    const selectedSize = document.querySelector('.pro-size-item.active')?.innerText || null;
    const selectedColor = document.querySelector('.pro-color-item.active')?.innerText || null;
    const originalContent = btn.innerHTML;

    // Get product metadata for popup
    const productName = document.querySelector('.qv-title')?.innerText || 'Product';
    const productImage = document.querySelector('.quick-view-img-side img')?.src || '';

    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    btn.disabled = true;

    // Actual API call to add product to cart
    fetch("/api/cart/add", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            ProductId: parseInt(id),
            Quantity: 1,
            Size: selectedSize,
            Color: selectedColor
        })
    })
        .then(res => {
            if (!res.ok) {
                return res.json().then(err => { throw new Error(err.message || "Failed to add to cart"); });
            }
            return res.json();
        })
        .then(data => {
            // Success feedback
            btn.innerHTML = originalContent;
            btn.disabled = false;
            closePremiumQuickView();

            // Use the professional popup from cart-popup.js
            if (typeof showAddToCartSuccess === 'function') {
                showAddToCartSuccess({
                    name: productName,
                    image: productImage,
                    quantity: 1,
                    size: selectedSize
                });

                // Trigger mini cart preview for extra premium feel
                if (typeof showMiniCartPreview === 'function') {
                    setTimeout(() => showMiniCartPreview({
                        name: productName,
                        image: productImage,
                        quantity: 1,
                        size: selectedSize
                    }), 500);
                }
            }

            // Update global cart count if function exists
            if (typeof updateCartCount === "function") {
                updateCartCount();
            }
        })
        .catch(err => {
            btn.innerHTML = originalContent;
            btn.disabled = false;
            console.error("Cart API Error:", err);

            if (typeof showAddToCartError === 'function') {
                showAddToCartError(err.message);
            } else {
                alert("Error: " + err.message);
            }
        });
}

/**
 * Toggle product in wishlist with login check and visual feedback
 */
async function addToWishlist(productId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const token = localStorage.getItem("token");

    if (!token) {
        if (typeof showLoginRequiredPopup === 'function') {
            showLoginRequiredPopup();
        } else {
            alert("Please login to save items to your wishlist.");
            window.location.href = "/Account/Login";
        }
        return;
    }

    // Determine the button and icon for visual feedback
    // It could be in a product card or in the quick view modal
    let btn = event ? event.currentTarget : null;
    let icon = btn ? btn.querySelector('i') : null;

    // If not triggered by event (e.g. from QV modal button), find by ID if possible
    if (!btn) {
        // Support both card-id and direct ID search
        btn = document.querySelector(`.product-card[data-id="${productId}"] .wishlist-btn`) ||
            document.querySelector(`button[onclick*="addToWishlist(${productId})"]`);
        icon = btn ? btn.querySelector('i') : null;
    }

    try {
        const response = await fetch(`/api/wishlist/toggle/${productId}`, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + token,
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) throw new Error("Failed to update wishlist");

        const data = await response.json();
        const isAdded = data.added;

        // Toggle Heart Icon State
        if (icon) {
            if (isAdded) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                icon.style.color = '#ff4757';
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                icon.style.color = '';
            }
        }

        // Show Success Feedback
        if (typeof showCartPopup === 'function') {
            showCartPopup({
                type: 'success',
                title: isAdded ? 'Added to Wishlist!' : 'Removed from Wishlist',
                message: isAdded
                    ? 'This premium item has been added to your curated wishlist.'
                    : 'The item has been removed from your wishlist.',
                showCartButton: false
            });
            setTimeout(closeCartPopup, 2000);
        } else {
            // Fallback notification if popup creator isn't available
            console.log(isAdded ? "Added to wishlist" : "Removed from wishlist");
        }

        // --- FIX: Handle removal on Wishlist page ---
        if (!isAdded && window.location.pathname.toLowerCase().includes('/wishlist')) {
            const itemElement = document.getElementById(`wishlist-item-${productId}`);
            if (itemElement) {
                itemElement.style.transition = 'all 0.5s ease';
                itemElement.style.opacity = '0';
                itemElement.style.transform = 'scale(0.9) translateY(20px)';

                setTimeout(() => {
                    itemElement.remove();

                    // If no items left, show empty state message
                    const container = document.getElementById('wishlist-container');
                    if (container && container.querySelectorAll('[id^="wishlist-item-"]').length === 0) {
                        container.innerHTML = `
                            <div class="col-12 text-center py-5 fade-in">
                                <div class="mb-4">
                                    <i class="far fa-heart fa-5x text-muted opacity-25"></i>
                                </div>
                                <h3 class="fw-bold">Your collection is empty</h3>
                                <p class="text-muted mb-4">Start adding your favorite pieces to create your dream wardrobe.</p>
                                <a href="/Product" class="btn btn-dark btn-lg px-5 rounded-pill fw-bold">Explore Collection</a>
                            </div>`;
                    }
                }, 500);
            }
        }

    } catch (err) {
        console.error("Wishlist API Error:", err);
    }
}
