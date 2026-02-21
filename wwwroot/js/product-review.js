
document.addEventListener("DOMContentLoaded", () => {
    const productIdInput = document.getElementById("productId");
    if (productIdInput) {
        loadReviews(productIdInput.value);
    }
});

// ================= LOAD APPROVED REVIEWS =================
function loadReviews(productId) {
    fetch(`/api/product-reviews/${productId}`)
        .then(res => res.json())
        .then(reviews => {
            const container = document.getElementById("reviewsContainer");
            container.innerHTML = "";

            if (!reviews || reviews.length === 0) {
                container.innerHTML = `
                    <div class="text-center p-5 bg-white rounded-lg shadow-sm">
                        <i class="fas fa-comment-dots fs-1 text-muted mb-3 d-block"></i>
                        <h5 class="text-dark fw-bold">No reviews yet</h5>
                        <p class="text-muted">Be the first to share your experience with this product!</p>
                    </div>`;
                return;
            }

            reviews.forEach(r => {
                const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
                container.innerHTML += `
                    <div class="review-card">
                        <div class="review-meta">
                            <span class="reviewer-name">${r.userName ?? "Verified Buyer"}</span>
                            <span class="review-stars">${stars}</span>
                        </div>
                        <p class="review-text">${r.comment}</p>
                        <div class="mt-3">
                            <small class="text-muted">
                                <i class="far fa-calendar-alt me-1"></i>
                                ${new Date(r.createdAt).toLocaleDateString()}
                            </small>
                        </div>
                    </div>
                `;
            });
        })
        .catch(() => {
            document.getElementById("reviewsContainer").innerHTML =
                "<div class='alert alert-danger'>Failed to load reviews</div>";
        });
}

// ================= SUBMIT REVIEW =================
function submitReview(productId) {
    const comment = document.getElementById("reviewComment").value.trim();
    const rating = document.getElementById("reviewRating").value;

    if (!comment || !rating) {
        if (typeof showNotification === 'function') {
            showNotification("Please enter rating and comment", "warning");
        } else {
            alert("Please enter rating and comment");
        }
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        if (typeof showNotification === 'function') {
            showNotification("Please login to submit a review", "error");
        } else {
            alert("Please login first");
        }
        return;
    }

    fetch("/api/product-reviews", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            productId: productId,
            rating: rating,
            comment: comment
        })
    })
        .then(res => {
            if (res.status === 401) {
                if (typeof showNotification === 'function') {
                    showNotification("Session expired. Please login again.", "error");
                }
                return null;
            }
            return res.json();
        })
        .then(data => {
            if (data?.success) {
                if (typeof showNotification === 'function') {
                    showNotification("Thank you! Your review is pending approval ✅", "success");
                }
                document.getElementById("reviewComment").value = "";
                document.getElementById("reviewRating").value = "5";
            }
        })
        .catch(() => {
            if (typeof showNotification === 'function') {
                showNotification("Error submitting review. Please try again.", "error");
            }
        });
}
