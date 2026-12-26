const booking = JSON.parse(
    localStorage.getItem("latestStayEasyBooking")
);

const details = document.querySelector("#confirmation-details");

if (booking) {

    details.innerHTML = `
        <h2>${booking.propertyName || booking.property || "Your Stay"}</h2>

        <p>Check-in: ${booking.checkin}</p>

        <p>Check-out: ${booking.checkout}</p>

        <p>Guests: ${booking.guests}</p>

        <hr>

        <h2>Total Amount: ₹${Number(booking.total).toLocaleString("en-IN")}</h2>

        <p>Booking Status: ${booking.status}</p>

        <p>Booking ID: ${booking.id || booking.bookingId}</p>
    `;

} else {
    details.innerHTML = "<p>No booking details found.</p>";
}

