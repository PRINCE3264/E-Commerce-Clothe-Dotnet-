
// ==========================================
// CHECKOUT PAGE SCRIPT (FINAL FIXED VERSION)
// ==========================================

let selectedShippingAddressId = null;
let cartItems = [];

// ===============================
// PAGE LOAD
// ===============================
document.addEventListener("DOMContentLoaded", function () {
    loadCheckout();
    loadAddresses();
});

// ===============================
// LOAD CHECKOUT SUMMARY
// ===============================
function loadCheckout() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to continue checkout");
        window.location.href = "/Account/Login";
        return;
    }

    fetch("/api/checkout/summary", {
        headers: { "Authorization": "Bearer " + token }
    })
        .then(res => res.json())
        .then(res => {

            console.log("CHECKOUT RESPONSE:", res);

            if (!res.success || !res.data) {
                showEmptyCheckout("Failed to load checkout data");
                return;
            }

            cartItems = res.data.items || [];

            renderItems(cartItems);
            renderSummary(res.data);
        })
        .catch(err => {
            console.error("Checkout error:", err);
            showEmptyCheckout("Something went wrong");
        });
}

// ===============================
// LOAD USER ADDRESSES
// ===============================
function loadAddresses() {

    const token = localStorage.getItem("token");

    fetch("/api/addresses/my", {
        headers: { "Authorization": "Bearer " + token }
    })
        .then(res => res.json())
        .then(res => {

            if (!res.success || !res.data.length) {
                document.getElementById("checkoutAddress").innerHTML =
                    `<p class="text-danger">No address found. Please add one.</p>`;
                return;
            }

            renderAddressSelect(res.data);
        })
        .catch(err => {
            console.error("Address error:", err);
        });
}

// ===============================
// RENDER ADDRESS SELECT
// ===============================
// ===============================
// RENDER ADDRESS SELECT (RADIO CARDS)
// ===============================
function renderAddressSelect(addresses) {
    let html = '';

    addresses.forEach((a, index) => {
        const isSelected = index === 0 ? 'checked' : ''; // Default select first
        if (index === 0) selectedShippingAddressId = a.id;

        html += `
            <div class="col-md-6">
                <label class="card h-100 border-2 cursor-pointer address-radio-card ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'border-light'}">
                    <div class="card-body">
                        <div class="form-check">
                            <input class="form-check-input" type="radio" name="shippingAddress" 
                                   id="addr_${a.id}" value="${a.id}" ${isSelected}
                                   onchange="selectAddress(this, ${a.id})">
                            <label class="form-check-label fw-bold d-block text-dark" for="addr_${a.id}">
                                ${a.fullName}
                            </label>
                        </div>
                        <div class="ps-4 mt-2 text-muted small">
                            <p class="mb-1">${a.addressLine}</p>
                            <p class="mb-1">${a.city}, ${a.state} - <strong>${a.postalCode}</strong></p>
                            <p class="mb-0"><i class="fas fa-phone-alt me-1"></i> ${a.phone}</p>
                        </div>
                    </div>
                </label>
            </div>
        `;
    });

    document.getElementById("checkoutAddress").innerHTML = html;
}

window.selectAddress = function (radio, id) {
    selectedShippingAddressId = id;

    // UI Update for visual feedback
    document.querySelectorAll('.address-radio-card').forEach(el => {
        el.classList.remove('border-primary', 'bg-primary', 'bg-opacity-10');
        el.classList.add('border-light');
    });
    radio.closest('.address-radio-card').classList.add('border-primary', 'bg-primary', 'bg-opacity-10');
    radio.closest('.address-radio-card').classList.remove('border-light');
}


// ===============================
// RENDER CHECKOUT ITEMS
// ===============================
// ===============================
// RENDER CHECKOUT ITEMS
// ===============================
function renderItems(items) {
    const container = document.getElementById("checkoutItems");

    if (!items.length) {
        container.innerHTML = `<div class="p-5 text-center"><i class="fas fa-shopping-basket display-1 text-muted mb-3"></i><p>Your cart is empty.</p></div>`;
        return;
    }

    let html = `<ul class="list-group list-group-flush">`;

    items.forEach(item => {
        // Variant display logic
        const variantInfo = [];
        if (item.color) variantInfo.push(`Color: ${item.color}`);
        if (item.size) variantInfo.push(`Size: ${item.size}`);
        const variantHtml = variantInfo.length ? `<small class="text-muted d-block mb-1">${variantInfo.join(' | ')}</small>` : '';

        html += `
            <li class="list-group-item p-3">
                <div class="d-flex align-items-center">
                    <div class="flex-shrink-0">
                        <img src="${item.productImage || '/images/no-image.png'}" 
                             alt="${item.productName}" 
                             class="rounded border" 
                             style="width: 70px; height: 70px; object-fit: cover;">
                    </div>
                    <div class="flex-grow-1 ms-3">
                        <h6 class="mb-0 fw-bold text-dark">${item.productName}</h6>
                        ${variantHtml}
                        <small class="text-muted d-block mb-1">Qty: ${item.quantity}</small>
                        <span class="text-primary fw-bold">₹${item.totalPrice.toFixed(2)}</span>
                    </div>
                </div>
            </li>
        `;
    });

    html += `</ul>`;
    container.innerHTML = html;
}

