//// dashboard.js - Dashboard Page JavaScript
//$(document).ready(function () {
//    console.log("Dashboard page loaded successfully");

//    // Check if jQuery is loaded
//    if (typeof $ === "undefined") {
//        console.error("jQuery NOT loaded");
//        showError("jQuery not loaded. Please refresh the page.");
//        return;
//    }

//    // Check for authentication token
//    const token = localStorage.getItem("token");

//    if (!token) {
//        console.warn("No authentication token found. Using demo mode.");
//        showDemoData();
//        return;
//    }

//    console.log("Token found, loading data from API...");
//    loadDashboardData();

//    // ===========================================
//    // LOAD DASHBOARD DATA FROM API
//    // ===========================================
//    function loadDashboardData() {
//        console.log("Fetching profile data...");

//        // Show loading state
//        showLoadingState();

//        $.ajax({
//            url: "/api/profile",
//            method: "GET",
//            headers: {
//                "Authorization": "Bearer " + token
//            },
//            success: function (res) {
//                console.log("API Response received:", res);

//                if (res && res.success && res.data) {
//                    console.log("Profile data found:", res.data);
//                    displayProfileData(res.data);
//                } else {
//                    console.warn("API returned no data or unsuccessful", res);
//                    showDemoData();
//                }
//            },
//            error: function (err) {
//                console.error("API Error:", err);
//                showDemoData();
//            },
//            complete: function () {
//                removeLoadingState();
//            }
//        });
//    }

//    // ===========================================
//    // DISPLAY PROFILE DATA
//    // ===========================================
//    function displayProfileData(profile) {
//        console.log("Displaying profile:", profile);

//        // 1. Display Full Name
//        if (profile.fullName && profile.fullName.trim() !== "") {
//            $("#dFullName").text(profile.fullName);
//            console.log("Name set to:", profile.fullName);
//        } else {
//            $("#dFullName").text("No Name Provided");
//            console.log("No name provided");
//        }

//        // 2. Display Phone
//        if (profile.phone && profile.phone.trim() !== "") {
//            $("#dPhone").text(formatPhone(profile.phone));
//            console.log("Phone set to:", profile.phone);
//        } else {
//            $("#dPhone").text("Not Provided");
//            console.log("No phone provided");
//        }

//        // 3. Display Address
//        const addressParts = [];

//        if (profile.addressLine && profile.addressLine.trim() !== "") {
//            addressParts.push(profile.addressLine);
//        }
//        if (profile.city && profile.city.trim() !== "") {
//            addressParts.push(profile.city);
//        }
//        if (profile.state && profile.state.trim() !== "") {
//            addressParts.push(profile.state);
//        }
//        if (profile.postalCode && profile.postalCode.trim() !== "") {
//            addressParts.push(profile.postalCode);
//        }
//        if (profile.country && profile.country.trim() !== "") {
//            addressParts.push(profile.country);
//        }

//        if (addressParts.length > 0) {
//            $("#dAddress").text(addressParts.join(", "));
//            console.log("Address set to:", addressParts.join(", "));
//        } else {
//            $("#dAddress").text("Not Provided");
//            console.log("No address provided");
//        }

//        // 4. Display Profile Picture
//        displayProfilePicture(profile);
//    }

//    //function displayProfilePicture(profile) {
//        const $profileImage = $("#profileImage");

//        // Check if profile has an image
//        if (profile.profileImagePath &&
//            profile.profileImagePath !== "/images/default-user.png" &&
//            profile.profileImagePath !== "") {

//            console.log("Loading profile image from:", profile.profileImagePath);
//            $profileImage
//                .attr("src", profile.profileImagePath)
//                .attr("alt", profile.fullName + "'s Profile Picture")
//                .css({
//                    "background": "none",
//                    "display": "block"
//                });

//        } else {
//            // Create initials-based profile picture
//            console.log("Creating initials-based profile picture");
//            createInitialsPicture(profile.fullName || "User");
//        }
//    }

