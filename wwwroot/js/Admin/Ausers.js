// Users Management JavaScript
$(document).ready(function () {
    let users = [];
    let filteredUsers = [];
    let roles = [];
    let currentPage = 1;
    let pageSize = 10;
    let currentFilters = {
        search: '',
        role: '',
        status: ''
    };

    // Initialize
    initialize();

    async function initialize() {
        await loadRoles();
        await loadUsers();
        setupEventListeners();
        updateStatistics();
    }

    // Load Roles
    async function loadRoles() {
        try {
            const data = await $.ajax({
                url: '/api/admin/users/roles',
                method: 'GET'
            });
            roles = data;
            populateRoleFilters();
        } catch (error) {
            console.error('Error loading roles:', error);
            showToast('Error loading roles', 'error');
        }
    }

    // Load Users
    async function loadUsers() {
        showLoading(true);
        try {
            const data = await $.ajax({
                url: '/api/admin/users',
                method: 'GET'
            });
            users = data;
            filteredUsers = [...users];
            renderUsersTable();
            updateStatistics();
            updatePagination();
        } catch (error) {
            console.error('Error loading users:', error);
            showToast('Session expired or Unauthorized. Please Login.', 'error');
        } finally {
            showLoading(false);
        }
    }

    // Load Statistics
    async function updateStatistics() {
        try {
            const stats = await $.ajax({
                url: '/api/admin/users/statistics',
                method: 'GET'
            });
            $('#totalUsers').text(stats.totalUsers || 0);
            $('#adminUsers').text(stats.usersByRole?.Admin || 0);
            $('#lockedUsers').text(stats.lockedUsers || 0);
            $('#activeUsers').text(stats.activeUsers || 0);
        } catch (error) {
            console.error('Error loading statistics:', error);
        }
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Search
        $('#searchInput').on('input', debounce(function () {
            currentFilters.search = $(this).val().toLowerCase();
            filterUsers();
        }, 300));

        // Role Filter
        $('#roleFilter').change(function () {
            currentFilters.role = $(this).val();
            filterUsers();
        });

        // Status Filter
        $('#statusFilter').change(function () {
            currentFilters.status = $(this).val();
            filterUsers();
        });

        // Clear Filters
        $('#clearFilters').click(function () {
            $('#searchInput').val('');
            $('#roleFilter').val('');
            $('#statusFilter').val('');
            currentFilters = { search: '', role: '', status: '' };
            filterUsers();
        });

        // Add User
        $('#addUserBtn').click(function () {
            openUserModal();
        });

        // Save User
        $('#saveUserBtn').click(async function () {
            if (validateUserForm()) {
                await saveUser();
            }
        });

        // Save Roles
        $('#saveRolesBtn').click(async function () {
            await saveUserRoles();
        });

        // Save Password
        $('#savePasswordBtn').click(async function () {
            if (validatePasswordForm()) {
                await resetPassword();
            }
        });

        // Confirm Delete
        $('#confirmDeleteBtn').click(function () {
            const userId = $(this).data('userId');
            if (userId) {
                deleteUser(userId);
            }
        });

        // Lockout Enabled Toggle
        $('#lockoutEnabled').change(function () {
            if ($(this).is(':checked')) {
                $('#lockoutDateField').show();
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                $('#lockoutEnd').val(tomorrow.toISOString().slice(0, 16));
            } else {
                $('#lockoutDateField').hide();
                $('#lockoutEnd').val('');
            }
        });

        // Modal hidden events
        $('#userModal').on('hidden.bs.modal', function () {
            resetUserForm();
        });
    }

    // Populate Role Filters
    function populateRoleFilters() {
        const roleFilter = $('#roleFilter');
        const roleSelect = $('#role');

        roleFilter.find('option:not(:first)').remove();
        roleSelect.find('option:not(:first)').remove();

        roles.forEach(role => {
            roleFilter.append(`<option value="${role.name}">${role.name}</option>`);
            roleSelect.append(`<option value="${role.name}">${role.name}</option>`);
        });
    }

    // Render Users Table
    function renderUsersTable() {
        const tableBody = $('#usersTableBody');
        tableBody.empty();

        if (filteredUsers.length === 0) {
            tableBody.html(`
                <tr>
                    <td colspan="6" class="text-center py-5">
                        <i class="fas fa-user-slash fa-3x text-muted mb-3"></i>
                        <h5>No users found</h5>
                        <p class="text-muted">Try adjusting your filters</p>
                    </td>
                </tr>
            `);
            return;
        }

        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        const pageUsers = filteredUsers.slice(start, end);

        pageUsers.forEach(user => {
            const row = createUserRow(user);
            tableBody.append(row);
        });
    }

    // Create User Row HTML
    function createUserRow(user) {
        let statusClass, statusText;
        if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) {
            statusClass = 'status-locked';
            statusText = 'Locked';
        } else {
            statusClass = 'status-active';
            statusText = 'Active';
        }

        const initials = user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '??';

        const roleBadges = user.roles.map(role =>
            `<span class="role-badge role-${role.toLowerCase()}">${role}</span>`
        ).join(' ');

        // Format address for display
        const addressParts = [user.city, user.state, user.country].filter(Boolean);
        const addressDisplay = addressParts.length > 0 ? addressParts.join(', ') : 'N/A';

        return `
            <tr data-user-id="${user.id}">
                <td>
                    <div class="user-main-info">
                        <div class="user-avatar-text">${initials}</div>
                        <div>
                            <span class="user-name">${escapeHtml(user.fullName)}</span>
                            <span class="user-email text-muted small">${escapeHtml(user.email)}</span>
                            <div class="user-phone text-muted x-small"><i class="fas fa-phone-alt me-1"></i>${escapeHtml(user.phoneNumber || 'N/A')}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="fw-bold">${escapeHtml(user.userName)}</div>
                    <div class="text-muted x-small"><i class="fas fa-map-marker-alt me-1"></i>${escapeHtml(addressDisplay)}</div>
                </td>
                <td>${roleBadges}</td>
                <td>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                    <div class="text-muted x-small mt-1">${user.emailConfirmed ? '<i class="fas fa-check-circle text-success"></i> Verified' : '<i class="fas fa-times-circle text-danger"></i> Unverified'}</div>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action edit-user" data-id="${user.id}" title="Edit Profile">
                            <i class="fas fa-user-edit"></i>
                        </button>
                        <button class="btn-action" onclick="openRolesModal('${user.id}')" title="Manage Roles">
                            <i class="fas fa-shield-alt"></i>
                        </button>
                        <button class="btn-action ${statusClass.includes('locked') ? 'text-success' : 'text-warning'} toggle-lock" 
                                data-id="${user.id}" title="${statusClass.includes('locked') ? 'Unlock' : 'Lock'}">
                            <i class="fas fa-${statusClass.includes('locked') ? 'unlock' : 'lock'}"></i>
                        </button>
                        <button class="btn-action delete delete-user" data-id="${user.id}" title="Delete User">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Filter Users
    function filterUsers() {
        filteredUsers = users.filter(user => {
            if (currentFilters.search) {
                const searchTerm = currentFilters.search.toLowerCase();
                const nameMatch = user.fullName.toLowerCase().includes(searchTerm);
                const emailMatch = user.email.toLowerCase().includes(searchTerm);
                const usernameMatch = user.userName.toLowerCase().includes(searchTerm);
                if (!nameMatch && !emailMatch && !usernameMatch) return false;
            }

            if (currentFilters.role && !user.roles.includes(currentFilters.role)) return false;

            if (currentFilters.status) {
                switch (currentFilters.status) {
                    case 'active':
                        if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) return false;
                        break;
                    case 'locked':
                        if (!user.lockoutEnd || new Date(user.lockoutEnd) <= new Date()) return false;
                        break;
                }
            }
            return true;
        });

        currentPage = 1;
        renderUsersTable();
        updatePagination();
    }

    // Update Pagination
    function updatePagination() {
        const totalPages = Math.ceil(filteredUsers.length / pageSize);
        const pagination = $('#pagination');
        const info = $('#paginationInfo');

        if (totalPages === 0) {
            info.text('No users to display');
            pagination.empty();
            return;
        }

        const start = (currentPage - 1) * pageSize + 1;
        const end = Math.min(currentPage * pageSize, filteredUsers.length);
        info.text(`Showing ${start}-${end} of ${filteredUsers.length} users`);

        let html = '';
        html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" href="#" data-page="${currentPage - 1}"><i class="fas fa-chevron-left"></i></a></li>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}"><a class="page-link" href="#" data-page="${i}">${i}</a></li>`;
        }
        html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" href="#" data-page="${currentPage + 1}"><i class="fas fa-chevron-right"></i></a></li>`;
        pagination.html(html);

        pagination.find('.page-link').click(function (e) {
            e.preventDefault();
            const page = $(this).data('page');
            if (page && page !== currentPage) {
                currentPage = page;
                renderUsersTable();
                updatePagination();
            }
        });
    }

    // Open User Modal
    function openUserModal(user = null) {
        const modalElement = document.getElementById('userModal');
        if (!modalElement) return;
        let modal = bootstrap.Modal.getOrCreateInstance(modalElement);

        const title = $('#modalTitle');
        const passwordFields = $('#passwordFields');

        resetUserForm();

        if (user) {
            title.text('Edit User');
            $('#userId').val(user.id);
            $('#fullName').val(user.fullName);
            $('#email').val(user.email).prop('disabled', true);
            $('#phoneNumber').val(user.phoneNumber || '');

            // Address Fields
            $('#addressLine').val(user.addressLine || '');
            $('#city').val(user.city || '');
            $('#state').val(user.state || '');
            $('#postalCode').val(user.postalCode || '');
            $('#country').val(user.country || '');

            $('#role').val(user.roles[0] || 'User');
            $('#emailConfirmed').prop('checked', user.emailConfirmed);
            $('#lockoutEnabled').prop('checked', user.lockoutEnabled);

            if (user.lockoutEnd) {
                const date = new Date(user.lockoutEnd);
                const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                $('#lockoutEnd').val(localDate);
                $('#lockoutDateField').show();
            }

            passwordFields.hide();
            $('#password, #confirmPassword').removeAttr('required');
        } else {
            title.text('Add New User');
            $('#userId').val('');
            $('#userForm')[0].reset();
            $('#email').prop('disabled', false);
            passwordFields.show();
            $('#password, #confirmPassword').attr('required', true);
            $('#lockoutDateField').hide();
        }
        modal.show();
    }

    // Save User
    async function saveUser() {
        const userId = $('#userId').val();
        const isEdit = !!userId;
        const url = isEdit ? `/api/admin/users/${userId}` : '/api/admin/users';
        const method = isEdit ? 'PUT' : 'POST';

        const safeVal = (selector) => ($('#' + selector).val() || '').trim();

        const userData = {
            fullName: safeVal('fullName'),
            email: safeVal('email'),
            phoneNumber: safeVal('phoneNumber') || null,
            emailConfirmed: $('#emailConfirmed').is(':checked'),
            lockoutEnabled: $('#lockoutEnabled').is(':checked'),
            lockoutEnd: $('#lockoutEnd').val() ? new Date($('#lockoutEnd').val()).toISOString() : null,

            // Address Fields
            addressLine: safeVal('addressLine') || null,
            city: safeVal('city') || null,
            state: safeVal('state') || null,
            postalCode: safeVal('postalCode') || null,
            country: safeVal('country') || null
        };

        if (!isEdit) {
            userData.password = $('#password').val();
            userData.role = $('#role').val();
        }

        try {
            const result = await $.ajax({
                url: url,
                method: method,
                contentType: 'application/json',
                data: JSON.stringify(userData)
            });

            bootstrap.Modal.getInstance(document.getElementById('userModal'))?.hide();
            showToast(result.message || `User ${isEdit ? 'updated' : 'created'} successfully`, 'success');
            await loadUsers();
            await updateStatistics();
        } catch (error) {
            const errorMsg = error.responseJSON?.error || 'Error saving user';
            showToast(errorMsg, 'error');
        }
    }

    // Open Roles Modal - Exposed to window for onclick
    window.openRolesModal = async function (userId) {
        try {
            const user = await $.ajax({ url: `/api/admin/users/${userId}`, method: 'GET' });
            const modalElement = document.getElementById('rolesModal');
            if (!modalElement) return;

            $('#userNameDisplay').text(user.fullName);
            const rolesList = $('#rolesList').empty();

            user.allRoles.forEach(role => {
                const isChecked = user.roles.includes(role);
                rolesList.append(`
                    <div class="role-checkbox-item">
                        <input type="checkbox" id="role-${role}" value="${role}" ${isChecked ? 'checked' : ''}>
                        <label for="role-${role}">${role}</label>
                    </div>
                `);
            });

            modalElement.dataset.userId = userId;
            bootstrap.Modal.getOrCreateInstance(modalElement).show();
        } catch (error) {
            showToast('Error loading user roles', 'error');
        }
    };

    // Save User Roles
    async function saveUserRoles() {
        const modalElement = document.getElementById('rolesModal');
        const userId = modalElement?.dataset.userId;
        if (!userId) return;

        const selectedRoles = $('#rolesList input[type="checkbox"]:checked').map(function () { return $(this).val(); }).get();

        if (selectedRoles.length === 0) {
            showToast('Please select at least one role', 'error');
            return;
        }

        try {
            const result = await $.ajax({
                url: `/api/admin/users/${userId}/roles`,
                method: 'PUT',
                contentType: 'application/json',
                data: JSON.stringify({ roles: selectedRoles })
            });

            bootstrap.Modal.getInstance(modalElement)?.hide();
            showToast(result.message || 'Roles updated successfully', 'success');
            await loadUsers();
        } catch (error) {
            showToast('Error updating roles', 'error');
        }
    }

    // Open Reset Password Modal
    window.openResetPasswordModal = async function (userId) {
        try {
            const user = await $.ajax({ url: `/api/admin/users/${userId}`, method: 'GET' });
            const modalElement = document.getElementById('resetPasswordModal');
            if (!modalElement) return;

            $('#resetUserName').text(user.fullName);
            $('#resetUserId').val(userId);
            $('#resetPasswordForm')[0].reset();
            $('#resetPasswordForm').removeClass('was-validated');

            bootstrap.Modal.getOrCreateInstance(modalElement).show();
        } catch (error) {
            showToast('Error loading user details', 'error');
        }
    };

    // Reset Password
    async function resetPassword() {
        const userId = $('#resetUserId').val();
        const newPassword = $('#newPassword').val();
        if (newPassword !== $('#confirmNewPassword').val()) {
            showToast('Passwords do not match', 'error');
            return;
        }

        try {
            const result = await $.ajax({
                url: `/api/admin/users/${userId}/reset-password`,
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ newPassword })
            });

            bootstrap.Modal.getInstance(document.getElementById('resetPasswordModal'))?.hide();
            showToast(result.message || 'Password reset successfully', 'success');
        } catch (error) {
            showToast('Error resetting password', 'error');
        }
    }

    // Delete User
    async function deleteUser(userId) {
        try {
            const result = await $.ajax({ url: `/api/admin/users/${userId}`, method: 'DELETE' });
            bootstrap.Modal.getInstance(document.getElementById('deleteModal'))?.hide();
            showToast(result.message || 'User deleted successfully', 'success');
            await loadUsers();
            await updateStatistics();
        } catch (error) {
            showToast('Error deleting user', 'error');
        }
    }

    // Toggle User Lock
    async function toggleUserLock(userId) {
        try {
            const user = await $.ajax({ url: `/api/admin/users/${userId}`, method: 'GET' });
            const isCurrentlyLocked = user.lockoutEnd && new Date(user.lockoutEnd) > new Date();

            const updateData = {
                fullName: user.fullName,
                phoneNumber: user.phoneNumber,
                emailConfirmed: user.emailConfirmed,
                lockoutEnabled: true,
                lockoutEnd: isCurrentlyLocked ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            };

            const result = await $.ajax({
                url: `/api/admin/users/${userId}`,
                method: 'PUT',
                contentType: 'application/json',
                data: JSON.stringify(updateData)
            });

            showToast(result.message || `User status updated`, 'success');
            await loadUsers();
            await updateStatistics();
        } catch (error) {
            showToast('Error updating user status', 'error');
        }
    }

    // Helper functions
    function validateUserForm() {
        const form = $('#userForm')[0];
        if (!form.checkValidity()) { form.classList.add('was-validated'); return false; }
        if (!$('#userId').val() && $('#password').val() !== $('#confirmPassword').val()) {
            showToast('Passwords do not match', 'error');
            return false;
        }
        return true;
    }

    function validatePasswordForm() {
        const form = $('#resetPasswordForm')[0];
        if (!form.checkValidity()) { form.classList.add('was-validated'); return false; }
        return true;
    }

    function resetUserForm() {
        $('#userForm')[0].reset();
        $('#userForm').removeClass('was-validated');
        $('#userId').val('');
        $('#email').prop('disabled', false);
        $('#passwordFields').show();
        $('#password, #confirmPassword').attr('required', true);
        $('#lockoutDateField').hide();
    }

    function showLoading(show) { $('#loadingRow').toggle(show); }

    function showToast(message, type = 'info') {
        if ($('.toast-container').length === 0) $('body').append('<div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999"></div>');
        const toast = $(`<div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} border-0" role="alert"><div class="d-flex"><div class="toast-body">${escapeHtml(message)}</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div></div>`);
        $('.toast-container').append(toast);
        new bootstrap.Toast(toast[0], { delay: 3000 }).show();
        toast.on('hidden.bs.toast', function () { $(this).remove(); });
    }

    function debounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }

    // Global Action Events
    $(document).on('click', '.edit-user', function () {
        const user = users.find(u => u.id === $(this).data('id'));
        if (user) openUserModal(user);
    });

    $(document).on('click', '.toggle-lock', function () {
        const userId = $(this).data('id');
        const user = users.find(u => u.id === userId);
        if (user && confirm(`Update lock status for ${user.fullName}?`)) toggleUserLock(userId);
    });

    $(document).on('click', '.delete-user', function () {
        const userId = $(this).data('id');
        if (confirm("Permanently delete this user?")) deleteUser(userId);
    });
});