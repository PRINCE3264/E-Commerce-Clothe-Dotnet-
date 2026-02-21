window.updateCartCount = function () {

    const badge = document.querySelector(".cart-count");
    const token = localStorage.getItem("token");

    if (!badge || !token) {
        if (badge) badge.style.display = "none";
        return;
    }

    fetch("/api/cart/count", {
        headers: {
            "Authorization": "Bearer " + token
        },
        cache: "no-store"
    })
        .then(res => res.json())
        .then(data => {

            console.log("COUNT API RESPONSE:", data);

            // 🔥 FIX IS HERE
            const count = data.count ?? data.Count ?? 0;

            badge.innerText = count;
            badge.style.display = count > 0 ? "inline-block" : "none";
        });
};
