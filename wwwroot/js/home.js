// ==========================================
// ADVANCED JQUERY HERO SLIDER & ANIMATIONS
// ==========================================

$(document).ready(function () {
    console.log('🚀 Advanced Hero Slider Initializing...');

    const $slider = $('.hero-slider');
    const $slides = $('.slide');
    const $dots = $('.dot');
    const totalSlides = $slides.length;
    let currentSlide = 0;
    let slideInterval;
    const SLIDE_DURATION = 5000; // 5 seconds per slide

    // 1. Initialize Backgrounds
    $slides.each(function (index) {
        const bg = $(this).data('bg');
        if (bg) {
            // Create independent background element for Ken Burns effect
            let $bg = $(this).find('.slide-bg');
            if ($bg.length === 0) {
                $bg = $('<div class="slide-bg"></div>').prependTo($(this));
            }
            $bg.css('background-image', `url('${bg}')`);
        }
    });

    // 2. Main Slide Function
    function goToSlide(index) {
        // Wrap around logic
        if (index >= totalSlides) index = 0;
        if (index < 0) index = totalSlides - 1;

        // Update State
        const $current = $slides.eq(currentSlide);
        const $next = $slides.eq(index);

        // Reset current
        $current.removeClass('active ken-burns');
        $dots.eq(currentSlide).removeClass('active');

        // Activate next
        $next.addClass('active');
        $dots.eq(index).addClass('active');

        // Trigger Ken Burns Effect (Wait small delay for smoothness)
        setTimeout(() => {
            $next.addClass('ken-burns');
        }, 50);

        // Update index
        currentSlide = index;
    }

    // 3. Auto Play Logic
    function startAutoPlay() {
        stopAutoPlay();
        slideInterval = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, SLIDE_DURATION);
    }

    function stopAutoPlay() {
        if (slideInterval) clearInterval(slideInterval);
    }

    // 4. Event Listeners
    $('.next-btn').click(function () {
        stopAutoPlay();
        goToSlide(currentSlide + 1);
        startAutoPlay();
    });

    $('.prev-btn').click(function () {
        stopAutoPlay();
        goToSlide(currentSlide - 1);
        startAutoPlay();
    });

    $dots.click(function () {
        stopAutoPlay();
        const idx = $(this).index();
        goToSlide(idx);
        startAutoPlay();
    });

    // 5. Mouse Parallax Effect Removed (as per request)

    // 6. Init
    goToSlide(0);
    startAutoPlay();

    // 7. Counter Animation with Scroll Trigger
    const initCounters = () => {
        $('.counter').each(function () {
            const $this = $(this);
            const target = parseInt($this.data('target'));
            if ($this.hasClass('counted')) return;

            $this.addClass('counted');
            $({ countNum: 0 }).animate(
                { countNum: target },
                {
                    duration: 2500,
                    easing: 'swing',
                    step: function () {
                        $this.text(Math.floor(this.countNum).toLocaleString());
                    },
                    complete: function () {
                        $this.text(target.toLocaleString());
                    }
                }
            );
        });
    };

    // Trigger counters when visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                initCounters();
            }
        });
    }, { threshold: 0.5 });

    const presenceSection = document.querySelector('.presence-section');
    if (presenceSection) {
        observer.observe(presenceSection);
    }

    // ==========================================
    // BOUTIQUE MODAL LOGIC (Preserved)
    // ==========================================
    setTimeout(function () {
        if (!sessionStorage.getItem('boutiqueWelcomeShown')) {
            $('#boutiqueWelcomeModal').removeClass('d-none');
            sessionStorage.setItem('boutiqueWelcomeShown', 'true');

            // Auto-close after 3 seconds as requested
            setTimeout(function () {
                if (typeof window.closeBoutiqueModal === 'function') {
                    window.closeBoutiqueModal();
                }
            }, 3000);
        }
    }, 1200);

    window.closeBoutiqueModal = function () {
        $('#boutiqueWelcomeModal').fadeOut(300, function () {
            $(this).addClass('d-none').show(); // Reset display but keep class
        });
    };
});
