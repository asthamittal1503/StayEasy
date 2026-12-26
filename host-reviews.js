const properties = JSON.parse(
    localStorage.getItem("stayEasyHostProperties")
) || [];

// Get all guest reviews
const allReviews = JSON.parse(
    localStorage.getItem("stayEasyReviews")
) || [];

// Find reviews belonging to this host's properties
const hostPropertyIds = properties.map(function(property) {
    return String(property.id);
});

const hostReviews = allReviews.filter(function(review) {
    return hostPropertyIds.includes(String(review.propertyId));
});

// Display statistics
document.querySelector("#total-reviews").textContent =
    hostReviews.length;

let average = 0;

if (hostReviews.length > 0) {
    const totalRating = hostReviews.reduce(function(total, review) {
        return total + Number(review.rating);
    }, 0);

    average = totalRating / hostReviews.length;
}

document.querySelector("#host-average").textContent =
    average.toFixed(1) + " ⭐";

// Display reviews
const reviewsList = document.querySelector("#host-reviews-list");

if (hostReviews.length === 0) {

    reviewsList.textContent = "No guest reviews received yet.";

} else {

    hostReviews.forEach(function(review) {

        const property = properties.find(function(item) {
            return String(item.id) === String(review.propertyId);
        });

        const card = document.createElement("div");
        card.classList.add("host-review-card");

        const propertyName = document.createElement("h3");
        propertyName.textContent =
            property ? property.name : "Property";

        const rating = document.createElement("p");
        rating.textContent =
            "Rating: " + "⭐".repeat(Number(review.rating));

        const comment = document.createElement("p");
        comment.textContent = review.comment;

        const date = document.createElement("small");
        date.textContent = "Posted on: " + review.date;

        card.appendChild(propertyName);
        card.appendChild(rating);
        card.appendChild(comment);
        card.appendChild(date);

        reviewsList.appendChild(card);
    });
}
