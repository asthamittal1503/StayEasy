const params = new URLSearchParams(window.location.search);

const propertyId = (params.get("id") || "").toLowerCase();
const properties = {

    goa: {
        name: "Beautiful Beach House",
        location: "Goa, India",
        rating: "4.92",
        price: "₹8,500",
        description: "Enjoy a relaxing beachside holiday in Goa.",
        images: ["https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1000",
                 "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000",
                 "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1000"], 
        amenities: [ "Swimming Pool",
                     "Free Wi-Fi",
                     "Beach Access",
                     "Air Conditioning",
                     "Kitchen",
                     "Free Parking"],  
                    guests: 6,
                    bedrooms: 3,
                    bathrooms: 2,
                    propertyType: "Entire Villa" },

    manali: {
        name: "Mountain Cabin",
        location: "Manali, India",
        rating: "4.85",
        price: "₹5,200",
        description: "Enjoy a peaceful stay surrounded by beautiful mountains.",
        images: ["https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1000",
                 "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1000",
                 "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000"], 
        amenities: ["Mountain View",
                    "Free Wi-Fi",
                    "Fireplace",
                    "Heating",
                    "Kitchen", 
                    "Free Parking"],
                guests: 4,
                bedrooms: 2,
                bathrooms: 2,
                propertyType: "Mountain Cabin"  },

    jaipur: {
        name: "Luxury Private Villa",
        location: "Jaipur, India",
        rating: "4.96",
        price: "₹7,000",
        description: "Experience a luxurious and comfortable stay in Jaipur.",
        images: ["https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=1000",
                 "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000",
                 "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000"],
        amenities: ["Swimming Pool",
                    "Free Wi-Fi",
                    "Royal Interiors",
                    "Air Conditioning",
                    "Kitchen",
                    "Garden"],
                guests: 8,
                bedrooms: 4,
                bathrooms: 3,
                propertyType: "Luxury Villa"   },

    shimla: {
        name: "Forest Retreat",
        location: "Shimla, India",
        rating: "4.89",
        price: "₹4,800",
        description: "Relax in a beautiful wooden cabin surrounded by nature.",
        images: ["https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1000",
                 "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1000",
                 "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000"],
        amenities: ["Forest View",
                    "Free Wi-Fi",
                    "Fireplace",
                    "Heating",
                    "Balcony",
                    "Free Parking"],
                guests: 5,
                bedrooms: 2,
                bathrooms: 1,
                propertyType: "Forest Cottage" },

    cabin: {
        name: "Cozy Wooden Cabin",
        location: "Rishikesh, India",
        rating: "4.90",
        price: "₹3,800",
        description: "Enjoy a peaceful wooden cabin surrounded by greenery and mountains.",
        images: [
            "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=1000",
            "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=1000",
            "https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1000"
        ],
        amenities: [
            "Mountain View",
            "Free Wi-Fi",
            "Fireplace",
            "Heating",
            "Kitchen",
            "Free Parking"
        ],
        guests: 4,
        bedrooms: 2,
        bathrooms: 1,
        propertyType: "Wooden Cabin"
    },

    camping: {
        name: "Mountain Camping Escape",
        location: "Kasol, India",
        rating: "4.88",
        price: "₹2,500",
        description: "Experience an exciting camping stay surrounded by beautiful mountains and nature.",
        images: [
            "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1000",
            "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1000",
            "https://images.unsplash.com/photo-1475483768296-6163e08872a1?w=1000"
        ],

        amenities: [
            "Mountain View",
            "Campfire",
            "Bonfire",
            "Breakfast",
            "Outdoor Seating",
            "Free Parking"
        ],
        guests: 3,
        bedrooms: 1,
        bathrooms: 1,
        propertyType: "Camping Tent"
    }            
};

const selectedProperty = properties[propertyId];

