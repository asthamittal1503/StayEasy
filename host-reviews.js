
const API_URL = "http://localhost:5000/api";

const totalReviewsElement = document.querySelector("#total-reviews");
const averageElement = document.querySelector("#host-average");
const reviewsList = document.querySelector("#host-reviews-list");

async function loadHostReviews() {
    reviewsList.textContent = "Loading guest reviews...";

    try {
        // Get logged-in user's session
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            throw new Error("Please log in first.");
        }

        const token = data.session.access_token;

        // Get properties belonging to this host
        const propertiesResponse = await fetch(
            `${API_URL}/host/properties`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const properties = await propertiesResponse.json();

        if (!propertiesResponse.ok) {
            throw new Error(properties.error || "Unable to load properties.");
        }

        // Get reviews for each host property
        const reviewResults = await Promise.all(
            properties.map(async function(property) {
                const response = await fetch(
                    `${API_URL}/reviews/${property.id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.error || "Unable to load reviews.");
                }

                const reviews = Array.isArray(result)
                    ? result
                    : (result.reviews || []);

                return reviews.map(function(review) {
                    return {
                        ...review,
                        propertyName: property.name
                    };
                });
            })
        );

        const hostReviews = reviewResults.flat();

        // Calculate total reviews
        totalReviewsElement.textContent = hostReviews.length;

        // Calculate average rating
        let average = 0;

        if (hostReviews.length > 0) {
            const totalRating = hostReviews.reduce(function(total, review) {
                return total + Number(review.rating || 0);
            }, 0);

            average = totalRating / hostReviews.length;
        }

        averageElement.textContent = average.toFixed(1) + " ⭐";

        // Display reviews
        reviewsList.innerHTML = "";

        if (hostReviews.length === 0) {
            reviewsList.textContent = "No guest reviews received yet.";
            return;
        }

        hostReviews.forEach(function(review) {
            const card = document.createElement("div");
            card.classList.add("host-review-card");

            const propertyName = document.createElement("h3");
            propertyName.textContent = review.propertyName;

            const reviewer = document.createElement("p");
            reviewer.textContent =
                "Guest: " + (review.reviewer_name || "Guest");

            const rating = document.createElement("p");
            rating.textContent =
                "Rating: " + "⭐".repeat(Number(review.rating || 0));

            const comment = document.createElement("p");
            comment.textContent =
                review.review_text || "No comment provided.";

            const date = document.createElement("small");
            date.textContent = review.created_at
                ? "Posted on: " + new Date(review.created_at).toLocaleDateString()
                : "";

            card.appendChild(propertyName);
            card.appendChild(reviewer);
            card.appendChild(rating);
            card.appendChild(comment);
            card.appendChild(date);

            reviewsList.appendChild(card);
        });

    } catch (error) {
        console.error("Host Reviews Error:", error);
        reviewsList.textContent = error.message;
    }
}

loadHostReviews();
