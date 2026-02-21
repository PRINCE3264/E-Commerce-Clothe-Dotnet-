
// about.js - E-commerce About Page Interactivity

$(document).ready(function () {
    console.log('About page loaded - FashionVerse');

    // Initialize page
    initAboutPage();
});

function initAboutPage() {
    // 1. Counter Animation
    initCounters();

    // 2. Smooth Scrolling
    initSmoothScroll();

    // 3. Value Cards Hover Effects
    initValueCards();

    // 4. Team Cards Interaction
    initTeamCards();

    // 5. Newsletter Form
    initNewsletter();

    // 6. FAQ Accordion
    initFAQ();

    // 7. Scroll Animations
    initScrollAnimations();

    // 8. Impact Chart
    initImpactChart();

    // 9. Image Lazy Loading
    initLazyLoading();
}

// ===== COUNTER ANIMATION =====
function initCounters() {
    $('.counter').each(function () {
        $(this).prop('Counter', 0).animate({
            Counter: $(this).data('target')
        }, {
            duration: 2500,
            easing: 'swing',
            step: function (now) {
                $(this).text(Math.ceil(now).toLocaleString());
            }
        });
    });
}

// ===== SMOOTH SCROLLING =====
function initSmoothScroll() {
    $('a[href^="#"]').on('click', function (e) {
        e.preventDefault();

        var target = $(this).attr('href');
        if (target === '#') return;

        $('html, body').animate({
            scrollTop: $(target).offset().top - 80
        }, 800, 'swing');
    });
}

// ===== VALUE CARDS =====
function initValueCards() {
    $('.value-card').hover(
        function () {
            $(this).addClass('hover');
            $(this).find('.value-icon').css({
                'transform': 'scale(1.2) rotate(10deg)',
                'transition': 'all 0.5s ease'
            });
        },
        function () {
            $(this).removeClass('hover');
            $(this).find('.value-icon').css({
                'transform': 'scale(1) rotate(0deg)'
            });
        }
    );
}

// ===== TEAM CARDS =====
function initTeamCards() {
    $('.team-card').click(function () {
        var $card = $(this);
        var name = $card.find('h4').text();
        var role = $card.find('.role').text();

        // Toggle active state
        $('.team-card').removeClass('active');
        $card.addClass('active');

        // Show modal or tooltip
        showTeamModal({
            name: name,
            role: role,
            bio: $card.data('bio') || 'Passionate about sustainable fashion and ethical production.'
        });
    });
}

function showTeamModal(member) {
    var modalHTML = `
        <div class="team-modal" id="teamModal">
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="close-modal">&times;</button>
                <div class="modal-body">
                    <h3>${member.name}</h3>
                    <p class="role">${member.role}</p>
                    <p>${member.bio}</p>
                </div>
            </div>
        </div>
    `;

    // Remove existing modal
    $('#teamModal').remove();

    // Add new modal
    $('body').append(modalHTML);

    // Show modal with animation
    setTimeout(() => {
        $('#teamModal').addClass('show');
    }, 10);

    // Close modal events
    $('.close-modal, .modal-overlay').click(function () {
        $('#teamModal').removeClass('show');
        setTimeout(() => {
            $('#teamModal').remove();
        }, 300);
    });
}

// ===== NEWSLETTER FORM =====
function initNewsletter() {
    $('#subscribeBtn').click(function (e) {
        e.preventDefault();

        var $btn = $(this);
        var email = $('#newsletterEmail').val();

        if (!validateEmail(email)) {
            showNotification('Please enter a valid email address.', 'error');
            return;
        }

        // Disable button during submission
        $btn.prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Subscribing...');

        // Simulate API call
        setTimeout(() => {
            $.ajax({
                url: '/api/newsletter/subscribe',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ email: email }),
                success: function (response) {
                    showNotification('Successfully subscribed! Check your email for confirmation.', 'success');
                    $btn.html('<i class="fas fa-check"></i> Subscribed!');
                    $btn.removeClass('btn-light').addClass('btn-success');
                    $('#newsletterEmail').val('').prop('disabled', true);

                    // Track in analytics
                    if (typeof gtag !== 'undefined') {
                        gtag('event', 'subscribe', {
                            'event_category': 'engagement',
                            'event_label': 'newsletter'
                        });
                    }
                },
                error: function () {
                    showNotification('Subscription failed. Please try again.', 'error');
                    $btn.prop('disabled', false).html('Subscribe <i class="fas fa-paper-plane ms-2"></i>');
                }
            });
        }, 1000);
    });
}

// ===== FAQ ACCORDION =====
function initFAQ() {
    $('.faq-question').click(function () {
        var $faqItem = $(this).closest('.faq-item');

        // Close all other items
        $('.faq-item').not($faqItem).removeClass('active');

        // Toggle current item
        $faqItem.toggleClass('active');

        // Smooth height transition
        if ($faqItem.hasClass('active')) {
            var answerHeight = $faqItem.find('.faq-answer').prop('scrollHeight');
            $faqItem.find('.faq-answer').css('max-height', answerHeight + 'px');
        } else {
            $faqItem.find('.faq-answer').css('max-height', '0');
        }
    });
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    // Animate elements on scroll
    $(window).scroll(function () {
        $('.fade-in').each(function () {
            var elementTop = $(this).offset().top;
            var elementBottom = elementTop + $(this).outerHeight();
            var viewportTop = $(window).scrollTop();
            var viewportBottom = viewportTop + $(window).height();

            if (elementBottom > viewportTop && elementTop < viewportBottom) {
                $(this).addClass('visible');
            }
        });

        // Parallax effect for hero
        var scrolled = $(window).scrollTop();
        $('.about-hero').css('background-position', 'center ' + (scrolled * 0.5) + 'px');
    });

    // Trigger initial check
    $(window).trigger('scroll');
}

