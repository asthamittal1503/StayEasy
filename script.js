
alert("Welcome to StayEasy!");

// 1. Favourite properties using Local Storage

let favourites = JSON.parse(
    localStorage.getItem("stayEasyFavourites")
) || [];

// Display saved favourites when page loads
const hearts = document.querySelectorAll(".heart");

hearts.forEach(function(heart) {

    const card = heart.closest(".property-card");
    const propertyId = card.dataset.id;

    // Check whether this property is already favourite
    if (favourites.includes(propertyId)) {
        heart.classList.add("liked");
        heart.textContent = "♥";
    }

    // Add click event
    heart.addEventListener("click", function() {

        if (favourites.includes(propertyId)) {

            // Remove from favourites
            favourites = favourites.filter(function(id) {
                return id !== propertyId;
            });

            heart.classList.remove("liked");
            heart.textContent = "♡";

        } else {

            // Add to favourites
            favourites.push(propertyId);

            heart.classList.add("liked");
            heart.textContent = "♥";
        }

        // Save updated favourites
        localStorage.setItem(
            "stayEasyFavourites",
            JSON.stringify(favourites)
        );

    });

});

let guests = 1;

const guestCount = document.querySelector("#guest-count");
const plusButton = document.querySelector("#plus");
const minusButton = document.querySelector("#minus");

plusButton.addEventListener("click", function() {

    if (guests < 10) {
        guests++;
    }

    guestCount.textContent = guests;

});

minusButton.addEventListener("click", function() {

    if (guests > 1) {
        guests--;
    }

    guestCount.textContent = guests;

});

const destinationInput = document.querySelector("#destination");
const searchButton = document.querySelector(".search-btn");
const checkin = document.querySelector("#checkin");
const checkout = document.querySelector("#checkout");
const searchMessage = document.querySelector("#search-message");

const properties = document.querySelectorAll(".property-card");

let selectedDestination = "";
let selectedCategory = "all";

searchButton.addEventListener("click", function() {

    if (checkin.value === "" || checkout.value === "") {
        alert("Please select check-in and check-out dates.");
        return;
    }

    if (checkout.value <= checkin.value) {
        alert("Check-out must be after check-in.");
        return;
    }

    const destination = destinationInput.value.trim().toLowerCase();

    if (destination === "") {
        searchMessage.textContent = "Please enter a destination.";
        return;
    }

    selectedDestination = destination;

    const found = filterProperties();

    if (found > 0) {
        searchMessage.textContent = found + " properties found!";
    } else {
        searchMessage.textContent = "No properties found.";
    }

});

properties.forEach(function(card) {

    card.addEventListener("click", function(event) {

        if (event.target.closest(".heart")) {
            return;
        }

        const propertyId = card.dataset.id;

        window.location.href = "property.html?id=" + propertyId;

    });

});

const categories = document.querySelectorAll(".category");

categories.forEach(function(category) {

    category.addEventListener("click", function() {

        selectedCategory = category.dataset.category;

        categories.forEach(function(item) {
            item.classList.remove("active");
        });

        category.classList.add("active");

        const found = filterProperties();

        searchMessage.textContent =
            found + " properties found!";

    });

});

function filterProperties() {

    let found = 0;

    properties.forEach(function(card) {

        const location = card.dataset.location || "";
        const category = card.dataset.category || "";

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

const sortSelect = document.querySelector("#sort-properties");

const propertyContainer = document.querySelector(".property-container");

sortSelect.addEventListener("change", function() {

    let sortedProperties = Array.from(properties);

    const sortValue = sortSelect.value;

    if (sortValue === "low-high") {

        sortedProperties.sort(function(a, b) {

            let priceA = Number(
                a.querySelector(".price").textContent
                .replace(/[^\d]/g, "")
            );

            let priceB = Number(
                b.querySelector(".price").textContent
                .replace(/[^\d]/g, "")
            );

            return priceA - priceB;

        });

    }

    else if (sortValue === "high-low") {

        sortedProperties.sort(function(a, b) {

            let priceA = Number(
                a.querySelector(".price").textContent
                .replace(/[^\d]/g, "")
            );

            let priceB = Number(
                b.querySelector(".price").textContent
                .replace(/[^\d]/g, "")
            );

            return priceB - priceA;

        });

    }

    else if (sortValue === "rating") {

        sortedProperties.sort(function(a, b) {

            let ratingA = Number(
                a.querySelector(".property-heading span").textContent
                .replace("★", "")
            );

            let ratingB = Number(
                b.querySelector(".property-heading span").textContent
                .replace("★", "")
            );

            return ratingB - ratingA;

        });

    }

    sortedProperties.forEach(function(card) {
        propertyContainer.appendChild(card);
    });

});
const userArea = document.querySelector("#user-area");

function updateUserArea() {

    const loggedInUser = JSON.parse(
        localStorage.getItem("stayEasyLoggedInUser")
    );

    if (loggedInUser) {

        userArea.innerHTML = `
            <span>Welcome, ${loggedInUser.name} ❤️</span>
            <button id="logout-btn">Logout</button>
        `;

        document.querySelector("#logout-btn")
            .addEventListener("click", function() {

                localStorage.removeItem("stayEasyLoggedInUser");

                alert("You have logged out successfully!");

                updateUserArea();

            });

    } else {

        userArea.innerHTML = `
            <a href="login.html">Login</a>
            <a href="signup.html">Sign Up</a>
        `;

    }
}

updateUserArea();

const hostListings = JSON.parse(
    localStorage.getItem("stayEasyHostProperties")
) || [];

const listingContainer = document.querySelector(".property-container");

hostListings.forEach(function(property) {

    const card = document.createElement("div");

card.className = "property-card";

card.style.cursor = "pointer";

card.addEventListener("click", function() {
    window.location.href = "host-property.html?id=" + property.id;
});

    card.innerHTML = `
        <div class="property-image">
            <img src="https://placehold.co/600x400?text=StayEasy+Property"
                 alt="${property.name}">
        </div>

        <div class="property-heading">
            <h3>${property.location}</h3>
            <span>★ New</span>
        </div>

        <p>${property.name}</p>
        <p>${property.type}</p>
        <p>₹${property.price.toLocaleString("en-IN")} per night</p>
        <p>${property.description}</p>
    `;

    listingContainer.appendChild(card);

});

fetch("http://localhost:5000/api/properties")

    .then(function(response) {
        return response.json();
    })

    .then(function(data) {

        console.log("Properties received from backend:", data);

        const container = document.querySelector("#backend-properties");

        container.innerHTML = "";

        data.forEach(function(property) {

            const card = document.createElement("div");

            card.classList.add("backend-property-card");

            card.innerHTML = `
                <h3>${property.name}</h3>
                <p>Location: ${property.location}</p>
                <p>Price: ₹${property.price} / night</p>
            `;

            container.appendChild(card);

        });

    })

    .catch(function(error) {
        console.log("Error:", error);
    });

