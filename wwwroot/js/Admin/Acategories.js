
$(document).ready(function () {
    let categories = [];
    let filteredCategories = [];
    const API_URL = '/api/categories';

    // Initialize
    loadCategories();

    // Event Listeners
    $('#searchInput').on('input', debounce(filterCategories, 300));
    $('#statusFilter').change(filterCategories);
    $('#refreshBtn').click(loadCategories);

    $('#saveCategoryBtn').click(saveCategory);
    $('#confirmDeleteBtn').click(deleteCategory);

    // Modal Events
    $('#categoryModal').on('hidden.bs.modal', function () {
        $('#categoryForm')[0].reset();
        $('#categoryId').val('');
        $('#modalTitle').text('Add New Category');
        $('#deleteModal').modal('hide');
    });

    // ================= LOAD DATA =================
    async function loadCategories() {
        showLoading(true);
        try {
            const data = await $.ajax({
                url: API_URL,
                method: 'GET'
            });
            categories = data;
            filteredCategories = [...categories];
            populateParentDropdown();
            renderTable();
        } catch (error) {
            console.error('Error loading categories:', error);
            showToast('Error loading categories', 'error');
        } finally {
            showLoading(false);
        }
    }

    // ================= RENDER TABLE =================
    function renderTable() {
        const tbody = $('#categoriesTableBody');
        tbody.empty();

        if (filteredCategories.length === 0) {
            $('#emptyState').removeClass('d-none');
            $('#categoriesTable').addClass('d-none');
            return;
        }

        $('#emptyState').addClass('d-none');
        $('#categoriesTable').removeClass('d-none');

        filteredCategories.forEach(cat => {
            const statusBadge = cat.isActive
                ? '<span class="badge bg-success status-badge">Active</span>'
                : '<span class="badge bg-danger status-badge">Inactive</span>';

            const parentName = cat.parentCategoryName !== "None"
                ? `<span class="badge bg-light text-dark border">${escapeHtml(cat.parentCategoryName)}</span>`
                : '<span class="text-muted small">Top Level</span>';

            const row = `
                <tr>
                    <td class="fw-bold text-primary">${escapeHtml(cat.name)}</td>
                    <td class="text-muted small text-truncate" style="max-width: 200px;">${escapeHtml(cat.description || '-')}</td>
                    <td>${parentName}</td>
                    <td>${statusBadge}</td>
                    <td><span class="badge bg-info text-dark rounded-pill">${cat.productCount} Items</span></td>
                    <td class="text-end">
                        <div class="action-buttons">
                            <button onclick="editCategory(${cat.id})" class="btn-action edit-category" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="confirmDelete(${cat.id})" class="btn-action delete-category text-danger" title="Delete">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            tbody.append(row);
        });
    }

    // ================= FILTERS =================
    function filterCategories() {
        const search = $('#searchInput').val().toLowerCase();
        const status = $('#statusFilter').val();

        filteredCategories = categories.filter(cat => {
            const matchesSearch = cat.name.toLowerCase().includes(search) || (cat.description && cat.description.toLowerCase().includes(search));
            const matchesStatus = status === '' || (status === 'active' ? cat.isActive : !cat.isActive);
            return matchesSearch && matchesStatus;
        });

        renderTable();
    }

    // ================= CRUD OPERATIONS =================

    // Edit
    window.editCategory = function (id) {
        const cat = categories.find(c => c.id === id);
        if (!cat) return;

        $('#categoryId').val(cat.id);
        $('#categoryName').val(cat.name);
        $('#categoryDescription').val(cat.description);
        $('#parentCategory').val(cat.parentCategoryId || '');
        $('#isActive').prop('checked', cat.isActive);

        $('#modalTitle').text('Edit Category');
        new bootstrap.Modal(document.getElementById('categoryModal')).show();
    }

    // Save
    async function saveCategory(e) {
        e.preventDefault();

        const id = $('#categoryId').val();
        const name = $('#categoryName').val().trim();

        if (!name) {
            showToast('Category Name is required', 'warning');
            return;
        }

        const payload = {
            name: name,
            description: $('#categoryDescription').val().trim(),
            parentCategoryId: $('#parentCategory').val() || null,
            isActive: $('#isActive').is(':checked')
        };

        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}/${id}` : API_URL;

        try {
            await $.ajax({
                url: url,
                method: method,
                contentType: 'application/json',
                data: JSON.stringify(payload)
            });

            $('#categoryModal').modal('hide'); // Close modal properly
            bootstrap.Modal.getInstance(document.getElementById('categoryModal')).hide();

            showToast(`Category ${id ? 'updated' : 'created'} successfully`, 'success');
            loadCategories();
        } catch (error) {
            console.error('Save error:', error);
            showToast('Error saving category', 'error');
        }
    }

    // Delete
    let deleteId = null;
    window.confirmDelete = function (id) {
        deleteId = id;
        new bootstrap.Modal(document.getElementById('deleteModal')).show();
    }

    async function deleteCategory() {
        if (!deleteId) return;

        try {
            await $.ajax({
                url: `${API_URL}/${deleteId}`,
                method: 'DELETE'
            });

            bootstrap.Modal.getInstance(document.getElementById('deleteModal')).hide();
            showToast('Category deleted successfully', 'success');
            loadCategories();
        } catch (error) {
            console.error('Delete error:', error);
            const msg = error.responseJSON?.error || 'Error deleting category';
            showToast(msg, 'error');
        }
    }

    // ================= HELPERS =================
    function populateParentDropdown() {
        const select = $('#parentCategory');
        const currentVal = select.val();
        select.find('option:not(:first)').remove();

        categories.forEach(cat => {
            select.append(`<option value="${cat.id}">${escapeHtml(cat.name)}</option>`);
        });

        if (currentVal) select.val(currentVal);
    }

    function showLoading(show) {
        if (show) {
            $('#categoriesTableBody').html('<tr><td colspan="6" class="text-center py-5"><div class="spinner-border text-primary" role="status"></div></td></tr>');
        }
    }

    function showToast(message, type = 'info') {
        const toastContainer = $('.toast-container');
        if (toastContainer.length === 0) {
            $('body').append('<div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1055;"></div>');
        }

        const bgClass = type === 'success' ? 'bg-success' : type === 'error' ? 'bg-danger' : 'bg-info';
        const toastHtml = `
            <div class="toast align-items-center text-white ${bgClass} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">
                        ${escapeHtml(message)}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        const $toast = $(toastHtml);
        $('.toast-container').append($toast);
        const toast = new bootstrap.Toast($toast[0]);
        toast.show();
    }

    function escapeHtml(text) {
        if (!text) return '';
        return $('<div>').text(text).html();
    }

    function debounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }
});
