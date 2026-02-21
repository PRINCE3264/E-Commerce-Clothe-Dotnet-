/**
 * PRODUCT DETAIL PAGE - STUDIO PRO VERSION
 */

window.selectedVariant = null;

$(document).ready(function () {
    console.log('💎 Studio Pro UI Initialized');
    setupStudioGallery();
    setupStudioControls();
    loadStudioImages();
    setupVariantSelection();
});

/**
 * Handle Vertical Gallery
 */
function setupStudioGallery() {
    const mainImage = $('#mainProductImage');
    const imageUrl = mainImage.attr('src');

    // Create container if not already there
    if (!$('.pro-thumbnails-col').length) {
        $('#galleryContainer').html(`
            <div class="pro-thumbnails-col">
                <div class="pro-thumb-container active" data-image="${imageUrl}">
                    <img src="${imageUrl}" class="pro-thumb-img" alt="Main View">
                </div>
            </div>
        `);
    }

    $(document).on('click', '.pro-thumb-container', function () {
        const newImg = $(this).data('image');
        if (mainImage.attr('src') === newImg) return;

        mainImage.stop(true, true).fadeOut(200, function () {
            $(this).attr('src', newImg).fadeIn(300);
        });

        $('.pro-thumb-container').removeClass('active');
        $(this).addClass('active');

        // Color sync
        const variants = window.productVariants || [];
        const match = variants.find(v => (v.imageUrl || v.ImageUrl) === newImg);
        if (match) {
            const color = match.color || match.Color;
            $(`.pro-color-item[data-color="${color}"]`).trigger('click');
        }
    });

    // Zoom effect on hover
    $('.pro-main-stage').on('mousemove', function (e) {
        const img = $('#mainProductImage');
        const { left, top, width, height } = this.getBoundingClientRect();
        const x = (e.clientX - left) / width * 100;
        const y = (e.clientY - top) / height * 100;
        img.css('transform-origin', `${x}% ${y}%`);
    });
}

/**
 * Basic UI Controls
 */
function setupStudioControls() {
    $('.minus-btn').on('click', function () {
        const input = $('.pro-qty-input');
        let val = parseInt(input.val());
        if (val > 1) {
            input.val(val - 1);
            updateStockStatus(val - 1);
        }
    });

    $('.plus-btn').on('click', function () {
        const input = $('.pro-qty-input');
        let val = parseInt(input.val());
        if (val < 99) {
            input.val(val + 1);
            updateStockStatus(val + 1);
        }
    });
}

function loadStudioImages() {
    const variants = window.productVariants || [];
    const mainUrl = $('#mainProductImage').attr('src');
    const uniqueImages = [...new Set(variants.map(v => v.imageUrl || v.ImageUrl).filter(u => u && u !== mainUrl))];

    uniqueImages.forEach((url, i) => {
        $('.pro-thumbnails-col').append(`
            <div class="pro-thumb-container" data-image="${url}">
                <img src="${url}" class="pro-thumb-img" alt="View ${i + 2}">
            </div>
        `);
    });
}

/**
 * Variant Selection
 */
function setupVariantSelection() {
    const variants = window.productVariants || [];
    if (!variants.length) {
        updateStockStatus(1);
        return;
    }

    // Initial State - Ensure a valid size is selected for the default color
    const initialColor = $('.pro-color-item.active').data('color');
    if (initialColor) {
        applyVariantFilter(initialColor);

        // If no size is active (e.g. initial size was M but it's disabled for Green), select first available
        if (!$('.pro-size-item.active').length || $('.pro-size-item.active').hasClass('disabled')) {
            $('.pro-size-item').removeClass('active');
            $('.pro-size-item:not(.disabled):first').addClass('active');
        }

        updateProductState();
    }

    // Apply initial visual styles
    updateVariantVisuals();

    $(document).on('click', '.pro-color-item', function () {
        if ($(this).hasClass('active')) return;
        $('.pro-color-item').removeClass('active');
        $(this).addClass('active');

        const color = $(this).data('color');
        applyVariantFilter(color);

        // Auto-select size if current size not available for new color
        const currentSize = $('.pro-size-item.active').data('size');
        const availableSizesForColor = variants
            .filter(v => (v.color || v.Color || "").toString().toLowerCase() === color.toLowerCase() && (v.stockQuantity || v.StockQuantity) > 0)
            .map(v => (v.size || v.Size || "").toString().toLowerCase());

        if (!currentSize || !availableSizesForColor.includes(currentSize.toLowerCase())) {
            $('.pro-size-item').removeClass('active');
            const firstAvailable = $('.pro-size-item:not(.disabled):first');
            if (firstAvailable.length) firstAvailable.addClass('active');
        }

        updateProductState();
        updateVariantVisuals();
    });

    $(document).on('click', '.pro-size-item', function () {
        if ($(this).hasClass('active') || $(this).hasClass('disabled')) return;
        $('.pro-size-item').removeClass('active');
        $(this).addClass('active');
        updateProductState();
        updateVariantVisuals();
    });
}