//    function createInitialsPicture(name) {
//        const initials = getInitials(name);
//        console.log("Creating picture with initials:", initials);

//        // Set background color based on name hash
//        const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 6;
//        const colors = [
//            "linear-gradient(135deg, #2196f3, #1976d2)", // blue
//            "linear-gradient(135deg, #4caf50, #2e7d32)", // green
//            "linear-gradient(135deg, #9c27b0, #7b1fa2)", // purple
//            "linear-gradient(135deg, #ff9800, #f57c00)", // orange
//            "linear-gradient(135deg, #f44336, #d32f2f)", // red
//            "linear-gradient(135deg, #009688, #00796b)"  // teal
//        ];

//        const $profileImage = $("#profileImage");
//        $profileImage
//            .attr("src", "")
//            .css({
//                "background": colors[colorIndex],
//                "display": "flex",
//                "align-items": "center",
//                "justify-content": "center",
//                "color": "white",
//                "font-size": "48px",
//                "font-weight": "bold"
//            })
//            .text(initials);
//    }

//    // ===========================================
//    // HELPER FUNCTIONS
//    // ===========================================
//    function getInitials(name) {
//        if (!name || name.trim() === '') return '?';

//        const parts = name.trim().split(' ');
//        if (parts.length === 1) {
//            return parts[0].charAt(0).toUpperCase();
//        } else {
//            return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
//        }
//    }

//    function formatPhone(phone) {
//        if (!phone) return "";

//        // Remove all non-digit characters
//        const cleaned = phone.replace(/\D/g, '');

//        // Format: (123) 456-7890
//        if (cleaned.length === 10) {
//            return '(' + cleaned.substring(0, 3) + ') ' +
//                cleaned.substring(3, 6) + '-' +
//                cleaned.substring(6, 10);
//        }

//        // Return original if can't format
//        return phone;
//    }

//    function showDemoData() {
//        console.log("Showing demo data");
//        const demoProfile = {
//            fullName: "John Smith",
//            phone: "+1 (555) 123-4567",
//            addressLine: "123 Main Street",
//            city: "New York",
//            state: "NY",
//            postalCode: "10001",
//            country: "USA",
//            profileImagePath: null
//        };
//        displayProfileData(demoProfile);
//    }

//    function showLoadingState() {
//        $(".profile-card").addClass("loading");

//        // Set loading text
//        $("#dFullName").text("Loading...");
//        $("#dPhone").text("Loading...");
//        $("#dAddress").text("Loading...");

//        // Show loading spinner on image
//        $("#profileImage").css({
//            "background": "#f0f0f0",
//            "display": "flex",
//            "align-items": "center",
//            "justify-content": "center"
//        }).html('<div class="spinner"></div>');
//    }

//    function removeLoadingState() {
//        $(".profile-card").removeClass("loading");
//    }

//    function showError(message) {
//        console.error("Error:", message);

//        // Show error in UI
//        $("#dFullName").text("Error");
//        $("#dPhone").text(message);
//        $("#dAddress").text("Please try again");

//        // Show error image
//        $("#profileImage")
//            .css({
//                "background": "#ffebee",
//                "display": "flex",
//                "align-items": "center",
//                "justify-content": "center",
//                "color": "#d32f2f",
//                "font-size": "24px"
//            })
//            .text("⚠️");
//    }
//});









