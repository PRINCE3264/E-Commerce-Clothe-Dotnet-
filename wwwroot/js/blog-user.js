$(document).ready(function () {
    const apiBase = '/api/blogs';
    const $grid = $('#publicBlogGrid');
    const $searchInput = $('#publicBlogSearch');

    // Skeleton Loader HTML
    const skeletonCard = `
        <div class="col-md-6 col-lg-4 skeleton-item">
            <div class="premium-blog-card border-0 shadow-sm" style="height: 100%; overflow: hidden;">
                <div class="blog-image-wrapper bg-light" style="height: 220px; position: relative; overflow: hidden;">
                    <div class="skeleton-shimmer"></div>
                </div>
                <div class="blog-card-body p-4">
                    <div class="skeleton-text bg-light mb-3" style="height: 20px; width: 40%; border-radius: 4px;"></div>
                    <div class="skeleton-text bg-light mb-3" style="height: 28px; width: 80%; border-radius: 4px;"></div>
                    <div class="skeleton-text bg-light" style="height: 60px; width: 100%; border-radius: 4px;"></div>
                </div>
            </div>
        </div>
    `;

    // CSS for Skeleton Animation
    $('<style>')
        .text(`
            @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
            .skeleton-shimmer {
                position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
                animation: shimmer 1.5s infinite;
            }
            .animate-up { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; transform: translateY(20px); }
            @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
        `)
        .appendTo('head');

    function loadPublicBlogs(category = '') {
        // Show Skeleton Loading
        $grid.html(skeletonCard.repeat(6));

        const url = category ? `${apiBase}?category=${category}` : apiBase;

        $.ajax({
            url: url,
            method: 'GET',
            success: function (response) {
                // Simulate a slight delay for smoother UI feel if response is too fast
                setTimeout(() => {
                    renderPublicBlogs(response.data);
                }, 400);
            },
            error: function () {
                $grid.html(`
                    <div class="col-12 text-center py-5">
                        <div class="text-danger mb-3"><i class="fas fa-exclamation-circle fa-3x"></i></div>
                        <h5 class="text-muted">Unable to load stories at the moment.</h5>
                        <button class="btn btn-outline-primary mt-3" onclick="location.reload()">Try Again</button>
                    </div>
                `);
            }
        });
    }

    function renderPublicBlogs(blogs) {
        $grid.empty();

        if (blogs.length === 0) {
            $grid.html(`
                <div class="col-12 text-center py-5">
                    <div class="mb-3 text-muted" style="opacity: 0.3;"><i class="fas fa-newspaper fa-4x"></i></div>
                    <h5 class="text-muted fw-light">No articles found in this section.</h5>
                </div>
            `);
            return;
        }

        blogs.forEach((blog, index) => {
            const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
                day: 'numeric', month: 'long', year: 'numeric'
            });

            const initials = blog.author ? blog.author.charAt(0).toUpperCase() : 'P';
            const imgUrl = blog.imageUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600';

            const card = `
                <div class="col-md-6 col-lg-4 animate-up" style="animation-delay: ${index * 100}ms">
                    <div class="premium-blog-card h-100 d-flex flex-column">
                        <div class="blog-image-wrapper">
                            <span class="blog-category-badge badge bg-white text-dark shadow-sm">${blog.category || 'Journal'}</span>
                            <img src="${imgUrl}" alt="${blog.title}" loading="lazy">
                        </div>
                        <div class="blog-card-body flex-grow-1 d-flex flex-column">
                            <div class="blog-meta small text-muted mb-2 d-flex align-items-center gap-3">
                                <span class="d-flex align-items-center gap-1">
                                    <div class="author-avatar-xs bg-light text-primary fw-bold d-flex align-items-center justify-content-center rounded-circle" style="width:24px; height:24px; font-size:10px;">${initials}</div>
                                    ${blog.author || 'Editor'}
                                </span>
                                <span><i class="far fa-calendar-alt me-1"></i> ${date}</span>
                            </div>
                            <h4 class="blog-title fw-bold mb-3"><a href="/Blog/Details/${blog.id}" class="text-dark text-decoration-none hover-primary">${blog.title}</a></h4>
                            <p class="blog-excerpt text-muted mb-4 flex-grow-1" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">${blog.description}</p>
                            
                            <div class="mt-auto pt-3 border-top border-light">
                                <a href="/Blog/Details/${blog.id}" class="read-more-link text-primary fw-semibold text-decoration-none group-hover-arrow">
                                    Read Full Story <i class="fas fa-arrow-right ms-1 transition-transform"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            $grid.append(card);
        });
    }

    // Filter Logic
    $('#publicBlogFilters button').click(function () {
        $('#publicBlogFilters button').removeClass('active');
        $(this).addClass('active');
        $searchInput.val(''); // Clear search on category change
        const category = $(this).data('category');
        loadPublicBlogs(category);
    });

    // Instant Search Logic with Debounce
    let debounceTimer;
    $searchInput.on('input', function () {
        clearTimeout(debounceTimer);
        const query = $(this).val().toLowerCase().trim();

        debounceTimer = setTimeout(() => {
            if (query === '') {
                $('.col-md-6').fadeIn();
                return;
            }

            $('.premium-blog-card').each(function () {
                const $card = $(this);
                const title = $card.find('.blog-title').text().toLowerCase();
                const excerpt = $card.find('.blog-excerpt').text().toLowerCase();
                const parentCol = $card.closest('.col-md-6');

                if (title.includes(query) || excerpt.includes(query)) {
                    parentCol.fadeIn();
                } else {
                    parentCol.fadeOut();
                }
            });
        }, 300);
    });

    // Initial Load
    loadPublicBlogs();
});