if (selectedProperty) {

    document.querySelector("#property-name").textContent = selectedProperty.name;

    document.querySelector("#property-location").textContent = selectedProperty.location;

    document.querySelector("#property-rating").textContent = "⭐ " + selectedProperty.rating;

    document.querySelector("#property-description").textContent = selectedProperty.description;

    document.querySelector("#property-price").textContent = "Price: " + selectedProperty.price + " per night";

const mainImage = document.querySelector("#property-image");

mainImage.src = selectedProperty.images[0];

const thumbnailContainer = document.querySelector("#thumbnail-container");

thumbnailContainer.innerHTML = "";

selectedProperty.images.forEach(function(image, index) {

    const thumbnail = document.createElement("img");

    thumbnail.src = image;

    thumbnail.alt = "Property photo " + (index + 1);

    thumbnail.classList.add("gallery-thumbnail");

    thumbnail.addEventListener("click", function() {

        mainImage.src = image;

    });

    thumbnailContainer.appendChild(thumbnail);

});

const amenitiesContainer = document.querySelector("#amenities-container");

selectedProperty.amenities.forEach(function(amenity) {

    const item = document.createElement("p");

    item.textContent = "✓ " + amenity;

    amenitiesContainer.appendChild(item);

});

const infoContainer = document.querySelector("#property-info-container");

infoContainer.innerHTML = `
    <p>🏠 Property Type: ${selectedProperty.propertyType}</p>
    <p>👥 Guests: ${selectedProperty.guests}</p>
    <p>🛏️ Bedrooms: ${selectedProperty.bedrooms}</p>
    <p>🛁 Bathrooms: ${selectedProperty.bathrooms}</p>
`;

const bookingPrice = document.querySelector("#booking-price");

const checkinInput = document.querySelector("#booking-checkin");
const checkoutInput = document.querySelector("#booking-checkout");

const guestInput = document.querySelector("#booking-guests");

const bookingButton = document.querySelector("#booking-button");
let finalTotal = 0;
let bookingConfirmed = false;
let checkin = "";
let checkout = "";
let guests = 1;

const bookingMessage = document.querySelector("#booking-message");

const confirmButton = document.querySelector("#confirm-booking");

const confirmationMessage = document.querySelector("#confirmation-message");

bookingPrice.textContent = selectedProperty.price + " per night";

guestInput.max = selectedProperty.guests;

bookingButton.addEventListener("click", function() {

    const checkin = checkinInput.value;
    const checkout = checkoutInput.value;
    const guests = Number(guestInput.value);

    const summary = document.querySelector("#booking-summary");

    if (checkin === "" || checkout === "") {
        bookingMessage.textContent = "Please select both dates.";
        summary.innerHTML = "";
        return;
    }

    if (checkout <= checkin) {
        bookingMessage.textContent = "Check-out must be after check-in.";
        summary.innerHTML = "";
        return;
    }

    if (guests < 1 || guests > selectedProperty.guests) {
        bookingMessage.textContent =
            "Maximum guests allowed: " + selectedProperty.guests;

        summary.innerHTML = "";
        return;
    }

    const nights = (new Date(checkout) - new Date(checkin))
        / (1000 * 60 * 60 * 24);

    const price = Number(
        selectedProperty.price.replace(/[^\d]/g, "")
    );

const subtotal = nights * price;

const cleaningFee = 1000;

const serviceFee = subtotal * 0.10;

finalTotal = subtotal + cleaningFee + serviceFee;

bookingMessage.textContent = "Your price summary:";

confirmButton.hidden = false;
confirmationMessage.textContent = "";

summary.innerHTML = `
    <h3>Price Details</h3>

    <p>Room price: ₹${price.toLocaleString("en-IN")} × ${nights} nights</p>

    <p>Subtotal: ₹${subtotal.toLocaleString("en-IN")}</p>

    <p>Cleaning Fee: ₹${cleaningFee.toLocaleString("en-IN")}</p>

    <p>Service Fee: ₹${serviceFee.toLocaleString("en-IN")}</p>

    <hr>

    <h3>Total: ₹${finalTotal.toLocaleString("en-IN")}</h3>
`;
confirmButton.hidden = false;
}); 
  
confirmButton.addEventListener("click", function() {

const booking = {
    bookingId: "SE" + Date.now(),
    property: selectedProperty.name,
    checkin: checkin,
    checkout: checkout,
    guests: guests,
    total: finalTotal,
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

const confirmationParams = new URLSearchParams({
    property: selectedProperty.name,
    checkin: checkin,
    checkout: checkout,
    guests: String(guests),
    total: String(finalTotal)
});

window.location.href = "confirmation.html?" + confirmationParams.toString();
    localStorage.setItem(
    "latestStayEasyBooking",
    JSON.stringify(booking)
);

});

} else {

    document.querySelector("#property-name").textContent =
        "Property not found";
}
