
//// ====================
//// CONTACT PAGE JAVASCRIPT
//// ====================

//$(document).ready(function () {
//    console.log('Contact Page Initialized');

//    // Initialize Google Maps
//    initMap();

//    // Initialize form functionality
//    initializeForm();

//    // Initialize live chat
//    initializeLiveChat();

//    // Update business hours for today
//    highlightTodayInHours();

//    // Initialize character counter
//    initializeCharCounter();
//});

//// ====================
//// GOOGLE MAPS
//// ====================
//function initMap() {
//    // Default coordinates (New York)
//    const defaultLocation = { lat: 40.7128, lng: -74.0060 };

//    // Try to get user's location
//    if (navigator.geolocation) {
//        navigator.geolocation.getCurrentPosition(
//            function (position) {
//                const userLocation = {
//                    lat: position.coords.latitude,
//                    lng: position.coords.longitude
//                };
//                createMap(userLocation);
//            },
//            function (error) {
//                console.warn('Geolocation failed:', error);
//                createMap(defaultLocation);
//            }
//        );
//    } else {
//        createMap(defaultLocation);
//    }
//}

//function createMap(centerLocation) {
//    const map = new google.maps.Map(document.getElementById('map'), {
//        zoom: 15,
//        center: centerLocation,
//        mapTypeControl: true,
//        streetViewControl: true,
//        fullscreenControl: true,
//        zoomControl: true,
//        styles: [
//            {
//                "featureType": "all",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#f5f5f5" }]
//            },
//            {
//                "featureType": "all",
//                "elementType": "labels.text.fill",
//                "stylers": [{ "gamma": 0.01 }, { "lightness": 20 }]
//            },
//            {
//                "featureType": "all",
//                "elementType": "labels.text.stroke",
//                "stylers": [{ "visibility": "off" }]
//            },
//            {
//                "featureType": "all",
//                "elementType": "labels.icon",
//                "stylers": [{ "visibility": "off" }]
//            },
//            {
//                "featureType": "administrative",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#fefefe" }]
//            },
//            {
//                "featureType": "landscape",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#f5f5f5" }]
//            },
//            {
//                "featureType": "poi",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#f5f5f5" }]
//            },
//            {
//                "featureType": "poi.park",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#e0f0e0" }]
//            },
//            {
//                "featureType": "road",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#ffffff" }]
//            },
//            {
//                "featureType": "road.highway",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#dadada" }]
//            },
//            {
//                "featureType": "road.arterial",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#ffffff" }]
//            },
//            {
//                "featureType": "road.local",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#ffffff" }]
//            },
//            {
//                "featureType": "transit",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#f5f5f5" }]
//            },
//            {
//                "featureType": "water",
//                "elementType": "geometry",
//                "stylers": [{ "color": "#d0e8ff" }]
//            }
//        ]
//    });

//    // Add marker for store location
//    const storeLocation = { lat: 40.7128, lng: -74.0060 };
//    const marker = new google.maps.Marker({
//        position: storeLocation,
//        map: map,
//        title: 'ClothShop Store',
//        icon: {
//            url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
//            scaledSize: new google.maps.Size(40, 40)
//        },
//        animation: google.maps.Animation.DROP
//    });

//    // Add info window
//    const infoWindow = new google.maps.InfoWindow({
//        content: `
//            <div style="padding: 10px;">
//                <h3 style="margin: 0 0 10px 0; color: #ff6b6b;">ClothShop Store</h3>
//                <p style="margin: 0 0 5px 0;"><strong>Address:</strong> 123 Fashion Street, New York, NY 10001</p>
//                <p style="margin: 0 0 5px 0;"><strong>Hours:</strong> Mon-Fri 9AM-8PM, Sat 10AM-7PM, Sun 11AM-5PM</p>
//                <a href="https://maps.google.com/?q=123+Fashion+Street,+New+York,+NY+10001"
//                   target="_blank" style="color: #ff6b6b; text-decoration: none;">
//                    <i class="fas fa-directions"></i> Get Directions
//                </a>
//            </div>
//        `
//    });

//    marker.addListener('click', function () {
//        infoWindow.open(map, marker);
//    });

//    // Auto open info window
//    setTimeout(() => {
//        infoWindow.open(map, marker);
//    }, 1000);

//    // Add click listener to "Get Directions" link in sidebar
//    $('.contact-link[href="#map"]').click(function (e) {
//        e.preventDefault();
//        map.setZoom(17);
//        map.panTo(storeLocation);
//        infoWindow.open(map, marker);

