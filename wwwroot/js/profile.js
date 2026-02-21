$(document).ready(function () {
    // ===========================================
    // 1. INITIALIZATION & SECURITY CHECKS
    // ===========================================
    console.log("Profile page loaded and ready");

    // Check if jQuery is loaded
    if (typeof $ === "undefined") {
        console.error("jQuery NOT loaded");
        return;
    }

    // Check for authentication token
    const token = localStorage.getItem("token");
    if (!token) {
        console.warn("Token missing");
        // Optional: redirect to login
        // window.location.href = "/Account/Login";
        // return;
    }

    // ===========================================
    // 2. GLOBAL VARIABLES
    // ===========================================
    let selectedIcon = {
        type: 'initials',
        color: 'blue',
        style: 'circle',
        initials: '?',
        emoji: '👤'
    };

    let originalValues = {};
    let saveTimeout;

    // ===========================================
    // 3. MAIN INITIALIZATION
    // ===========================================
    function initializePage() {
        // Load profile data from API
        loadProfileData();

        // Setup form field tracking
        setupFormTracking();

        // Initialize icon system
        initializeIconSystem();

        // Setup event handlers
        setupEventHandlers();

        // Setup keyboard shortcuts
        setupKeyboardShortcuts();
    }

    // ===========================================
    // 4. PROFILE DATA MANAGEMENT
    // ===========================================
    function loadProfileData() {
        // Try to load from API first if token exists
        if (token) {
            $.ajax({
                url: "/api/profile",
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                },
                success: function (res) {
                    if (res && res.success && res.data) {
                        populateProfileData(res.data);
                        return;
                    }
                    // If API succeeds but no data found, use mock data
                    loadMockProfileData();
                },
                error: function (err) {
                    console.error("Profile load failed", err);
                    // Fallback to mock data
                    loadMockProfileData();
                }
            });
        } else {
            // No token, use mock data
            loadMockProfileData();
        }
    }

    function populateProfileData(profile) {
        if (!profile) {
            loadMockProfileData();
            return;
        }

        // Populate form fields
        $("#FullName").val(profile.fullName || "");
        $("#Phone").val(profile.phone || "");
        $("#AddressLine").val(profile.addressLine || "");
        $("#City").val(profile.city || "");
        $("#State").val(profile.state || "");
        $("#PostalCode").val(profile.postalCode || "");
        $("#Country").val(profile.country || "");

        // Set profile image if exists
        if (profile.profileImagePath && profile.profileImagePath !== "/images/default-user.png") {
            $("#profileImage").attr("src", profile.profileImagePath).show();
            $("#initialsPlaceholder").hide();
            selectedIcon.type = 'image';
        } else {
            // Initialize with initials
            updateInitialsFromName();
            $("#initialsPlaceholder").show();
            $("#profileImage").hide();
        }

        // Update form tracking
        updateFormTracking();
    }

    function loadMockProfileData() {
        const mockProfileData = {
            fullName: 'John Doe',
            phone: '+1 (555) 123-4567',
            addressLine: '123 Main Street',
            city: 'New York',
            state: 'NY',
            postalCode: '10001',
            country: 'United States',
            profileImagePath: null
        };

        populateProfileData(mockProfileData);
    }

    // ===========================================
    // 5. ICON & IMAGE MANAGEMENT
    // ===========================================
    function initializeIconSystem() {
        // Get user initials from full name
        updateInitialsFromName();

        // Setup color selector
        setupColorSelector();

        // Setup image upload
        setupIconUpload();

        // Initialize icon preview
        updateIconPreview();
    }

    function getInitials(name) {
        if (!name || name.trim() === '') return '?';

        const parts = name.trim().split(' ');
        if (parts.length === 1) {
            return parts[0].charAt(0).toUpperCase();
        } else {
            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
        }
    }

    function updateInitialsFromName() {
        const name = $("#FullName").val();
        const initials = getInitials(name);
        selectedIcon.initials = initials;

        // Update initials placeholder if visible
        if ($("#initialsPlaceholder").is(":visible")) {
            $("#initialsPlaceholder").text(initials);
        }

        // Update icon preview
        updateIconPreview();
    }

    function setupColorSelector() {
        $('.color-option').on('click', function () {
            const color = $(this).data('color');

            // Update UI
            $('.color-option').removeClass('selected');
            $(this).addClass('selected');
            $('#initialsPlaceholder').removeClass().addClass('initials-placeholder ' + color);

            // Update data
            selectedIcon.color = color;
            selectedIcon.type = 'initials';

            // Show initials, hide image
            $("#profileImage").hide();
            $("#initialsPlaceholder").show();

            updateIconPreview();
            showMessage(`Color changed to ${color}`, 'success');
        });
    }

    function setupIconUpload() {
        $('#profileImageInput').on('change', function (event) {
            const file = event.target.files[0];
            if (!file) return;

            // Validate file
            if (!file.type.match('image.*')) {
                showMessage('Please select an image file (JPEG, PNG, etc.)', 'error');
                return;
            }

            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                showMessage('Image size should be less than 5MB', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = function (e) {
                // Show uploaded image
                $("#profileImage")
                    .attr("src", e.target.result)
                    .show();
                $("#initialsPlaceholder").hide();

                // Update data
                selectedIcon.type = 'image';

                showMessage('Image uploaded successfully!', 'success');
            };

            reader.onerror = function () {
                showMessage('Error reading image file', 'error');
            };

            reader.readAsDataURL(file);
        });
    }

    function updateIconPreview() {
        if (selectedIcon.type === 'initials') {
            // Show initials with selected color
            $("#initialsPlaceholder")
                .text(selectedIcon.initials)
                .removeClass()
                .addClass('initials-placeholder ' + selectedIcon.color)
                .show();
            $("#profileImage").hide();
        }
    }

    function resetToInitials() {
        $("#profileImage").hide();
        $("#initialsPlaceholder").show();

        selectedIcon.type = 'initials';
        updateIconPreview();

        // Clear file input
        $('#profileImageInput').val('');

        showMessage('Switched to initials display', 'success');
    }

    // ===========================================
    // 6. FORM HANDLING
    // ===========================================
    function setupFormTracking() {
        // Store original values
        $('.form-input').each(function () {
            originalValues[$(this).attr('id')] = $(this).val();
        });
    }

    function updateFormTracking() {
        // Update original values after loading data
        setTimeout(() => {
            $('.form-input').each(function () {
                originalValues[$(this).attr('id')] = $(this).val();
            });
        }, 100);
    }

    function setupEventHandlers() {
        // Form submission
        $("#updateProfileForm").on("submit", handleFormSubmit);

        // Real-time initials update
        $("#FullName").on("input", updateInitialsFromName);

        // Auto-save on input
        $('.form-input').on('input', handleAutoSave);

        // Input validation
        $("#Phone").on('blur', validatePhone);
        $("#PostalCode").on('blur', validatePostalCode);

        // Dashboard link
        $('.dashboard-link, .profile-container > a').on('click', handleDashboardClick);

        // Right-click image label to reset to initials
        $('.image-upload-label').on('contextmenu', function (e) {
            e.preventDefault();
            if (selectedIcon.type === 'image') {
                if (confirm('Switch back to initials?')) {
                    resetToInitials();
                }
            }
        });

        // Double-click initials to upload photo
        $("#initialsPlaceholder").on('dblclick', function () {
            $("#profileImageInput").click();
        });
    }

    function handleFormSubmit(e) {
        e.preventDefault();

        // Validate form
        if (!validateForm()) {
            showMessage('Please fix the errors in the form', 'error');
            return;
        }

        // Show loading state
        const submitBtn = $(this).find('button[type="submit"]');
        const originalText = submitBtn.find('.button-text').text();
        submitBtn.find('.button-text').text('Updating...');
        submitBtn.addClass('loading');

        // Prepare form data
        const formData = new FormData(this);

        // Add initials data if not using image
        if (selectedIcon.type === 'initials') {
            formData.append('initials', selectedIcon.initials);
            formData.append('initialsColor', selectedIcon.color);
        }

        // Send to API
        $.ajax({
            url: "/api/profile/update",
            type: "PUT",
            headers: {
                "Authorization": "Bearer " + token
            },
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                showMessage('Profile updated successfully!', 'success');
                submitBtn.find('.button-text').text(originalText);
                submitBtn.removeClass('loading');

                // Update original values
                updateFormTracking();

                // Redirect to Dashboard
                setTimeout(() => {
                    window.location.href = "/Profile/Dashboard";
                }, 1500);
            },
            error: function (err) {
                console.error("Update failed", err);
                showMessage('Error updating profile. Please try again.', 'error');
                submitBtn.find('.button-text').text(originalText);
                submitBtn.removeClass('loading');
            }
        });
    }

    function handleAutoSave() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(function () {
            console.log('Auto-saving...');
            // Optional: implement auto-save here
        }, 2000);
    }

    function handleDashboardClick(e) {
        e.preventDefault();
        const href = $(this).attr('href');

        if (hasUnsavedChanges()) {
            if (!confirm('You have unsaved changes. Are you sure you want to leave?')) {
                return;
            }
        }
        showMessage('Redirecting to dashboard...', 'success');
        setTimeout(() => {
            window.location.href = href;
        }, 1000);
    }

    // ===========================================
    // 7. FORM VALIDATION
    // ===========================================
    function validateForm() {
        let isValid = true;

        // Clear previous errors
        $('.error-message').remove();
        $('.form-input').removeClass('error');

        // Validate Full Name
        const fullName = $('#FullName').val().trim();
        if (!fullName) {
            showError($('#FullName'), 'Full name is required');
            isValid = false;
        } else if (fullName.length < 2) {
            showError($('#FullName'), 'Name must be at least 2 characters');
            isValid = false;
        }

        // Validate Phone (if provided)
        const phone = $('#Phone').val().trim();
        if (phone && !/^[\d\s\-\+\(\)]{10,}$/.test(phone)) {
            showError($('#Phone'), 'Please enter a valid phone number');
            isValid = false;
        }

        // Validate Postal Code (if provided)
        const postalCode = $('#PostalCode').val().trim();
        if (postalCode && !/^[\w\s\-]{3,10}$/.test(postalCode)) {
            showError($('#PostalCode'), 'Please enter a valid postal code');
            isValid = false;
        }

        return isValid;
    }

    function validatePhone() {
        const $input = $(this);
        const value = $input.val().trim();

        if (value && !/^[\d\s\-\+\(\)]{10,}$/.test(value)) {
            showError($input, 'Please enter a valid phone number');
        } else {
            $input.removeClass('error');
            $input.next('.error-message').remove();
        }
    }

    function validatePostalCode() {
        const $input = $(this);
        const value = $input.val().trim();

        if (value && !/^[\w\s\-]{3,10}$/.test(value)) {
            showError($input, 'Please enter a valid postal code');
        } else {
            $input.removeClass('error');
            $input.next('.error-message').remove();
        }
    }

    function showError($input, message) {
        $input.addClass('error');
        $input.after(`<div class="error-message">${message}</div>`);
    }

    // ===========================================
    // 8. KEYBOARD SHORTCUTS
    // ===========================================
    function setupKeyboardShortcuts() {
        $(document).on('keydown', function (e) {
            // Ctrl+S to save
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                $('#updateProfileForm').submit();
            }

            // Escape to cancel
            if (e.key === 'Escape') {
                if (hasUnsavedChanges()) {
                    if (confirm('Are you sure you want to cancel? Unsaved changes will be lost.')) {
                        window.location.href = '/Profile/Dashboard';
                    }
                } else {
                    window.location.href = '/Profile/Dashboard';
                }
            }

            // Space to change color when focused on initials or name
            if (e.key === ' ' &&
                (e.target.id === 'initialsPlaceholder' ||
                    e.target.id === 'FullName' ||
                    $(e.target).hasClass('initials-placeholder'))) {
                e.preventDefault();
                cycleIconColor();
            }
        });
    }

    function cycleIconColor() {
        const colors = ['blue', 'green', 'purple', 'orange', 'red', 'teal'];
        const currentIndex = colors.indexOf(selectedIcon.color);
        const nextColor = colors[(currentIndex + 1) % colors.length];

        // Trigger click on next color
        $(`.color-option[data-color="${nextColor}"]`).click();
    }

    // ===========================================
    // 9. UTILITY FUNCTIONS
    // ===========================================
    function showMessage(text, type) {
        // Remove existing messages
        $('.message').remove();

        // Create new message
        const message = $('<div class="message"></div>')
            .addClass(type + '-message')
            .text(text)
            .hide()
            .insertBefore('.profile-form');

        // Animate message
        message.slideDown(300);

        // Auto-remove after 5 seconds
        setTimeout(function () {
            message.slideUp(300, function () {
                $(this).remove();
            });
        }, 5000);
    }

    function hasUnsavedChanges() {
        let hasChanges = false;
        $('.form-input').each(function () {
            if ($(this).val() !== originalValues[$(this).attr('id')]) {
                hasChanges = true;
                return false; // break loop
            }
        });
        return hasChanges;
    }

    // Warn before leaving if unsaved changes
    $(window).on('beforeunload', function () {
        if (hasUnsavedChanges()) {
            return 'You have unsaved changes. Are you sure you want to leave?';
        }
    });

    // Helper function for random colors (optional - from original code)
    function getRandomColor() {
        const colors = [
            'linear-gradient(135deg, #FF6B6B, #FF8E8E)',
            'linear-gradient(135deg, #4ECDC4, #88D3CE)',
            'linear-gradient(135deg, #FFD166, #FFDE8A)',
            'linear-gradient(135deg, #06D6A0, #0DE7AF)',
            'linear-gradient(135deg, #118AB2, #4DA7CC)',
            'linear-gradient(135deg, #EF476F, #F26A8D)',
            'linear-gradient(135deg, #7209B7, #9D4EDD)',
            'linear-gradient(135deg, #F8961E, #F9C74F)'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // ===========================================
    // 10. START APPLICATION
    // ===========================================
    initializePage();
});
