// ===== IMPACT CHART =====
function initImpactChart() {
    var ctx = document.getElementById('impactChart');
    if (!ctx) return;

    // Destroy existing chart
    if (window.impactChart instanceof Chart) {
        window.impactChart.destroy();
    }

    window.impactChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Water Saved', 'CO₂ Reduced', 'Waste Diverted', 'Plastic Eliminated'],
            datasets: [{
                data: [40, 25, 20, 15],
                backgroundColor: [
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(33, 150, 243, 0.8)',
                    'rgba(255, 152, 0, 0.8)',
                    'rgba(156, 39, 176, 0.8)'
                ],
                borderColor: [
                    'rgba(76, 175, 80, 1)',
                    'rgba(33, 150, 243, 1)',
                    'rgba(255, 152, 0, 1)',
                    'rgba(156, 39, 176, 1)'
                ],
                borderWidth: 2,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: 'white',
                        font: {
                            size: 14,
                            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                        },
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    titleFont: {
                        size: 14
                    },
                    bodyFont: {
                        size: 14
                    },
                    callbacks: {
                        label: function (context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// ===== LAZY LOADING =====
function initLazyLoading() {
    $('img[data-src]').each(function () {
        var $img = $(this);
        $img.attr('src', $img.data('src'));
        $img.on('load', function () {
            $img.addClass('loaded');
        });
    });
}

// ===== UTILITY FUNCTIONS =====
function validateEmail(email) {
    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showNotification(message, type) {
    // Remove existing notifications
    $('.notification').remove();

    var notificationClass = type === 'success' ? 'notification-success' : 'notification-error';
    var icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';

    var notificationHTML = `
        <div class="notification ${notificationClass}">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        </div>
    `;

    $('body').append(notificationHTML);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        $('.notification').addClass('fade-out');
        setTimeout(() => {
            $('.notification').remove();
        }, 300);
    }, 5000);

    // Close button
    $('.close-notification').click(function () {
        $(this).closest('.notification').remove();
    });
}

// ===== ADDITIONAL STYLES =====
function injectAdditionalStyles() {
    var styles = `
        <style>
            /* Modal Styles */
            .team-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .team-modal.show {
                opacity: 1;
                visibility: visible;
            }
            
            .modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.7);
                backdrop-filter: blur(5px);
            }
            
            .modal-content {
                position: relative;
                background: white;
                border-radius: 12px;
                padding: 40px;
                max-width: 500px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                transform: translateY(20px);
                transition: transform 0.3s ease;
            }
            
            .team-modal.show .modal-content {
                transform: translateY(0);
            }
            
            .close-modal {
                position: absolute;
                top: 20px;
                right: 20px;
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: #666;
            }
            
            /* Notification Styles */
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 10000;
                animation: slideIn 0.3s ease;
            }
            
            .notification-success {
                border-left: 4px solid #4CAF50;
            }
            
            .notification-error {
                border-left: 4px solid #f44336;
            }
            
            .close-notification {
                background: none;
                border: none;
                font-size: 18px;
                cursor: pointer;
                color: #666;
                margin-left: 10px;
            }
            
            .fade-out {
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            /* Loading animation for images */
            img[data-src] {
                opacity: 0;
                transition: opacity 0.5s ease;
            }
            
            img.loaded {
                opacity: 1;
            }
        </style>
    `;

    $('head').append(styles);
}

// Inject styles when page loads
$(window).on('load', function () {
    injectAdditionalStyles();
    // Force chart resize
    if (window.impactChart) {
        setTimeout(() => {
            window.impactChart.resize();
        }, 100);
    }
});




$(document).ready(function () {

    /* Smooth Scroll */
    $(".scroll-link").on("click", function (e) {
        e.preventDefault();
        const target = $($(this).attr("href"));
        $("html, body").animate({
            scrollTop: target.offset().top - 80
        }, 800);
    });

    /* Counter Animation */
    $(".counter").each(function () {
        const $this = $(this);
        const target = parseInt($this.data("target"));

        $({ countNum: 0 }).animate(
            { countNum: target },
            {
                duration: 2000,
                easing: "swing",
                step: function () {
                    $this.text(Math.floor(this.countNum));
                },
                complete: function () {
                    $this.text(this.countNum);
                }
            }
        );
    });

    /* Hover Glow Effect */
    $(".value-card, .team-card").hover(
        function () {
            $(this).css("box-shadow", "0 25px 60px rgba(102,126,234,.35)");
        },
        function () {
            $(this).css("box-shadow", "");
        }
    );

});






$(document).ready(function () {

    /* Smooth scroll */
    $(".scroll-link").on("click", function (e) {
        e.preventDefault();
        const target = $($(this).attr("href"));
        $("html, body").animate({
            scrollTop: target.offset().top - 80
        }, 800);
    });

    /* Counter animation */
    const counters = $(".counter");
    let counterStarted = false;

    $(window).on("scroll", function () {
        const offsetTop = $("#our-story").offset().top - window.innerHeight;

        if (!counterStarted && $(window).scrollTop() > offsetTop) {
            counters.each(function () {
                const $this = $(this);
                const target = +$this.data("target");
                let count = 0;
                const speed = target / 100;

                const updateCounter = () => {
                    count += speed;
                    if (count < target) {
                        $this.text(Math.ceil(count));
                        requestAnimationFrame(updateCounter);
                    } else {
                        $this.text(target);
                    }
                };

                updateCounter();
            });

            counterStarted = true;
        }
    });

});