//        // Scroll to map
//        $('html, body').animate({
//            scrollTop: $('#mapSection').offset().top - 100
//        }, 500);
//    });
//}

//// ====================
//// FORM FUNCTIONALITY
//// ====================
//function initializeForm() {
//    const form = $('#contactForm');
//    const submitBtn = $('#submitBtn');

//    form.on('submit', function (e) {
//        if (!validateForm()) {
//            e.preventDefault();
//            return false;
//        }

//        // Show loading state
//        submitBtn.addClass('loading').prop('disabled', true);
//        submitBtn.html('<i class="fas fa-spinner fa-spin me-2"></i> Sending...');

//        // Simulate sending delay
//        setTimeout(() => {
//            // In real app, this would be handled by the form submission
//            showToast('Your message has been sent successfully!', 'success');
//        }, 1500);
//    });

//    // Auto-fill demo data for testing
//    initializeDemoData();
//}

//function validateForm() {
//    let isValid = true;

//    // Clear previous errors
//    $('.is-invalid').removeClass('is-invalid');
//    $('.invalid-feedback').remove();

//    // Check required fields
//    $('#Name, #Email, #Subject, #Message').each(function () {
//        if (!$(this).val().trim()) {
//            markFieldAsInvalid($(this), 'This field is required');
//            isValid = false;
//        }
//    });

//    // Validate email format
//    const email = $('#Email').val();
//    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//    if (email && !emailRegex.test(email)) {
//        markFieldAsInvalid($('#Email'), 'Please enter a valid email address');
//        isValid = false;
//    }

//    // Check privacy policy
//    if (!$('#privacyPolicy').is(':checked')) {
//        $('#privacyPolicy').addClass('is-invalid');
//        $('<div class="invalid-feedback d-block">You must agree to the privacy policy</div>')
//            .insertAfter($('#privacyPolicy').parent());
//        isValid = false;
//    }

//    if (!isValid) {
//        showToast('Please fill in all required fields correctly', 'error');
//        $('html, body').animate({
//            scrollTop: $('.is-invalid').first().offset().top - 100
//        }, 500);
//    }

//    return isValid;
//}

//function markFieldAsInvalid(field, message) {
//    field.addClass('is-invalid');
//    field.after(`<div class="invalid-feedback">${message}</div>`);
//}

//function initializeDemoData() {
//    // Add demo data button for testing
//    if (window.location.href.includes('localhost') || window.location.href.includes('127.0.0.1')) {
//        const demoBtn = $(`
//            <button type="button" id="demoDataBtn" class="btn btn-outline-secondary btn-sm mb-3">
//                <i class="fas fa-magic me-2"></i>Fill Demo Data
//            </button>
//        `);

//        $('.contact-form').prepend(demoBtn);

//        $('#demoDataBtn').click(function () {
//            $('#Name').val('John Doe');
//            $('#Email').val('john.doe@example.com');
//            $('#Phone').val('+1 (555) 123-4567');
//            $('#Subject').val('General Inquiry');
//            $('#Message').val('Hello, I would like to know more about your summer collection. When will it be available online? Also, do you offer international shipping?');
//            $('#PreferredMethod').val('Email');
//            $('#SubscribeToNewsletter').prop('checked', true);
//            $('#privacyPolicy').prop('checked', true);

//            showToast('Demo data filled!', 'info');
//        });
//    }
//}

//// ====================
//// CHARACTER COUNTER
//// ====================
//function initializeCharCounter() {
//    const textarea = $('#Message');
//    const counter = $('#charCount');

//    if (textarea.length && counter.length) {
//        textarea.on('input', function () {
//            const length = $(this).val().length;
//            const maxLength = 5000;
//            counter.text(`${length}/${maxLength} characters`);

//            if (length > maxLength * 0.9) {
//                counter.addClass('text-warning');
//            } else {
//                counter.removeClass('text-warning');
//            }

//            if (length > maxLength) {
//                counter.addClass('text-danger');
//            } else {
//                counter.removeClass('text-danger');
//            }
//        });

//        // Trigger initial count
//        textarea.trigger('input');
//    }
//}

//// ====================
//// BUSINESS HOURS
//// ====================
//function highlightTodayInHours() {
//    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
//    const today = new Date().getDay();
//    const todayName = days[today];

//    $('#hoursList li').each(function () {
//        const dayText = $(this).find('.day').text();
//        if (dayText.includes(todayName)) {
//            $(this).addClass('today');

