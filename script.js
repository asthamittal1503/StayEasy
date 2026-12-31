const API_URL = "http://localhost:5000/api";

function getLocalStorage(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch (error) {
        return fallback;
    }
}

let favourites = getLocalStorage("stayEasyFavourites", []);

let guests = 1;

const guestCount = document.querySelector("#guest-count");
const plusButton = document.querySelector("#plus");
const minusButton = document.querySelector("#minus");

if (plusButton && guestCount) {
    plusButton.addEventListener("click", function () {
        if (guests < 10) {
            guests++;
        }

        guestCount.textContent = guests;
    });
}

if (minusButton && guestCount) {
    minusButton.addEventListener("click", function () {
        if (guests > 1) {
            guests--;
        }

        guestCount.textContent = guests;
    });
}


// ==========================================
// 2. SEARCH ELEMENTS
// ==========================================

const destinationInput = document.querySelector("#destination");
const searchButton = document.querySelector(".search-btn");
const checkin = document.querySelector("#checkin");
const checkout = document.querySelector("#checkout");
const searchMessage = document.querySelector("#search-message");

let selectedDestination = "";
let selectedCategory = "all";

const categories = document.querySelectorAll(".category");
const sortSelect = document.querySelector("#sort-properties");

const propertyContainer =
    document.querySelector("#backend-properties");

function getPropertyCards() {
    return propertyContainer
        ? Array.from(
            propertyContainer.querySelectorAll(".property-card")
        )
        : [];
}


// ==========================================
// 3. FAVOURITES
// ==========================================

function saveFavourites() {
    localStorage.setItem(
        "stayEasyFavourites",
        JSON.stringify(favourites)
    );
}

function initializeHeart(heart) {
    const card = heart.closest(".property-card");

    if (!card) return;

    const propertyId = String(card.dataset.id);

    heart.textContent = favourites.includes(propertyId)
        ? "♥"
        : "♡";

    heart.classList.toggle(
        "liked",
        favourites.includes(propertyId)
    );

    heart.addEventListener("click", function (event) {
        event.stopPropagation();

        if (favourites.includes(propertyId)) {
            favourites = favourites.filter(function (id) {
                return id !== propertyId;
            });

            heart.classList.remove("liked");
            heart.textContent = "♡";

        } else {
            favourites.push(propertyId);

            heart.classList.add("liked");
            heart.textContent = "♥";
        }

        saveFavourites();
    });
}

// Works for existing static cards too.
document.querySelectorAll(".heart").forEach(initializeHeart);


// ==========================================
// 4. SEARCH FUNCTION
// ==========================================

if (searchButton) {
    searchButton.addEventListener("click", function () {

        if (checkin && checkout) {
            if (!checkin.value || !checkout.value) {
                alert("Please select check-in and check-out dates.");
                return;
            }

            if (checkout.value <= checkin.value) {
                alert("Check-out must be after check-in.");
                return;
            }
        }

        const destination = destinationInput
            ? destinationInput.value.trim().toLowerCase()
            : "";

        if (!destination) {
            if (searchMessage) {
                searchMessage.textContent =
                    "Please enter a destination.";
            }
            return;
        }

        selectedDestination = destination;

        const found = filterProperties();

        if (searchMessage) {
            searchMessage.textContent = found > 0
                ? found + " properties found!"
                : "No properties found.";
        }
    });
}


// ==========================================
// 5. CATEGORY FILTER
// ==========================================

categories.forEach(function (category) {

    category.addEventListener("click", function () {

        selectedCategory = category.dataset.category || "all";

        categories.forEach(function (item) {
            item.classList.remove("active");
        });

        category.classList.add("active");

        const found = filterProperties();

        if (searchMessage) {
            searchMessage.textContent =
                found + " properties found!";
        }
    });

});


// ==========================================
// 6. FILTER PROPERTIES
// ==========================================

function filterProperties() {

    let found = 0;

    const cards = getPropertyCards();

    cards.forEach(function (card) {

        const location =
            (card.dataset.location || "").toLowerCase();

        const category =
            (card.dataset.category || "").toLowerCase();

        const matchesDestination =
            selectedDestination === "" ||
            location.includes(selectedDestination);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        if (matchesDestination && matchesCategory) {
            card.style.display = "";
            found++;
        } else {
            card.style.display = "none";
        }

    });

    return found;
}


// ==========================================
// 7. SORT PROPERTIES
// ==========================================

function sortProperties() {

    if (!propertyContainer || !sortSelect) return;

    const cards = getPropertyCards();

    cards.forEach(function (card, index) {
        if (card.dataset.originalOrder === undefined) {
            card.dataset.originalOrder = index;
        }
    });

    const sortValue = sortSelect.value;

    cards.sort(function (a, b) {

        const priceA = Number(a.dataset.price || 0);
        const priceB = Number(b.dataset.price || 0);

        const ratingA = Number(a.dataset.rating || 0);
        const ratingB = Number(b.dataset.rating || 0);

        if (sortValue === "low-high") {
            return priceA - priceB;
        }

        if (sortValue === "high-low") {
            return priceB - priceA;
        }

        if (sortValue === "rating") {
            return ratingB - ratingA;
        }

        return Number(a.dataset.originalOrder) -
            Number(b.dataset.originalOrder);

    });

    cards.forEach(function (card) {
        propertyContainer.appendChild(card);
    });

    // Keep current search and category filters applied.
    filterProperties();
}

