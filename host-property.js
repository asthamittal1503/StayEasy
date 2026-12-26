
const params = new URLSearchParams(window.location.search);
const propertyId = Number(params.get("id"));

const properties = JSON.parse(
    localStorage.getItem("stayEasyHostProperties")
) || [];

const property = properties.find(function(item) {
    return item.id === propertyId;
});

const container = document.querySelector("#host-property-details");

if (!property) {

    container.innerHTML = "<h2>Property not found!</h2>";

} else {
    container.innerHTML = `
        <h1>${property.name}</h1>
        <h3>📍 ${property.location}</h3>
        <h2>₹${property.price.toLocaleString("en-IN")} per night</h2>
        <p>Property Type: ${property.type}</p>
        <p>${property.description}</p>
    `;

    const form = document.querySelector("#host-booking-form");
    const checkin = document.querySelector("#host-checkin");
    const checkout = document.querySelector("#host-checkout");
    const guests = document.querySelector("#host-guests");
    const total = document.querySelector("#host-total");
    const message = document.querySelector("#host-booking-message");
    const today = new Date();

    const todayString = today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    checkin.min = todayString;
    checkout.min = todayString;


    function calculateTotal() {

        const start = new Date(checkin.value + "T00:00:00");
        const end = new Date(checkout.value + "T00:00:00");

        if (!checkin.value || !checkout.value || end <= start) {
            total.textContent = "Total: ₹0";
            return;
        }

        const nights = (end - start) / (1000 * 60 * 60 * 24);

        total.textContent = "Total: ₹" +
            (nights * property.price).toLocaleString("en-IN");
    }


    checkin.addEventListener("change", function() {

        checkout.min = checkin.value || todayString;

        if (checkout.value && checkout.value <= checkin.value) {
            checkout.value = "";
        }

        calculateTotal();

    });


    checkout.addEventListener("change", calculateTotal);


    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const start = new Date(checkin.value + "T00:00:00");
        const end = new Date(checkout.value + "T00:00:00");

        const guestCount = Number(guests.value);

        if (!checkin.value || !checkout.value || end <= start) {
            message.textContent = "Please select valid dates.";
            return;
        }

        if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
            message.textContent = "Please enter 1 to 20 guests.";
            return;
        }


        // Check existing bookings

        const existingBookings = JSON.parse(
            localStorage.getItem("stayEasyBookings")
        ) || [];

        const isAlreadyBooked = existingBookings.some(function(existingBooking) {

            return (
                String(existingBooking.propertyId) === String(property.id) &&
                checkin.value < existingBooking.checkout &&
                checkout.value > existingBooking.checkin
            );

        });


        if (isAlreadyBooked) {

            message.textContent =
                "Sorry! This property is already booked for these dates.";

            return;
        }


        const nights = (end - start) / (1000 * 60 * 60 * 24);
        const amount = nights * property.price;


        const booking = {

            id: "SE" + Date.now(),
            propertyId: property.id,
            propertyName: property.name,
            location: property.location,
            checkin: checkin.value,
            checkout: checkout.value,
            guests: guestCount,
            nights: nights,
            total: amount,
            status: "Confirmed"

        };


        let bookings = JSON.parse(
            localStorage.getItem("stayEasyBookings")
        ) || [];

        bookings.push(booking);

        localStorage.setItem(
            "stayEasyBookings",
            JSON.stringify(bookings)
        );

        localStorage.setItem(
            "latestStayEasyBooking",
            JSON.stringify(booking)
        );

        window.location.href = "confirmation.html";

    });



    // =================================
    // GUEST REVIEWS AND RATINGS
    // =================================

    const reviewForm = document.querySelector("#review-form");
    const reviewRating = document.querySelector("#review-rating");
    const reviewText = document.querySelector("#review-text");
    const reviewMessage = document.querySelector("#review-message");

    const averageRating = document.querySelector("#average-rating");
    const reviewsList = document.querySelector("#reviews-list");


    let allReviews = JSON.parse(
        localStorage.getItem("stayEasyReviews")
    ) || [];


    // DISPLAY REVIEWS

    function displayReviews() {

        const propertyReviews = allReviews.filter(function(review) {

            return String(review.propertyId) === String(property.id);

        });

        reviewsList.innerHTML = "";


        if (propertyReviews.length === 0) {

            averageRating.textContent = "No ratings yet.";

            reviewsList.textContent =
                "Be the first to review this property!";

            return;
        }


        // Calculate average rating

        const totalRating = propertyReviews.reduce(function(total, review) {

            return total + Number(review.rating);

        }, 0);


        const average = totalRating / propertyReviews.length;

        averageRating.textContent =
            "⭐ " + average.toFixed(1) +
            " / 5 (" + propertyReviews.length + " reviews)";


        // Display individual reviews

        propertyReviews.forEach(function(review) {

            const reviewCard = document.createElement("div");

            reviewCard.classList.add("review-card");

            const rating = document.createElement("h3");

            rating.textContent = "⭐".repeat(Number(review.rating));

            const comment = document.createElement("p");

            comment.textContent = review.comment;

            const date = document.createElement("small");

            date.textContent = "Posted on: " + review.date;

            reviewCard.appendChild(rating);
            reviewCard.appendChild(comment);
            reviewCard.appendChild(date);

            reviewsList.appendChild(reviewCard);

        });

    }


    // SUBMIT REVIEW

    reviewForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const rating = Number(reviewRating.value);

        const comment = reviewText.value.trim();


        if (!rating || rating < 1 || rating > 5 || !comment) {

            reviewMessage.textContent =
                "Please select a rating and write a review.";

            return;
        }


        const newReview = {

            id: Date.now(),

            propertyId: property.id,

            rating: rating,

            comment: comment,

            date: new Date().toLocaleDateString("en-IN")

        };


        allReviews.push(newReview);


        localStorage.setItem(
            "stayEasyReviews",
            JSON.stringify(allReviews)
        );


        reviewMessage.textContent =
            "Your review has been saved successfully! ❤️";


        reviewForm.reset();

        displayReviews();


        console.log("Saved review:", newReview);

    });

    displayReviews();

}

