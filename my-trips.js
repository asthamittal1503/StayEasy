const tripsList = document.querySelector("#trips-list");

const bookings = JSON.parse(
    localStorage.getItem("stayEasyBookings")
) || [];

if (bookings.length === 0) {

    tripsList.innerHTML = "<p>No bookings yet!</p>";

} else {


bookings.forEach(function(booking) {

    const trip = document.createElement("div");

    trip.classList.add("trip-card");

    trip.innerHTML = `
    <h2>${booking.propertyName || booking.property || "Your Stay"}</h2>

        <p>Check-in: ${booking.checkin}</p>

        <p>Check-out: ${booking.checkout}</p>

        <p>Guests: ${booking.guests}</p>

        <h3>Total: ₹${Number(booking.total).toLocaleString("en-IN")}</h3>

        <p>Status: ${booking.status}</p>

        <button class="cancel-booking"
            data-index="${bookings.indexOf(booking)}">
            Cancel Booking
        </button>
    `;

    tripsList.appendChild(trip);

});

}
const cancelButtons = document.querySelectorAll(".cancel-booking");

cancelButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const index = Number(button.dataset.index);

        const confirmCancel = confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (confirmCancel) {

            bookings.splice(index, 1);

            localStorage.setItem(
                "stayEasyBookings",
                JSON.stringify(bookings)
            );
            location.reload();
        }
    });
});