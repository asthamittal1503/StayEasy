const container = document.querySelector("#host-properties");

function displayProperties() {

    const properties = JSON.parse(
        localStorage.getItem("stayEasyHostProperties")
    ) || [];

    container.innerHTML = "";

    if (properties.length === 0) {
        container.innerHTML = "<h2>No properties listed yet!</h2>";
        return;
    }

    properties.forEach(function(property) {

        const card = document.createElement("div");
        card.className = "property-card";

        card.innerHTML = `
            <h2>${property.name}</h2>
            <p>📍 ${property.location}</p>
            <p>₹${property.price} per night</p>
            <p>Type: ${property.type}</p>
          <p>${property.description}</p>
          <button class="edit-btn">Edit Property</button>
          <button class="delete-btn">Delete Property</button>
        `;

        card.querySelector(".edit-btn").addEventListener("click", function() {

    const newName = prompt("Enter new property name:", property.name);
    if (newName === null || newName.trim() === "") return;

    const newLocation = prompt("Enter new location:", property.location);
    if (newLocation === null || newLocation.trim() === "") return;

    const newPrice = prompt("Enter new price:", property.price);
    if (newPrice === null || newPrice.trim() === "" ||
        !Number.isFinite(Number(newPrice)) || Number(newPrice) <= 0) {
        alert("Please enter a valid price.");
        return;
    }

    const newDescription = prompt(
        "Enter new description:", property.description
    );

    if (newDescription === null || newDescription.trim() === "") return;

    const updatedProperties = properties.map(function(item) {

        if (item.id === property.id) {
            return {
                ...item,
                name: newName.trim(),
                location: newLocation.trim(),
                price: Number(newPrice),
                description: newDescription.trim()
            };
        }

        return item;
    });

    localStorage.setItem(
        "stayEasyHostProperties",
        JSON.stringify(updatedProperties)
    );

    displayProperties();

    alert("Property updated successfully! ❤️");
});

        card.querySelector(".delete-btn").addEventListener("click", function() {

            const updatedProperties = properties.filter(function(item) {
                return item.id !== property.id;
            });

            localStorage.setItem(
                "stayEasyHostProperties",
                JSON.stringify(updatedProperties)
            );

            displayProperties();
        });

        container.appendChild(card);
    });
}

displayProperties();
