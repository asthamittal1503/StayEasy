const API_URL = "http://localhost:5000/api";

const params = new URLSearchParams(window.location.search);
const propertyId = params.get("id");

const detailsContainer = document.querySelector("#host-property-details");

const bookingForm = document.querySelector("#host-booking-form");
const checkinInput = document.querySelector("#host-checkin");
const checkoutInput = document.querySelector("#host-checkout");
const guestsInput = document.querySelector("#host-guests");
const totalElement = document.querySelector("#host-total");
const bookingMessage = document.querySelector("#host-booking-message");

const reviewForm = document.querySelector("#review-form");
const reviewsList = document.querySelector("#reviews-list");
const averageRating = document.querySelector("#average-rating");
const reviewMessage = document.querySelector("#review-message");

let currentProperty = null;

// Today's date for booking
const today = new Date().toISOString().split("T")[0];

if (checkinInput) checkinInput.min = today;
if (checkoutInput) checkoutInput.min = today;


// =====================================
// 1. LOAD PROPERTY DETAILS
// =====================================

async function loadProperty() {
    if (!propertyId) {
        detailsContainer.textContent = "Property ID is missing.";
        return;
    }

    try {
        detailsContainer.textContent = "Loading property...";

        const response = await fetch(
            `${API_URL}/properties/${propertyId}`
        );

        const property = await response.json();

        if (!response.ok) {
            throw new Error(property.error || "Property not found.");
        }

        currentProperty = property;

        detailsContainer.innerHTML = "";

        const heading = document.createElement("h1");
        heading.textContent = property.name;

        const location = document.createElement("p");
        location.textContent = "📍 " + property.location;

        const price = document.createElement("h3");
        price.textContent =
            "₹" + Number(property.price).toLocaleString("en-IN") +
            " per night";

        const description = document.createElement("p");
        description.textContent =
            property.description || "No description available.";

        const type = document.createElement("p");
        type.textContent = "Property type: " + (property.type || "Not specified");

        const image = document.createElement("img");
        image.src = property.image_url || "";
        image.alt = property.name;
        image.style.width = "100%";
        image.style.maxWidth = "700px";
        image.style.borderRadius = "12px";

        detailsContainer.append(
            heading,
            location,
            price,
            description,
            type
        );

        if (property.image_url) {
            detailsContainer.appendChild(image);
        }

        updateTotal();

    } catch (error) {
        console.error("Property loading error:", error);
        detailsContainer.textContent =
            "Unable to load property: " + error.message;
    }
}


// =====================================
// 2. CALCULATE BOOKING TOTAL
// =====================================

function updateTotal() {
    if (!currentProperty || !checkinInput || !checkoutInput) {
        return;
    }

    const checkin = new Date(checkinInput.value);
    const checkout = new Date(checkoutInput.value);

    if (
        !checkinInput.value ||
        !checkoutInput.value ||
        checkout <= checkin
    ) {
        totalElement.textContent = "Select valid dates";
        return;
    }

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const nights = Math.round(
        (checkout - checkin) / millisecondsPerDay
    );

    const total = nights * Number(currentProperty.price);

    totalElement.textContent =
        "Total: ₹" + total.toLocaleString("en-IN") +
        " for " + nights + " night(s)";
}

if (checkinInput) {
    checkinInput.addEventListener("change", function () {
        if (checkoutInput) {
            checkoutInput.min = checkinInput.value || today;
        }
        updateTotal();
    });
}

if (checkoutInput) {
    checkoutInput.addEventListener("change", updateTotal);
}


// =====================================
// 3. SUBMIT BOOKING TO DATABASE
// =====================================

if (bookingForm) {
    bookingForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!currentProperty) {
            bookingMessage.textContent = "Property is still loading.";
            return;
        }

        const checkin = checkinInput.value;
        const checkout = checkoutInput.value;
        const guests = Number(guestsInput.value);

        if (!checkin || !checkout || checkout <= checkin) {
            bookingMessage.textContent =
                "Please select valid check-in and check-out dates.";
            return;
        }

        if (!Number.isInteger(guests) || guests < 1) {
            bookingMessage.textContent =
                "Please enter a valid number of guests.";
            return;
        }

        bookingMessage.textContent = "Processing booking...";

        try {
            const response = await fetch(`${API_URL}/bookings`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    property_id: Number(propertyId),
                    checkin: checkin,
                    checkout: checkout,
                    guests: guests
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Booking could not be completed."
                );
            }

            bookingMessage.textContent =
                "Booking successful! Redirecting...";

            window.location.href =
                "confirmation.html?id=" + result.id;

        } catch (error) {
            console.error("Booking error:", error);
            bookingMessage.textContent = error.message;
        }
    });
}


// =====================================
// 4. LOAD PROPERTY REVIEWS
// =====================================

async function loadReviews() {
    try {
        const response = await fetch(
            `${API_URL}/reviews/${propertyId}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to load reviews.");
        }

        reviewsList.innerHTML = "";

        if (!result.reviews || result.reviews.length === 0) {
            averageRating.textContent = "No ratings yet";
            reviewsList.textContent =
                "Be the first to review this property!";
            return;
        }

        averageRating.textContent =
            "★ " + result.averageRating +
            " (" + result.totalReviews + " reviews)";

        result.reviews.forEach(function (review) {
            const card = document.createElement("div");
            card.className = "review-card";

            const name = document.createElement("h3");
            name.textContent = review.reviewer_name;

            const rating = document.createElement("p");
            rating.textContent = "★".repeat(review.rating);

            const comment = document.createElement("p");
            comment.textContent = review.review_text || "";

            const date = document.createElement("small");
            date.textContent = new Date(
                review.created_at
            ).toLocaleDateString("en-IN");

            card.append(name, rating, comment, date);
            reviewsList.appendChild(card);
        });

    } catch (error) {
        console.error("Review loading error:", error);
        averageRating.textContent = "Unable to load reviews.";
    }
}


// =====================================
// 5. SUBMIT A REVIEW
// =====================================

// Add reviewer name field to the existing form.
// This avoids needing to change host-property.html.

if (reviewForm) {
    const nameInput = document.createElement("input");

    nameInput.type = "text";
    nameInput.id = "host-reviewer-name";
    nameInput.placeholder = "Your name";
    nameInput.required = true;

    reviewForm.prepend(nameInput);

    reviewForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const reviewerName = nameInput.value.trim();
        const rating = Number(
            document.querySelector("#review-rating").value
        );
        const reviewText = document.querySelector("#review-text").value.trim();

        if (!reviewerName || !rating || !reviewText) {
            reviewMessage.textContent =
                "Please fill in all review fields.";
            return;
        }

        try {
            reviewMessage.textContent = "Submitting review...";

            const response = await fetch(`${API_URL}/reviews`, {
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
                throw new Error(
                    result.error || "Review submission failed."
                );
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
}


// =====================================
// 6. START PAGE
// =====================================

if (propertyId) {
    loadProperty();
    loadReviews();
} else {
    detailsContainer.textContent = "Property ID is missing.";
}


