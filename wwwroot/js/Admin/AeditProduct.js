// Edit Product Page JavaScript
$(document).ready(function () {
    // Initialize
    init();

    function init() {
        setupEventListeners();
        setupImageUpload();
        updateFormValidation();
    }

    function setupEventListeners() {
        // Save Button
        $('#saveBtn').on('click', saveProduct);

        // Cancel Button
        $('#cancelBtn').on('click', function () {
            if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
                window.location.href = '/Admin/Products/Details/1';
            }
        });

        // Delete Button
        $('#deleteBtn').on('click', showDeleteModal);

        // Confirm Delete Button
        $('#confirmDeleteBtn').on('click', deleteProduct);

        // Delete Confirmation Checkbox
        $('#confirmDelete').on('change', function () {
            $('#confirmDeleteBtn').prop('disabled', !$(this).is(':checked'));
        });

        // Add Variant Button
        $('#addVariantBtn').on('click', showVariantModal);

        // Save Variant Button
        $('#saveVariantBtn').on('click', saveVariant);

        // Variant Actions
        $(document).on('click', '.edit-variant', editVariant);
        $(document).on('click', '.delete-variant', deleteVariant);

        // Image Actions
        $(document).on('click', '.set-main', setMainImage);
        $(document).on('click', '.delete-image', deleteImage);

        // Browse Files Button
        $('#browseBtn').on('click', function () {
            $('#imageUpload').click();
        });

        // Image Upload Change
        $('#imageUpload').on('change', handleImageUpload);

        // Drag and Drop for Images
        $('#uploadArea').on('dragover', handleDragOver);
        $('#uploadArea').on('dragleave', handleDragLeave);
        $('#uploadArea').on('drop', handleDrop);
    }

    function setupImageUpload() {
        // Initialize image upload area
        const uploadArea = $('#uploadArea');

        uploadArea.on('click', function () {
            $('#imageUpload').click();
        });
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        $('#uploadArea').css({
            'border-color': '#4361ee',
            'background-color': 'rgba(67, 97, 238, 0.05)'
        });
    }

    function handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        $('#uploadArea').css({
            'border-color': '#dee2e6',
            'background-color': 'transparent'
        });
    }

    function handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();

        $('#uploadArea').css({
            'border-color': '#dee2e6',
            'background-color': 'transparent'
        });

        const files = e.originalEvent.dataTransfer.files;
        handleImageFiles(files);
    }

    function handleImageUpload(e) {
        const files = e.target.files;
        handleImageFiles(files);
    }

    function handleImageFiles(files) {
        if (!files || files.length === 0) return;

        // In a real app, you would upload to server
        // For demo, we'll just add placeholder images

        Array.from(files).forEach((file, index) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    addImageToGallery(e.target.result, `Uploaded Image ${index + 1}`);
                };
                reader.readAsDataURL(file);
            }
        });

        // Reset file input
        $('#imageUpload').val('');
    }

    function addImageToGallery(imageUrl, title) {
        const imageHtml = `
            <div class="col-md-4 mb-3">
                <div class="image-container">
                    <img src="${imageUrl}" 
                         class="img-fluid rounded" 
                         alt="${title}"
                         onerror="this.src='https://via.placeholder.com/300x200?text=Image+Error'">
                    <div class="image-actions">
                        <button class="btn btn-sm btn-outline-primary set-main">
                            <i class="far fa-star"></i> Set as Main
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-image">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        $('#imageGallery').append(imageHtml);
        showToast('Image added successfully!', 'success');
    }

    function setMainImage() {
        const container = $(this).closest('.image-container');
        const mainBadge = container.find('.main-badge');

        // Remove main from all images
        $('.image-container').removeClass('main-image');
        $('.main-badge').remove();
        $('.set-main').html('<i class="far fa-star"></i> Set as Main');
        $('.set-main').removeClass('btn-primary').addClass('btn-outline-primary');

        // Set this as main
        container.addClass('main-image');
        container.append('<div class="main-badge">Main</div>');
        $(this).html('<i class="fas fa-star"></i> Set as Main');
        $(this).removeClass('btn-outline-primary').addClass('btn-primary');

        showToast('Main image updated!', 'success');
    }

    function deleteImage() {
        const container = $(this).closest('.col-md-4');
        const isMain = container.find('.main-badge').length > 0;

        if (isMain && confirm('This is the main image. Are you sure you want to delete it?')) {
            container.remove();
            showToast('Image deleted!', 'warning');
        } else if (!isMain) {
            container.remove();
            showToast('Image deleted!', 'warning');
        }
    }

    function showVariantModal() {
        $('#variantModal').modal('show');
    }

    function saveVariant() {
        const size = $('#variantSize').val();
        const color = $('#variantColor').val();
        const price = $('#variantPrice').val();
        const stock = $('#variantStock').val();
        const sku = $('#variantSku').val();

        if (!size || !color || !price || !stock) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        const variantHtml = `
            <div class="variant-item">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <strong>Size: ${size} | Color: ${color}</strong>
                    <div class="variant-actions">
                        <button class="btn btn-sm btn-outline-primary edit-variant">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-variant">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="row">
                    <div class="col-6">
                        <small>Price: $${parseFloat(price).toFixed(2)}</small>
                    </div>
                    <div class="col-6">
                        <small>Stock: ${stock} units</small>
                    </div>
                </div>
            </div>
        `;

        $('#variantsList').append(variantHtml);
        $('#variantModal').modal('hide');
        resetVariantForm();
        showToast('Variant added successfully!', 'success');
    }

    function editVariant() {
        const variantItem = $(this).closest('.variant-item');
        const variantText = variantItem.find('strong').text();

        // Extract data from variant text
        const sizeMatch = variantText.match(/Size: (\w+)/);
        const colorMatch = variantText.match(/Color: (\w+)/);

        if (sizeMatch && colorMatch) {
            $('#variantSize').val(sizeMatch[1]);
            $('#variantColor').val(colorMatch[1]);

            // Extract price and stock
            const priceText = variantItem.find('small').eq(0).text();
            const stockText = variantItem.find('small').eq(1).text();

            const price = priceText.match(/\$([\d,.]+)/);
            const stock = stockText.match(/(\d+)/);

            if (price) $('#variantPrice').val(price[1].replace(/,/g, ''));
            if (stock) $('#variantStock').val(stock[1]);

            // Store reference for updating
            variantItem.data('editing', true);

            $('#variantModal .modal-title').text('Edit Variant');
            $('#variantModal').modal('show');
        }
    }

    function deleteVariant() {
        if (confirm('Are you sure you want to delete this variant?')) {
            $(this).closest('.variant-item').remove();
            showToast('Variant deleted!', 'warning');
        }
    }

    function resetVariantForm() {
        $('#variantForm')[0].reset();
        $('#variantModal .modal-title').text('Add Variant');
    }

    function saveProduct() {
        const form = $('#editProductForm')[0];

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            showToast('Please fill all required fields', 'error');
            return;
        }

        // Get form data
        const productData = {
            id: $('#productId').val(),
            name: $('#productName').val(),
            category: $('#category').val(),
            categoryName: $('#category option:selected').text(),
            brand: $('#brand').val(),
            description: $('#description').val(),
            price: parseFloat($('#price').val()),
            comparePrice: parseFloat($('#comparePrice').val()) || null,
            costPrice: parseFloat($('#costPrice').val()) || null,
            stock: parseInt($('#stock').val()),
            lowStockThreshold: parseInt($('#lowStockThreshold').val()) || 10,
            weight: parseFloat($('#weight').val()) || null,
            tags: $('#tags').val().split(',').map(tag => tag.trim()),
            vendor: $('#vendor').val(),
            isActive: $('#isActive').is(':checked'),
            isFeatured: $('#isFeatured').is(':checked'),
            trackInventory: $('#trackInventory').is(':checked'),
            publishedDate: $('#publishedDate').val(),
            seoTitle: $('#seoTitle').val(),
            seoDescription: $('#seoDescription').val(),
            seoKeywords: $('#seoKeywords').val().split(',').map(kw => kw.trim()),
            seoUrl: $('#seoUrl').val(),
            collections: $('#collections').val(),
            relatedProducts: $('#relatedProducts').val()
        };

        // In a real app, you would send this to the server
        console.log('Saving product:', productData);

        // Show loading
        $('#saveBtn').prop('disabled', true);
        $('#saveBtn').html('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Saving...');

        // Simulate API call
        setTimeout(() => {
            showToast('Product updated successfully!', 'success');
            $('#saveBtn').prop('disabled', false);
            $('#saveBtn').html('<i class="fas fa-save"></i> Save Changes');

            // Redirect to details page after 1.5 seconds
            setTimeout(() => {
                window.location.href = '/Admin/Products/Details/1';
            }, 1500);
        }, 2000);
    }

    function showDeleteModal() {
        $('#deleteModal').modal('show');
    }

    function deleteProduct() {
        if (!$('#confirmDelete').is(':checked')) {
            showToast('Please confirm deletion', 'error');
            return;
        }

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

    function updateFormValidation() {
        // Real-time validation
        $('input[required], select[required]').on('blur', function () {
            $(this).addClass('touched');
            validateField($(this));
        });

        // Price validation
        $('#price, #comparePrice, #costPrice').on('change', function () {
            const price = parseFloat($('#price').val()) || 0;
            const comparePrice = parseFloat($('#comparePrice').val()) || 0;
            const costPrice = parseFloat($('#costPrice').val()) || 0;

            if (comparePrice > 0 && price >= comparePrice) {
                $('#comparePrice').addClass('is-invalid');
                $('#comparePrice').next('.invalid-feedback').text('Compare price should be higher than selling price');
            } else {
                $('#comparePrice').removeClass('is-invalid');
            }

            if (costPrice > 0 && costPrice >= price) {
                $('#costPrice').addClass('is-invalid');
                $('#costPrice').next('.invalid-feedback').text('Cost price should be lower than selling price');
            } else {
                $('#costPrice').removeClass('is-invalid');
            }
        });
    }

    function validateField(field) {
        if (field.hasClass('touched')) {
            if (field.is(':invalid') || (field.is('[required]') && !field.val())) {
                field.addClass('is-invalid');
                return false;
            } else {
                field.removeClass('is-invalid');
                return true;
            }
        }
        return true;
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
});