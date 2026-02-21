// ===============================
// GLOBAL VARIABLES
// ===============================
let allOrders = [];
let filteredOrders = [];

// ===============================
// AUTH HEADERS
// ===============================
function authHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

// ===============================
// INITIALIZE
// ===============================
document.addEventListener('DOMContentLoaded', function () {
    loadOrders();

    // Search filter
    document.getElementById('searchOrders')?.addEventListener('input', filterOrders);
    document.getElementById('statusFilter')?.addEventListener('change', filterOrders);
});

// ===============================
// LOAD ORDERS
// ===============================
async function loadOrders() {
    try {
        showLoading(true);

        const response = await fetch('/api/admin/orders', {
            credentials: 'include',
            headers: authHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load orders');
        }

        const result = await response.json();
        allOrders = result.data || [];
        filteredOrders = [...allOrders];

        updateStats();
        renderOrders();

    } catch (error) {
        console.error('Error loading orders:', error);
        showNotification('Error loading orders', 'error');
    } finally {
        showLoading(false);
    }
}

// ===============================
// UPDATE STATS
// ===============================
function updateStats() {
    const getCount = (status) => allOrders.filter(o => {
        const s = (o.orderStatus || o.OrderStatus || "").toLowerCase();
        return s === status.toLowerCase();
    }).length;

    const setStat = (id, status) => {
        const el = document.getElementById(id);
        if (el) el.textContent = getCount(status);
    };

    setStat('pendingCount', 'Pending');
    setStat('processingCount', 'Processing');
    setStat('shippedCount', 'Shipped');
    setStat('completedCount', 'Delivered');
    setStat('cancelledCount', 'Cancelled');
}

// ===============================
// FILTER ORDERS
// ===============================
function filterOrders() {
    const searchTerm = document.getElementById('searchOrders').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;

    filteredOrders = allOrders.filter(order => {
        // Defensive property access for matching
        const orderNum = (order.orderNumber || order.OrderNumber || "").toLowerCase();
        const email = (order.userEmail || order.UserEmail || "").toLowerCase();
        const name = (order.userName || order.UserName || "").toLowerCase();
        const status = (order.orderStatus || order.OrderStatus || "");

        // Search in phone numbers too (Shipping Address)
        const addr = order.shippingAddress || order.ShippingAddress || {};
        const phone = (addr.phone || addr.Phone || "").toLowerCase();

        const matchesSearch =
            orderNum.includes(searchTerm) ||
            email.includes(searchTerm) ||
            name.includes(searchTerm) ||
            phone.includes(searchTerm);

        const matchesStatus = !statusFilter || status.toLowerCase() === statusFilter.toLowerCase();

        return matchesSearch && matchesStatus;
    });

    renderOrders();
}

// ===============================
// RENDER ORDERS
// ===============================
function renderOrders() {
    const tbody = document.getElementById('ordersTableBody');
    const emptyState = document.getElementById('emptyState');

    if (filteredOrders.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('d-none');
        return;
    }

    emptyState.classList.add('d-none');

    tbody.innerHTML = filteredOrders.map(order => {
        const orderId = order.orderId || order.OrderId;
        const orderNum = order.orderNumber || order.OrderNumber || `ORD-${orderId}`;
        const name = order.userName || order.UserName || 'Customer';
        const email = order.userEmail || order.UserEmail || '';
        const status = order.orderStatus || order.OrderStatus || 'Pending';
        const date = order.createdAt || order.CreatedAt;
        const total = order.totalAmount || order.TotalAmount || 0;
        const itemsCount = (order.items || order.Items || []).length;

        // Get initials for avatar
        const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

        return `
        <tr>
            <td class="ps-4">
                <span class="order-number">${orderNum}</span>
            </td>
            <td>
                <div class="customer-info">
                    <div class="customer-avatar">
                        ${initials}
                    </div>
                    <div class="customer-details">
                        <span class="customer-name">${name}</span>
                        <div class="customer-contact-links">
                            <a href="mailto:${email}" class="cust-link" title="Email: ${email}">
                                <i class="bi bi-envelope-fill text-primary"></i> ${email}
                            </a>
                            ${order.shippingAddress && order.shippingAddress.phone ? `
                            <a href="tel:${order.shippingAddress.phone}" class="cust-link" title="Call: ${order.shippingAddress.phone}">
                                <i class="bi bi-telephone-fill text-success"></i> ${order.shippingAddress.phone}
                            </a>` : ''}
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <div class="date-details">
                    <span class="text-dark fw-bold small d-block">${new Date(date).toLocaleDateString()}</span>
                    <span class="text-muted d-block" style="font-size: 0.75rem;">${new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
            </td>
            <td>
                <div class="items-badge">
                   <span class="badge bg-light text-primary border-0 rounded-pill px-3 py-2 fw-bold" style="font-size: 0.75rem;">
                       <i class="bi bi-bag-check-fill me-1"></i> ${itemsCount} items
                   </span>
                </div>
            </td>
            <td>
                <span class="order-amount">₹${total.toFixed(2)}</span>
            </td>
            <td>
                ${getStatusBadge(status)}
            </td>
            <td class="pe-4">
                <div class="btn-action-group">
                    <button class="btn-action btn-view" onclick="viewOrderDetails(${orderId})" title="View Details">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn-action btn-status" onclick="openStatusModal(${orderId}, '${status}')" title="Update Status">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
}

// ===============================
// VIEW ORDER DETAILS
// ===============================
async function viewOrderDetails(orderId) {
    try {
        const response = await fetch(`/api/admin/orders/${orderId}`, {
            credentials: 'include',
            headers: authHeaders()
        });

        if (!response.ok) {
            throw new Error('Failed to load order details');
        }

        const result = await response.json();
        const order = result.data;

        // Defensive property access for current order
        const orderNum = order.orderNumber || order.OrderNumber || `ORD-${order.orderId || order.OrderId}`;
        const name = order.userName || order.UserName || 'Guest Customer';
        const email = order.userEmail || order.UserEmail || 'No Email';
        const phone = order.shippingPhone || order.ShippingPhone || 'No Phone Number';
        const addressText = order.fullAddress || order.FullAddress || 'Address details not available';
        const status = order.orderStatus || order.OrderStatus || 'Pending';
        const payStatus = order.paymentStatus || order.PaymentStatus || 'Checking...';
        const payMethod = order.paymentMethod || order.PaymentMethod || 'Method...';
        const date = order.createdAt || order.CreatedAt;
        const total = order.totalAmount || order.TotalAmount || 0;
        const shipping = order.shippingCharge || order.ShippingCharge || 0;
        const tax = order.taxAmount || order.TaxAmount || 0;
        const discount = order.discountAmount || order.DiscountAmount || 0;
        const items = order.items || order.Items || [];
        const subtotal = items.reduce((sum, item) => sum + ((item.quantity || item.Quantity || 0) * (item.price || item.Price || 0)), 0);

        const payBadge = payStatus.toLowerCase() === 'paid' || payStatus.toLowerCase() === 'success'
            ? '<span class="badge bg-success">PAID</span>'
            : `<span class="badge bg-warning text-dark">${payStatus.toUpperCase()}</span>`;

        let content = `
            <div class="order-details-grid">
                <!-- 1. Order Information -->
                <div class="details-section">
                    <h6><i class="bi bi-info-circle"></i> Order Details</h6>
                    <table class="details-table">
                        <tr><td>Order ID:</td><td><strong>${orderNum}</strong></td></tr>
                        <tr><td>Date:</td><td>${formatDate(date)}</td></tr>
                        <tr><td>Customer:</td><td><strong>${name}</strong></td></tr>
                        <tr><td>Order Status:</td><td>${getStatusBadge(status)}</td></tr>
                        <tr><td>Payment Mode:</td><td>${payBadge} <small class="text-muted">via ${payMethod}</small></td></tr>
                    </table>
                </div>

                <!-- 2. Price Summary -->
                <div class="details-section">
                    <h6><i class="bi bi-wallet2"></i> Price Summary</h6>
                    <div class="cost-row"><span>Subtotal</span><span>₹${subtotal.toFixed(2)}</span></div>
                    <div class="cost-row"><span>Shipping</span><span>+ ₹${shipping.toFixed(2)}</span></div>
                    <div class="cost-row"><span>Tax</span><span>+ ₹${tax.toFixed(2)}</span></div>
                    ${discount > 0 ? `<div class="cost-row"><span>Discount</span><span class="text-success">- ₹${discount.toFixed(2)}</span></div>` : ''}
                    <div class="cost-row total"><span>Total Amount</span><span class="text-primary">₹${total.toFixed(2)}</span></div>
                </div>

                <!-- 3. Shipping & Contact -->
                <div class="details-section full-width">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h6 class="mb-0"><i class="bi bi-geo-alt-fill"></i> Delivery & Contact Details</h6>
                        <button class="btn btn-sm btn-outline-primary rounded-pill px-3" onclick="openStatusModal(${orderId || order.OrderId}, '${status}')">
                            <i class="bi bi-pencil"></i> Update Status
                        </button>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <p class="mb-2"><strong><i class="bi bi-person"></i> Recipient Name:</strong><br>${name}</p>
                            <p class="mb-2"><strong><i class="bi bi-geo"></i> Shipping Address:</strong><br>${addressText}</p>
                        </div>
                        <div class="col-md-6 border-start">
                            <p class="mb-2"><strong><i class="bi bi-telephone"></i> Contact Phone:</strong><br>${phone}</p>
                            <p class="mb-0"><strong><i class="bi bi-envelope"></i> Email Info:</strong><br>${email}</p>
                        </div>
                    </div>
                </div>`;

        // 4. Order Items
        content += `
                <div class="details-section full-width">
                    <h6><i class="bi bi-cart"></i> Order Items</h6>
                    <table class="items-table">
                        <thead>
                            <tr><th>Product</th><th>Quantity</th><th>Price</th><th>Subtotal</th></tr>
                        </thead>
                        <tbody>
                            ${items.map(item => {
            const pName = item.productName || item.ProductName || 'Product';
            const img = item.imageUrl || item.ImageUrl || '/images/products/default.png';
            const qty = item.quantity || item.Quantity || 0;
            const price = item.price || item.Price || 0;
            const color = item.color || item.Color || '';
            const size = item.size || item.Size || '';
            return `
                                    <tr>
                                        <td>
                                            <div class="product-info">
                                                <img src="${img}" alt="${pName}" class="product-thumb">
                                                <div class="product-details">
                                                    <span>${pName}</span>
                                                    ${(color || size) ? `<small class="text-muted d-block">${color} ${size ? '| ' + size : ''}</small>` : ''}
                                                </div>
                                            </div>
                                        </td>
                                        <td>${qty}</td>
                                        <td><small class="text-muted">${qty} ×</small> ₹${price.toFixed(2)}</td>
                                        <td><strong>₹${(qty * price).toFixed(2)}</strong></td>
                                    </tr>`;
        }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>`;

        document.getElementById('orderDetailsContent').innerHTML = content;
        const modal = new bootstrap.Modal(document.getElementById('orderDetailsModal'));
        modal.show();

    } catch (error) {
        console.error('Error loading order details:', error);
        showNotification('Error loading order details', 'error');
    }
}

// ===============================
// STATUS MODAL LOGIC
// ===============================
function openStatusModal(orderId, currentStatus) {
    const statuses = [
        { name: 'Pending', icon: 'clock-history', color: '#ffb547', class: 'pending' },
        { name: 'Processing', icon: 'gear-fill', color: '#6ad2ff', class: 'processing' },
        { name: 'Shipped', icon: 'truck', color: '#05cd99', class: 'shipped' },
        { name: 'Delivered', icon: 'check2-all', color: '#4318ff', class: 'delivered' },
        { name: 'Cancelled', icon: 'x-octagon-fill', color: '#ee5d50', class: 'cancelled' }
    ];

    let html = '';
    statuses.forEach(s => {
        const isActive = s.name.toLowerCase() === currentStatus.toLowerCase() ? 'active' : '';
        html += `
            <div class="status-selection-item ${s.class} ${isActive}" onclick="confirmStatusUpdate(${orderId}, '${s.name}')">
                <div class="status-icon-wrapper">
                    <i class="bi bi-${s.icon}"></i>
                </div>
                <div class="status-text-info">
                    <span class="status-name">${s.name}</span>
                    <small class="status-desc">Mark order as ${s.name.toLowerCase()}</small>
                </div>
                ${isActive ? '<i class="bi bi-check-circle-fill active-tick"></i>' : '<i class="bi bi-chevron-right arrow-icon"></i>'}
            </div>
        `;
    });

    document.getElementById('statusOptionsList').innerHTML = html;

    // Hide details modal if it's open
    const detailsModal = bootstrap.Modal.getInstance(document.getElementById('orderDetailsModal'));
    if (detailsModal) detailsModal.hide();

    const statusModal = new bootstrap.Modal(document.getElementById('statusModal'));
    statusModal.show();
}

function confirmStatusUpdate(orderId, status) {
    if (confirm(`Change order status to ${status}?`)) {
        updateStatus(orderId, status);
        bootstrap.Modal.getInstance(document.getElementById('statusModal'))?.hide();
    }
}

// ===============================
// UPDATE ORDER STATUS
// ===============================
async function updateStatus(orderId, newStatus) {
    try {
        const response = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            credentials: 'include',
            headers: authHeaders(),
            body: JSON.stringify(newStatus)
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        showNotification(`Order marked as ${newStatus}`, 'success');
        loadOrders();

    } catch (error) {
        console.error('Error updating status:', error);
        showNotification('Error updating order status', 'error');
    }
}

// ===============================
// UTILITY FUNCTIONS
// ===============================
function getStatusBadge(status) {
    const statusClasses = {
        'Pending': 'status-badge status-pending',
        'Processing': 'status-badge status-processing',
        'Shipped': 'status-badge status-shipped',
        'Delivered': 'status-badge status-delivered',
        'Cancelled': 'status-badge status-cancelled'
    };

    const statusIcons = {
        'Pending': 'clock-history',
        'Processing': 'arrow-repeat',
        'Shipped': 'truck',
        'Delivered': 'check-circle-fill',
        'Cancelled': 'x-circle-fill'
    };

    return `<span class="${statusClasses[status] || 'status-badge'}">
        <i class="bi bi-${statusIcons[status] || 'circle'}"></i> ${status}
    </span>`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };

    const dateFormatted = date.toLocaleDateString('en-IN', options);
    const timeFormatted = date.toLocaleTimeString('en-IN', timeOptions);

    return `${dateFormatted} at ${timeFormatted}`;
}

function showLoading(show) {
    document.getElementById('loadingSpinner').style.display = show ? 'flex' : 'none';
}

function showNotification(message, type = 'info') {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.innerHTML = `
        <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'error' ? 'x-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
