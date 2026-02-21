$(document).ready(function () {
    let allReviews = [];
    let filteredReviews = [];
    const API_URL = '/api/admin/reviews';
    let autoRefreshInterval;

    // Initialize
    init();

    function init() {
        // Initial load with spinner
        loadReviews(true);
        setupEventListeners();
        startAutoRefresh();
    }

    function setupEventListeners() {
        $('#refreshBtn').click(() => loadReviews(true));

        // Use event delegation or check existence for safety
        $(document).on('input', '#searchReviews', filterReviews);
        $(document).on('change', '#statusFilter', filterReviews);
        $(document).on('change', '#ratingFilter', filterReviews);
    }

    function startAutoRefresh() {
        // Poll every 10 seconds to check for new reviews
        if (autoRefreshInterval) clearInterval(autoRefreshInterval);
        autoRefreshInterval = setInterval(() => loadReviews(false), 10000);
    }

    // ================= LOAD DATA =================
    async function loadReviews(showSpinner = true) {
        if (showSpinner) showLoading(true);

        try {
            // Currently fetching only pending reviews as per API availability
            const data = await $.ajax({
                url: `${API_URL}/pending`,
                method: 'GET'
            });

            // Validate data structure
            const currentData = Array.isArray(data) ? data : [];

            // Map data to include status if missing
            const fetchedReviews = currentData.map(r => ({ ...r, status: 'pending' }));

            // Only update and re-render if data has changed or it's the first load
            // Simple check: compare lengths or check a flag. For now, just update.
            // In a real app we'd diff the data.
            const dataChanged = JSON.stringify(fetchedReviews) !== JSON.stringify(allReviews);

            if (dataChanged || allReviews.length === 0) {
                allReviews = fetchedReviews;

                // If this was an auto-refresh (no spinner) and we found new stuff, show a toast
                if (!showSpinner && dataChanged && allReviews.length > 0) {
                    showToast('New reviews synced', 'success');
                }

                // Always re-filter and render
                filterReviews();
                updateStats();
            }

        } catch (error) {
            console.error('Error loading reviews:', error);
            if (showSpinner) showToast('Error displaying reviews', 'error');
        } finally {
            if (showSpinner) showLoading(false);
        }
    }

    // ================= FILTER LOGIC =================
    function filterReviews() {
        // Defensive: Elements might not exist in old cached HTML, default gracefully
        const searchInput = $('#searchReviews');
        const searchTerm = searchInput.length ? (searchInput.val() || '').toLowerCase() : '';

        const statusInput = $('#statusFilter');
        // Default to 'pending' if filter missing (Old UI compatibility), or use selected value
        const statusTerm = statusInput.length ? (statusInput.val() || 'pending') : 'pending';

        const ratingInput = $('#ratingFilter');
        const ratingTerm = ratingInput.length ? ratingInput.val() : '';

        filteredReviews = allReviews.filter(review => {
            const matchSearch = (review.productName || '').toLowerCase().includes(searchTerm) ||
                (review.userName || '').toLowerCase().includes(searchTerm) ||
                (review.comment || '').toLowerCase().includes(searchTerm);

            // Handle 'all' or specific status match
            const matchStatus = statusTerm === 'all' || (review.status || 'pending') === statusTerm;

            const matchRating = !ratingTerm || Math.floor(review.rating) == ratingTerm;

            return matchSearch && matchStatus && matchRating;
        });

        renderTable();
    }

    // ================= RENDER =================
    function renderTable() {
        const tbody = $('#reviewsTableBody');
        // If table doesn't exist (old UI?), try to find it via class or just return
        if (tbody.length === 0) return;

        tbody.empty();

        if (filteredReviews.length === 0) {
            $('#emptyState').removeClass('d-none');
            // Try both class and ID for compatibility
            $('.reviews-table').addClass('d-none');
            $('#reviewsTable').addClass('d-none');
            return;
        }

        $('#emptyState').addClass('d-none');
        $('.reviews-table').removeClass('d-none');
        $('#reviewsTable').removeClass('d-none');

        filteredReviews.forEach(review => {
            const avatarInitial = (review.userName || 'G')[0].toUpperCase();
            const stars = getStarRating(review.rating);

            const row = `
                <tr>
                    <td class="ps-4">
                        <span class="product-badge">
                            <i class="bi bi-box-seam me-1"></i>
                            ${escapeHtml(review.productName || 'Unknown Product')}
                        </span>
                    </td>
                    <td>
                        <div class="customer-info">
                            <div class="avatar-circle">
                                ${avatarInitial}
                            </div>
                            <div>
                                <div class="fw-bold text-dark">${escapeHtml(review.userName || 'Guest')}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="rating-stars text-warning">
                            ${stars}
                        </div>
                    </td>
                    <td>
                        <div class="review-text text-truncate-2">
                             ${escapeHtml(review.comment)}
                        </div>
                    </td>
                    <td>
                        <div class="text-muted fw-bold small">
                            ${formatDate(review.createdAt)}
                        </div>
                    </td>
                    <td class="pe-4 text-end">
                        <div class="action-buttons justify-content-end">
                            <button onclick="approveReview(${review.id})" class="btn-icon btn-approve" title="Approve">
                                <i class="bi bi-check-lg"></i>
                            </button>
                            <button onclick="rejectReview(${review.id})" class="btn-icon btn-reject" title="Reject">
                                <i class="bi bi-x-lg"></i>
                            </button>
                            <button onclick="viewReview(${review.id})" class="btn-icon btn-view" title="Details">
                                <i class="bi bi-eye"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    function updateStats() {
        const pending = allReviews.filter(r => (r.status || 'pending') === 'pending').length;
        $('#pendingCount').text(pending);
    }

    // ================= ACTIONS =================

    // View Details Modal
    window.viewReview = function (id) {
        const review = allReviews.find(r => r.id === id);
        if (!review) return;

        $('#modalProductName').text(review.productName);
        $('#modalCustomer').text(review.userName || 'Guest');
        $('#modalRating').html(getStarRating(review.rating));
        $('#modalReviewText').text(review.comment);
        $('#modalDate').text(formatDate(review.createdAt));

        // Product Image w/ Fallback
        const img = document.getElementById('modalProductImg');
        const defaultImg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f0f0f0'/%3E%3Ctext x='50' y='50' font-family='Arial' font-size='14' fill='%23888' text-anchor='middle' dy='.3em'%3EProduct%3C/text%3E%3C/svg%3E";

        img.src = review.productImage ? review.productImage : defaultImg;
        img.onerror = function () { this.src = defaultImg; };

        // Avatar Update
        const initial = (review.userName || 'G')[0].toUpperCase();
        $('.modal-body .avatar-circle').text(initial);

        $('#modalApproveBtn').off('click').on('click', () => approveReview(id));
        $('#modalRejectBtn').off('click').on('click', () => rejectReview(id));

        const modalEl = document.getElementById('reviewDetailModal');
        if (modalEl) new bootstrap.Modal(modalEl).show();
    }

    // Approve
    window.approveReview = async function (id) {
        try {
            await $.ajax({
                url: `${API_URL}/approve/${id}`,
                method: 'PUT'
            });
            showToast('Review approved successfully', 'success');
            const modalEl = document.getElementById('reviewDetailModal');
            if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();

            // Force reload to sync
            loadReviews(false);
        } catch (error) {
            console.error('Approve error:', error);
            showToast('Error approving review', 'error');
        }
    }

    // Reject
    window.rejectReview = async function (id) {
        if (!confirm('Are you sure you want to reject and delete this review?')) return;

        try {
            await $.ajax({
                url: `${API_URL}/reject/${id}`,
                method: 'DELETE'
            });
            showToast('Review rejected successfully', 'success');
            const modalEl = document.getElementById('reviewDetailModal');
            if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();

            loadReviews(false);
        } catch (error) {
            console.error('Reject error:', error);
            showToast('Error rejecting review', 'error');
        }
    }

    // ================= HELPERS =================
    function getStarRating(rating) {
        const r = parseInt(rating || 0);
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= r) {
                stars += '<i class="bi bi-star-fill star-filled"></i>';
            } else {
                stars += '<i class="bi bi-star star-empty"></i>';
            }
        }
        return stars;
    }

    function formatDate(dateString) {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function showLoading(show) {
        const tbody = $('#reviewsTableBody');
        if (show && tbody.length) {
            tbody.html('<tr><td colspan="6" class="text-center py-5"><div class="spinner-border text-primary" role="status"></div></td></tr>');
        }
    }

    function showToast(message, type = 'info') {
        const toastContainer = $('.toast-container');
        if (toastContainer.length === 0) {
            $('body').append('<div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1055;"></div>');
        }

        const bgClass = type === 'success' ? 'bg-success' : type === 'error' ? 'bg-danger' : 'bg-primary';
        const icon = type === 'success' ? 'bi-check-circle' : type === 'error' ? 'bi-exclamation-circle' : 'bi-info-circle';

        const toastHtml = `
            <div class="toast align-items-center text-white ${bgClass} border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex align-items-center p-2">
                    <div class="toast-body fs-6 fw-bold">
                        <i class="bi ${icon} me-2"></i> ${escapeHtml(message)}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        const $toast = $(toastHtml);
        $('.toast-container').append($toast);
        const toast = new bootstrap.Toast($toast[0]);
        toast.show();
    }

    function escapeHtml(text) {
        if (!text) return '';
        return $('<div>').text(text).html();
    }
});
