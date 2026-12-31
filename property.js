const API_URL = "http://localhost:5000/api";

const params = new URLSearchParams(window.location.search);
const propertyId = params.get("id");

let selectedProperty = null;
let finalTotal = 0;
let bookingDetails = null;
let galleryImages = [];
let currentPhotoIndex = 0;
// ==========================================
// 1. HELPER FUNCTION
// ==========================================

function getElement(selector) {
    return document.querySelector(selector);
}

function displayMessage(selector, message) {
    const element = getElement(selector);
    if (element) element.textContent = message;
}

// ==========================================
// FULL SCREEN PHOTO VIEWER
// ==========================================

function openPhotoViewer(index) {

    if (!galleryImages.length) return;

    currentPhotoIndex = index;

    const viewer = getElement("#photo-viewer");

    viewer.classList.add("active");

    updateViewerImage();
}

function updateViewerImage() {

    const viewerImage = getElement("#viewer-image");
    const counter = getElement("#photo-counter");

    viewerImage.src = galleryImages[currentPhotoIndex];

    counter.textContent =
        `${currentPhotoIndex + 1} / ${galleryImages.length}`;
}

function closePhotoViewer() {

    getElement("#photo-viewer").classList.remove("active");

}

// Viewer buttons

getElement("#close-viewer").addEventListener(
    "click",
    closePhotoViewer
);

getElement("#previous-photo").addEventListener(
    "click",
    function () {

        currentPhotoIndex =
            (currentPhotoIndex - 1 + galleryImages.length)
            % galleryImages.length;

        updateViewerImage();

    }
);

getElement("#next-photo").addEventListener(
    "click",
    function () {

        currentPhotoIndex =
            (currentPhotoIndex + 1) % galleryImages.length;

        updateViewerImage();

    }
);

// ==========================================
// 2. LOAD PROPERTY DETAILS
// ==========================================

