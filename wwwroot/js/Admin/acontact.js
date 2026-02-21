/* ==========================================================================
   NEO-MODERN ADMIN CONTACT JS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
    initializeFilters();
    initializeTooltips();
});

// ===============================
// TOOLTIPS
// ===============================
function initializeTooltips() {
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// ===============================
// SEARCH & FILTER LOGIC
// ===============================
function initializeFilters() {
    const searchInput = document.getElementById('searchContact');
    const statusFilter = document.getElementById('statusFilter');

    if (searchInput) {
        searchInput.addEventListener('keyup', filterMessages);
    }
    if (statusFilter) {
        statusFilter.addEventListener('change', filterMessages);
    }
}

function filterMessages() {
    const searchTerm = document.getElementById('searchContact').value.toLowerCase();
    const statusTerm = document.getElementById('statusFilter').value;
    const rows = document.querySelectorAll('.contact-row');
    let hasVisibleRows = false;

    rows.forEach(row => {
        const name = row.querySelector('.sender-text h6').innerText.toLowerCase();
        const email = row.querySelector('.sender-text small').innerText.toLowerCase();
        const subject = row.querySelector('.msg-subject').innerText.toLowerCase();
        const msg = row.querySelector('.msg-preview').innerText.toLowerCase();
        const isRead = !row.querySelector('.status-new'); // If no 'status-new' badge, it's read

        // 1. Text Search Filter
        const matchesSearch = name.includes(searchTerm) ||
            email.includes(searchTerm) ||
            subject.includes(searchTerm) ||
            msg.includes(searchTerm);

        // 2. Status Filter
        let matchesStatus = true;
        if (statusTerm === 'new' && isRead) matchesStatus = false;
        if (statusTerm === 'read' && !isRead) matchesStatus = false;

        // Combine
        if (matchesSearch && matchesStatus) {
            row.style.display = '';
            hasVisibleRows = true;
        } else {
            row.style.display = 'none';
        }
    });

    toggleEmptyState(hasVisibleRows);
}

function toggleEmptyState(hasRows) {
    const emptyState = document.getElementById('emptyStateSearch');
    const tableBody = document.getElementById('contactTableBody');
    const originalEmptyState = document.getElementById('emptyState'); // The one from server-side rendering

    // If API/Server returned no data initially
    if (originalEmptyState) return;

    if (!emptyState) return;

    if (!hasRows) {
        emptyState.classList.remove('d-none');
        // Optional: Hide table header if desired, but keep it for structure
    } else {
        emptyState.classList.add('d-none');
    }
}

// ===============================
// ACTIONS: VIEW MESSAGE (Legacy Modal Support)
// ===============================
function viewMessage(id, name, email, subject, message, date, method) {
    // 1. Populate Modal Data
    document.getElementById('modalSenderName').innerText = name;
    document.getElementById('modalSenderEmail').innerText = email;
    document.getElementById('modalSubject').innerText = subject;
    document.getElementById('modalMessage').innerText = message.replace(/`/g, "'"); // Restore single quotes
    document.getElementById('modalDate').innerText = date;
    document.getElementById('modalMethod').innerText = method;

    // Avatar
    const avatar = document.getElementById('modalAvatar');
    avatar.innerText = name.charAt(0).toUpperCase();

    // Setup Delete Button in Modal
    const deleteBtn = document.getElementById('modalDeleteBtn');
    deleteBtn.onclick = function () {
        if (confirm('Are you sure you want to delete this message?')) {
            deleteMessage(id);
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('messageDetailModal'));
            modal.hide();
        }
    };

    // 2. Mark as Read (Backend)
    markAsRead(id);

    // 3. Show Modal
    const modal = new bootstrap.Modal(document.getElementById('messageDetailModal'));
    modal.show();
}

// ===============================
// ACTIONS: MARK AS READ
// ===============================
function markAsRead(id, rowElement) {
    fetch(`/Admin/ContactManagement/MarkAsRead/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                if (rowElement) {
                    // Update UI if row element exists
                    const badgeCell = rowElement.querySelector('td:nth-child(3)');
                    if (badgeCell) {
                        badgeCell.innerHTML = `
                            <span class="status-badge status-read">
                                <i class="fas fa-check-double"></i> Read
                            </span>
                        `;
                    }
                    const avatar = rowElement.querySelector('.avatar-circle');
                    if (avatar) avatar.classList.remove('new-msg');
                } else {
                    // Refresh if in detailed view
                    window.location.reload();
                }

                // Decrement Unread Counter (Global)
                const unreadCounter = document.querySelector('.stat-icon.new + .stat-info .stat-value');
                if (unreadCounter) {
                    let currentCount = parseInt(unreadCounter.innerText);
                    if (currentCount > 0) {
                        unreadCounter.innerText = currentCount - 1;
                    }
                }
            }
        })
        .catch(console.error);
}

// ===============================
// ACTIONS: DELETE MESSAGE
// ===============================
function deleteMessage(id) {
    Swal.fire({
        title: 'Delete Message?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ff5630',
        cancelButtonColor: '#e2e8f0',
        cancelButtonText: '<span style="color:#475569; font-weight:600">Cancel</span>',
        confirmButtonText: 'Yes, delete it',
        background: '#fff',
        customClass: {
            title: 'fw-bold text-navy',
            popup: 'rounded-4 shadow-lg'
        }
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`/Admin/ContactManagement/Delete/${id}`, {
                method: 'POST'
            })
                .then(response => {
                    if (response.ok) {
                        // Update UI
                        const row = document.querySelector(`tr[data-id="${id}"]`);
                        if (row) {
                            row.style.transition = 'all 0.5s ease';
                            row.style.opacity = '0';
                            row.style.transform = 'translateX(100px)';
                            setTimeout(() => row.remove(), 500);

                            // Update Total Count
                            const totalCounter = document.querySelector('.stat-icon.total + .stat-info .stat-value');
                            if (totalCounter) {
                                let count = parseInt(totalCounter.innerText);
                                if (count > 0) totalCounter.innerText = count - 1;
                            }

                            Swal.fire({
                                icon: 'success',
                                title: 'Deleted!',
                                text: 'Message has been removed.',
                                timer: 1500,
                                showConfirmButton: false
                            });
                        } else {
                            // Fallback reload if row not found (e.g. detailed view)
                            window.location.reload();
                        }
                    } else {
                        Swal.fire('Error', 'Could not delete message.', 'error');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    Swal.fire('Error', 'Something went wrong.', 'error');
                });
        }
    })
}
