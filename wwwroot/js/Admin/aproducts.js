// ===============================
// PRODUCT MANAGEMENT - COMPLETE
// ===============================

let products = [];
let filteredProducts = [];
let categories = [];
let currentProductId = null;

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
// DOM READY
// ===============================
$(document).ready(function () {
    // Guard: Only run on product page
    if (!document.getElementById("productsTableBody")) {
        return;
    }

    console.log("Product Management loaded");

    // Initialize
    loadCategories();
    loadProducts();

    // Event Listeners
    $("#addProductBtn").on("click", openAddModal);
    $("#saveProductBtn").on("click", saveProduct);
    $("#confirmDeleteBtn").on("click", confirmDelete);
    $("#refreshBtn").on("click", loadProducts);
    $("#searchInput").on("input", filterProducts);
    $("#categoryFilter, #statusFilter").on("change", filterProducts);
    $("#clearFilters").on("click", clearFilters);
    $("#imageUrl, #thumbnailUrl").on("input", previewImage);

    // Character counters for meta fields
    $("#metaTitle").on("input", function () {
        $("#metaTitleCount").text($(this).val().length);
    });

    $("#metaDescription").on("input", function () {
        $("#metaDescCount").text($(this).val().length);
    });

    // Auto-generate slug from name
    $("#name").on("blur", function () {
        if (!$("#slug").val()) {
            $("#slug").val(generateSlug($(this).val()));
        }
    });
});

// ===============================
// LOAD CATEGORIES
// ===============================
async function loadCategories() {
    try {
        const res = await fetch("/api/categories", {
            headers: authHeaders()
        });

        if (!res.ok) throw new Error("Failed to load categories");

        categories = await res.json();

        // Populate category dropdowns
        const categoryDropdowns = ["#categoryId", "#categoryFilter"];
        categoryDropdowns.forEach(selector => {
            const dropdown = $(selector);
            categories.forEach(cat => {
                if (selector === "#categoryFilter" && dropdown.find('option').length === 1) {
                    dropdown.append(`<option value="${cat.id}">${cat.name}</option>`);
                } else if (selector === "#categoryId") {
                    dropdown.append(`<option value="${cat.id}">${cat.name}</option>`);
                }
            });
        });
    } catch (err) {
        console.error("Error loading categories:", err);
    }
}

// ===============================
// LOAD PRODUCTS
// ===============================
async function loadProducts() {
    try {
        showLoading(true);

        const res = await fetch("/api/products", {
            headers: authHeaders()
        });

        if (!res.ok) throw new Error("Failed to load products");

        products = await res.json();
        filteredProducts = [...products];

        renderProductsTable();
        updateStats();
    } catch (err) {
        console.error("Error loading products:", err);
        showNotification("Error loading products", "error");
    } finally {
        showLoading(false);
    }
}