async function loadSelectedProperty() {
    if (!propertyId) {
        displayMessage("#property-name", "Property ID missing.");
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/properties/${encodeURIComponent(propertyId)}`
        );

        const property = await response.json();

        if (!response.ok) {
            throw new Error(property.error || "Property not found.");
        }

        selectedProperty = {
            id: property.id,
            name: property.name,
            location: property.location,
            price: Number(property.price),
            description: property.description || "",
            image_url: property.image_url || "",
            amenities: Array.isArray(property.amenities)
                ? property.amenities
                : [],
            guests: Number(property.guests) || 2,
            bedrooms: Number(property.bedrooms) || 1,
            bathrooms: Number(property.bathrooms) || 1,
            propertyType: property.type || "Property"
        };

        displayProperty(selectedProperty);
        await loadPropertyRating(selectedProperty.id);

    } catch (error) {
        console.error("Property loading error:", error);
        displayMessage("#property-name", error.message);
    }
}

// ==========================================
// 3. DISPLAY PROPERTY INFORMATION
// ==========================================

function displayProperty(property) {
    displayMessage("#property-name", property.name);
    displayMessage("#property-location", property.location);
    displayMessage("#property-description", property.description);

    displayMessage(
        "#property-price",
        "₹" + property.price.toLocaleString("en-IN") + " per night"
    );

    displayMessage(
        "#booking-price",
        "₹" + property.price.toLocaleString("en-IN") + " per night"
    );

    displayGallery(property);
    displayAmenities(property);
    displayPropertyInfo(property);
    setupBooking(property);
}


 // ==========================================
 // 4. PROPERTY IMAGE GALLERY
 // ==========================================

async function displayGallery(property) {

    const mainImage = getElement("#property-image");
    const thumbnailContainer = getElement("#thumbnail-container");

    if (!mainImage || !thumbnailContainer) return;

    const fallbackImage =
        "https://placehold.co/900x600?text=StayEasy";

    let images = [];

    // First, try loading multiple images from Supabase
    try {

        const response = await fetch(
            `${API_URL}/properties/${property.id}/images`
        );

        if (!response.ok) {
            throw new Error("Could not load property images.");
        }

        const result = await response.json();

        images = result
            .map(item => item.image_url)
            .filter(url => typeof url === "string" && url.trim());

    } catch (error) {

        console.error("Gallery loading error:", error);

    }

    // Use the original property image if no gallery images exist
    if (images.length === 0) {
        images = [property.image_url || fallbackImage];
    }

    galleryImages = images;
    // Display the first image
    mainImage.src = images[0];
    mainImage.alt = property.name;
    mainImage.style.cursor = "pointer";
    mainImage.onclick = function () {
    openPhotoViewer(0);
};

    mainImage.onerror = function () {
        this.onerror = null;
        this.src = fallbackImage;
    };

    thumbnailContainer.innerHTML = "";

    // Create all thumbnails
    images.forEach(function (imageUrl, index) {

        const thumbnail = document.createElement("img");

        thumbnail.src = imageUrl;
        thumbnail.alt = property.name + " photo " + (index + 1);
        thumbnail.className = "gallery-thumbnail";

        if (index === 0) {
            thumbnail.classList.add("active-thumbnail");
        }

        thumbnail.onerror = function () {
            this.onerror = null;
            this.src = "https://placehold.co/300x200?text=StayEasy";
        };

        // Change main image when thumbnail is clicked
        thumbnail.addEventListener("click", function () {

            mainImage.style.opacity = "0.4";

            setTimeout(function () {
                mainImage.src = imageUrl;
                mainImage.style.opacity = "1";
            }, 150);

            document.querySelectorAll(".gallery-thumbnail")
                .forEach(function (item) {
                    item.classList.remove("active-thumbnail");
                });

            thumbnail.classList.add("active-thumbnail");

        });

        thumbnailContainer.appendChild(thumbnail);
    });
}

// ==========================================
// 5. DISPLAY AMENITIES
// ==========================================

function displayAmenities(property) {
    const container = getElement("#amenities-container");

    if (!container) return;

    container.innerHTML = "";

    if (property.amenities.length === 0) {
        container.textContent = "No amenities listed yet.";
        return;
    }

    property.amenities.forEach(function (amenity) {
        const item = document.createElement("p");
        item.textContent = "✓ " + amenity;
        container.appendChild(item);
    });
}

// ==========================================
// 6. PROPERTY DETAILS
// ==========================================

function displayPropertyInfo(property) {
    const container = getElement("#property-info-container");

    if (!container) return;

    container.innerHTML = "";

    const details = [
        ["Property Type", property.propertyType],
        ["Guests", property.guests],
        ["Bedrooms", property.bedrooms],
        ["Bathrooms", property.bathrooms]
    ];

    details.forEach(function (detail) {
        const item = document.createElement("p");
        item.textContent = detail[0] + ": " + detail[1];
        container.appendChild(item);
    });
}

// ==========================================
// 7. LOAD PROPERTY RATING FROM REVIEWS
// ==========================================

async function loadPropertyRating(id) {
    const ratingElement = getElement("#property-rating");

    if (!ratingElement) return;

    try {
        const response = await fetch(
            `${API_URL}/reviews/${id}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error("Could not load property rating.");
        }

        if (result.totalReviews === 0) {
            ratingElement.textContent = "★ New listing";
        } else {
            ratingElement.textContent =
                `★ ${Number(result.averageRating).toFixed(1)} · ` +
                `${result.totalReviews} reviews`;
        }

    } catch (error) {
        console.error("Rating error:", error);
        ratingElement.textContent = "Rating unavailable";
    }
}

// ==========================================
// 8. BOOKING SYSTEM
// ==========================================

