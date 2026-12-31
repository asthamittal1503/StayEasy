
const API_URL = "http://localhost:5000/api";

const tripsList = document.querySelector("#trips-list");

// Get authentication token
async function getAuthHeaders() {
    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        throw new Error(error.message);
    }

    if (!data.session) {
        throw new Error("Please log in first.");
    }

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${data.session.access_token}`
    };
}


// =====================================
// LOAD MY TRIPS
// =====================================

async function loadMyTrips() {
    tripsList.innerHTML = "<p>Loading your trips...</p>";

    try {
        const headers = await getAuthHeaders();

        const response = await fetch(
            `${API_URL}/bookings`,
            { headers }
        );

        const bookings = await response.json();

        if (!response.ok) {
            throw new Error(
                bookings.error || "Unable to load bookings."
            );
        }

        tripsList.innerHTML = "";

        if (bookings.length === 0) {
            tripsList.textContent = "No bookings yet!";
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
                "📍 " +
                (booking.location ||
                booking.properties?.location ||
                "Location unavailable");

            const bookingId = document.createElement("p");
            bookingId.textContent = "Booking ID: " + booking.id;

            const dates = document.createElement("p");
            dates.textContent =
                "Check-in: " + booking.checkin +
                " | Check-out: " + booking.checkout;

            const guests = document.createElement("p");
            guests.textContent = "Guests: " + booking.guests;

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
                total,
                status
            );

            if (
                String(booking.status).toLowerCase() !== "cancelled"
            ) {
                const cancelButton =
                    document.createElement("button");

                cancelButton.textContent = "Cancel Booking";
                cancelButton.className = "delete-btn";

                cancelButton.addEventListener("click", function () {
                    cancelBooking(booking.id);
                });

                card.appendChild(cancelButton);
            }

            tripsList.appendChild(card);
        });

    } catch (error) {
        console.error("My Trips error:", error);

        tripsList.textContent =
            "Unable to load trips: " + error.message;
    }
}


// =====================================
// CANCEL BOOKING
// =====================================

async function cancelBooking(bookingId) {
    const confirmed = confirm(
        "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
        const headers = await getAuthHeaders();

        const response = await fetch(
            `${API_URL}/bookings/${bookingId}/cancel`,
            {
                method: "PATCH",
                headers
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Cancellation failed."
            );
        }

        alert("Booking cancelled successfully!");

        loadMyTrips();

    } catch (error) {
        console.error("Cancellation error:", error);

        alert(
            "Unable to cancel booking: " + error.message
        );
    }
}


// Load trips when page opens
loadMyTrips();
