// ========================================
// PROFESSIONAL CART POPUP MODAL
// ========================================

/**
 * Show cart popup with professional UI
 * @param {Object} options - Configuration options
 * @param {string} options.type - 'success' or 'error'
 * @param {string} options.title - Popup title
 * @param {string} options.message - Popup message
 * @param {string} options.image - Product image URL (optional)
 * @param {string} options.badge - Badge text (optional)
 * @param {Object} options.product - Product details (optional)
 * @param {boolean} options.showCartButton - Show "View Cart" button (default: true)
 */
function showCartPopup(options = {}) {
    const defaults = {
        type: 'success',
        title: 'Added to Cart',
        message: 'Your item has been successfully added to your shopping bag.',
        image: null,
        badge: 'STUDIO EXCLUSIVE',
        product: null,
        showCartButton: true
    };

    const config = { ...defaults, ...options };

    // Remove existing popup if any
    const existingPopup = document.getElementById('cartPopupOverlay');
    if (existingPopup) {
        existingPopup.remove();
    }

    // Create popup HTML
    const popupHTML = `
        <div class="cart-popup-overlay" id="cartPopupOverlay">
            <div class="cart-popup-card ${config.type === 'error' ? 'error' : ''}">
                <button class="cart-popup-close" onclick="closeCartPopup()">
                    <i class="fas fa-times"></i>
                </button>

                ${config.image ? `
                    <div class="cart-popup-image">
                        <img src="${config.image}" alt="Product" onerror="this.src='/images/no-image.png'">
                        ${config.badge ? `<div class="cart-popup-badge">${config.badge}</div>` : ''}
                    </div>
                ` : ''}

                <div class="cart-popup-content">
                    <div class="cart-popup-icon">
                        <i class="fas ${config.type === 'error' ? 'fa-exclamation-circle' : 'fa-check'}"></i>
                    </div>

                    <h2 class="cart-popup-title">${config.title}</h2>
                    <p class="cart-popup-message">${config.message}</p>

                    ${config.product ? `
                        <div class="cart-popup-product-info">
                            ${config.product.image ? `
                                <div class="cart-popup-product-thumb">
                                    <img src="${config.product.image}" alt="${config.product.name}">
                                </div>
                            ` : ''}
                            <div class="cart-popup-product-details">
                                <div class="cart-popup-product-name">${config.product.name}</div>
                                <div class="cart-popup-product-meta">
                                    ${config.product.quantity ? `Qty: ${config.product.quantity}` : ''}
                                    ${config.product.color ? ` • Color: ${config.product.color}` : ''}
                                    ${config.product.size ? ` • Size: ${config.product.size}` : ''}
                                </div>
                            </div>
                        </div>
                    ` : ''}

                    <div class="cart-popup-actions">
                        ${config.showCartButton && config.type !== 'error' ? `
                            <a href="/Cart" class="cart-popup-btn cart-popup-btn-primary">
                                <i class="fas fa-shopping-bag"></i>
                                View Cart
                            </a>
                        ` : ''}
                        <button class="cart-popup-btn cart-popup-btn-secondary" onclick="closeCartPopup()">
                            ${config.type === 'error' ? 'Close' : 'Continue Shopping'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Append to body
    document.body.insertAdjacentHTML('beforeend', popupHTML);

    // Trigger animation
    setTimeout(() => {
        const overlay = document.getElementById('cartPopupOverlay');
        if (overlay) {
            overlay.classList.add('active');
        }
    }, 10);

    // Auto close after 5 seconds (optional)
    setTimeout(() => {
        closeCartPopup();
    }, 5000);

    // Close on overlay click
    const overlay = document.getElementById('cartPopupOverlay');
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeCartPopup();
            }
        });
    }

    // Close on ESC key
    document.addEventListener('keydown', handleEscapeKey);
}

/**
 * Close cart popup
 */
function closeCartPopup() {
    const overlay = document.getElementById('cartPopupOverlay');
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => {
            overlay.remove();
            document.removeEventListener('keydown', handleEscapeKey);
        }, 400);
    }
}

/**
 * Handle ESC key press
 */
function handleEscapeKey(e) {
    if (e.key === 'Escape') {
        closeCartPopup();
    }
}

/**
 * Show success popup for added to cart
 */
function showAddToCartSuccess(productData = {}) {
    showCartPopup({
        type: 'success',
        title: 'Welcome to the Collection',
        message: 'Your latest tailored selections are now curated for your boutique bag. Enjoy complimentary delivery on your first acquisition of the season.',
        image: productData.image || null,
        badge: 'STUDIO EXCLUSIVE',
        product: productData.name ? {
            name: productData.name,
            image: productData.image,
            quantity: productData.quantity || 1,
            color: productData.color,
            size: productData.size
        } : null,
        showCartButton: true
    });
}

/**
 * Show mini cart preview in top-right corner
 */
function showMiniCartPreview(productData = {}) {
    // Remove existing mini cart if any
    const existingCart = document.getElementById('miniCartPreviewFloat');
    if (existingCart) {
        existingCart.remove();
    }

    const token = localStorage.getItem("token");
    if (!token) {
        // Show simple notification if not logged in
        showSimpleNotification('Please login to view cart', 'error');
        return;
    }

    // Create floating mini cart
    const miniCartHTML = `
        <div class="mini-cart-float" id="miniCartPreviewFloat">
            <div class="mini-cart-float-header">
                <i class="fas fa-check-circle"></i>
                <span>Added to Cart!</span>
                <button class="mini-cart-close" onclick="closeMiniCartPreview()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            ${productData.name ? `
                <div class="mini-cart-added-item">
                    ${productData.image ? `
                        <div class="mini-cart-added-thumb">
                            <img src="${productData.image}" alt="${productData.name}">
                        </div>
                    ` : ''}
                    <div class="mini-cart-added-details">
                        <div class="mini-cart-added-name">${productData.name}</div>
                        <div class="mini-cart-added-meta">
                            ${productData.quantity ? `Qty: ${productData.quantity}` : ''}
                            ${productData.color ? ` • ${productData.color}` : ''}
                            ${productData.size ? ` • ${productData.size}` : ''}
                        </div>
                    </div>
                </div>
            ` : ''}

            <div class="mini-cart-divider"></div>

            <div class="mini-cart-float-header">
                <i class="fas fa-shopping-bag"></i>
                <span>Your Cart</span>
                <div class="mini-cart-timer" id="miniCartTimerFloat">6s</div>
            </div>

            <div class="mini-cart-float-items" id="miniCartFloatItems">
                <div class="mini-cart-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Loading...</span>
                </div>
            </div>

            <div class="mini-cart-float-actions">
                <a href="/Cart" class="mini-cart-btn-view">
                    <i class="fas fa-shopping-cart"></i>
                    View Cart
                </a>
            </div>
        </div>
    `;

    // Append to body
    document.body.insertAdjacentHTML('beforeend', miniCartHTML);

    // Trigger animation
    setTimeout(() => {
        const cart = document.getElementById('miniCartPreviewFloat');
        if (cart) {
            cart.classList.add('active');
        }
    }, 10);

    // Fetch cart items
    fetch("/api/cart", {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        }
    })
        .then(res => res.json())
        .then(data => {
            displayFloatCartItems(data);
            startFloatCartTimer();
        })
        .catch(err => {
            console.error("Failed to load cart:", err);
            const itemsContainer = document.getElementById('miniCartFloatItems');
            if (itemsContainer) {
                itemsContainer.innerHTML = '<div class="mini-cart-error">Unable to load cart</div>';
            }
        });

    // Close on ESC key
    document.addEventListener('keydown', handleMiniCartEscape);
}

