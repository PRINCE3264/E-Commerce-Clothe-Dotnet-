$(document).ready(function () {
    // We expect blogId to be available globally or passed via data attribute, 
    // but looking at valid patterns, checking for a data attribute on the container is safer.
    const $container = $('#blogDetailView');
    const blogId = $container.data('blog-id');

    if (!blogId) return;

    // --- 1. Loading State ---
    const skeletonHTML = `
        <div class="text-center py-5">
            <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-muted">Fetching article...</p>
        </div>
    `;
    $container.html(skeletonHTML);

    // --- 2. Scroll Progress ---
    $(window).on('scroll', function () {
        let winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        let height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        let scrolled = (winScroll / height) * 100;
        $("#readingProgress").css("width", scrolled + "%");

        // Toggle Mobile Share Bar
        if ($(window).width() < 992) {
            if (winScroll > 300) {
                $('.mobile-share-bar').addClass('visible');
            } else {
                $('.mobile-share-bar').removeClass('visible');
            }
        }
    });

    // --- 3. Fetch & Render ---
    $.get('/api/blogs/' + blogId)
        .done(function (response) {
            const b = response.data;
            const date = new Date(b.createdAt).toLocaleDateString('en-US', {
                day: 'numeric', month: 'long', year: 'numeric'
            });
            const initials = b.author ? b.author.charAt(0).toUpperCase() : 'A';

            // Split content into paragraphs properly
            const contentHtml = b.content.split('\n')
                .filter(p => p.trim() !== '')
                .map(p => `<p>${p}</p>`)
                .join('');

            const html = `
                <div class="blog-details-header">
                    <div class="container">
                        <nav aria-label="breadcrumb" class="mb-4 mb-md-5 animate__animated animate__fadeIn">
                            <ol class="breadcrumb mb-0">
                                <li class="breadcrumb-item"><a href="/Blog" class="text-decoration-none text-muted">Journal</a></li>
                                <li class="breadcrumb-item"><a href="/Blog" class="text-decoration-none text-muted">${b.category || 'General'}</a></li>
                                <li class="breadcrumb-item active" aria-current="page">Article</li>
                            </ol>
                        </nav>
                        <h1 class="display-4 display-md-3 fw-black text-slate-900 mb-4 mb-md-5 animate__animated animate__fadeInUp">${b.title}</h1>
                        
                        <div class="details-meta-big animate__animated animate__fadeInUp" style="animation-delay: 0.2s">
                            <div class="d-flex flex-wrap justify-content-center gap-4 gap-md-5">
                                <div class="blog-author-info d-flex align-items-center">
                                    <div class="author-circle me-3 shadow-sm" style="width: 50px; height: 50px; font-size: 1.2rem; background: white; border: 1px solid #e2e8f0;">${initials}</div>
                                    <div class="meta-item text-start">
                                        <span class="label d-block text-uppercase text-muted small fw-bold">Written By</span>
                                        <span class="value fs-6 fw-bold text-dark">${b.author}</span>
                                    </div>
                                </div>
                                <div class="meta-item text-start">
                                    <span class="label d-block text-uppercase text-muted small fw-bold">Time to Read</span>
                                    <span class="value fs-6 fw-bold text-dark">7 min read</span>
                                </div>
                                <div class="meta-item text-start">
                                    <span class="label d-block text-uppercase text-muted small fw-bold">Published On</span>
                                    <span class="value fs-6 fw-bold text-dark">${date}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="container pb-5">
                    <div class="row g-5">
                        <!-- Left Desktop Sidebar: Sharing -->
                        <div class="col-lg-1 d-none d-lg-block">
                            <div class="sticky-share-sidebar">
                                <span class="small text-uppercase fw-bold text-muted" style="writing-mode: vertical-rl; margin-bottom: 20px;">Share</span>
                                <a href="#" class="share-btn-round" title="Share on Facebook"><i class="fab fa-facebook-f"></i></a>
                                <a href="#" class="share-btn-round" title="Share on Twitter"><i class="fab fa-twitter"></i></a>
                                <a href="#" class="share-btn-round" title="Share on LinkedIn"><i class="fab fa-linkedin-in"></i></a>
                                <a href="javascript:void(0)" class="share-btn-round copy-link" title="Copy Link"><i class="fas fa-link"></i></a>
                            </div>
                        </div>

                        <!-- Main Content Area -->
                        <div class="col-lg-10 mx-auto">
                            <div class="blog-details-content shadow-none border-0 p-0" style="margin-top: 0;">
                                ${b.imageUrl ? `
                                    <div class="mb-4 mb-md-5 position-relative overflow-hidden rounded-4 animate__animated animate__fadeIn shadow-sm mobile-img-container">
                                        <img src="${b.imageUrl}" class="w-100 h-100 object-fit-cover" alt="${b.title}">
                                    </div>
                                ` : ''}
                                
                                <div class="main-content-text mb-5 px-md-4">
                                    ${contentHtml}
                                </div>

                                <div class="p-4 p-md-5 rounded-4 bg-light mb-5 d-flex flex-column flex-md-row align-items-center justify-content-between text-center text-md-start gap-3">
                                    <div class="d-flex flex-column flex-md-row align-items-center">
                                        <div class="author-circle me-md-3 mb-3 mb-md-0 shadow-sm" style="width: 80px; height: 80px; font-size: 2rem;">${initials}</div>
                                        <div>
                                            <h4 class="mb-1 fw-bold">${b.author}</h4>
                                            <p class="text-muted mb-0">Editorial contributor at Pandit Fashion Studio.</p>
                                        </div>
                                    </div>
                                    <button class="btn btn-outline-primary rounded-pill px-4 hover-lift">Follow Author</button>
                                </div>

                                <div class="footer-nav d-flex flex-column flex-md-row justify-content-between align-items-center py-5 border-top mb-5 gap-4">
                                    <a href="/Blog" class="btn btn-dark btn-lg rounded-pill px-5 shadow-lg w-100 w-md-auto hover-lift">
                                        <i class="fas fa-arrow-left me-2"></i> Journal
                                    </a>
                                    <div class="d-flex gap-3 align-items-center">
                                        <span class="fw-bold me-2">Share:</span>
                                        <a href="#" class="text-dark fs-4 hover-primary"><i class="fab fa-facebook"></i></a>
                                        <a href="#" class="text-dark fs-4 hover-primary"><i class="fab fa-twitter"></i></a>
                                        <a href="#" class="text-dark fs-4 hover-primary"><i class="fab fa-whatsapp"></i></a>
                                    </div>
                                </div>

                                <!-- Reviews Section -->
                                <div class="blog-reviews-section mt-5 pt-4 border-top">
                                    <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mb-5 gap-3">
                                        <h3 class="fw-bold h2 mb-0">Discussions</h3>
                                        <button class="btn btn-primary rounded-pill px-4 shadow-sm hover-lift" type="button" data-bs-toggle="collapse" data-bs-target="#reviewForm" aria-expanded="false" aria-controls="reviewForm">
                                            <i class="fas fa-pen me-2"></i>Write a Review
                                        </button>
                                    </div>

                                    <!-- Review Form -->
                                    <div class="collapse mb-5" id="reviewForm">
                                        <div class="card border-0 shadow rounded-4 p-4 p-md-5 bg-white position-relative overflow-hidden">
                                            <div class="position-absolute top-0 start-0 w-100 h-100 bg-light opacity-25" style="z-index: 0;"></div>
                                            <form id="submitBlogReview" class="position-relative" style="z-index: 1;">
                                                <div class="row g-4">
                                                    <div class="col-md-6">
                                                        <div class="form-floating">
                                                            <input type="text" class="form-control rounded-3 border-0 shadow-sm" id="revName" placeholder="Name" required>
                                                            <label for="revName" class="text-muted ps-4">Full Name</label>
                                                        </div>
                                                    </div>
                                                    <div class="col-md-6">
                                                        <div class="form-floating">
                                                            <input type="email" class="form-control rounded-3 border-0 shadow-sm" id="revEmail" placeholder="Email" required>
                                                            <label for="revEmail" class="text-muted ps-4">Email Address</label>
                                                        </div>
                                                    </div>
                                                    <div class="col-12">
                                                        <div class="mb-3">
                                                            <label class="form-label fw-bold small text-uppercase letter-spacing-1">Your Rating</label>
                                                            <div class="rating-stars d-flex gap-2">
                                                                <i class="fas fa-star text-warning fs-3 cursor-pointer star-btn transition-transform" data-value="1"></i>
                                                                <i class="fas fa-star text-warning fs-3 cursor-pointer star-btn transition-transform" data-value="2"></i>
                                                                <i class="fas fa-star text-warning fs-3 cursor-pointer star-btn transition-transform" data-value="3"></i>
                                                                <i class="fas fa-star text-warning fs-3 cursor-pointer star-btn transition-transform" data-value="4"></i>
                                                                <i class="fas fa-star text-warning fs-3 cursor-pointer star-btn transition-transform" data-value="5"></i>
                                                                <input type="hidden" id="revRating" value="5">
                                                            </div>
                                                        </div>
                                                        <div class="form-floating">
                                                            <textarea class="form-control rounded-3 border-0 shadow-sm" id="revMessage" placeholder="Leave a comment" style="height: 150px" required></textarea>
                                                            <label for="revMessage" class="text-muted ps-4">Your Thoughts</label>
                                                        </div>
                                                    </div>
                                                    <div class="col-12 text-end">
                                                        <button type="button" class="btn btn-light text-muted me-2 rounded-pill px-4" data-bs-toggle="collapse" data-bs-target="#reviewForm">Cancel</button>
                                                        <button type="submit" class="btn btn-dark btn-lg rounded-pill px-5 hover-lift">Post Review</button>
                                                    </div>
                                                </div>
                                            </form>
                                        </div>
                                    </div>

                                    <!-- Reviews List -->
                                    <div id="blogReviewsList" class="row g-4">
                                        <!-- Reviews will be loaded here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Mobile Floating Share Bar -->
                <div class="mobile-share-bar d-lg-none">
                    <div class="container d-flex justify-content-between align-items-center">
                        <span class="fw-bold small">Share:</span>
                        <div class="d-flex gap-3">
                            <a href="#" class="text-dark"><i class="fab fa-facebook-f"></i></a>
                            <a href="#" class="text-dark"><i class="fab fa-twitter"></i></a>
                            <a href="#" class="text-dark"><i class="fab fa-whatsapp"></i></a>
                            <a href="javascript:void(0)" class="text-dark copy-link"><i class="fas fa-link"></i></a>
                        </div>
                    </div>
                </div>
            `;
            $container.html(html);
            $container.hide().fadeIn(400);

            loadReviews(blogId);

        })
        .fail(function () {
            $container.html(`
                <div class="text-center py-5">
                    <div class="display-1 text-muted mb-3"><i class="fas fa-exclamation-triangle"></i></div>
                    <h3 class="text-danger">Oops!</h3>
                    <p class="text-muted">We couldn't load this article. It might have been removed or is temporarily unavailable.</p>
                    <a href="/Blog" class="btn btn-primary rounded-pill px-4 mt-3">Back to Journal</a>
                </div>
            `);
        });

    // --- 4. Review Logic ---

    // Star Rating
    $(document).on('click', '.star-btn', function () {
        const val = $(this).data('value');
        $('#revRating').val(val);
        $('.star-btn').each(function () {
            const starVal = $(this).data('value');
            if (starVal <= val) {
                $(this).removeClass('text-muted').addClass('text-warning');
            } else {
                $(this).removeClass('text-warning').addClass('text-muted');
            }
        });
    });

    // Review Submission
    $(document).on('submit', '#submitBlogReview', function (e) {
        e.preventDefault();
        const $btn = $(this).find('button[type="submit"]');
        const originalText = $btn.text();

        $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Posting...');

        const data = {
            blogId: parseInt(blogId),
            userName: $('#revName').val(),
            userEmail: $('#revEmail').val(),
            comment: $('#revMessage').val(),
            rating: parseInt($('#revRating').val())
        };

        $.ajax({
            url: '/api/blogs/reviews',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(data),
            success: function () {
                // Success feedback
                const successAlert = `
                    <div class="alert alert-success alert-dismissible fade show rounded-3 shadow-sm" role="alert">
                        <strong>Thank you!</strong> Your review has been posted.
                        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                `;
                $('#reviewForm').before(successAlert);

                $('#reviewForm').collapse('hide');
                $('#submitBlogReview')[0].reset();
                // Reset stars
                $('.star-btn').removeClass('text-muted').addClass('text-warning');
                $('#revRating').val(5);

                loadReviews(blogId);
            },
            error: function () {
                alert('We encountered an error posting your review. Please try again.');
            },
            complete: function () {
                $btn.prop('disabled', false).text(originalText);
            }
        });
    });

    // Copy Link functionality
    $(document).on('click', '.copy-link', function () {
        navigator.clipboard.writeText(window.location.href).then(function () {
            alert('Link copied to clipboard!');
        });
    });

    // --- Helper Functions ---
    function loadReviews(id) {
        const $list = $('#blogReviewsList');
        $list.html('<div class="col-12 text-center py-4"><div class="spinner-border text-primary spinner-border-sm"></div></div>');

        $.get(`/api/blogs/${id}/reviews`, function (res) {
            $list.empty();
            if (res.data.length === 0) {
                $list.html(`
                    <div class="col-12 text-center py-5 bg-light rounded-4">
                        <i class="far fa-comments fa-3x text-muted mb-3 opacity-50"></i>
                        <p class="text-muted fw-medium fs-5">No reviews yet.</p>
                        <p class="small text-muted mb-0">Be the first to share your thoughts on this story.</p>
                    </div>
                `);
                return;
            }

            res.data.forEach(rev => {
                const date = new Date(rev.createdAt).toLocaleDateString('en-US', {
                    day: 'numeric', month: 'short', year: 'numeric'
                });
                const stars = Array(5).fill(0).map((_, i) =>
                    `<i class="fas fa-star ${i < rev.rating ? 'text-warning' : 'text-muted text-opacity-25'} small"></i>`
                ).join('');

                const initials = rev.userName.charAt(0).toUpperCase();

                const item = `
                    <div class="col-12 animate__animated animate__fadeIn">
                        <div class="review-item p-4 rounded-4 bg-white border border-light shadow-sm d-flex gap-3">
                            <div class="flex-shrink-0 d-none d-sm-block">
                                <div class="rounded-circle bg-light text-primary fw-bold d-flex align-items-center justify-content-center" style="width: 48px; height: 48px;">${initials}</div>
                            </div>
                            <div class="flex-grow-1">
                                <div class="d-flex flex-wrap justify-content-between align-items-center mb-2">
                                    <h6 class="fw-bold mb-0 text-dark">${rev.userName}</h6>
                                    <span class="text-muted small">${date}</span>
                                </div>
                                <div class="mb-2">${stars}</div>
                                <p class="mb-0 text-secondary" style="line-height: 1.6;">${rev.comment}</p>
                            </div>
                        </div>
                    </div>
                `;
                $list.append(item);
            });
        });
    }
});