//            // Update text to show "Today"
//            const daySpan = $(this).find('.day');
//            const dayText = daySpan.text().replace(todayName, `Today (${todayName})`);
//            daySpan.text(dayText);
//        }
//    });
//}

//// ====================
//// LIVE CHAT
//// ====================
//function initializeLiveChat() {
//    const chatToggle = $('#chatToggle');
//    const chatWindow = $('#chatWindow');
//    const chatClose = $('#chatClose');
//    const chatInput = $('#chatInput');
//    const chatSend = $('#chatSend');
//    const chatBody = $('.chat-body');

//    // Toggle chat window
//    chatToggle.click(function () {
//        chatWindow.toggleClass('open');
//        if (chatWindow.hasClass('open')) {
//            chatInput.focus();
//        }
//    });

//    // Close chat
//    chatClose.click(function () {
//        chatWindow.removeClass('open');
//    });

//    // Send message
//    function sendMessage() {
//        const message = chatInput.val().trim();
//        if (!message) return;

//        // Add user message
//        addChatMessage(message, 'user');

//        // Clear input
//        chatInput.val('');

//        // Simulate bot response after delay
//        setTimeout(() => {
//            const responses = [
//                "Thanks for your message! Our support team is reviewing it and will get back to you shortly.",
//                "I understand your concern. Let me check that for you.",
//                "Great question! Let me connect you with the right department.",
//                "We're here to help! Could you provide more details so I can assist you better?",
//                "Thank you for reaching out. One of our agents will respond within a few minutes."
//            ];

//            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
//            addChatMessage(randomResponse, 'bot');
//        }, 1000);
//    }

//    // Send on button click
//    chatSend.click(sendMessage);

//    // Send on Enter key
//    chatInput.keypress(function (e) {
//        if (e.which === 13) {
//            sendMessage();
//            return false;
//        }
//    });

//    function addChatMessage(message, sender) {
//        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
//        const avatar = sender === 'user' ? 'JD' : 'CS';

//        const messageHtml = `
//            <div class="chat-message ${sender}">
//                <div class="avatar">${avatar}</div>
//                <div class="message-content">
//                    <p>${message}</p>
//                    <span class="timestamp">${timestamp}</span>
//                </div>
//            </div>
//        `;

//        chatBody.append(messageHtml);
//        chatBody.scrollTop(chatBody[0].scrollHeight);
//    }

//    // Auto-open chat on page load after delay
//    setTimeout(() => {
//        if (!chatWindow.hasClass('open')) {
//            chatToggle.addClass('pulse');
//            setTimeout(() => chatToggle.removeClass('pulse'), 2000);
//        }
//    }, 5000);
//}

//// ====================
//// TOAST NOTIFICATIONS
//// ====================
//function showToast(message, type = 'info') {
//    // Remove existing toasts
//    $('.contact-toast').remove();

//    const icons = {
//        success: 'check-circle',
//        error: 'exclamation-circle',
//        warning: 'exclamation-triangle',
//        info: 'info-circle'
//    };

//    const colors = {
//        success: '#2ed573',
//        error: '#ff4757',
//        warning: '#ffa502',
//        info: '#3742fa'
//    };

//    const toast = $(`
//        <div class="contact-toast">
//            <i class="fas fa-${icons[type]}" style="color: ${colors[type]}"></i>
//            <div class="toast-content">
//                <p>${message}</p>
//            </div>
//            <button class="toast-close">
//                <i class="fas fa-times"></i>
//            </button>
//        </div>
//    `);

//    $('body').append(toast);

//    // Show with animation
//    setTimeout(() => {
//        toast.addClass('show');
//    }, 10);

//    // Auto dismiss after 5 seconds
//    const dismissTimer = setTimeout(() => {
//        dismissToast(toast);
//    }, 5000);

//    // Close button
//    toast.find('.toast-close').click(function () {
//        clearTimeout(dismissTimer);
//        dismissToast(toast);
//    });
//}

//function dismissToast(toast) {
//    toast.removeClass('show');
//    setTimeout(() => {
//        toast.remove();
//    }, 300);
//}

//// ====================
//// ADDITIONAL STYLES
//// ====================
//function addContactStyles() {
//    const styles = `
//        .contact-toast {
//            position: fixed;
//            bottom: 30px;
//            right: 30px;
//            background: white;
//            padding: 20px;
//            border-radius: 12px;
//            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
//            display: flex;
//            align-items: center;
//            gap: 15px;
//            z-index: 1000;
//            transform: translateX(400px);
//            transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
//            max-width: 350px;
//            border-left: 4px solid var(--primary-color);
//        }

