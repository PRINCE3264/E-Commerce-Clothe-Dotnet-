$(document).ready(function () {
    loadProducts();
});

function loadProducts() {

    $.ajax({
        url: "/api/public/products",
        type: "GET",
        success: function (products) {

            let html = "";

            if (!products || products.length === 0) {
                $("#productList").html(`
                    <div class="col-12">
                        <div class="alert alert-info text-center">
                            No products available
                        </div>
                    </div>
                `);
                return;
            }

            products.forEach(p => {

                // 🔥 DISCOUNT BADGE
                let discountBadge = "";
                if (p.discountedPrice > 0 && p.discountedPrice < p.price) {
                    const discountPercent =
                        Math.round(((p.price - p.discountedPrice) / p.price) * 100);

                    discountBadge = `
                        <span class="badge bg-danger position-absolute top-0 start-0 m-2">
                            ${discountPercent}% OFF
                        </span>
                    `;
                }

                // 👕 SIZES & COLORS
                let variantsHtml = "";
                let colorsHtml = "";
                let sizesHtml = "";

                if (p.colors && p.colors.length > 0) {
                    colorsHtml = `
                        <div class="metadata-row">
                            <span class="meta-label">Colors:</span>
                            <div class="meta-badges">
                                ${p.colors.slice(0, 3).map(c => `<span class="meta-badge-text">${c}</span>`).join("")}
                                ${p.colors.length > 3 ? `<span class="meta-badge-more">+${p.colors.length - 3}</span>` : ""}
                            </div>
                        </div>
                    `;
                }

                if (p.sizes && p.sizes.length > 0) {
                    sizesHtml = `
                        <div class="metadata-row mt-1">
                            <span class="meta-label">Sizes:</span>
                            <div class="meta-badges">
                                ${p.sizes.slice(0, 4).map(s => `<span class="meta-badge-outline">${s}</span>`).join("")}
                                ${p.sizes.length > 4 ? `<span class="meta-badge-more">+${p.sizes.length - 4}</span>` : ""}
                            </div>
                        </div>
                    `;
                }

                if (colorsHtml || sizesHtml) {
                    variantsHtml = `<div class="product-metadata mb-3">${colorsHtml}${sizesHtml}</div>`;
                }

                // 💰 PRICE
                let priceHtml = "";
                if (p.discountedPrice > 0 && p.discountedPrice < p.price) {
                    priceHtml = `
                        <span class="fw-bold text-danger fs-5">₹${p.discountedPrice}</span>
                        <span class="text-decoration-line-through text-muted small ms-1">₹${p.price}</span>
                    `;
                } else {
                    priceHtml = `
                        <span class="fw-bold fs-5">₹${p.price}</span>
                    `;
                }

                html += `
                <div class="col-md-3 mb-4">
                    <div class="card h-100 shadow-sm position-relative product-card-hover border-0 rounded-4 overflow-hidden" style="background: #ffffff;">

                        ${discountBadge}

                        <div class="product-image-wrapper" style="height: 320px; overflow: hidden; position: relative;">
                            <img src="${p.imageUrl}"
                                class="card-img-top h-100 w-100 ${p.stockQuantity <= 0 ? 'out-of-stock-img' : ''}"
                                style="object-fit: cover; transition: all 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);"
                                alt="${p.name}"
                                onerror="this.src='/images/no-image.png'">
                            
                            ${p.stockQuantity <= 0 ? '<div class="out-of-stock-overlay" style="position: absolute; top:0; left:0; width:100%; height:100%; background:rgba(255,255,255,0.6); backdrop-filter: blur(2px); display:flex; align-items:center; justify-content:center; color:#2d3436; font-weight:800; text-transform:uppercase; letter-spacing:1px;"><span>Sold Out</span></div>' : ''}
                            
                            <!-- Action Overlay Buttons (Premium Float) -->
                            <div class="product-quick-actions" style="position: absolute; top: 15px; right: 15px; display: flex; flex-direction: column; gap: 10px; transition: all 0.4s ease;">
                                <button class="quick-action-btn" onclick="addToWishlist(${p.id}, event)" style="width: 42px; height: 42px; border-radius: 50%; border: none; background: #ffffff; box-shadow: 0 8px 20px rgba(0,0,0,0.1); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s;" title="Add to Wishlist">
                                    <i class="far fa-heart" style="color: #ff4757; font-size: 1.1rem;"></i>
                                </button>
                                <button class="quick-action-btn js-premium-quickview" 
                                    data-id="${p.id}"
                                    data-name="${p.name}"
                                    data-image="${p.imageUrl}"
                                    data-price="${p.discountedPrice || p.price}"
                                    data-original="${p.price}"
                                    data-stock="${p.stockQuantity}"
                                    data-category="${p.categoryName}"
                                    data-colors="${p.colors ? p.colors.join(',') : ''}"
                                    data-sizes="${p.sizes ? p.sizes.join(',') : ''}"
                                    style="width: 42px; height: 42px; border-radius: 50%; border: none; background: #ffffff; box-shadow: 0 8px 20px rgba(0,0,0,0.1); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s;"
                                    title="Quick View">
                                    <i class="fas fa-shopping-basket" style="color: #2d3436; font-size: 1.1rem;"></i>
                                </button>
                            </div>
                        </div>

                        <div class="card-body d-flex flex-column p-4">
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <div style="font-size: 0.7rem; color: #ff4757; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; opacity: 0.8;">${p.categoryName || "Studio Collection"}</div>
                                <div class="${p.stockQuantity > 0 ? '' : 'text-danger'}" style="font-size: 0.65rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: ${p.stockQuantity > 0 ? '#20bf6b' : '#ff4757'};">
                                    ${p.stockQuantity > 0 ? '<i class="fas fa-circle" style="font-size: 6px; margin-right: 4px; vertical-align: middle;"></i> IN STOCK' : 'OUT OF STOCK'}
                                </div>
                            </div>
                            <h6 class="fw-bold mb-2 text-dark" style="font-size: 1.05rem; line-height: 1.4; color: #1a1a1a;">${p.name}</h6>
                            
                            <!-- Star Rating -->
                            <div class="mb-2 d-flex align-items-center">
                                <i class="fas fa-star" style="color: #f1c40f; font-size: 0.75rem;"></i>
                                <i class="fas fa-star" style="color: #f1c40f; font-size: 0.75rem;"></i>
                                <i class="fas fa-star" style="color: #f1c40f; font-size: 0.75rem;"></i>
                                <i class="fas fa-star" style="color: #f1c40f; font-size: 0.75rem;"></i>
                                <i class="fas fa-star-half-alt" style="color: #f1c40f; font-size: 0.75rem;"></i>
                                <span class="ms-1" style="font-size: 0.7rem; color: #999; font-weight: 600;">(4.5)</span>
                            </div>

                            <div class="mt-auto">
                                <div class="d-flex justify-content-between align-items-end">
                                    <div class="price-section">
                                        ${priceHtml}
                                    </div>
                                </div>
                                
                                <div class="mb-3 w-100" style="display: flex; flex-direction: column; gap: 6px; min-height: 50px;">
                                    ${p.sizes && p.sizes.length > 0 ? `
                                        <div class="d-flex align-items-center flex-wrap" id="size-container-${p.id}">
                                            <span style="font-weight:800; color:#1a1a1a; text-transform:uppercase; font-size:0.7rem; margin-right:8px;">SIZE:</span>
                                            <div class="d-flex flex-wrap">
                                                ${p.sizes.map(s => `<span class="size-chip" data-val="${s}" onclick="selectCardOption(this, '${p.id}', 'size', '${s}')" style="background:#ffffff; border:1px solid #e1e1e1; padding:3px 8px; border-radius:4px; font-size:0.7rem; color:#444; margin-right:4px; margin-bottom:4px; display:inline-block; min-width:28px; text-align:center; cursor:pointer; transition:all 0.2s;">${s}</span>`).join('')}
                                            </div>
                                        </div>` : ''}
                                    ${p.colors && p.colors.length > 0 ? `
                                        <div class="d-flex align-items-center flex-wrap" id="color-container-${p.id}">
                                            <span style="font-weight:800; color:#1a1a1a; text-transform:uppercase; font-size:0.7rem; margin-right:8px;">COLOR:</span>
                                            <div class="d-flex flex-wrap">
                                                ${p.colors.map(c => `<span class="color-chip" data-val="${c}" onclick="selectCardOption(this, '${p.id}', 'color', '${c}')" style="background:#ffffff; border:1px solid #e1e1e1; padding:3px 8px; border-radius:4px; font-size:0.7rem; color:#444; margin-right:4px; margin-bottom:4px; display:inline-block; cursor:pointer; transition:all 0.2s;">${c}</span>`).join('')}
                                            </div>
                                        </div>` : ''}
                                </div>
                                
                                
                                <div class="mt-3">
                                    <a href="/Product/Details/${p.id}" class="d-block text-decoration-none" 
                                       style="background: linear-gradient(90deg, #ff6b6b, #4ecdc4); color: #ffffff; padding: 12px 0; border-radius: 12px; font-weight: 700; font-size: 0.9rem; text-align: center; letter-spacing: 0.5px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1); transition: transform 0.2s;"
                                       onmouseover="this.style.transform='translateY(-2px)'" 
                                       onmouseout="this.style.transform='translateY(0)'">
                                        View Details
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            });

            $("#productList").html(html);
            if (typeof initWishlistIcons === 'function') initWishlistIcons();
        },
        error: function () {
            alert("Failed to load products");
        }
    });
}

// Global Color Swatch Selection Handler
$(document).on('click', '.color-swatch', function (e) {
    e.preventDefault();
    e.stopPropagation();

    const $this = $(this);
    const colorName = $this.attr('title');
    const productTitle = $this.closest('.card-body').find('h6').text() ||
        $this.closest('.product-info').find('.product-title').text();

    // Update UI
    $this.siblings('.color-swatch').removeClass('active');
    $this.addClass('active');

    // Show notification (if showNotification helper exists)
    if (typeof showNotification === 'function') {
        showNotification(`Selected ${colorName} color for ${productTitle}`, 'info');
    } else {
        console.log(`Selected ${colorName} color for ${productTitle}`);
    }
});



document.addEventListener("DOMContentLoaded", () => {
    const title = document.querySelector(".product-title");
    if (title) {
        title.classList.add("active");
    }
});




$(document).ready(function () {

    // Initialize product page
    initializeProductPage();

    function initializeProductPage() {
        setupEventListeners();
        setupAnimations();
        setupFilters();
        setupSorting();
    }

    function setupEventListeners() {
        // Card hover effects
        $('.card').hover(
            function () {
                $(this).find('.card-title').css('color', '#ff6b6b');
                $(this).find('.badge.bg-light').css({
                    'background': '#ff6b6b',
                    'color': 'white',
                    'border-color': '#ff6b6b'
                });
            },
            function () {
                $(this).find('.card-title').css('color', '');
                $(this).find('.badge.bg-light').css({
                    'background': '',
                    'color': '',
                    'border-color': ''
                });
            }
        );

        // Size badge click
        $('.badge.bg-light').on('click', function (e) {
            e.stopPropagation();
            const size = $(this).text();

            $(this).toggleClass('selected');

            if ($(this).hasClass('selected')) {
                $(this).css({
                    'background': 'linear-gradient(135deg, #ff6b6b, #e55039)',
                    'color': 'white',
                    'border-color': '#ff6b6b',
                    'transform': 'scale(1.1)'
                });

                showNotification(`Size ${size} selected`, 'info');
            } else {
                $(this).css({
                    'background': '',
                    'color': '',
                    'border-color': '',
                    'transform': ''
                });
            }
        });

        // Redundant click handlers removed to avoid conflicts


        // View details button click animation
        $('.btn-primary').on('click', function (e) {
            const $btn = $(this);
            $btn.css('transform', 'scale(0.95)');

            setTimeout(() => {
                $btn.css('transform', '');
            }, 200);
        });
    }

    function setupAnimations() {
        // Animate cards on load
        animateCards();

        // Parallax effect on scroll
        $(window).on('scroll', function () {
            const scrollTop = $(this).scrollTop();
            $('.product-header').css('transform', `translateY(${scrollTop * 0.2}px)`);
        });

        // Intersection Observer for lazy loading
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        $(entry.target).addClass('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1
            });

            $('.card').each(function () {
                observer.observe(this);
            });
        }
    }

    function animateCards() {
        $('.col-md-3').each(function (index) {
            $(this).css({
                'animation-delay': (index * 0.1) + 's'
            });
        });
    }

    function setupFilters() {
        // Category filter
        $('#categoryFilter').on('change', function () {
            const category = $(this).val();
            filterProducts(category, 'category');
        });

        // Price range filter
        $('#priceFilter').on('change', function () {
            const priceRange = $(this).val();
            filterProducts(priceRange, 'price');
        });

        // Size filter
        $('.size-filter').on('click', function () {
            $(this).toggleClass('active');
            const selectedSizes = $('.size-filter.active').map(function () {
                return $(this).data('size');
            }).get();

            filterProducts(selectedSizes, 'size');
        });
    }

    function filterProducts(value, type) {
        const $products = $('.col-md-3');
        let visibleCount = 0;

        // Show loading
        showLoading(true);

        setTimeout(() => {
            $products.each(function () {
                const $product = $(this);
                let shouldShow = true;

                if (type === 'category' && value !== 'all') {
                    const productCategory = $product.find('.text-muted').text().trim();
                    shouldShow = productCategory.toLowerCase().includes(value.toLowerCase());
                }

                if (type === 'price' && value !== 'all') {
                    const priceText = $product.find('.fw-bold').text();
                    const price = parseFloat(priceText.replace('₹', '').replace(',', ''));

                    switch (value) {
                        case 'under1000':
                            shouldShow = price < 1000;
                            break;
                        case '1000-3000':
                            shouldShow = price >= 1000 && price <= 3000;
                            break;
                        case '3000-5000':
                            shouldShow = price >= 3000 && price <= 5000;
                            break;
                        case 'above5000':
                            shouldShow = price > 5000;
                            break;
                    }
                }

                if (shouldShow) {
                    $product.show();
                    visibleCount++;

                    // Animate in
                    $product.css({
                        'opacity': '0',
                        'transform': 'translateY(20px)'
                    });

                    setTimeout(() => {
                        $product.css({
                            'opacity': '1',
                            'transform': 'translateY(0)'
                        });
                    }, 100);
                } else {
                    $product.hide();
                }
            });

            // Update filter count
            $('.filter-count').text(`${visibleCount} Products`);

            // Show empty state if no products
            if (visibleCount === 0) {
                $('#productList').append(`
                    <div class="col-12">
                        <div class="alert alert-info text-center">
                            <i class="fas fa-search"></i> No products match your filters
                        </div>
                    </div>
                `);
            }

            showLoading(false);
        }, 300);
    }

    // Redundant Quick View functions removed to use product-quick-view.js


    // Wishlist functions moved to product-quick-view.js


    function setupSorting() {
        $('.sort-option').on('click', function () {
            const sortBy = $(this).data('sort');
            sortProducts(sortBy);

            // Update button text
            $('.sort-btn span').text($(this).text());
        });
    }

    function sortProducts(sortBy) {
        const $container = $('#productList');
        const $products = $('.col-md-3').detach();

        const productsArray = $products.toArray();

        productsArray.sort((a, b) => {
            const $a = $(a);
            const $b = $(b);

            switch (sortBy) {
                case 'price-low':
                    const priceA = parseFloat($a.find('.fw-bold').text().replace('₹', '').replace(',', ''));
                    const priceB = parseFloat($b.find('.fw-bold').text().replace('₹', '').replace(',', ''));
                    return priceA - priceB;

                case 'price-high':
                    const priceA2 = parseFloat($a.find('.fw-bold').text().replace('₹', '').replace(',', ''));
                    const priceB2 = parseFloat($b.find('.fw-bold').text().replace('₹', '').replace(',', ''));
                    return priceB2 - priceA2;

                case 'name':
                    const nameA = $a.find('.card-title').text().toLowerCase();
                    const nameB = $b.find('.card-title').text().toLowerCase();
                    return nameA.localeCompare(nameB);

                case 'popular':
                    // For demo, random sort
                    return Math.random() - 0.5;

                default:
                    return 0;
            }
        });

        // Animate sorting
        $container.empty();
        productsArray.forEach((product, index) => {
            $(product).css({
                'animation-delay': (index * 0.1) + 's',
                'opacity': '0',
                'transform': 'translateY(20px)'
            });

            $container.append(product);

            setTimeout(() => {
                $(product).css({
                    'opacity': '1',
                    'transform': 'translateY(0)'
                });
            }, index * 50);
        });

        showNotification('Products sorted successfully!', 'success');
    }

    function showLoading(show) {
        if (show) {
            $('#productList').prepend(`
                <div class="loading-products">
                    <div class="loading-spinner"></div>
                    <p>Loading products...</p>
                </div>
            `);
        } else {
            $('.loading-products').remove();
        }
    }

    function showNotification(message, type) {
        const colors = {
            'success': '#00b894',
            'info': '#6c5ce7',
            'error': '#ff7675',
            'warning': '#fdcb6e'
        };

        const $notification = $(`
            <div class="product-notification" style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${colors[type] || colors.info};
                color: white;
                padding: 18px 25px;
                border-radius: 12px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 15px;
                transform: translateX(150%);
                transition: transform 0.3s ease;
            ">
                <i class="fas fa-${getIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `);

        $('body').append($notification);

        // Animate in
        setTimeout(() => {
            $notification.css('transform', 'translateX(0)');
        }, 100);

        // Animate out after 3 seconds
        setTimeout(() => {
            $notification.css('transform', 'translateX(150%)');
            setTimeout(() => {
                $notification.remove();
            }, 300);
        }, 3000);
    }

    function getIcon(type) {
        switch (type) {
            case 'success': return 'check-circle';
            case 'error': return 'exclamation-circle';
            case 'warning': return 'exclamation-triangle';
            default: return 'info-circle';
        }
    }

    // Removed redundant addActionButtons to prevent duplicate icons


    // Style inject removed to avoid conflicts with product-quick-view.css
});



$(document).ready(function () {

    $(".product-title").fadeIn(800, function () {

        $(".product-subtitle").slideDown(600, function () {

            $(".product-description").fadeIn(700);

        });
    });

});