/**
 * Display cart items in floating mini cart
 */
function displayFloatCartItems(cartData) {
    const itemsContainer = document.getElementById('miniCartFloatItems');
    if (!itemsContainer) return;

    if (!cartData || !cartData.items || cartData.items.length === 0) {
        itemsContainer.innerHTML = '<div class="mini-cart-empty">Your cart is empty</div>';
        return;
    }

    // Show max 3 items
    const itemsToShow = cartData.items.slice(0, 3);
    const totalItems = cartData.items.length;

    let itemsHTML = itemsToShow.map(item => `
        <div class="mini-cart-float-item">
            <div class="mini-cart-float-item-image">
                <img src="${item.imageUrl || item.product?.imageUrl || '/images/no-image.png'}" 
                     alt="${item.productName || item.product?.name || 'Product'}"
                     onerror="this.src='/images/no-image.png'">
            </div>
            <div class="mini-cart-float-item-details">
                <div class="mini-cart-float-item-name">${item.productName || item.product?.name || 'Product'}</div>
                <div class="mini-cart-float-item-meta">
                    Qty: ${item.quantity || 1} 
                    ${item.color ? `• ${item.color}` : ''} 
                    ${item.size ? `• ${item.size}` : ''}
                </div>
            </div>
            <div class="mini-cart-float-item-price">₹${item.price || item.product?.price || 0}</div>
        </div>
    `).join('');

    if (totalItems > 3) {
        itemsHTML += `<div class="mini-cart-more">+${totalItems - 3} more items</div>`;
    }

    itemsContainer.innerHTML = itemsHTML;
}

/**
 * Start countdown timer for floating mini cart
 */
function startFloatCartTimer() {
    const timerElement = document.getElementById('miniCartTimerFloat');
    const miniCart = document.getElementById('miniCartPreviewFloat');

    if (!timerElement || !miniCart) return;

    let seconds = 6;

    const countdown = setInterval(() => {
        seconds--;
        if (timerElement) {
            timerElement.textContent = `${seconds}s`;
        }

        if (seconds <= 0) {
            clearInterval(countdown);
            closeMiniCartPreview();
        }
    }, 1000);
}

/**
 * Close mini cart preview
 */
function closeMiniCartPreview() {
    const miniCart = document.getElementById('miniCartPreviewFloat');
    if (miniCart) {
        miniCart.classList.remove('active');
        setTimeout(() => {
            if (miniCart && miniCart.parentNode) {
                miniCart.remove();
            }
            document.removeEventListener('keydown', handleMiniCartEscape);
        }, 300);
    }
}