function setupBooking(property) {
    const checkinInput = getElement("#booking-checkin");
    const checkoutInput = getElement("#booking-checkout");
    // ======================================
// DATE VALIDATION
// ======================================

const today = new Date();
const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

// Prevent past check-in dates
if (checkinInput) {
    checkinInput.min = localToday;
}

// Prevent past check-out dates
if (checkoutInput) {
    checkoutInput.min = localToday;
}

// Update checkout minimum when check-in changes
if (checkinInput && checkoutInput) {

    checkinInput.addEventListener("change", function () {

        const selectedDate = checkinInput.value;

        checkoutInput.min = selectedDate
            ? selectedDate
            : localToday;

        if (
            checkoutInput.value &&
            checkoutInput.value <= selectedDate
        ) {
            checkoutInput.value = "";
        }

    });

}
    const guestInput = getElement("#booking-guests");
    const bookingButton = getElement("#booking-button");
    const confirmButton = getElement("#confirm-booking");
    const summary = getElement("#booking-summary");

    if (!bookingButton || !confirmButton) {
        console.error("Booking elements not found.");
        return;
    }

    if (guestInput) {
        guestInput.max = property.guests;
        guestInput.value = 1;
    }

    confirmButton.hidden = true;

    bookingButton.addEventListener("click", async function () {        const checkin = checkinInput?.value || "";
        const checkout = checkoutInput?.value || "";
        const guests = Number(guestInput?.value || 1);

        if (!checkin || !checkout) {
            displayMessage(
                "#booking-message",
                "Please select check-in and check-out dates."
            );
            if (summary) summary.innerHTML = "";
            confirmButton.hidden = true;
            return;
        }

      if (checkin < localToday) {
    displayMessage(
        "#booking-message",
        "Check-in date cannot be in the past."
    );
    confirmButton.hidden = true;
    return;
}

if (checkout <= checkin) {
    displayMessage(
        "#booking-message",
        "Check-out must be after check-in."
    );
    confirmButton.hidden = true;
    return;
}

        if (
            !Number.isInteger(guests) ||
            guests < 1 ||
            guests > property.guests
        ) {
            displayMessage(
                "#booking-message",
                "Maximum guests allowed: " + property.guests
            );
            if (summary) summary.innerHTML = "";
            confirmButton.hidden = true;
            return;
        }
        // Check availability from backend
try {
    const response = await fetch(
`${API_URL}/availability?property_id=${property.id}&checkin=${checkin}&checkout=${checkout}`    );

    const bookings = await response.json();

    if (!response.ok) {
        throw new Error("Could not check availability.");
    }

    const hasConflict = bookings.some(function (booking) {
        return (
            booking.property_id == property.id &&
            booking.status !== "Cancelled" &&
            booking.checkin < checkout &&
            booking.checkout > checkin
        );
    });

    if (hasConflict) {
        displayMessage(
            "#booking-message",
            "Sorry! This property is already booked for these dates."
        );

        if (summary) summary.innerHTML = "";
        confirmButton.hidden = true;
        bookingDetails = null;
        return;
    }

} catch (error) {
    console.error("Availability error:", error);

    displayMessage(
        "#booking-message",
        "Unable to check availability. Please try again."
    );

    confirmButton.hidden = true;
    return;
}

        const start = new Date(checkin + "T00:00:00");
        const end = new Date(checkout + "T00:00:00");

        const nights = Math.round(
            (end - start) / (1000 * 60 * 60 * 24)
        );

        finalTotal = nights * property.price;

        bookingDetails = {
            property_id: property.id,
            checkin: checkin,
            checkout: checkout,
            guests: guests
        };

        if (summary) {
            summary.innerHTML = `
                <h3>Price Details</h3>
                <p>₹${property.price.toLocaleString("en-IN")} × ${nights} nights</p>
                <p><strong>Total: ₹${finalTotal.toLocaleString("en-IN")}</strong></p>
            `;
        }

        displayMessage(
            "#booking-message",
            "Your price summary is ready!"
        );

        confirmButton.hidden = false;
    });

    // ======================================
    // 9. CONFIRM BOOKING THROUGH BACKEND
    // ======================================

  
confirmButton.addEventListener("click", async function () {
    if (!bookingDetails) {
        displayMessage(
            "#booking-message",
            "Please calculate your booking first."
        );
        return;
    }

    confirmButton.disabled = true;
    confirmButton.textContent = "Confirming...";

    try {
        // Get the current Supabase login session
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        const session = data.session;

        if (!session) {
            throw new Error("Please log in before booking.");
        }

        const user = session.user;

        const response = await fetch(`${API_URL}/bookings`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session.access_token}`
            },
            body: JSON.stringify({
                ...bookingDetails,
                guest_name: user.user_metadata.full_name || ""
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Booking could not be confirmed."
            );
        }

        displayMessage(
            "#confirmation-message",
            "Booking confirmed successfully!"
        );

        window.location.href =
          "payment.html?bookingId=" + result.id;
    } catch (error) {
        console.error("Booking error:", error);

        displayMessage("#booking-message", error.message);

        confirmButton.disabled = false;
        confirmButton.textContent = "Confirm Booking";
    }
});
}
// ==========================================
// 10. START PROPERTY PAGE
// ==========================================

loadSelectedProperty();

// ==========================================
// 11. AVAILABILITY CALENDAR
// ==========================================

const calendarDays = getElement("#calendar-days");
const calendarMonth = getElement("#calendar-month");
const calendarMessage = getElement("#calendar-message");

const previousMonthButton = getElement("#previous-month");
const nextMonthButton = getElement("#next-month");

let calendarDate = new Date();
calendarDate.setDate(1);

let propertyBookings = [];

function formatDate(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function renderCalendar() {
    if (!calendarDays || !calendarMonth) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    calendarMonth.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        { month: "long", year: "numeric" }
    );

    calendarDays.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("button");
        empty.className = "empty";
        empty.disabled = true;
        calendarDays.appendChild(empty);
    }

    const today = new Date();
    const todayString = formatDate(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    for (let day = 1; day <= totalDays; day++) {
        const dateString = formatDate(year, month, day);

        const button = document.createElement("button");
        button.textContent = day;
        button.dataset.date = dateString;

        const isPast = dateString < todayString;

        const isBooked = propertyBookings.some(function (booking) {
            return (
                String(booking.property_id) === String(propertyId) &&
                String(booking.status).toLowerCase() !== "cancelled" &&
                dateString >= booking.checkin &&
                dateString < booking.checkout
            );
        });

        if (isPast) {
            button.classList.add("past");
            button.disabled = true;
        } else if (isBooked) {
            button.classList.add("booked");
            button.disabled = true;
        }

        if (selectedCheckin && dateString === selectedCheckin) {
    button.classList.add("selected-date");
}

if (selectedCheckout && dateString === selectedCheckout) {
    button.classList.add("selected-date");
}

if (
    selectedCheckin &&
    selectedCheckout &&
    dateString > selectedCheckin &&
    dateString < selectedCheckout
) {
    button.classList.add("selected-range");
}
        calendarDays.appendChild(button);
    }

    if (previousMonthButton) {
        const current = new Date();
        previousMonthButton.disabled =
            year === current.getFullYear() &&
            month === current.getMonth();
    }
}

async function loadAvailabilityCalendar() {
    if (!calendarDays) return;

    try {
        calendarMessage.textContent = "Loading availability...";

const response = await fetch(`${API_URL}/availability`);
        if (!response.ok) {
            throw new Error("Could not load bookings.");
        }

        const bookings = await response.json();

        propertyBookings = bookings.filter(function (booking) {
            return String(booking.property_id) === String(propertyId);
        });

        renderCalendar();

        button.dataset.date = dateString;

        calendarMessage.textContent =
            "Calendar updated with your property's bookings.";

    } catch (error) {
        console.error("Calendar error:", error);
        calendarMessage.textContent =
            "Unable to load availability. Please try again.";
    }
}

if (previousMonthButton) {
    previousMonthButton.addEventListener("click", function () {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });
}

if (nextMonthButton) {
    nextMonthButton.addEventListener("click", function () {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });
}

loadAvailabilityCalendar();
// ==========================================
// 12. SELECT DATES FROM CALENDAR
// ==========================================

let selectedCheckin = "";
let selectedCheckout = "";
calendarDays.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button || button.disabled || !button.dataset.date) {
        return;
    }

    const selectedDate = button.dataset.date;

    const checkinInput = getElement("#booking-checkin");
    const checkoutInput = getElement("#booking-checkout");

    if (!selectedCheckin || selectedDate <= selectedCheckin) {

        selectedCheckin = selectedDate;
        selectedCheckout = "";

        checkinInput.value = selectedDate;
        checkoutInput.value = "";
        checkoutInput.min = selectedDate;

        renderCalendar();

        calendarMessage.textContent =
            "Check-in selected! Now select your check-out date.";

        return;
    }

    const hasConflict = propertyBookings.some(function (booking) {
        return (
            String(booking.status).toLowerCase() !== "cancelled" &&
            booking.checkin < selectedDate &&
            booking.checkout > selectedCheckin
        );
    });

    if (hasConflict) {
        calendarMessage.textContent =
            "These dates overlap with an existing booking.";
        return;
    }

    selectedCheckout = selectedDate;
    checkoutInput.value = selectedDate;

    renderCalendar();

    calendarMessage.textContent =
        "Dates selected! Now click Check Availability.";
});
