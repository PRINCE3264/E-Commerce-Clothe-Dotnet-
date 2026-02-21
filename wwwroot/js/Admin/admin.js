$(document).ready(function () {
    "use strict";

    const $sidebar = $('#sidebar');
    const $toggleBtn = $('#toggleSidebar');
    const $toggleBtnMobile = $('#toggleSidebarMobile');
    const $overlay = $('.sidebar-overlay');

    // ==========================================
    // GLOBAL AUTH CONFIGURATION
    // ==========================================
    const token = localStorage.getItem('token');
    if (token) {
        $.ajaxSetup({
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        console.log("Admin Auth Token Injected");
    } else {
        console.warn("No Auth Token Found - API calls may fail");
    }

    $(document).ajaxError(function (event, jqxhr, settings, thrownError) {
        if (jqxhr.status === 401) {
            console.error("Session Expired or Unauthorized");
            // Optional: Auto-redirect to login
            // window.location.href = '/Account/Login'; 
        }
    });

    // ==========================================
    // Sidebar Toggle Logic
    // ==========================================
    function toggleSidebar() {
        if ($(window).width() >= 992) {
            $sidebar.toggleClass('collapsed');
            localStorage.setItem('admin_sidebar_collapsed', $sidebar.hasClass('collapsed'));
        } else {
            $sidebar.toggleClass('mobile-open');
            $overlay.toggleClass('active');
        }
    }

    $toggleBtn.on('click', function (e) {
        e.stopPropagation();
        toggleSidebar();
    });

    if ($toggleBtnMobile.length) {
        $toggleBtnMobile.on('click', function () {
            $sidebar.removeClass('mobile-open');
            $overlay.removeClass('active');
        });
    }

    $overlay.on('click', function () {
        $sidebar.removeClass('mobile-open');
        $overlay.removeClass('active');
    });

    // ==========================================
    // Path Highlighting
    // ==========================================
    function highlightActiveLink() {
        const currentPath = window.location.pathname.toLowerCase();
        $('.nav-link').removeClass('active');

        // Sort links by href length descending so deeper paths are checked first
        // This helps but we also need strict matching
        const links = $('.nav-link').toArray();

        $(links).each(function () {
            const $link = $(this);
            const href = $link.attr('href');

            if (href) {
                const lowerHref = href.toLowerCase();

                // 1. Exact match
                if (currentPath === lowerHref) {
                    $link.addClass('active');
                }
                // 2. Sub-path match with boundary check
                // ensuring /admin/blog matches /admin/blog/create 
                // BUT /admin/blog does NOT match /admin/blogreview
                else if (lowerHref !== '/admin' && lowerHref !== '/admin/' && currentPath.startsWith(lowerHref)) {
                    const charAfter = currentPath.charAt(lowerHref.length);
                    if (charAfter === '' || charAfter === '/' || charAfter === '?') {
                        $link.addClass('active');
                    }
                }
            }
        });
    }

    highlightActiveLink();

    // ==========================================
    // Persistence
    // ==========================================
    if ($(window).width() >= 992) {
        const isCollapsed = localStorage.getItem('admin_sidebar_collapsed') === 'true';
        if (isCollapsed) {
            $sidebar.addClass('collapsed');
        }
    }

    // ==========================================
    // Responsive Adjustments
    // ==========================================
    $(window).on('resize', function () {
        if ($(window).width() >= 992) {
            $sidebar.removeClass('mobile-open');
            $overlay.removeClass('active');
        }
    });

    // Tooltip initialization
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
});

// ==========================================
// UTILITIES & AUTH
// ==========================================
const AdminUtils = {
    authHeaders: function () {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    },

    formatDate: function (dateString) {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }
};