/**
 * Handle ESC key for mini cart
 */
function handleMiniCartEscape(e) {
    if (e.key === 'Escape') {
        closeMiniCartPreview();
    }
}

/**
 * Show simple notification (fallback)
 */
function showSimpleNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `simple-notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => notification.classList.add('active'), 10);
    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * Load and display mini cart preview in the popup
 */
function loadMiniCartPreview() {
    const overlay = document.getElementById('cartPopupOverlay');
    if (!overlay) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    // Find the content area to add mini cart
    const content = overlay.querySelector('.cart-popup-content');
    if (!content) return;

    // Check if mini cart section already exists
    if (content.querySelector('.cart-popup-mini-cart')) return;

    // Create mini cart container
    const miniCartHTML = `
        <div class="cart-popup-mini-cart" id="miniCartPreview">
            <div class="mini-cart-header">
                <i class="fas fa-shopping-bag"></i>
                <span>Your Cart Preview</span>
                <div class="mini-cart-timer" id="miniCartTimer">5s</div>
            </div>
            <div class="mini-cart-items" id="miniCartItems">
                <div class="mini-cart-loading">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>Loading cart...</span>
                </div>
            </div>
        </div>
    `;

    // Insert before actions
    const actions = content.querySelector('.cart-popup-actions');
    if (actions) {
        actions.insertAdjacentHTML('beforebegin', miniCartHTML);
    }

    // Fetch cart items
    fetch("/api/cart", {
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        }
    })
        .then(res => res.json())
        .then(data => {
            displayMiniCartItems(data);
            startMiniCartTimer();
        })
        .catch(err => {
            console.error("Failed to load cart preview:", err);
            const itemsContainer = document.getElementById('miniCartItems');
            if (itemsContainer) {
                itemsContainer.innerHTML = '<div class="mini-cart-error">Unable to load cart</div>';
            }
        });
}

/**
 * Display mini cart items
 */
function displayMiniCartItems(cartData) {
    const itemsContainer = document.getElementById('miniCartItems');
    if (!itemsContainer) return;

    if (!cartData || !cartData.items || cartData.items.length === 0) {
        itemsContainer.innerHTML = '<div class="mini-cart-empty">Your cart is empty</div>';
        return;
    }

    // Show max 3 items
    const itemsToShow = cartData.items.slice(0, 3);
    const totalItems = cartData.items.length;

    let itemsHTML = itemsToShow.map(item => `
        <div class="mini-cart-item">
            <div class="mini-cart-item-image">
                <img src="${item.imageUrl || item.product?.imageUrl || '/images/no-image.png'}" 
                     alt="${item.productName || item.product?.name || 'Product'}"
                     onerror="this.src='/images/no-image.png'">
            </div>
            <div class="mini-cart-item-details">
                <div class="mini-cart-item-name">${item.productName || item.product?.name || 'Product'}</div>
                <div class="mini-cart-item-meta">
                    Qty: ${item.quantity || 1} 
                    ${item.color ? `• ${item.color}` : ''} 
                    ${item.size ? `• ${item.size}` : ''}
                </div>
            </div>
            <div class="mini-cart-item-price">₹${item.price || item.product?.price || 0}</div>
        </div>
    `).join('');

    if (totalItems > 3) {
        itemsHTML += `<div class="mini-cart-more">+${totalItems - 3} more items</div>`;
    }

    itemsContainer.innerHTML = itemsHTML;
}

/**
 * Start countdown timer for mini cart
 */
function startMiniCartTimer() {
    const timerElement = document.getElementById('miniCartTimer');
    const miniCart = document.getElementById('miniCartPreview');

    if (!timerElement || !miniCart) return;

    let seconds = 5;

    const countdown = setInterval(() => {
        seconds--;
        if (timerElement) {
            timerElement.textContent = `${seconds}s`;
        }

        if (seconds <= 0) {
            clearInterval(countdown);
            // Fade out mini cart
            if (miniCart) {
                miniCart.style.opacity = '0';
                miniCart.style.transform = 'translateY(-10px)';
                setTimeout(() => {
                    if (miniCart && miniCart.parentNode) {
                        miniCart.remove();
                    }
                }, 300);
            }
        }
    }, 1000);
}

/**
 * Show error popup
 */
function showAddToCartError(errorMessage = 'Failed to add item to cart. Please try again.') {
    showCartPopup({
        type: 'error',
        title: 'Oops! Something Went Wrong',
        message: errorMessage,
        badge: 'ERROR',
        showCartButton: false
    });
}

/**
 * Show login required popup
 */
function showLoginRequiredPopup() {
    showCartPopup({
        type: 'error',
        title: 'Login Required',
        message: 'Please login to add items to your cart and enjoy a personalized shopping experience.',
        badge: 'AUTHENTICATION',
        showCartButton: false
    });

    // Redirect to login after 2 seconds
    setTimeout(() => {
        window.location.href = '/Account/Login';
    }, 2000);
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showCartPopup,
        closeCartPopup,
        showAddToCartSuccess,
        showAddToCartError,
        showLoginRequiredPopup
    };
}
