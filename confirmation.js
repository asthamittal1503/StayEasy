
const API_URL = "http://localhost:5000/api";

const confirmationContainer =
    document.querySelector("#confirmation-details");

async function loadConfirmation() {
    const params = new URLSearchParams(window.location.search);
    const bookingId = params.get("id");

    if (!bookingId) {
        confirmationContainer.textContent =
            "Booking ID is missing. Please check your booking link.";
        return;
    }

    confirmationContainer.innerHTML =
        "<p>Loading your booking confirmation...</p>";

    try {
        const { data, error } = await supabaseClient.auth.getSession();

if (error) {
    throw error;
}

if (!data.session) {
    window.location.href = "login.html";
    return;
}

const response = await fetch(
    `${API_URL}/bookings/${encodeURIComponent(bookingId)}`,
    {
        headers: {
            "Authorization": `Bearer ${data.session.access_token}`
        }
    }
);

        const booking = await response.json();

        if (!response.ok) {
            throw new Error(
                booking.error || "Unable to load booking details."
            );
        }

        confirmationContainer.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = "🎉 Booking Confirmed!";

        const message = document.createElement("p");
        message.textContent =
            "Your reservation has been successfully saved.";

        const propertyName = document.createElement("h3");
        propertyName.textContent =
            booking.property_name ||
            booking.properties?.name ||
            "Your Property";

        const location = document.createElement("p");
        location.textContent =
            "📍 " +
            (booking.location ||
            booking.properties?.location ||
            "Location unavailable");

        const bookingIdElement = document.createElement("p");
        bookingIdElement.textContent =
            "Booking ID: " + booking.id;

        const checkin = document.createElement("p");
        checkin.textContent =
            "Check-in: " + booking.checkin;

        const checkout = document.createElement("p");
        checkout.textContent =
            "Check-out: " + booking.checkout;

        const guests = document.createElement("p");
        guests.textContent =
            "Guests: " + booking.guests;

        const nights = document.createElement("p");
        nights.textContent =
            "Number of nights: " + booking.nights;

        const total = document.createElement("h3");
        total.textContent =
            "Total Amount: ₹" +
            Number(booking.total).toLocaleString("en-IN");

        const status = document.createElement("p");
        status.textContent =
            "Booking Status: " + booking.status;

        confirmationContainer.append(
            heading,
            message,
            propertyName,
            location,
            bookingIdElement,
            checkin,
            checkout,
            guests,
            nights,
            total,
            status
        );

        // Save the latest booking locally for convenience.
        localStorage.setItem(
            "latestStayEasyBooking",
            JSON.stringify(booking)
        );

    } catch (error) {
        console.error("Confirmation error:", error);

        confirmationContainer.textContent =
            "Unable to load confirmation: " + error.message;
    }
}

loadConfirmation();