// Profiledashboard.js
$(document).ready(function () {
    console.log("Profile Dashboard loaded");

    if (typeof $ === "undefined") {
        console.error("jQuery NOT loaded");
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        console.warn("No token found → demo mode");
        showDemoData();
        return;
    }

    loadDashboardData();

    // ==============================
    // LOAD PROFILE FROM API
    // ==============================
    function loadDashboardData() {
        showLoadingState();

        $.ajax({
            url: "/api/profile",
            method: "GET",
            headers: {
                Authorization: "Bearer " + token
            },
            success: function (res) {
                if (res && res.success && res.data) {
                    displayProfileData(res.data);
                    loadRecentTransactions(); // Fetch transactions
                } else {
                    showDemoData();
                }
            },
            error: function () {
                showDemoData();
            },
            complete: function () {
                removeLoadingState();
            }
        });
    }

    // ==============================
    // LOAD TRANSACTIONS
    // ==============================
    function loadRecentTransactions() {
        const $list = $("#transactionsList");

        $.ajax({
            url: "/api/orders/my",
            method: "GET",
            headers: {
                Authorization: "Bearer " + token
            },
            success: function (res) {
                if (res && res.success && res.data && res.data.length > 0) {
                    let html = "";
                    // Show only last 5
                    res.data.slice(0, 5).forEach(order => {
                        const date = new Date(order.createdAt).toLocaleDateString();
                        const statusClass = order.status.toLowerCase() === 'pending' ? 'status-pending' :
                            order.status.toLowerCase() === 'delivered' ? 'status-delivered' :
                                order.status.toLowerCase() === 'cancelled' ? 'status-cancelled' : '';

                        html += `
                            <a href="/Orders/Details/${order.orderId}" class="tr-item text-decoration-none">
                                <div class="tr-info">
                                    <span class="tr-id">${order.orderNumber}</span>
                                    <span class="tr-date">${date}</span>
                                </div>
                                <div class="tr-amount">
                                    <span class="tr-price text-primary">₹${order.totalAmount.toFixed(2)}</span>
                                    <span class="tr-status ${statusClass}">${order.status}</span>
                                </div>
                            </a>
                        `;
                    });
                    $list.html(html);
                } else {
                    $list.html(`
                        <div class="text-center py-4">
                            <i class="fas fa-clipboard-list text-muted opacity-25 mb-2 d-block"></i>
                            <p class="text-muted small mb-0">No transaction history yet.</p>
                        </div>
                    `);
                }
            },
            error: function () {
                $list.html('<p class="text-danger small text-center py-2">Failed to load transactions.</p>');
            }
        });
    }

    // ==============================
    // DISPLAY PROFILE DATA
    // ==============================
    function displayProfileData(profile) {

        $("#dFullName").text(profile.fullName || "Not Provided");
        $("#dPhone").text(profile.phone || "Not Provided");

        const address = [
            profile.addressLine,
            profile.city,
            profile.state,
            profile.postalCode,
            profile.country
        ].filter(Boolean).join(", ");

        $("#dAddress").text(address || "Not Provided");

        displayProfilePicture(profile);
    }

    // ==============================
    // PROFILE IMAGE
    // ==============================
    function displayProfilePicture(profile) {
        const $img = $("#profileImage");
        const $placeholder = $("#initialsPlaceholder");

        if (profile.profileImagePath && profile.profileImagePath !== "/images/default-user.png") {
            $img
                .attr("src", profile.profileImagePath)
                .show();
            $placeholder.hide();
        } else {
            createInitialsPicture(profile.fullName || "User");
        }
    }

    function createInitialsPicture(name) {
        const initials = getInitials(name);
        const $img = $("#profileImage");
        const $placeholder = $("#initialsPlaceholder");

        $img.hide();
        $placeholder
            .text(initials)
            .css({
                background: "linear-gradient(135deg,#2196f3,#1976d2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontSize: "42px",
                fontWeight: "bold"
            })
            .show();
    }

    // ==============================
    // HELPERS
    // ==============================
    function getInitials(name) {
        if (!name) return "?";
        const parts = name.trim().split(" ");
        return parts.length > 1
            ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
            : parts[0][0].toUpperCase();
    }

    function showDemoData() {
        displayProfileData({
            fullName: "John Smith",
            phone: "9999999999",
            addressLine: "Demo Street",
            city: "Demo City",
            state: "Demo State",
            country: "Demo Country"
        });
    }

    function showLoadingState() {
        $("#dFullName,#dPhone,#dAddress").text("Loading...");
    }

    function removeLoadingState() {
        console.log("Profile load process complete");
    }
});
