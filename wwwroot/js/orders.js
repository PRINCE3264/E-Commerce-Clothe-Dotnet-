


$(document).ready(function () {

    if ($("#ordersContainer").length) {
        loadOrders();
    }

    if ($("#orderDetails").length) {
        loadOrderDetails();
    }
});

// ---------- DATE FORMAT ----------
function formatDate(dateString) {
    if (!dateString) return "-";

    const d = new Date(dateString);

    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// ---------- LOAD ORDERS ----------
// ---------- LOAD ORDERS (PREMIUM UI) ----------
function loadOrders() {

    const container = $("#ordersContainer");

    $.ajax({
        url: "/api/orders/my",
        method: "GET",
        success: function (res) {

            if (!res.success || !res.data || res.data.length === 0) {
                container.html(`
                    <div class="col-12 text-center py-5">
                        <div class="mb-3"><i class="fas fa-box-open display-1 text-muted opacity-25"></i></div>
                        <h4>No orders yet</h4>
                        <p class="text-muted">Looks like you haven't placed an order yet.</p>
                        <a href="/" class="btn btn-primary rounded-pill px-4">Start Shopping</a>
                    </div>
                `);
                return;
            }

            let html = "";

            res.data.forEach(order => {

                const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
                });

                // Status Badge Color
                let statusClass = "bg-secondary";
                if (order.status === "Pending") statusClass = "bg-warning text-dark";
                if (order.status === "Shipped") statusClass = "bg-info text-white";
                if (order.status === "Delivered") statusClass = "bg-success";
                if (order.status === "Cancelled") statusClass = "bg-danger";

                // Items HTML
                let itemsHtml = "";
                order.items.forEach(item => {
                    itemsHtml += `
                        <div class="d-flex align-items-center mb-3">
                            <div class="flex-shrink-0">
                                <img src="${item.productImage}" alt="${item.productName}" 
                                     class="rounded border bg-white" 
                                     style="width: 60px; height: 60px; object-fit: cover;">
                            </div>
                            <div class="flex-grow-1 ms-3">
                                <h6 class="mb-0 fw-bold text-dark">${item.productName}</h6>
                                <div class="mb-1">
                                    ${item.color ? `<span class="badge bg-light text-dark border me-1">Color: ${item.color}</span>` : ''}
                                    ${item.size ? `<span class="badge bg-light text-dark border">Size: ${item.size}</span>` : ''}
                                </div>
                                <small class="text-muted">Qty: ${item.quantity} × ₹${item.price}</small>
                            </div>
                            <div class="fw-bold fs-6">
                                ₹${(item.price * item.quantity).toFixed(2)}
                            </div>
                        </div>
                    `;
                });

                html += `
                    <div class="col-12">
                        <div class="card border-0 shadow-sm overflow-hidden">
                            <div class="card-header bg-white border-bottom p-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
                                <div>
                                    <span class="text-muted small text-uppercase fw-bold ls-1 d-block">Order Placed</span>
                                    <span class="fw-medium text-dark">${date}</span>
                                </div>
                                <div>
                                    <span class="text-muted small text-uppercase fw-bold ls-1 d-block">Total</span>
                                    <span class="fw-bold text-dark">₹${order.totalAmount.toFixed(2)}</span>
                                </div>
                                <div>
                                    <span class="text-muted small text-uppercase fw-bold ls-1 d-block">Order #</span>
                                    <span class="font-monospace">${order.orderNumber}</span>
                                </div>
                                <div class="ms-auto">
                                    <a href="/Orders/Details/${order.orderId}" class="btn btn-outline-primary btn-sm rounded-pill fw-bold px-3">
                                        View Details
                                    </a>
                                </div>
                            </div>
                            <div class="card-body p-4">
                                <div class="row align-items-center">
                                    <div class="col-md-8">
                                        <div class="mb-2">
                                            <span class="badge ${statusClass} rounded-pill px-3 py-2 text-uppercase ls-1" style="font-size: 0.7rem;">${order.status}</span>
                                        </div>
                                        <div class="mt-3">
                                            ${itemsHtml}
                                        </div>
                                    </div>
                                    <div class="col-md-4 text-md-end mt-3 mt-md-0 border-start-md ps-md-4">
                                         <h6 class="fw-bold mb-3">Shipping To</h6>
                                         <address class="text-muted small fst-normal mb-0">
                                            <strong>${order.shippingAddress.fullName}</strong><br>
                                            ${order.shippingAddress.addressLine}<br>
                                            ${order.shippingAddress.city}, ${order.shippingAddress.state}<br>
                                            Phone: ${order.shippingAddress.phone}
                                         </address>
                                    </div>
                                </div>
                            </div>
                            ${order.status === 'Pending' ? `
                                <div class="card-footer bg-light border-top p-3 text-end">
                                    <button class="btn btn-link text-danger text-decoration-none fw-bold btn-sm" onclick="cancelOrder(${order.orderId})">
                                        Cancel Order
                                    </button>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            });

            container.html(html);
        },
        error: function () {
            container.html(`<div class="alert alert-danger">Failed to load orders. Please try again.</div>`);
        }
    });
}