function updateVariantVisuals() {
    // Style active elements with #ff6b6b
    $('.pro-color-item, .pro-size-item').each(function () {
        if ($(this).hasClass('active')) {
            $(this).css({
                'background-color': '#ff6b6b',
                'color': '#ffffff', // White text
                'border-color': '#ff6b6b',
                'transition': 'all 0.3s ease'
            });
        } else if (!$(this).hasClass('disabled')) {
            // Reset to default style
            $(this).css({
                'background-color': '#ffffff',
                'color': '#444',
                'border-color': '#e1e1e1',
                'border': '1px solid #e1e1e1'
            });
        }
    });
}

function applyVariantFilter(color) {
    const variants = window.productVariants || [];
    const availableSizes = variants
        .filter(v => (v.color || v.Color || "").toString().toLowerCase() === color.toLowerCase() && (v.stockQuantity || v.StockQuantity) > 0)
        .map(v => (v.size || v.Size || "").toString().toLowerCase());

    $('.pro-size-item').each(function () {
        const s = $(this).data('size').toString().toLowerCase();
        if (availableSizes.includes(s)) {
            $(this).removeClass('disabled').attr('title', '');
        } else {
            $(this).addClass('disabled').removeClass('active').attr('title', 'Not available');
        }
    });
}

function updateProductState() {
    const variants = window.productVariants || [];
    const color = $('.pro-color-item.active').data('color');
    const size = $('.pro-size-item.active').data('size');

    let match = variants.find(v => {
        const vC = (v.color || v.Color || "").toString().toLowerCase();
        const vS = (v.size || v.Size || "").toString().toLowerCase();
        return (vC === (color || "").toString().toLowerCase()) && (vS === (size || "").toString().toLowerCase());
    });

    // Fallback: If no exact size match, find any variant of this color to at least show the right image
    if (!match && color) {
        match = variants.find(v => (v.color || v.Color || "").toString().toLowerCase() === color.toLowerCase());
    }

    if (match) {
        window.selectedVariant = match;
        const price = match.priceOverride || match.PriceOverride || window.baseProductDiscountedPrice;
        const img = match.imageUrl || match.ImageUrl;

        $('#displayPrice').text(`₹${price}`);

        if (img) {
            const mainImg = $('#mainProductImage');
            // Try to resolve relative paths if necessary or just compare
            if (mainImg.attr('src') !== img) {
                mainImg.stop(true, true).fadeOut(200, function () {
                    $(this).attr('src', img).fadeIn(200);
                });

                // Sync thumbnail active state
                $('.pro-thumb-container').removeClass('active');
                $(`.pro-thumb-container[data-image="${img}"]`).addClass('active');
            }
        }

        // If we found a match (exact or fallback color match), update the stock status
        // But only treat it as the "selected variant" for the cart if it was the exact match
        const exactMatch = match.size && size && match.size.toLowerCase() === size.toLowerCase();
        if (exactMatch) {
            updateStockStatus(1);
        } else {
            $('.stock-display').html('<span class="text-muted small">Please select a size</span>');
        }
    } else {
        // No match found at all (no color, no size, or no variant data)
        window.selectedVariant = null;
        $('.stock-display').html('<span class="badge bg-danger">Not available</span>');
        $('.pro-btn-primary').prop('disabled', true).addClass('opacity-50');
    }
}

function updateStockStatus(qty) {
    const display = $('.stock-display');
    let stock = 99;

    if (window.selectedVariant) {
        stock = window.selectedVariant.stockQuantity || window.selectedVariant.StockQuantity;
    }

    if (stock <= 0) {
        display.html('<span class="badge bg-danger">Currently Out of Stock</span>');
        $('.pro-btn-primary').prop('disabled', true).addClass('opacity-50');
    } else if (qty > stock) {
        display.html(`<span class="text-warning small fw-bold">Limited supply: ${stock} items left</span>`);
        $('.pro-btn-primary').prop('disabled', false).removeClass('opacity-50');
    } else {
        display.html(`<span class="text-secondary small">Ready to ship — ${stock} in studio</span>`);
        $('.pro-btn-primary').prop('disabled', false).removeClass('opacity-50');
    }
}

/**
 * Handle Global Logic for ATC
 */
function addToCartHandler() {
    const pId = $('#productId').val();
    const qty = 1;
    const color = $('.pro-color-item.active').data('color');
    const size = $('.pro-size-item.active').data('size');

    if (!size || $('.pro-size-item.active').hasClass('disabled')) {
        $('.pro-size-grid').addClass('shake-element');
        setTimeout(() => $('.pro-size-grid').removeClass('shake-element'), 500);
        return;
    }

    if (typeof addToCart === 'function') {
        addToCart(pId, qty, color, size);
    }
}