//        .contact-toast.show {
//            transform: translateX(0);
//        }

//        .contact-toast i {
//            font-size: 1.5rem;
//        }

//        .toast-content p {
//            margin: 0;
//            color: var(--dark-color);
//        }

//        .toast-close {
//            background: none;
//            border: none;
//            color: var(--gray-color);
//            cursor: pointer;
//            padding: 5px;
//            margin-left: auto;
//        }

//        .toast-close:hover {
//            color: var(--dark-color);
//        }

//        .is-invalid {
//            border-color: #ff4757 !important;
//            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' width='12' height='12' fill='none' stroke='%23ff4757'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath stroke-linejoin='round' d='M5.8 3.6h.4L6 6.5z'/%3e%3ccircle cx='6' cy='8.2' r='.6' fill='%23ff4757' stroke='none'/%3e%3c/svg%3e");
//            background-repeat: no-repeat;
//            background-position: right calc(0.375em + 0.1875rem) center;
//            background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
//        }

//        .invalid-feedback {
//            display: block;
//            color: #ff4757;
//            font-size: 0.85rem;
//            margin-top: 5px;
//        }

//        @keyframes pulse {
//            0% { transform: scale(1); }
//            50% { transform: scale(1.1); }
//            100% { transform: scale(1); }
//        }

//        .pulse {
//            animation: pulse 1s infinite;
//        }
//    `;

//    const styleSheet = document.createElement('style');
//    styleSheet.textContent = styles;
//    document.head.appendChild(styleSheet);
//}

//// Initialize additional styles
//addContactStyles();



// ====================
// CONTACT PAGE JAVASCRIPT (AJAX Version)
// ====================

$(document).ready(function () {
    console.log('Contact Page Initialized (AJAX)');

    // Initialize form functionality
    initializeForm();

    // Initialize live chat
    initializeLiveChat();

    // Update business hours for today
    highlightTodayInHours();

    // Initialize character counter
    initializeCharCounter();
});

// ====================
// FORM FUNCTIONALITY (AJAX)
// ====================
function initializeForm() {
    // Form validation on input
    $('#contactForm input, #contactForm select, #contactForm textarea').on('input change', function () {
        validateField($(this));
    });

    // Initialize demo data button for testing
    initializeDemoData();
}

function validateField(field) {
    const value = field.val().trim();
    const fieldId = field.attr('id');

    field.removeClass('is-invalid');
    field.siblings('.invalid-feedback').hide();

    if (field.prop('required') && !value) {
        markFieldAsInvalid(field, 'This field is required');
        return false;
    }

    if (fieldId === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            markFieldAsInvalid(field, 'Please enter a valid email address');
            return false;
        }
    }

    if (fieldId === 'phone' && value) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
            markFieldAsInvalid(field, 'Please enter a valid phone number');
            return false;
        }
    }

    return true;
}

function markFieldAsInvalid(field, message) {
    field.addClass('is-invalid');
    const feedback = field.siblings('.invalid-feedback');
    if (feedback.length) {
        feedback.text(message).show();
    }
}