// ---------- CANCEL ORDER ----------
function cancelOrder(orderId) {

    if (!confirm("Cancel this order?")) return;

    $.ajax({
        url: "/api/orders/" + orderId,
        method: "DELETE",
        success: function () {
            alert("Order cancelled successfully");
            window.location.reload();
        }
    });
}

// ---------- ORDER DETAILS ----------
function loadOrderDetails() {

    const orderId = $("#orderId").val();

    $.ajax({
        url: "/api/orders/" + orderId,
        method: "GET",
        success: function (res) {

            const o = res.data;

            let itemsHtml = "";
            o.items.forEach(i => {
                itemsHtml += `
                    <div class="list-group-item p-3 border-0 border-bottom">
                        <div class="d-flex align-items-center">
                            <div class="flex-shrink-0">
                                <img src="${i.productImage || '/images/no-image.png'}" alt="${i.productName}" 
                                     class="rounded border bg-white" 
                                     style="width: 80px; height: 80px; object-fit: cover;">
                            </div>
                            <div class="flex-grow-1 ms-3">
                                <h6 class="mb-1 fw-bold text-dark">${i.productName}</h6>
                                <div class="mb-1">
                                    ${i.color ? `<span class="badge bg-light text-dark border me-1">Color: ${i.color}</span>` : ''}
                                    ${i.size ? `<span class="badge bg-light text-dark border">Size: ${i.size}</span>` : ''}
                                </div>
                                <p class="mb-0 text-muted small">Qty: ${i.quantity} × <span class="fw-bold text-dark">₹${i.price}</span></p>
                            </div>
                            <div class="text-end">
                                <span class="fw-bold fs-5 text-dark">₹${(i.quantity * i.price).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                `;
            });

            // Status Badge Logic
            let statusBadge = "bg-secondary";
            if (o.status === "Pending") statusBadge = "bg-warning text-dark";
            if (o.status === "Shipped") statusBadge = "bg-info text-white";
            if (o.status === "Delivered") statusBadge = "bg-success";
            if (o.status === "Cancelled") statusBadge = "bg-danger";

            $("#orderDetails").html(`
                <div class="row g-4 justify-content-center">
                    <div class="col-lg-8">
                        
                        <!-- Header Card -->
                        <div class="card border-0 shadow-sm mb-4 overflow-hidden">
                            <div class="card-body p-4 bg-white">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
                                    <div>
                                        <h4 class="mb-1 fw-bold text-dark">Order #${o.orderNumber}</h4>
                                        <div class="d-flex align-items-center gap-2 text-muted small">
                                            <i class="far fa-calendar-alt"></i> ${formatDate(o.createdAt)}
                                            <span class="mx-1">•</span>
                                            <span class="badge ${statusBadge} rounded-pill px-3 py-2 text-uppercase ls-1">${o.status}</span>
                                        </div>
                                    </div>
                                    <div class="text-end">
                                        <p class="mb-0 text-muted small text-uppercase fw-bold ls-1">Total Amount</p>
                                        <h3 class="mb-0 fw-bold text-primary">₹${o.totalAmount.toFixed(2)}</h3>
                                        <button class="btn btn-success btn-sm rounded-pill mt-2 fw-bold px-3" onclick="resendWhatsApp(${o.orderId})">
                                            <i class="fab fa-whatsapp me-1"></i> Send to WhatsApp
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Items Card -->
                        <div class="card border-0 shadow-sm mb-4">
                            <div class="card-header bg-white border-0 py-3 px-4">
                                <h5 class="mb-0 fw-bold"><i class="fas fa-shopping-bag me-2 text-primary"></i>Items in Order</h5>
                            </div>
                            <div class="list-group list-group-flush">
                                ${itemsHtml}
                            </div>
                        </div>

                        <!-- Tracking Stepper -->
                        <div class="card border-0 shadow-sm mb-4">
                            <div class="card-body p-4">
                                ${renderTrackingStepper(o.status, o.createdAt)}
                            </div>
                        </div>

                        <!-- Shipping & Summary Row -->
                        <div class="row g-4">
                            <div class="col-md-6">
                                <div class="card border-0 shadow-sm h-100">
                                    <div class="card-header bg-white border-0 py-3 px-4">
                                        <h5 class="mb-0 fw-bold"><i class="fas fa-map-marker-alt me-2 text-danger"></i>Shipping Address</h5>
                                    </div>
                                    <div class="card-body px-4 pb-4 pt-1">
                                        <div class="d-flex align-items-start">
                                            <div>
                                                <h6 class="fw-bold mb-1">${o.shippingAddress.fullName}</h6>
                                                <address class="text-muted mb-0 small lh-base">
                                                    ${o.shippingAddress.addressLine}<br>
                                                    ${o.shippingAddress.city}, ${o.shippingAddress.state} - <strong>${o.shippingAddress.postalCode}</strong><br>
                                                    <div class="mt-2"><i class="fas fa-phone-alt me-1 text-muted"></i> ${o.shippingAddress.phone}</div>
                                                </address>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="col-md-6">
                                <div class="card border-0 shadow-sm h-100">
                                     <div class="card-header bg-white border-0 py-3 px-4">
                                        <h5 class="mb-0 fw-bold"><i class="fas fa-receipt me-2 text-success"></i>Order Summary</h5>
                                    </div>
                                    <div class="card-body px-4 pb-4 pt-1">
                                        <ul class="list-group list-group-flush small">
                                            <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-1">
                                                <span class="text-muted">Subtotal</span>
                                                <span class="fw-medium">₹${(o.totalAmount - o.shippingCharge - o.taxAmount).toFixed(2)}</span>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-1">
                                                <span class="text-muted">Shipping</span>
                                                <span class="fw-medium text-success">+ ₹${o.shippingCharge.toFixed(2)}</span>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-3">
                                                <span class="text-muted">Tax (18%)</span>
                                                <span class="fw-medium text-dark">+ ₹${o.taxAmount.toFixed(2)}</span>
                                            </li>
                                            <li class="list-group-item d-flex justify-content-between align-items-center border-top px-0 pt-3">
                                                <span class="fw-bold fs-6 text-dark">Grand Total</span>
                                                <span class="fw-bold fs-5 text-primary">₹${o.totalAmount.toFixed(2)}</span>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        ${o.status === 'Pending' ? `
                        <div class="text-end mt-4">
                             <button class="btn btn-outline-danger btn-sm fw-bold px-4 rounded-pill" onclick="cancelOrder(${o.orderId})">
                                <i class="fas fa-times me-2"></i>Cancel Order
                             </button>
                        </div>
                        ` : ''}

                    </div>
                </div>
            `);
        },
        error: function () {
            $("#orderDetails").html("Failed to load order details");
        }
    });
}


