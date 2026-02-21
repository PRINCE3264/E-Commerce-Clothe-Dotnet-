
/* ================= CONFIG ================= */
if (typeof ACCOUNT_API === 'undefined') {
    var ACCOUNT_API = "/api/auth";
}

/* ================= HELPERS ================= */
function isLoggedIn() {
    return !!localStorage.getItem("token");
}

function getRoles() {
    return JSON.parse(localStorage.getItem("roles") || "[]");
}

function getUserName() {
    const token = localStorage.getItem("token");
    if (!token) return "User";
    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload.fullName || payload.unique_name || "User";
    } catch (e) {
        return "User";
    }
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

function updateSidebarProfile() {
    if (!isLoggedIn()) return;

    const token = localStorage.getItem("token");
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split(".")[1]));

            // Standard Identity claims
            const nameClaim = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name";
            const emailClaim = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";

            const name = payload.fullName || payload.unique_name || payload[nameClaim] || "User";
            $("#sidebarUserName, #navUserName").text(name);

            const email = payload.email || payload[emailClaim] || payload.sub || "";
            $("#sidebarEmail").text(email);

            const initials = getInitials(name);
            $("#sidebarInitials, #navInitials").text(initials);
        } catch (e) {
            console.error("Error parsing token for sidebar", e);
        }
    }

    // Always try to fetch fresh data from API
    $.ajax({
        url: "/api/profile",
        method: "GET",
        headers: {
            "Authorization": "Bearer " + token
        },
        success: function (res) {
            if (res && res.success && res.data) {
                const profile = res.data;

                // Update Name
                const finalName = profile.fullName || $("#sidebarUserName").text();
                $("#sidebarUserName, #navUserName").text(finalName);

                // Update Email (from API response)
                if (res.email) {
                    $("#sidebarEmail").text(res.email);
                }

                // Update Image
                const $sideImg = $("#sidebarAvatar");
                const $navImg = $("#navAvatar");
                const $sideInit = $("#sidebarInitials");
                const $navInit = $("#navInitials");

                if (profile.profileImagePath && profile.profileImagePath.length > 5 && profile.profileImagePath !== "/images/default-user.png") {
                    let fullPath = profile.profileImagePath;
                    if (!fullPath.startsWith('/') && !fullPath.startsWith('http')) {
                        fullPath = '/' + fullPath;
                    }

                    // Force image sync with cache-busting
                    const finalPath = fullPath + "?v=" + new Date().getTime();

                    const img = new Image();
                    img.src = finalPath;
                    img.onload = function () {
                        $sideImg.attr("src", finalPath).show();
                        $navImg.attr("src", finalPath).show();
                        $sideInit.hide();
                        $navInit.hide();
                    };
                    img.onerror = function () {
                        const initials = getInitials(finalName);
                        $sideInit.text(initials).show();
                        $navInit.text(initials).show();
                        $sideImg.hide();
                        $navImg.hide();
                    };
                } else {
                    const initials = getInitials(finalName);
                    $sideInit.text(initials).show();
                    $navInit.text(initials).show();
                    $sideImg.hide();
                    $navImg.hide();
                }
            }
        },
        error: function () {
            $("#sidebarInitials, #navInitials").show();
            $("#sidebarAvatar, #navAvatar").hide();
        }
    });
}

/* ================= NAVBAR UPDATE ================= */
function updateNavbar() {
    const loggedIn = isLoggedIn();
    $(".logged-in").toggle(loggedIn);
    $(".logged-out").toggle(!loggedIn);
    $(".user-name").text(getUserName());

    if (loggedIn) {
        updateSidebarProfile();
    }
}

/* ================= LOGIN ================= */
function login() {
    const email = $("#email").val().trim();
    const password = $("#password").val();
    const loginBtn = $("#loginBtn");
    const errorDiv = $("#errorMessage");

    if (!email || !password) {
        errorDiv.text("Please enter both email and password").fadeIn();
        return;
    }

    loginBtn.prop("disabled", true).html('<span class="spinner-border spinner-border-sm me-2"></span>Logging in...');
    errorDiv.fadeOut();

    $.ajax({
        url: ACCOUNT_API + "/login",
        type: "POST",
        contentType: "application/json",
        data: JSON.stringify({ email, password }),
        success: function (res) {
            localStorage.setItem("token", res.token);
            localStorage.setItem("roles", JSON.stringify([res.role]));
            localStorage.setItem("userName", res.userName);

            updateNavbar();

            const urlParams = new URLSearchParams(window.location.search);
            const returnUrl = urlParams.get('ReturnUrl') || urlParams.get('returnUrl');

            if (returnUrl) {
                window.location.href = returnUrl;
                return;
            }

            if (res.role === "Admin") {
                window.location.href = "/Admin/Dashboard";
            } else {
                window.location.href = "/";
            }
        },
        error: function (xhr) {
            errorDiv.text("Invalid email or password").fadeIn();
            loginBtn.prop("disabled", false).html('<span>Login Securely</span><i class="fas fa-sign-in-alt ms-2 animate-arrow"></i>');
        }
    });
}

/* ================= LOGOUT ================= */
function logout() {
    localStorage.clear();
    window.location.href = "/Account/Login";
}