if (sortSelect) {
    sortSelect.addEventListener("change", sortProperties);
}


// ==========================================
// 8. LOGIN AND LOGOUT
// ==========================================

const userArea = document.querySelector("#user-area");

function updateUserArea() {

    if (!userArea) return;

    const loggedInUser = getLocalStorage(
        "stayEasyLoggedInUser",
        null
    );

    userArea.innerHTML = "";

    if (loggedInUser) {

        const welcome = document.createElement("span");
        welcome.textContent = "Welcome, " + loggedInUser.name;

        const logoutButton = document.createElement("button");
        logoutButton.id = "logout-btn";
        logoutButton.textContent = "Logout";

        logoutButton.addEventListener("click", function () {

            localStorage.removeItem("stayEasyLoggedInUser");

            alert("You have logged out successfully!");

            updateUserArea();

        });

        userArea.append(welcome, logoutButton);

    } else {

        const loginLink = document.createElement("a");
        loginLink.href = "login.html";
        loginLink.textContent = "Login";

        const signupLink = document.createElement("a");
        signupLink.href = "signup.html";
        signupLink.textContent = "Sign Up";

        userArea.append(loginLink, signupLink);
    }
}

updateUserArea();


// ==========================================
// 9. LOAD REVIEWS FOR PROPERTY RATINGS
// ==========================================

async function loadPropertyRatings() {

    try {

        const response = await fetch(`${API_URL}/reviews`);

        if (!response.ok) {
            throw new Error("Unable to load reviews.");
        }

        const reviews = await response.json();

        const ratingData = {};

        reviews.forEach(function (review) {

            const id = String(review.property_id);

            if (!ratingData[id]) {
                ratingData[id] = {
                    total: 0,
                    count: 0
                };
            }

            ratingData[id].total += Number(review.rating);
            ratingData[id].count++;

        });

        return ratingData;

    } catch (error) {

        console.error("Rating loading error:", error);

        return {};
    }
}


// ==========================================
// 10. CREATE PROPERTY CARD
// ==========================================

function createPropertyCard(property, ratingData) {

    const card = document.createElement("div");

    card.className = "property-card";

    card.dataset.id = String(property.id);
    card.dataset.location =
        (property.location || "").toLowerCase();

    card.dataset.category =
        (property.type || "").toLowerCase();

    card.dataset.price = Number(property.price) || 0;

    const ratingInfo = ratingData[String(property.id)];

    const averageRating = ratingInfo
        ? ratingInfo.total / ratingInfo.count
        : 0;

    card.dataset.rating = averageRating;

    // Image section
    const imageContainer = document.createElement("div");
    imageContainer.className = "property-image";

    const image = document.createElement("img");

    image.src = property.image_url ||
        "https://placehold.co/600x400?text=StayEasy";

    image.alt = property.name || "StayEasy property";

    image.onerror = function () {
        image.src = "https://placehold.co/600x400?text=StayEasy";
    };

    const heart = document.createElement("span");
    heart.className = "heart";

    imageContainer.append(image, heart);

    // Favourite functionality
    // Information section
    const info = document.createElement("div");
    info.className = "property-info";

    const heading = document.createElement("div");
    heading.className = "property-heading";

    const name = document.createElement("strong");

    name.textContent =
        property.name + ", " + property.location;

    const rating = document.createElement("span");

    rating.textContent = averageRating > 0
        ? "★ " + averageRating.toFixed(1) +
          " (" + ratingInfo.count + ")"
        : "★ New";

    heading.append(name, rating);

    const description = document.createElement("p");

    description.textContent =
        property.description ||
        "Explore this beautiful stay.";

    const price = document.createElement("p");
    price.className = "price";

    price.textContent =
        "₹" + Number(property.price).toLocaleString("en-IN");

    const night = document.createElement("span");
    night.textContent = " per night";

    price.appendChild(night);

    info.append(heading, description, price);

    card.append(imageContainer, info);

    initializeHeart(heart);

    card.style.cursor = "pointer";

    card.addEventListener("click", function () {

        window.location.href =
            "property.html?id=" + property.id;

    });

    return card;
}


// ==========================================
// 11. LOAD PROPERTIES FROM SUPABASE
// ==========================================

async function loadBackendProperties() {

    if (!propertyContainer) {
        console.error("Backend property container not found!");
        return;
    }

    propertyContainer.innerHTML =
        "<p>Loading properties...</p>";

    try {

        const [propertiesResponse, ratingData] =
            await Promise.all([
                fetch(`${API_URL}/properties`),
                loadPropertyRatings()
            ]);

        if (!propertiesResponse.ok) {
            throw new Error("Failed to fetch properties.");
        }

        const properties = await propertiesResponse.json();

        propertyContainer.innerHTML = "";

        if (!properties.length) {
            propertyContainer.textContent =
                "No properties available.";
            return;
        }

        properties.forEach(function (property) {

            const card = createPropertyCard(
                property,
                ratingData
            );

            propertyContainer.appendChild(card);

        });

        // Apply filters and sorting after loading.
        filterProperties();
        sortProperties();

        console.log(
            "Properties received from Supabase:",
            properties.length
        );

    } catch (error) {

        console.error("Error loading Supabase properties:", error);

        propertyContainer.textContent =
            "Unable to load properties. Please check whether the backend is running.";

    }
}

loadBackendProperties();