// ---------- TRACKING STEPPER ----------
function renderTrackingStepper(status, dateStr) {

    if (status === 'Cancelled') {
        return `
            <div class="alert alert-danger mb-0 d-flex align-items-center">
                <i class="fas fa-times-circle fs-4 me-3"></i>
                <div>
                    <h6 class="fw-bold mb-0">Order Cancelled</h6>
                    <small>This order has been cancelled.</small>
                </div>
            </div>
        `;
    }

    let step2Class = (status === "Shipped" || status === "Delivered") ? "text-primary" : "text-muted opacity-50";
    let step3Class = (status === "Delivered") ? "text-primary" : "text-muted opacity-50";

    // Progress Bar Width
    let width = "0%";
    if (status === "Shipped") width = "50%";
    if (status === "Delivered") width = "100%";

    return `
        <h5 class="fw-bold mb-4">Order Status</h5>
        <div class="position-relative px-4 my-4">
            <!-- Progress Line -->
            <div class="position-absolute top-50 start-0 translate-middle-y w-100 px-5" style="z-index: 0;">
                <div class="progress" style="height: 4px;">
                    <div class="progress-bar bg-primary" role="progressbar" style="width: ${width};" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
                </div>
            </div>

            <div class="d-flex justify-content-between position-relative" style="z-index: 1;">
                
                <!-- Step 1 -->
                <div class="text-center bg-white p-2">
                    <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto mb-2 shadow-sm" 
                         style="width: 50px; height: 50px;">
                        <i class="fas fa-clipboard-check"></i>
                    </div>
                    <small class="fw-bold text-dark d-block">Order Placed</small>
                    <small class="text-muted" style="font-size: 0.7rem;">${formatDate(dateStr)}</small>
                </div>

                <!-- Step 2 -->
                <div class="text-center bg-white p-2">
                    <div class="rounded-circle ${step2Class === 'text-primary' ? 'bg-primary text-white' : 'bg-light text-muted border'} d-flex align-items-center justify-content-center mx-auto mb-2 shadow-sm"
                         style="width: 50px; height: 50px;">
                        <i class="fas fa-shipping-fast"></i>
                    </div>
                    <small class="fw-bold ${step2Class === 'text-primary' ? 'text-dark' : 'text-muted'} d-block">Shipped</small>
                </div>

                <!-- Step 3 -->
                <div class="text-center bg-white p-2">
                    <div class="rounded-circle ${step3Class === 'text-primary' ? 'bg-success text-white' : 'bg-light text-muted border'} d-flex align-items-center justify-content-center mx-auto mb-2 shadow-sm"
                         style="width: 50px; height: 50px;">
                        <i class="fas fa-check"></i>
                    </div>
                    <small class="fw-bold ${step3Class === 'text-primary' ? 'text-dark' : 'text-muted'} d-block">Delivered</small>
                </div>

            </div>
        </div>
    `;
}

// ---------- RESEND WHATSAPP ----------
function resendWhatsApp(orderId) {
    const btn = event.currentTarget;
    const originalHtml = btn.innerHTML;

    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Sending...`;

    $.ajax({
        url: `/api/orders/${orderId}/resend-whatsapp`,
        method: "POST",
        success: function (res) {
            if (res.success) {
                alert("Order details sent to your WhatsApp!");
            } else {
                alert("Error: " + res.message);
            }
        },
        error: function (err) {
            alert("Failed to send WhatsApp. Please try again later.");
        },
        complete: function () {
            btn.disabled = false;
            btn.innerHTML = originalHtml;
        }
    });
}



