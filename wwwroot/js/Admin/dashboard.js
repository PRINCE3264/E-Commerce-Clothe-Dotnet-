// ==========================================================================
// ADVANCED DASHBOARD CONTROLLER (NEO-MODERN)
// ==========================================================================

class AdvancedDashboard {
    constructor() {
        this.revenueChart = null;
        this.currentPeriod = 30;
        this.init();
    }

    init() {
        this.initializeCharts();
        this.loadDashboardData();
        this.setupRealTimeListeners();
        this.updateDateDisplay();
        this.loadNotes();
    }

    updateDateDisplay() {
        const today = new Date();
        const options = { month: 'long', day: 'numeric', year: 'numeric' };
        $('#currentDateDisplay').text(today.toLocaleDateString('en-US', options));
    }

    initializeCharts() {
        const ctx = document.getElementById('revenueChart');
        if (!ctx) return;

        // Custom Gradient for Chart
        const gradient = ctx.getContext('2d').createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(67, 24, 255, 0.2)');
        gradient.addColorStop(1, 'rgba(67, 24, 255, 0)');

        this.revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.getLabels(this.currentPeriod),
                datasets: [{
                    label: 'Revenue Overview',
                    data: this.getMockData(this.currentPeriod),
                    borderColor: '#4318ff',
                    borderWidth: 3,
                    fill: true,
                    backgroundColor: gradient,
                    tension: 0.45,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#4318ff',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1b2559',
                        titleFont: { family: 'Outfit', size: 14, weight: 'bold' },
                        bodyFont: { family: 'Outfit', size: 13 },
                        padding: 12,
                        cornerRadius: 12,
                        displayColors: false,
                        callbacks: {
                            label: (context) => ` ₹${context.parsed.y.toLocaleString()}`
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(163, 174, 208, 0.1)', drawBorder: false },
                        ticks: {
                            color: '#a3aed0',
                            font: { family: 'Outfit', size: 12, weight: '600' },
                            callback: (val) => '₹' + (val >= 1000 ? val / 1000 + 'k' : val)
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#a3aed0',
                            font: { family: 'Outfit', size: 12, weight: '600' }
                        }
                    }
                }
            }
        });
    }

    getLabels(days) {
        const labels = [];
        const today = new Date();
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }));
        }
        return labels;
    }

    getMockData(days) {
        return Array.from({ length: days }, () => Math.floor(Math.random() * 5000) + 2000);
    }

    async loadDashboardData() {
        this.animateCounters();
    }

    loadMockOrders() {
        const orders = [
            { id: 'ORD-9542', name: 'Aditya Raj', date: 'Just now', amount: 2490, status: 'Completed', avatar: 'AR' },
            { id: 'ORD-9538', name: 'Vikram Singh', date: '2 mins ago', amount: 1580, status: 'Processing', avatar: 'VS' },
            { id: 'ORD-9535', name: 'Sneha Kapoor', date: '15 mins ago', amount: 4200, status: 'Pending', avatar: 'SK' },
            { id: 'ORD-9531', name: 'Rohan Verma', date: '1 hour ago', amount: 899, status: 'Cancelled', avatar: 'RV' },
            { id: 'ORD-9528', name: 'Priya Sharma', date: '3 hours ago', amount: 1250, status: 'Completed', avatar: 'PS' }
        ];

        const html = orders.map(o => `
            <tr>
                <td class="ps-4"><span class="fw-bold text-primary">#${o.id}</span></td>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <div class="rounded-circle bg-light d-flex align-items-center justify-content-center fw-bold text-primary" style="width: 32px; height: 32px; font-size: 0.75rem;">${o.avatar}</div>
                        <span class="fw-bold">${o.name}</span>
                    </div>
                </td>
                <td><span class="text-muted small">${o.date}</span></td>
                <td><span class="fw-bold">₹${o.amount.toLocaleString()}</span></td>
                <td><span class="status-pilled status-${o.status.toLowerCase()}">${o.status}</span></td>
                <td class="pe-4">
                    <button class="btn btn-sm btn-light rounded-pill border shadow-sm px-3" onclick="location.href='/Admin/Order'"><i class="bi bi-eye"></i></button>
                </td>
            </tr>
        `).join('');

        $('#ordersTableBody').html(html);
    }

    loadMockActivities() {
        const activities = [
            { type: 'order', text: 'New order #9542 received', time: 'Just now', icon: 'cart-check' },
            { type: 'user', text: 'Sarah Miller joined the platform', time: '12 mins ago', icon: 'person-plus' },
            { type: 'system', text: 'Inventory sync completed for Q1', time: '2 hours ago', icon: 'cloud-check' },
            { type: 'order', text: 'Payment verified for #9538', time: '3 hours ago', icon: 'shield-check' }
        ];

        const html = activities.map(a => `
            <div class="activity-item">
                <div class="activity-icon-box ${a.type}">
                    <i class="bi bi-${a.icon}"></i>
                </div>
                <div class="activity-details">
                    <p class="activity-text">${a.text}</p>
                    <span class="activity-time"><i class="bi bi-clock"></i> ${a.time}</span>
                </div>
            </div>
        `).join('');

        $('#activityList').html(html);
    }

    animateCounters() {
        const ids = ['totalUsers', 'totalRevenue', 'totalOrders'];
        ids.forEach(id => {
            const el = $(`#${id}`);
            const endVal = parseInt(el.text().replace(/\D/g, '')) || 1000;
            $({ countNum: 0 }).animate({ countNum: endVal }, {
                duration: 1500,
                easing: 'swing',
                step: function () {
                    let disp = Math.floor(this.countNum);
                    if (id === 'totalRevenue') disp = '₹' + (disp >= 1000 ? (disp / 1000).toFixed(1) + 'L' : disp);
                    el.text(disp);
                }
            });
        });
    }

    setupRealTimeListeners() {
        // Quick Action Toggle
        const bubble = $('#quickActions');
        bubble.find('.btn-action-trigger').on('click', (e) => {
            e.stopPropagation();
            bubble.toggleClass('active');
        });
        $(document).on('click', () => bubble.removeClass('active'));

        // Table Search
        $('#orderSearch').on('keyup', (e) => {
            const val = $(e.target).val().toLowerCase();
            $('#ordersTableBody tr').each(function () {
                $(this).toggle($(this).text().toLowerCase().indexOf(val) > -1);
            });
        });

        // Chart Type Toggle
        $('.chart-intelligence-bar .btn').on('click', (e) => {
            const btn = $(e.currentTarget);
            $('.chart-intelligence-bar .btn').removeClass('active');
            btn.addClass('active');

            this.revenueChart.config.type = btn.data('chart-type');
            this.revenueChart.update();
        });

        $('#refreshDashboard').on('click', (e) => {
            const icon = $(e.currentTarget).find('i');
            icon.addClass('rotating');

            setTimeout(() => {
                this.loadDashboardData();
                this.revenueChart.data.datasets[0].data = this.getMockData(this.currentPeriod);
                this.revenueChart.update();
                icon.removeClass('rotating');

                // Show toast simulation
                this.showToast('Data Synced Successfully', 'bg-success');
            }, 1000);
        });

        $('#chartPeriod').on('change', (e) => {
            this.currentPeriod = parseInt(e.target.value);
            this.revenueChart.data.labels = this.getLabels(this.currentPeriod);
            this.revenueChart.data.datasets[0].data = this.getMockData(this.currentPeriod);
            this.revenueChart.update();
        });

        // Quick Notes Logic
        $('#addNoteBtn').on('click', () => this.addNote());
        $('#noteInput').on('keypress', (e) => {
            if (e.which === 13) this.addNote();
        });

        $('#notesList').on('click', '.note-check', (e) => {
            $(e.currentTarget).closest('.note-item').toggleClass('completed');
            this.saveNotes();
        });

        $('#notesList').on('click', '.btn-delete-note', (e) => {
            $(e.currentTarget).closest('.note-item').remove();
            this.saveNotes();
            this.checkEmptyState();
        });

        $('#clearNotes').on('click', () => {
            $('#notesList').empty();
            this.saveNotes();
            this.checkEmptyState();
        });

        // Export Button
        $('.btn-export-report').on('click', () => {
            this.showToast('Generating Report...', 'bg-primary');
            setTimeout(() => {
                this.showToast('Report Downloaded!', 'bg-success');
            }, 2000);
        });

        // Live Mode Logic
        $('#liveModeToggle').on('change', (e) => {
            const isChecked = $(e.target).is(':checked');
            if (isChecked) {
                $('#liveModeLabel').text('LIVE ON');
                this.startLiveMode();
                this.showToast('Real-time updates enabled', 'bg-success');
            } else {
                $('#liveModeLabel').text('LIVE OFF');
                this.stopLiveMode();
                this.showToast('Real-time updates disabled', 'bg-secondary');
            }
        });

        // Initial Greeting
        this.setGreeting();
    }

    setGreeting() {
        const hour = new Date().getHours();
        let greeting = "Good Morning";
        if (hour >= 12 && hour < 17) greeting = "Good Afternoon";
        else if (hour >= 17) greeting = "Good Evening";

        $('#greetingText').html(`${greeting}, <span class="text-primary">Admin</span>`);
    }

    startLiveMode() {
        if (this.liveInterval) clearInterval(this.liveInterval);
        this.liveInterval = setInterval(() => {
            this.updateLiveStats();
        }, 3000);
    }

    stopLiveMode() {
        if (this.liveInterval) clearInterval(this.liveInterval);
        this.liveInterval = null;
    }

    updateLiveStats() {
        const fluctuation = (id) => {
            const el = $(`#${id}`);
            let current = parseInt(el.text().replace(/[^0-9]/g, '')) || 0;
            const change = Math.floor(Math.random() * 5) - 2;
            if (current + change > 0) el.text(current + change);
            if (change !== 0) {
                const color = change > 0 ? 'text-success' : 'text-danger';
                el.addClass(color);
                setTimeout(() => el.removeClass(color), 500);
            }
        };
        fluctuation('totalUsers');
        fluctuation('totalOrders');
        if (Math.random() > 0.7) this.addLiveActivity();
    }

    addLiveActivity() {
        const activities = [
            { text: 'New user registration', icon: 'person-plus', type: 'user' },
            { text: 'Order #9601 placed', icon: 'cart-plus', type: 'order' },
            { text: 'Payment received', icon: 'credit-card', type: 'order' }
        ];
        const activity = activities[Math.floor(Math.random() * activities.length)];

        const html = `
            <div class="activity-item d-flex align-items-center gap-3 mb-3 pb-3 border-bottom last-no-border" style="display:none">
                <div class="activity-icon-box ${activity.type}" style="width: 32px; height: 32px; background: #e6fffa; color: #05cd99; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                    <i class="bi bi-${activity.icon}"></i>
                </div>
                <div class="activity-info flex-grow-1">
                    <p class="mb-0 fw-bold small text-dark">${activity.text}</p>
                    <small class="text-muted" style="font-size: 0.7rem;">Just now</small>
                </div>
                <span class="badge bg-danger rounded-pill" style="font-size: 0.6rem;">LIVE</span>
            </div>
        `;

        const list = $('#activityList');
        if (list.find('.text-center').length) list.empty();
        const newItem = $(html).prependTo(list);
        newItem.slideDown();
        if (list.children().length > 5) list.children().last().remove();
    }

    addNote() {
        const input = $('#noteInput');
        const text = input.val().trim();
        if (!text) return;

        const html = `
            <li class="list-group-item note-item d-flex align-items-center justify-content-between px-0 py-2 border-0 bg-transparent">
                <div class="d-flex align-items-center gap-2" style="overflow: hidden;">
                    <div class="form-check m-0">
                        <input class="form-check-input note-check" type="checkbox" style="cursor: pointer;">
                    </div>
                    <span class="text-truncate" style="font-size: 0.9rem;">${text}</span>
                </div>
                <button class="btn btn-sm btn-link text-danger p-0 btn-delete-note">
                    <i class="bi bi-x-lg"></i>
                </button>
            </li>
        `;

        $('#notesList').prepend(html);
        input.val('');
        this.saveNotes();
        this.checkEmptyState();
    }

    saveNotes() {
        const notes = [];
        $('#notesList .note-item').each((i, el) => {
            notes.push({
                text: $(el).find('span').text(),
                completed: $(el).hasClass('completed')
            });
        });
        localStorage.setItem('adminQuickNotes', JSON.stringify(notes));
    }

    loadNotes() {
        const stored = localStorage.getItem('adminQuickNotes');
        if (stored) {
            const notes = JSON.parse(stored);
            notes.forEach(n => {
                const html = `
                    <li class="list-group-item note-item d-flex align-items-center justify-content-between px-0 py-2 border-0 bg-transparent ${n.completed ? 'completed' : ''}">
                        <div class="d-flex align-items-center gap-2" style="overflow: hidden;">
                            <div class="form-check m-0">
                                <input class="form-check-input note-check" type="checkbox" ${n.completed ? 'checked' : ''} style="cursor: pointer;">
                            </div>
                            <span class="text-truncate" style="font-size: 0.9rem;">${n.text}</span>
                        </div>
                        <button class="btn btn-sm btn-link text-danger p-0 btn-delete-note">
                            <i class="bi bi-x-lg"></i>
                        </button>
                    </li>
                `;
                $('#notesList').append(html);
            });
        }
        this.checkEmptyState();
    }

    checkEmptyState() {
        if ($('#notesList').children().length === 0) {
            $('#notesEmptyState').removeClass('d-none');
        } else {
            $('#notesEmptyState').addClass('d-none');
        }
    }

    showToast(msg, bgClass) {
        // Simple Toast implementation
        const toast = $(`
            <div class="position-fixed top-0 end-0 p-3" style="z-index: 1080">
                <div class="toast show align-items-center text-white ${bgClass} border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
                    <div class="d-flex">
                        <div class="toast-body fw-bold">
                            ${msg}
                        </div>
                        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                    </div>
                </div>
            </div>
        `);
        $('body').append(toast);
        setTimeout(() => toast.fadeOut(() => toast.remove()), 3000);
    }

}

// Global Animation Utils
$(document).ready(() => {
    window.premiumDashboard = new AdvancedDashboard();

    // Injected Global Styles for Rotating
    $('<style>').text(`
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .rotating { animation: rotate 1s linear infinite; display: inline-block; }
    `).appendTo('head');
});