function submitContactForm(event) {
    event.preventDefault();

    // Hide previous errors
    $('#formErrors').hide();

    // Validate all fields
    let isValid = true;
    $('#contactForm [required]').each(function () {
        if (!validateField($(this))) {
            isValid = false;
        }
    });

    if (!isValid) {
        Swal.fire({
            title: 'Incomplete Form',
            text: 'Please fill in all required fields correctly',
            icon: 'warning',
            confirmButtonColor: '#ff6b6b'
        });
        return false;
    }

    // Get form data
    const formData = {
        name: $('#name').val().trim(),
        email: $('#email').val().trim(),
        phone: $('#phone').val().trim(),
        subject: $('#subject').val(),
        message: $('#message').val().trim(),
        preferredMethod: $('#preferredMethod').val(),
        subscribeToNewsletter: $('#subscribeToNewsletter').is(':checked')
    };

    // Show loading state
    const submitBtn = $('#submitBtn');
    const originalText = submitBtn.html();
    submitBtn.html('<i class="fas fa-spinner fa-spin me-2"></i> Sending...');
    submitBtn.prop('disabled', true);

    // Send AJAX request
    $.ajax({
        url: '/api/contact',
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(formData),
        success: function (response) {
            // Show premium success message
            Swal.fire({
                title: 'Message Sent!',
                text: 'Thank you for contacting ClothShop. We will get back to you within 24 hours.',
                icon: 'success',
                confirmButtonColor: '#ff6b6b',
                background: '#fff',
                customClass: {
                    title: 'fw-bold',
                    popup: 'rounded-4 shadow'
                }
            });

            // Reset form
            $('#contactForm')[0].reset();
            $('#charCount').text('0/5000 characters').removeClass('text-warning text-danger');

            // Remove validation classes
            $('.is-invalid').removeClass('is-invalid');
            $('.invalid-feedback').hide();
        },
        error: function (xhr) {
            if (xhr.status === 422) {
                // Validation errors
                const errors = xhr.responseJSON.errors;
                let errorHtml = '<ul class="text-start mb-0">';
                for (const field in errors) {
                    errorHtml += `<li>${errors[field][0]}</li>`;
                }
                errorHtml += '</ul>';

                Swal.fire({
                    title: 'Check your form',
                    html: errorHtml,
                    icon: 'warning',
                    confirmButtonColor: '#ff6b6b'
                });
            } else {
                Swal.fire({
                    title: 'Oops...',
                    text: 'An error occurred while sending your message. Please try again.',
                    icon: 'error',
                    confirmButtonColor: '#ff6b6b'
                });
            }
        },
        complete: function () {
            // Reset button
            submitBtn.html(originalText);
            submitBtn.prop('disabled', false);
        }
    });

    return false;
}