// ===============================
// RENDER ORDER SUMMARY
// ===============================
function renderSummary(data) {
    const summary = document.getElementById("checkoutSummary");

    summary.innerHTML = `
        <ul class="list-group list-group-flush mb-3">
            <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0">
                <span class="text-muted">Subtotal</span>
                <span class="fw-medium">₹${data.subTotal.toFixed(2)}</span>
            </li>
            <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0">
                <span class="text-muted">Tax (18%)</span>
                <span class="fw-medium">₹${data.tax.toFixed(2)}</span>
            </li>
            <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0">
                <span class="text-muted">Shipping</span>
                <span class="text-success">${data.shipping === 0 ? 'FREE' : '₹' + data.shipping}</span>
            </li>
             <li class="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0">
                <span class="text-muted">Discount</span>
                <span class="text-danger">- ₹${data.discount.toFixed(2)}</span>
            </li>
        </ul>

        <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-bold mb-0">Total</h4>
            <h3 class="fw-bold text-primary mb-0">₹${data.total.toFixed(2)}</h3>
        </div>

        <button id="placeOrderBtn" class="btn btn-dark w-100 py-3 rounded-pill fw-bold shadow-sm transition-all text-uppercase ls-1">
            Proceed to Pay <i class="fas fa-arrow-right ms-2"></i>
        </button>
        
        <p class="text-center small text-muted mt-3 mb-0">
            By placing this order, you agree to our Terms of Service.
        </p>
    `;

    // Attach Event
    document.getElementById("placeOrderBtn").addEventListener("click", placeOrder);
}

// ===============================
// PLACE ORDER
// ===============================
// ===============================
// PLACE ORDER & PAY
// ===============================
function placeOrder() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login");
        return;
    }

    if (!selectedShippingAddressId) {
        alert("Please select a shipping address");
        return;
    }

    if (!cartItems.length) {
        alert("Cart is empty");
        return;
    }

    const orderDto = {
        shippingAddressId: selectedShippingAddressId,
        items: cartItems.map(i => ({
            productId: i.productId,
            quantity: i.quantity
        }))
    };

    console.log("Creating Order...", orderDto);

    // 1. Create Order
    fetch("/api/orders", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(orderDto)
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Order creation failed");
            return data;
        })
        .then(res => {
            const orderId = res.data.orderId;
            console.log("Order Created:", orderId);

            // 2. Initiate Payment
            initiatePayment(orderId, token);
        })
        .catch(err => {
            console.error("ORDER ERROR:", err.message);
            alert(err.message);
        });
}

// ===============================
// INITIATE RAZORPAY PAYMENT
// ===============================
function initiatePayment(orderId, token) {

    console.log("Initiating Payment for Order:", orderId);

    fetch("/api/payments/create-order", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(orderId)
    })
        .then(res => res.json())
        .then(res => {
            if (!res.success) throw new Error(res.message);

            // If payment not required (e.g. free order)
            if (!res.paymentRequired) {
                showOrderSuccess({
                    orderNumber: "FREE-" + orderId,
                    totalAmount: 0,
                    items: cartItems
                });
                return;
            }

            const options = {
                "key": res.data.key,
                "amount": res.data.amount * 100,
                "currency": res.data.currency,
                "name": "Pandit Cloth Shop",
                "description": "Order #" + res.data.orderId,
                "order_id": res.data.razorpayOrderId,
                "handler": function (response) {
                    verifyPayment(response, orderId, token);
                },
                "prefill": {
                    "name": "", // Can be filled from user profile
                    "email": "",
                    "contact": ""
                },
                "theme": {
                    "color": "#3399cc"
                }
            };

            const rzp1 = new Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                alert("Payment Failed: " + response.error.description);
            });
            rzp1.open();
        })
        .catch(err => {
            console.error("PAYMENT INIT ERROR:", err.message);
            alert("Payment initialization failed: " + err.message);
        });
}

// ===============================
// VERIFY PAYMENT
// ===============================
function verifyPayment(paymentResponse, orderId, token) {

    console.log("Verifying Payment...", paymentResponse);

    const verifyDto = {
        orderId: orderId,
        razorpayOrderId: paymentResponse.razorpay_order_id,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpaySignature: paymentResponse.razorpay_signature
    };

    fetch("/api/payments/verify", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(verifyDto)
    })
        .then(res => res.json())
        .then(res => {
            if (res.success) {
                // REDIRECT TO ORDER DETAILS
                window.location.href = "/Orders/Details/" + orderId;
            } else {
                alert("Payment verification failed: " + res.message);
            }
        })
        .catch(err => {
            console.error("VERIFY ERROR:", err.message);
            alert("Payment verification error");
        });
}


// ===============================
// ORDER SUCCESS UI
// ===============================
function showOrderSuccess(order) {

    document.getElementById("checkoutItems").innerHTML = "";
    document.getElementById("checkoutSummary").innerHTML = "";

    let html = `
        <div class="order-success">
            <h3>🎉 Order Placed Successfully</h3>
            <p><strong>Order No:</strong> ${order.orderNumber}</p>

            <div class="order-items">
    `;

    order.items.forEach(i => {
        html += `
            <div class="order-item">
                <span>${i.productName}</span>
                <span>${i.quantity} × ₹${i.price}</span>
            </div>
        `;
    });

    html += `
            </div>
            <hr />
            <h4>Total Paid: ₹${order.totalAmount}</h4>

            <a href="/Orders/MyOrders" class="btn btn-outline-dark mt-3">
                View My Orders
            </a>
        </div>
    `;

    document.getElementById("checkoutItems").innerHTML = html;
}

// ===============================
// EMPTY STATE
// ===============================
function showEmptyCheckout(message) {
    document.getElementById("checkoutItems").innerHTML =
        `<p class="text-center text-muted py-4">${message}</p>`;
    document.getElementById("checkoutSummary").innerHTML = "";
}





