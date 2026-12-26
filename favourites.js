
// Get saved favourite property IDs

const favourites = JSON.parse(
    localStorage.getItem("stayEasyFavourites")
) || [];

// Get all property cards from homepage data
const allProperties = {
    goa: {
        name: "Goa, India",
        price: "₹8,500",
        rating: "4.92",
        image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600"
    },

    manali: {
        name: "Manali, India",
        price: "₹5,200",
        rating: "4.85",
        image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=600"
    },

    jaipur: {
        name: "Jaipur, India",
        price: "₹7,000",
        rating: "4.96",
        image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600"
    },

    shimla: {
        name: "Shimla, India",
        price: "₹4,800",
        rating: "4.89",
        image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=600"
    },

    cabin: {
        name: "Rishikesh, India",
        price: "₹3,800",
        rating: "4.90",
        image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?w=600"
    },

    camping: {
        name: "Kasol, India",
        price: "₹2,500",
        rating: "4.88",
        image: "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=600"
    }
};

// Find the container
const container = document.querySelector("#favourites-container");

// Display favourite properties

if (favourites.length === 0) {

    container.innerHTML = "<p>You haven't added any favourites yet ❤️</p>";

} else {

    favourites.forEach(function(id) {

        const property = allProperties[id];

        if (!property) return;

        const card = document.createElement("div");
        card.classList.add("property-card");

        card.innerHTML = `
            <div class="property-image">
                <img src="${property.image}" alt="${property.name}">
            </div>

            <div class="property-info">
                <div class="property-heading">
                    <strong>${property.name}</strong>
                    <span>★ ${property.rating}</span>
                </div>

                <p class="price">${property.price} <span>night</span></p>

                <button class="remove-favourite">Remove ❤️</button>
            </div>
        `;

        // Open property details when card is clicked
        card.addEventListener("click", function(event) {

            if (event.target.closest(".remove-favourite")) {
                return;
            }

            window.location.href = "property.html?id=" + id;
        });

        // Remove favourite
        card.querySelector(".remove-favourite").addEventListener("click", function() {

            let updatedFavourites = favourites.filter(function(item) {
                return item !== id;
            });

            localStorage.setItem(
                "stayEasyFavourites",
                JSON.stringify(updatedFavourites)
            );

            card.remove();

            if (document.querySelectorAll(".property-card").length === 0) {
                container.innerHTML = "<p>You haven't added any favourites yet ❤️</p>";
            }

        });

        container.appendChild(card);
    });
}