function initializeDemoData() {
    // Add demo data button for testing (only in development)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        const demoBtn = $(`
            <button type="button" id="demoDataBtn" class="btn btn-outline-secondary btn-sm mb-3">
                <i class="fas fa-magic me-2"></i>Fill Demo Data
            </button>
        `);

        $('#contactForm').prepend(demoBtn);

        $('#demoDataBtn').click(function () {
            $('#name').val('John Doe');
            $('#email').val('john.doe@example.com');
            $('#phone').val('+1 (555) 123-4567');
            $('#subject').val('General Inquiry');
            $('#message').val('Hello, I would like to know more about your summer collection. When will it be available online? Also, do you offer international shipping?');
            $('#preferredMethod').val('Email');
            $('#subscribeToNewsletter').prop('checked', true);
            $('#privacyPolicy').prop('checked', true);

            // Trigger validation
            $('#contactForm input, #contactForm select, #contactForm textarea').trigger('input');

            showAlert('Demo data filled!', 'info');
        });
    }
}

// ====================
// CHARACTER COUNTER
// ====================
function initializeCharCounter() {
    const textarea = $('#message');
    const counter = $('#charCount');

    if (textarea.length && counter.length) {
        textarea.on('input', function () {
            const length = $(this).val().length;
            const maxLength = 5000;
            counter.text(`${length}/${maxLength} characters`);

            if (length > maxLength * 0.9) {
                counter.addClass('text-warning');
            } else {
                counter.removeClass('text-warning');
            }

            if (length > maxLength) {
                counter.addClass('text-danger');
            } else {
                counter.removeClass('text-danger');
            }
        });

        // Trigger initial count
        textarea.trigger('input');
    }
}

// ====================
// BUSINESS HOURS
// ====================
function highlightTodayInHours() {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = new Date().getDay();
    const todayName = days[today];

    $('#hoursList li').each(function () {
        const dayText = $(this).find('.day').text();
        if (dayText.includes(todayName)) {
            $(this).addClass('today');

            // Update text to show "Today"
            const daySpan = $(this).find('.day');
            const dayText = daySpan.text().replace(todayName, `Today (${todayName})`);
            daySpan.text(dayText);
        }
    });
}

// ====================
// ALERT FUNCTIONS
// ====================
function showAlert(message, type = 'info') {
    const alertDiv = $('#contactAlert');
    const messageSpan = $('#alertMessage');
    const icon = alertDiv.find('i');

    // Set alert type
    alertDiv.removeClass('alert-success alert-danger alert-warning alert-info');
    alertDiv.addClass(`alert-${type}`);

    // Set icon based on type
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };

    icon.removeClass().addClass(`fas fa-${icons[type]} me-2`);

    // Set message
    messageSpan.text(message);

    // Show alert with animation
    alertDiv.slideDown();

    // Auto hide after 5 seconds (except for errors)
    if (type !== 'error') {
        setTimeout(() => {
            hideAlert();
        }, 5000);
    }
}

function hideAlert() {
    $('#contactAlert').slideUp();
}

// ====================
// LIVE CHAT
// ====================
function initializeLiveChat() {
    const chatToggle = $('#chatToggle');
    const chatWindow = $('#chatWindow');
    const chatClose = $('#chatClose');
    const chatInput = $('#chatInput');
    const chatSend = $('#chatSend');
    const chatBody = $('.chat-body');

    // Toggle chat window
    chatToggle.click(function () {
        chatWindow.toggleClass('open');
        if (chatWindow.hasClass('open')) {
            chatInput.focus();
        }
    });

    // Close chat
    chatClose.click(function () {
        chatWindow.removeClass('open');
    });

    // Send message
    function sendMessage() {
        const message = chatInput.val().trim();
        if (!message) return;

        // Add user message
        addChatMessage(message, 'user');

        // Clear input
        chatInput.val('');

        // Simulate bot response after delay
        setTimeout(() => {
            const responses = [
                "Thanks for your message! Our support team is reviewing it and will get back to you shortly.",
                "I understand your concern. Let me check that for you.",
                "Great question! Let me connect you with the right department.",
                "We're here to help! Could you provide more details so I can assist you better?",
                "Thank you for reaching out. One of our agents will respond within a few minutes."
            ];

            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addChatMessage(randomResponse, 'bot');
        }, 1000);
    }

    // Send on button click
    chatSend.click(sendMessage);

    // Send on Enter key
    chatInput.keypress(function (e) {
        if (e.which === 13) {
            sendMessage();
            return false;
        }
    });

    function addChatMessage(message, sender) {
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const avatar = sender === 'user' ? 'You' : 'CS';

        const messageHtml = `
            <div class="chat-message ${sender}">
                <div class="avatar">${avatar}</div>
                <div class="message-content">
                    <p>${message}</p>
                    <span class="timestamp">${timestamp}</span>
                </div>
            </div>
        `;

        chatBody.append(messageHtml);
        chatBody.scrollTop(chatBody[0].scrollHeight);
    }

    // Auto-open chat on page load after delay
    setTimeout(() => {
        if (!chatWindow.hasClass('open')) {
            chatToggle.addClass('pulse');
            setTimeout(() => chatToggle.removeClass('pulse'), 2000);
        }
    }, 5000);
}

// ====================
// ADDITIONAL STYLES
// ====================
function addContactStyles() {
    const styles = `
        .invalid-feedback {
            display: none;
            color: #ff4757;
            font-size: 0.85rem;
            margin-top: 5px;
        }
        
        .is-invalid {
            border-color: #ff4757 !important;
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' width='12' height='12' fill='none' stroke='%23ff4757'%3e%3ccircle cx='6' cy='6' r='4.5'/%3e%3cpath stroke-linejoin='round' d='M5.8 3.6h.4L6 6.5z'/%3e%3ccircle cx='6' cy='8.2' r='.6' fill='%23ff4757' stroke='none'/%3e%3c/svg%3e");
            background-repeat: no-repeat;
            background-position: right calc(0.375em + 0.1875rem) center;
            background-size: calc(0.75em + 0.375rem) calc(0.75em + 0.375rem);
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        
        .pulse {
            animation: pulse 1s infinite;
        }
        
        /* Quick action cards */
        .quick-action-card {
            display: block;
            text-align: center;
            padding: 25px 15px;
            background: white;
            border-radius: 15px;
            text-decoration: none;
            transition: all 0.3s ease;
            height: 100%;
            border: 2px solid transparent;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
        }
        
        .quick-action-card:hover {
            transform: translateY(-5px);
            border-color: var(--primary-color);
            box-shadow: 0 15px 30px rgba(255, 107, 107, 0.1);
        }
        
        .quick-action-icon {
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, rgba(255, 107, 107, 0.1), rgba(78, 205, 196, 0.1));
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 15px;
            font-size: 1.5rem;
            color: var(--primary-color);
            transition: all 0.3s ease;
        }
        
        .quick-action-card:hover .quick-action-icon {
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: white;
            transform: scale(1.1);
        }
        
        .quick-action-card h4 {
            font-size: 1.1rem;
            margin-bottom: 8px;
            color: var(--dark-color);
        }
        
        .quick-action-card p {
            color: var(--gray-color);
            font-size: 0.9rem;
            margin: 0;
        }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
}

// Initialize additional styles
addContactStyles();