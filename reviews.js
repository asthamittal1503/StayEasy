
(function () {

    const REVIEW_API = "http://localhost:5000/api";

    const params = new URLSearchParams(window.location.search);
    const propertyId = params.get("id");

    const reviewForm = document.querySelector("#review-form");
    const reviewsList = document.querySelector("#reviews-list");
    const reviewsAverage = document.querySelector("#reviews-average");
    const reviewMessage = document.querySelector("#review-message");

    if (!reviewForm || !reviewsList || !reviewsAverage || !reviewMessage) {
        console.error("Review HTML elements are missing.");
        return;
    }

    if (!propertyId || !Number.isInteger(Number(propertyId))) {
        reviewsAverage.textContent = "Property ID missing.";
        return;
    }

    async function loadReviews() {

        try {

            const response = await fetch(
                `${REVIEW_API}/reviews/${propertyId}`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Could not load reviews.");
            }

            reviewsList.innerHTML = "";

            if (!result.totalReviews) {

                reviewsAverage.textContent = "No ratings yet";

                const emptyMessage = document.createElement("p");
                emptyMessage.textContent =
                    "Be the first to review this property!";

                reviewsList.appendChild(emptyMessage);
                return;
            }

            reviewsAverage.textContent =
                `★ ${Number(result.averageRating).toFixed(1)} · ${result.totalReviews} reviews`;

            result.reviews.forEach(function (review) {

                const card = document.createElement("article");
                card.className = "review-card";

                const name = document.createElement("h4");
                name.textContent = review.reviewer_name || "Guest";

                const rating = document.createElement("p");
                rating.className = "review-stars";
                rating.textContent =
                    "★".repeat(Number(review.rating)) +
                    "☆".repeat(5 - Number(review.rating));

                const message = document.createElement("p");
                message.className = "review-text";
                message.textContent = review.review_text || "";

                card.append(name, rating, message);

                reviewsList.appendChild(card);

            });

        } catch (error) {

            console.error("Review loading error:", error);
            reviewsAverage.textContent = "Unable to load reviews.";
            reviewsList.textContent = error.message;

        }
    }

    reviewForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const reviewerName =
            document.querySelector("#reviewer-name").value.trim();

        const rating =
            Number(document.querySelector("#review-rating").value);

        const reviewText =
            document.querySelector("#review-text").value.trim();

        if (!reviewerName || rating < 1 || rating > 5 || !reviewText) {

            reviewMessage.textContent =
                "Please fill all fields correctly.";

            return;
        }

        try {

            reviewMessage.textContent = "Submitting review...";

            const response = await fetch(`${REVIEW_API}/reviews`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    property_id: Number(propertyId),
                    reviewer_name: reviewerName,
                    rating: rating,
                    review_text: reviewText
                })

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Review submission failed.");
            }

            reviewMessage.textContent =
                "Review submitted successfully!";

            reviewForm.reset();

            await loadReviews();

        } catch (error) {

            console.error("Review submission error:", error);
            reviewMessage.textContent = error.message;

        }

    });

    loadReviews();

})();