// ===============================
// RENDER PRODUCTS TABLE
// ===============================
function renderProductsTable() {
    const tbody = $("#productsTableBody");
    tbody.empty();

    if (filteredProducts.length === 0) {
        tbody.html(`
            <tr>
                <td colspan="8" class="text-center py-4">
                    <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                    <p>No products found</p>
                </td>
            </tr>
        `);
        return;
    }

    filteredProducts.forEach(product => {
        // Handle colors & sizes - handle both array and string cases
        let displayColors = "-";
        if (Array.isArray(product.colors) && product.colors.length > 0) {
            displayColors = product.colors.join(", ");
        } else if (product.colors && typeof product.colors === 'string') {
            displayColors = product.colors.split(',').filter(c => c.trim()).join(", ");
        }

        let displaySizes = "-";
        if (Array.isArray(product.sizes) && product.sizes.length > 0) {
            displaySizes = product.sizes.join(", ");
        } else if (product.sizes && typeof product.sizes === 'string') {
            displaySizes = product.sizes.split(',').filter(s => s.trim()).join(", ");
        }

        const row = `
            <tr>
                <td>
                    <img src="${product.imageUrl || '/images/products/default.png'}"
                         style="width:50px;height:50px;object-fit:cover;border-radius:6px"
                         onerror="this.src='/images/products/default.png'">
                </td>
                <td><strong>${product.name}</strong></td>
                <td><span class="badge bg-light text-dark">${getCategoryName(product.categoryId)}</span></td>
                <td>
                    ${product.discountedPrice ?
                `<span class="text-muted small text-decoration-line-through">₹${product.price}</span><br> 
                         <strong class="text-danger">₹${product.discountedPrice}</strong>` :
                `<strong>₹${product.price}</strong>`}
                </td>
                <td>
                    <span class="badge ${getStockBadgeClass(product.stockQuantity)}">
                        ${product.stockQuantity}
                    </span>
                </td>
                <td><small>${displayColors}</small></td>
                <td><small>${displaySizes}</small></td>
                <td>
                    <span class="badge ${product.isActive ? 'bg-success' : 'bg-secondary'}">
                        ${product.isActive ? 'Active' : 'Inactive'}
                    </span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-primary" onclick="editProduct(${product.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-warning text-dark" onclick="window.location.href='/Admin/ProductVariant/Index?productId=${product.id}'" title="Manage Variants">
                            <i class="fas fa-layer-group"></i>
                        </button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        tbody.append(row);
    });
}

// ===============================
// HELPER FUNCTIONS
// ===============================
function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : "-";
}

function getStockBadgeClass(stock) {
    if (stock === 0) return 'bg-danger';
    if (stock < 10) return 'bg-warning text-dark';
    return 'bg-success';
}

// ===============================
// UPDATE STATS
// ===============================
function updateStats() {
    const total = products.length;
    const active = products.filter(p => p.isActive).length;
    const lowStock = products.filter(p => p.stockQuantity < 10 && p.stockQuantity > 0).length;
    const totalValue = products.reduce((sum, p) => sum + (p.discountedPrice || p.price) * p.stockQuantity, 0);

    $("#totalProducts").text(total);
    $("#activeProducts").text(active);
    $("#lowStockProducts").text(lowStock);
    $("#totalValue").text(`₹${totalValue.toFixed(2)}`);
}

// ===============================
// FILTER PRODUCTS
// ===============================
function filterProducts() {
    const search = $("#searchInput").val().toLowerCase();
    const categoryId = $("#categoryFilter").val();
    const status = $("#statusFilter").val();

    filteredProducts = products.filter(product => {
        const matchSearch = !search ||
            product.name.toLowerCase().includes(search) ||
            (product.description && product.description.toLowerCase().includes(search));

        const matchCategory = !categoryId || product.categoryId == categoryId;

        const matchStatus = !status || product.isActive.toString() === status;

        return matchSearch && matchCategory && matchStatus;
    });

    renderProductsTable();
}

// ===============================
// CLEAR FILTERS
// ===============================
function clearFilters() {
    $("#searchInput").val("");
    $("#categoryFilter").val("");
    $("#statusFilter").val("");
    filterProducts();
}

// ===============================
// OPEN ADD MODAL
// ===============================
function openAddModal() {
    currentProductId = null;
    $("#modalTitle").text("Add New Product");
    $("#productForm")[0].reset();
    $("#productForm").removeClass("was-validated");
    $("#productId").val("");
    $("#isActive").prop("checked", true);
    currentVariants = [];
    renderVariantsTable();
    $("#metaTitleCount").text("0");
    $("#metaDescCount").text("0");

    // Switch to first tab
    if (typeof bootstrap !== 'undefined') {
        new bootstrap.Tab(document.getElementById('basic-tab')).show();
    } else {
        $("#basic-tab").tab("show");
    }

    $("#productModal").modal("show");
}

//===============================
// EDIT PRODUCT
// ===============================
// Global variants array
let currentVariants = [];

// ... (existing code)

// ===============================
// EDIT PRODUCT
// ===============================
async function editProduct(id) {
    try {
        const res = await fetch(`/api/products/${id}`, {
            headers: authHeaders()
        });

        if (!res.ok) throw new Error("Failed to load product");

        const product = await res.json();
        currentProductId = id;
        currentVariants = product.variants || []; // Load existing variants

        $("#modalTitle").text("Edit Product");
        $("#productId").val(product.id);

        // Basic Info Tab
        $("#name").val(product.name || "");
        $("#sku").val(product.sku || "");
        $("#categoryId").val(product.categoryId || "");
        $("#brand").val(product.brand || "");
        $("#price").val(product.price || "");
        $("#discountedPrice").val(product.discountedPrice || "");
        $("#stockQuantity").val(product.stockQuantity || 0);
        $("#description").val(product.description || "");

        // Details Tab
        $("#sizes").val(product.sizes || "");
        $("#colors").val(product.colors || "");
        $("#material").val(product.material || "");
        $("#isOnSale").prop("checked", product.isOnSale || false);
        $("#isFeatured").prop("checked", product.isFeatured || false);
        $("#isNewArrival").prop("checked", product.isNewArrival || false);
        $("#isActive").prop("checked", product.isActive !== false);

        // Media Tab
        $("#imageUrl").val(product.imageUrl || "");
        $("#thumbnailUrl").val(product.thumbnailUrl || "");

        // SEO Tab
        $("#slug").val(product.slug || "");
        $("#metaTitle").val(product.metaTitle || "");
        $("#metaDescription").val(product.metaDescription || "");

        // Update character counters
        $("#metaTitleCount").text((product.metaTitle || "").length);
        $("#metaDescCount").text((product.metaDescription || "").length);

        // Preview images
        previewImage();

        // Render Variants
        renderVariantsTable();

        // Switch to first tab
        if (typeof bootstrap !== 'undefined') {
            new bootstrap.Tab(document.getElementById('basic-tab')).show();
        } else {
            $("#basic-tab").tab("show");
        }

        $("#productModal").modal("show");
    } catch (err) {
        console.error("Error loading product:", err);
        showNotification("Error loading product details", "error");
    }
}

// ===============================
// VARIANTS MANAGEMENT
// ===============================

// Render existing variants
function renderVariantsTable() {
    const tbody = $("#variantsTableBodyInModal");
    tbody.empty();

    if (currentVariants && currentVariants.length > 0) {
        $("#noVariantsMsg").hide();
        currentVariants.forEach(v => addVariantRow(v));
    } else {
        $("#noVariantsMsg").show();
    }
}

// Add Variant Row (UI)
function addVariantRow(variant = {}) {
    $("#noVariantsMsg").hide();

    const rowId = Date.now(); // Unique ID for row
    const color = variant.color || "";
    const size = variant.size || "";
    const stock = variant.stockQuantity || 0; // Default to 0
    const price = variant.priceOverride || "";
    const image = variant.imageUrl || "";

    const row = `
        <tr data-row-id="${rowId}">
            <td>
                <input type="hidden" class="variant-id" value="${variant.id || 0}">
                <input type="text" class="form-control form-control-sm variant-color" value="${color}" placeholder="Red">
            </td>
            <td><input type="text" class="form-control form-control-sm variant-size" value="${size}" placeholder="M"></td>
            <td><input type="number" class="form-control form-control-sm variant-stock" value="${stock}" min="0"></td>
            <td><input type="number" class="form-control form-control-sm variant-price" value="${price}" step="0.01" placeholder="Override"></td>
            <td><input type="text" class="form-control form-control-sm variant-image" value="${image}" placeholder="Image URL"></td>
            <td class="text-center">
                <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeVariantRow(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `;

    $("#variantsTableBodyInModal").append(row);
}

// Remove Variant Row
window.removeVariantRow = function (btn) {
    $(btn).closest("tr").remove();
    if ($("#variantsTableBodyInModal tr").length === 0) {
        $("#noVariantsMsg").show();
    }
}

// Bind Add Button
$(document).ready(function () {
    $("#addVariantBtnInModal").on("click", function () {
        addVariantRow();
    });
});


// ===============================
// SAVE PRODUCT (CREATE/UPDATE)
// ===============================
async function saveProduct() {
    const form = $("#productForm")[0];
    if (!form.checkValidity()) {
        form.classList.add("was-validated");
        return;
    }

    // Generate slug if empty
    let slug = $("#slug").val().trim();
    if (!slug) {
        slug = generateSlug($("#name").val().trim());
        $("#slug").val(slug);
    }

    // Collect sizes and colors as arrays
    const sizesInput = $("#sizes").val().trim();
    const colorsInput = $("#colors").val().trim();

    const sizes = sizesInput ? sizesInput.split(',').map(s => s.trim()) : [];
    const colors = colorsInput ? colorsInput.split(',').map(c => c.trim()) : [];

    // Create FormData object
    const formData = new FormData();
    formData.append("Name", $("#name").val().trim());
    formData.append("SKU", $("#sku").val().trim());
    formData.append("CategoryId", parseInt($("#categoryId").val()));
    formData.append("Brand", $("#brand").val().trim() || "");
    formData.append("Price", parseFloat($("#price").val()));
    formData.append("DiscountedPrice", $("#discountedPrice").val() ? parseFloat($("#discountedPrice").val()) : 0);
    formData.append("StockQuantity", parseInt($("#stockQuantity").val()));
    formData.append("Description", $("#description").val().trim() || "");
    formData.append("Material", $("#material").val().trim() || "");
    formData.append("ImageUrl", $("#imageUrl").val().trim() || "");
    formData.append("ThumbnailUrl", $("#thumbnailUrl").val().trim() || "");
    formData.append("IsOnSale", $("#isOnSale").is(":checked"));
    formData.append("IsActive", $("#isActive").is(":checked"));

    // Add sizes and colors as arrays
    sizes.forEach(size => formData.append("Sizes", size));
    colors.forEach(color => formData.append("Colors", color));

    // COLLECT VARIANTS FROM TABLE
    const variantRows = $("#variantsTableBodyInModal tr");
    let variantIndex = 0;
    variantRows.each(function (i, tr) {
        const row = $(tr);
        const id = row.find(".variant-id").val() || 0;
        const color = row.find(".variant-color").val()?.trim();
        const size = row.find(".variant-size").val()?.trim();
        const stock = row.find(".variant-stock").val();
        const price = row.find(".variant-price").val(); // Can be empty
        const image = row.find(".variant-image").val()?.trim();

        if (color && size) { // Ensure required fields
            formData.append(`Variants[${variantIndex}].Id`, id);
            formData.append(`Variants[${variantIndex}].Color`, color);
            formData.append(`Variants[${variantIndex}].Size`, size);
            formData.append(`Variants[${variantIndex}].StockQuantity`, parseInt(stock) || 0);
            if (price) formData.append(`Variants[${variantIndex}].PriceOverride`, parseFloat(price));
            if (image) formData.append(`Variants[${variantIndex}].ImageUrl`, image);
            variantIndex++;
        }
    });

    try {
        const isEdit = currentProductId !== null;
        const url = isEdit ? `/api/products/${currentProductId}` : "/api/products";
        const method = isEdit ? "PUT" : "POST";

        const res = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });

        if (!res.ok) {
            const error = await res.text();
            throw new Error(error || "Failed to save product");
        }

        showNotification(isEdit ? "Product updated successfully!" : "Product created successfully!", "success");
        $("#productModal").modal("hide");
        loadProducts();
    } catch (err) {
        console.error("Error saving product:", err);
        showNotification(err.message || "Error saving product", "error");
    }
}

// ===============================
// GENERATE SLUG FROM NAME
// ===============================
function generateSlug(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// ===============================
// DELETE PRODUCT
// ===============================
function deleteProduct(id) {
    currentProductId = id;
    const product = products.find(p => p.id === id);
    $("#deleteMessage").text(`Are you sure you want to delete "${product?.name || 'this product'}"?`);
    $("#deleteModal").modal("show");
}

async function confirmDelete() {
    if (!currentProductId) return;

    try {
        const res = await fetch(`/api/products/${currentProductId}`, {
            method: "DELETE",
            headers: authHeaders()
        });

        if (!res.ok) throw new Error("Failed to delete product");

        showNotification("Product deleted successfully!", "success");
        $("#deleteModal").modal("hide");
        loadProducts();
    } catch (err) {
        console.error("Error deleting product:", err);
        showNotification("Error deleting product", "error");
    }
}

// ===============================
// PREVIEW IMAGE
// ===============================
function previewImage() {
    const mainUrl = $("#imageUrl").val().trim();
    const thumbUrl = $("#thumbnailUrl").val().trim();
    const preview = $("#imagePreview");

    preview.empty();

    if (mainUrl) {
        preview.append(`
            <div>
                <small class="text-muted d-block mb-1">Main Image</small>
                <img src="${mainUrl}" 
                     style="max-width: 150px; max-height: 150px; border-radius: 8px; object-fit: cover;"
                     onerror="this.src='/images/products/default.png'">
            </div>
        `);
    }

    if (thumbUrl) {
        preview.append(`
            <div>
                <small class="text-muted d-block mb-1">Thumbnail</small>
                <img src="${thumbUrl}" 
                     style="max-width: 100px; max-height: 100px; border-radius: 8px; object-fit: cover;"
                     onerror="this.src='/images/products/default.png'">
            </div>
        `);
    }
}

// ===============================
// LOADING STATE
// ===============================
function showLoading(show) {
    if (show) {
        $("#loadingRow").show();
    } else {
        $("#loadingRow").hide();
    }
}

// ===============================
// NOTIFICATION
// ===============================
function showNotification(message, type = "info") {
    const alertClass = type === "success" ? "alert-success" :
        type === "error" ? "alert-danger" : "alert-info";

    const alert = $(`
        <div class="alert ${alertClass} alert-dismissible fade show position-fixed top-0 end-0 m-3" 
             role="alert" style="z-index: 9999;">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `);

    $("body").append(alert);

    setTimeout(() => {
        alert.alert("close");
    }, 3000);
}
