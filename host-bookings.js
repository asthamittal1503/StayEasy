const API_URL = "http://localhost:5000/api";

const bookingsContainer = document.querySelector("#host-bookings-list");

async function loadHostBookings() {
    bookingsContainer.innerHTML = "<p>Loading bookings...</p>";

    try {
       const { data, error } = await supabaseClient.auth.getSession();

if (error) throw error;

if (!data.session) {
    throw new Error("Please log in first.");
}

const response = await fetch(`${API_URL}/host/bookings`, {
    headers: {
        "Authorization": `Bearer ${data.session.access_token}`
    }
});

const bookings = await response.json();

if (!response.ok) {
    throw new Error(bookings.error || "Unable to load host bookings.");
}

        if (!response.ok) {
            throw new Error(bookings.error || "Unable to load bookings.");
        }

        bookingsContainer.innerHTML = "";

        if (bookings.length === 0) {
            bookingsContainer.textContent = "No bookings received yet!";
            return;
        }

        bookings.forEach(function (booking) {
            const card = document.createElement("div");
            card.className = "booking-card";

            const propertyName = document.createElement("h3");
            propertyName.textContent =
                booking.property_name ||
                booking.properties?.name ||
                "Property";

            const location = document.createElement("p");
            location.textContent =
                "📍 " + (
                    booking.location ||
                    booking.properties?.location ||
                    "Location unavailable"
                );

            const bookingId = document.createElement("p");
            bookingId.textContent = "Booking ID: " + booking.id;

            const dates = document.createElement("p");
            dates.textContent =
                "Check-in: " + booking.checkin +
                " | Check-out: " + booking.checkout;

            const guests = document.createElement("p");
            guests.textContent = "Guests: " + booking.guests;

            const nights = document.createElement("p");
            nights.textContent = "Nights: " + booking.nights;

            const total = document.createElement("h4");
            total.textContent =
                "Total: ₹" +
                Number(booking.total).toLocaleString("en-IN");

            const status = document.createElement("p");
            status.textContent = "Status: " + booking.status;

            card.append(
                propertyName,
                location,
                bookingId,
                dates,
                guests,
                nights,
                total,
                status
            );

            bookingsContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Host bookings error:", error);

        bookingsContainer.textContent =
            "Unable to load bookings: " + error.message;
    }
}

loadHostBookings();

