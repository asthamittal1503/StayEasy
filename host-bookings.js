const bookingsContainer = document.querySelector("#host-bookings-list");
const hostProperties = JSON.parse(
    localStorage.getItem("stayEasyHostProperties")
) || [];

const allBookings = JSON.parse(
    localStorage.getItem("stayEasyBookings")
) || [];

const hostPropertyIds = hostProperties.map(function(property) {
    return String(property.id);
});

const hostBookings = allBookings.filter(function(booking) {
    return hostPropertyIds.includes(String(booking.propertyId));
});

const totalBookings = hostBookings.length;

const totalRevenue = hostBookings.reduce(function(total, booking) {
    return total + Number(booking.total || 0);
}, 0);

bookingsContainer.innerHTML = `

    <div class="host-stats">

        <div class="stat-card">
            <h3>Total Bookings</h3>
            <h2>${totalBookings}</h2>
        </div>

        <div class="stat-card">
            <h3>Total Booking Value</h3>
            <h2>₹${totalRevenue.toLocaleString("en-IN")}</h2>
        </div>

    </div>

    <div id="booking-cards"></div>

`;

const bookingCards = document.querySelector("#booking-cards");
if (hostBookings.length === 0) {

    bookingCards.innerHTML = `
        <div class="trip-card">
            <h2>No bookings yet! 🏡</h2>
            <p>Your property reservations will appear here.</p>
        </div>
    `;

}else {

    hostBookings.forEach(function(booking) {

        const card = document.createElement("div");

        card.classList.add("trip-card");

        card.innerHTML = `

            <h2>${booking.propertyName || "Property"}</h2>

            <p>📍 ${booking.location || "Location unavailable"}</p>

            <hr>

            <p><strong>Booking ID:</strong> ${booking.id || "Unavailable"}</p>

            <p><strong>Check-in:</strong> ${booking.checkin}</p>

            <p><strong>Check-out:</strong> ${booking.checkout}</p>

            <p><strong>Guests:</strong> ${booking.guests}</p>

            <h3>₹${Number(booking.total).toLocaleString("en-IN")}</h3>

            <p><strong>Status:</strong> ${booking.status || "Confirmed"}</p>

        `;

        bookingCards.appendChild(card);

    });

}
