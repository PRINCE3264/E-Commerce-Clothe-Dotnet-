$(document).ready(function () {

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/Account/Login";
        return;
    }

    // ================= LOAD PROFILE =================
    $.ajax({
        url: "/api/profile",
        headers: {
            "Authorization": "Bearer " + token
        },
        success: function (res) {
            const p = res.data;

            $("#profileBox").html(`
                <p><strong>Name:</strong> ${p.fullName}</p>
                <p><strong>Phone:</strong> ${p.phone}</p>
                <p><strong>City:</strong> ${p.city}</p>
                ${p.profileImagePath ? `<img src="${p.profileImagePath}" width="100" />` : ""}
            `);
        },
        error: function () {
            window.location.href = "/Profile/Create";
        }
    });

    // ================= LOAD ORDERS =================
    $.ajax({
        url: "/api/orders/my",
        headers: {
            "Authorization": "Bearer " + token
        },
        success: function (res) {
            let rows = "";

            if (!res.data || res.data.length === 0) {
                rows = `<tr><td colspan="4">No orders found</td></tr>`;
            } else {
                res.data.forEach(o => {
                    rows += `
                        <tr>
                            <td>${o.orderNumber}</td>
                            <td>₹${o.totalAmount}</td>
                            <td>${o.orderStatus}</td>
                            <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                        </tr>
                    `;
                });
            }

            $("#ordersTable").html(rows);
        },
        error: function () {
            $("#ordersTable").html(`<tr><td colspan="4">Failed to load orders</td></tr>`);
        }
    });

});
