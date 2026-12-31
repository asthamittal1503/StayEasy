const API_URL = "http://localhost:5000/api";

const params = new URLSearchParams(window.location.search);
const bookingId = params.get("bookingId");

const amountElement = document.getElementById("payment-amount");
const payButton = document.getElementById("pay-button");
const message = document.getElementById("payment-message");

async function loadBooking() {
    if (!bookingId) {
        amountElement.textContent = "Booking not found";
        payButton.disabled = true;
        return;
    }

    try {
        const { data: { session } } =
            await supabaseClient.auth.getSession();

        if (!session) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(
            `${API_URL}/bookings/${bookingId}`,
            {
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        const booking = await response.json();

        if (!response.ok) {
            throw new Error(booking.error || "Could not load booking.");
        }

        amountElement.textContent =
            `Total Amount: ₹${booking.total}`;

    } catch (error) {
        console.error(error);
        console.error("DEMO PAYMENT ERROR:", error);
        message.textContent = error.message;
        payButton.disabled = true;
    }
}

payButton.addEventListener("click", async function() {
    payButton.disabled = true;
    message.textContent = "Processing demo confirmation...";

    try {
        const { data: { session } } =
            await supabaseClient.auth.getSession();

        if (!session) {
            throw new Error("Please log in again.");
        }

        console.log(
    "Payment API URL:",
    `${API_URL}/bookings/${bookingId}/demo-payment`
);

        const response = await fetch(
            `${API_URL}/bookings/${bookingId}/demo-payment`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Demo confirmation failed.");
        }

        message.textContent = "Demo booking confirmed!";

        setTimeout(() => {
            window.location.href =
                "confirmation.html?id=" + bookingId;
        }, 1000);

    } catch (error) {
        console.error(error);
        message.textContent = error.message;
        payButton.disabled = false;
    }
});

loadBooking();