/* ================= ADMIN GUARD ================= */
function requireAdmin() {
    const roles = getRoles();
    if (!roles.includes("Admin")) {
        alert("Access denied");
        window.location.href = "/";
        return false;
    }
    return true;
}

/* ================= TOKEN EXPIRY ================= */
function checkTokenExpiration() {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (Date.now() >= payload.exp * 1000) {
            localStorage.clear();
            alert("Session expired. Please login again.");
            window.location.href = "/Account/Login";
        }
    } catch {
        localStorage.clear();
        window.location.href = "/Account/Login";
    }
}

/* ================= AUTH HEADER (GLOBAL) ================= */
$.ajaxSetup({
    beforeSend: function (xhr) {
        const token = localStorage.getItem("token");
        if (token) {
            xhr.setRequestHeader("Authorization", "Bearer " + token);
        }
    }
});

/* ================= PAGE LOAD ================= */
$(document).ready(function () {
    updateNavbar();
    checkTokenExpiration();

    $(document).on("click", ".logout-btn", function (e) {
        e.preventDefault();
        logout();
    });

    if (isLoggedIn() && window.location.pathname.toLowerCase().includes("/account/login")) {
        const urlParams = new URLSearchParams(window.location.search);
        const returnUrl = urlParams.get('ReturnUrl') || urlParams.get('returnUrl');
        if (returnUrl) {
            localStorage.clear();
            updateNavbar();
        } else {
            window.location.href = "/";
        }
    }
});

/* ================= REGISTRATION LOGIC ================= */
$(document).ready(function () {
    // Password strength checker
    function checkPasswordStrength(password) {
        let strength = 0;
        const meter = $('#strengthMeter');
        meter.removeClass('weak medium strong very-strong');

        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        switch (strength) {
            case 1:
            case 2: meter.addClass('weak'); break;
            case 3: meter.addClass('medium'); break;
            case 4: meter.addClass('strong'); break;
            case 5: meter.addClass('very-strong'); break;
        }
        return strength;
    }

    // Validation
    function validateInput(id, message, validator) {
        const value = $('#' + id).val();
        const isValid = validator(value);
        const errorDiv = $('#' + id + 'Error');
        const input = $('#' + id);

        if (!isValid) {
            errorDiv.text(message);
            input.addClass('input-error').removeClass('input-success');
        } else {
            errorDiv.text('');
            input.removeClass('input-error').addClass('input-success');
        }
        return isValid;
    }

    window.register = async function () {
        const registerBtn = $('#registerBtn');
        const successMessage = $('#successMessage');

        // Reset state
        successMessage.hide();
        $('.error-message').text('');
        $('input').removeClass('input-error');

        // Validation
        let isValid = true;
        isValid &= validateInput('fullName', 'Full name is required', v => v.trim().length >= 2);
        isValid &= validateInput('email', 'Valid email required', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        isValid &= validateInput('password', 'Password must be 8+ chars and fairly strong', v => v.length >= 8 && checkPasswordStrength(v) >= 3);
        isValid &= validateInput('phone', 'Phone number is required', v => v.trim().length >= 6);

        if (!isValid) {
            $('.auth-card').addClass('shake');
            setTimeout(() => $('.auth-card').removeClass('shake'), 500);
            return;
        }

        registerBtn.prop('disabled', true).html('<i class="fas fa-circle-notch fa-spin me-2"></i>Creating Account...');

        try {
            const userData = {
                fullName: $('#fullName').val().trim(),
                email: $('#email').val().trim(),
                phoneNumber: $('#countryCode').val() + $('#phone').val().replace(/\D/g, ''),
                password: $('#password').val(),
                addressLine: $('#addressLine').val()?.trim() || "",
                city: $('#city').val()?.trim() || "",
                state: $('#state').val()?.trim() || "",
                postalCode: $('#postalCode').val()?.trim() || "",
                country: $('#country').val() || "India"
            };

            await $.ajax({
                url: ACCOUNT_API + '/register',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(userData)
            });

            // Modern Success UI
            successMessage.html('<div class="alert alert-success border-0 shadow-sm d-flex align-items-center">' +
                '<i class="fas fa-check-circle fs-3 me-3"></i>' +
                '<div><strong>Success!</strong> Your account has been created. Redirecting to login...</div></div>').fadeIn();

            $('input').val('');

            setTimeout(() => {
                window.location.href = '/Account/Login';
            }, 2500);

        } catch (error) {
            let errorMsg = "Registration failed. Please try again.";
            if (error.responseJSON && error.responseJSON.message) {
                errorMsg = error.responseJSON.message;
            } else if (error.responseText) {
                errorMsg = error.responseText;
            }

            successMessage.html('<div class="alert alert-danger border-0 shadow-sm">' +
                '<i class="fas fa-exclamation-circle me-2"></i>' + errorMsg + '</div>').fadeIn();
        } finally {
            registerBtn.prop('disabled', false).text('Create My Account');
        }
    };

    // Real-time events
    $('#password').on('input', function () { checkPasswordStrength($(this).val()); });
});

/* ================= GLOBAL ACCESS ================= */
window.auth = {
    login,
    register: window.register,
    logout,
    isLoggedIn,
    requireAdmin,
    updateNavbar
};
