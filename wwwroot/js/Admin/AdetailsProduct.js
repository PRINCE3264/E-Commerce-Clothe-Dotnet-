// Product Details Page JavaScript
$(document).ready(function () {
    // Initialize
    init();

    function init() {
        setupEventListeners();
        initializeTabs();
    }

    function setupEventListeners() {
        // Print Button
        $('#printBtn').on('click', printPage);

        // Delete Button
        $('#deleteBtn').on('click', showDeleteModal);

        // Confirm Delete Button
        $('#confirmDeleteBtn').on('click', deleteProduct);

        // Delete Confirmation Checkbox
        $('#deleteConfirm').on('change', function () {
            $('#confirmDeleteBtn').prop('disabled', !$(this).is(':checked'));
        });

        // Quick Actions
        $('#adjustStockBtn').on('click', showAdjustStockModal);
        $('#addDiscountBtn').on('click', addDiscount);
        $('#duplicateBtn').on('click', duplicateProduct);
        $('#exportDataBtn').on('click', exportProductData);
        $('#viewInStoreBtn').on('click', viewInStore);

        // Save Stock Adjustment
        $('#saveAdjustmentBtn').on('click', saveStockAdjustment);

        // Adjustment Type Change
        $('#adjustmentType').on('change', updateAdjustmentUI);
    }

    function initializeTabs() {
        // Initialize Bootstrap tabs
        const triggerTabList = [].slice.call(document.querySelectorAll('#detailsTab button'));
        triggerTabList.forEach(function (triggerEl) {
            const tabTrigger = new bootstrap.Tab(triggerEl);

            triggerEl.addEventListener('click', function (event) {
                event.preventDefault();
                tabTrigger.show();
            });
        });
    }

    function changeMainImage(imageUrl) {
        $('#mainImage').attr('src', imageUrl);

        // Update active thumbnail
        $('.product-thumbnails .img-thumbnail').removeClass('active');
        $(event.target).addClass('active');
    }

    function printPage() {
        window.print();
    }

    function showDeleteModal() {
        $('#deleteModal').modal('show');
    }

    function deleteProduct() {
        $('#confirmDeleteBtn').prop('disabled', true);
        $('#confirmDeleteBtn').html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Deleting...');

        // Simulate API call
        setTimeout(() => {
            $('#deleteModal').modal('hide');
            showToast('Product deleted successfully!', 'success');

            // Redirect to products list after 1.5 seconds
            setTimeout(() => {
                window.location.href = '/Admin/Products';
            }, 1500);
        }, 2000);
    }

    function showAdjustStockModal() {
        $('#adjustStockModal').modal('show');
    }

    function updateAdjustmentUI() {
        const type = $('#adjustmentType').val();
        const currentStock = 45; // This should come from server

        switch (type) {
            case 'add':
                $('#adjustmentAmount').attr('placeholder', 'Enter amount to add');
                break;
            case 'remove':
                $('#adjustmentAmount').attr('placeholder', 'Enter amount to remove');
                break;
            case 'set':
                $('#adjustmentAmount').attr('placeholder', `Current: ${currentStock} units`);
                break;
        }
    }

    function saveStockAdjustment() {
        const type = $('#adjustmentType').val();
        const amount = parseInt($('#adjustmentAmount').val()) || 0;
        const reason = $('#adjustmentReason').val();

        if (amount <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }

        if (!reason.trim()) {
            showToast('Please enter a reason for adjustment', 'error');
            return;
        }

        $('#saveAdjustmentBtn').prop('disabled', true);
        $('#saveAdjustmentBtn').html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Saving...');

        // Simulate API call
        setTimeout(() => {
            $('#adjustStockModal').modal('hide');
            showToast(`Stock ${type === 'add' ? 'increased' : type === 'remove' ? 'decreased' : 'set'} successfully!`, 'success');

            // Reset form
            $('#adjustStockForm')[0].reset();
            $('#saveAdjustmentBtn').prop('disabled', false);
            $('#saveAdjustmentBtn').text('Save Adjustment');

            // In a real app, you would reload the stock data
            updateStockDisplay();
        }, 2000);
    }

    function updateStockDisplay() {
        // This would fetch updated stock data from server
        console.log('Updating stock display...');
    }

    function addDiscount() {
        showToast('Discount feature coming soon!', 'info');
    }

    function duplicateProduct() {
        if (confirm('Create a copy of this product?')) {
            // Show loading
            $('#duplicateBtn').prop('disabled', true);
            $('#duplicateBtn').html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Duplicating...');

            // Simulate API call
            setTimeout(() => {
                showToast('Product duplicated successfully!', 'success');
                $('#duplicateBtn').prop('disabled', false);
                $('#duplicateBtn').html('<i class="fas fa-copy"></i> Duplicate Product');

                // In a real app, you would redirect to the new product's edit page
            }, 2000);
        }
    }

    function exportProductData() {
        // Create export data
        const productData = {
            id: 1,
            name: 'Floral Anarkali Kurta',
            sku: 'PROD-001',
            category: 'Kurtas',
            price: 2499.00,
            stock: 45,
            variants: [
                { size: 'M', color: 'Red', price: 2499, stock: 15 },
                { size: 'L', color: 'Red', price: 2599, stock: 20 },
                { size: 'M', color: 'Blue', price: 2499, stock: 10 }
            ],
            sales: {
                totalSold: 125,
                revenue: 312375,
                averageRating: 4.7
            }
        };

        // Convert to JSON
        const dataStr = JSON.stringify(productData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

        // Create download link
        const exportFileDefaultName = `product-${productData.sku}-${new Date().toISOString().split('T')[0]}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();

        showToast('Product data exported successfully!', 'success');
    }

    function viewInStore() {
        // Open product in new tab
        const productUrl = 'https://clothshop.com/products/floral-anarkali-kurta-ethnic';
        window.open(productUrl, '_blank');
    }

    function showToast(message, type = 'info') {
        // Create toast element
        const toastId = 'toast-' + Date.now();
        const toastHtml = `
            <div id="${toastId}" class="toast align-items-center text-bg-${type === 'error' ? 'danger' : type} border-0" role="alert">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                </div>
            </div>
        `;

        // Add to container
        if (!$('.toast-container').length) {
            $('body').append('<div class="toast-container position-fixed bottom-0 end-0 p-3"></div>');
        }

        $('.toast-container').append(toastHtml);

        // Show toast
        const toastElement = $('#' + toastId);
        const toast = new bootstrap.Toast(toastElement, {
            autohide: true,
            delay: 3000
        });
        toast.show();

        // Remove after hide
        toastElement.on('hidden.bs.toast', function () {
            $(this).remove();
        });
    }

    // Additional helper functions
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    function formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Initialize on page load
    $(window).on('load', function () {
        // Update dynamic data if needed
        updateRealTimeData();
    });

    function updateRealTimeData() {
        // This would fetch real-time data from server
        // For demo, we'll just update some elements

        const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        $('.last-updated').text(`Last updated: ${currentTime}`);
    }

    // Auto-refresh data every 30 seconds
    setInterval(updateRealTimeData, 30000);
});