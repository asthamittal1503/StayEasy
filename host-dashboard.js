const API_URL = "http://localhost:5000/api";

const container = document.querySelector("#host-properties");

async function displayProperties() {

    container.innerHTML = "<p>Loading properties...</p>";

    try {
const { data, error } = await supabaseClient.auth.getSession();

if (error) throw error;

if (!data.session) {
    throw new Error("Please log in first.");
}

const response = await fetch(`${API_URL}/host/properties`, {
    headers: {
        "Authorization": `Bearer ${data.session.access_token}`
    }
});

const properties = await response.json();

        if (!response.ok) {
            throw new Error(properties.error || "Unable to load properties.");
        }

        container.innerHTML = "";

        if (!properties.length) {
            container.textContent = "No properties listed yet!";
            return;
        }

        properties.forEach(function(property) {

            const card = document.createElement("div");
            card.className = "property-card";

            const image = document.createElement("img");
            image.src = property.image_url || "";
            image.alt = property.name;
            image.className = "property-image";

            const info = document.createElement("div");
            info.className = "property-info";

            const name = document.createElement("h2");
            name.textContent = property.name;

            const location = document.createElement("p");
            location.textContent = "📍 " + property.location;

            const price = document.createElement("p");
            price.textContent =
                "₹" + Number(property.price).toLocaleString("en-IN") +
                " per night";

            const type = document.createElement("p");
            type.textContent = "Type: " + (property.type || "Not specified");

            const description = document.createElement("p");
            description.textContent = property.description || "";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit Property";
            editButton.className = "edit-btn";

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Property";
            deleteButton.className = "delete-btn";

            editButton.addEventListener("click", function() {
                editProperty(property);
            });

            deleteButton.addEventListener("click", function() {
                deleteProperty(property.id);
            });

            info.append(
                name,
                location,
                price,
                type,
                description,
                editButton,
                deleteButton
            );

            if (property.image_url) {
                card.appendChild(image);
            }

            card.appendChild(info);

            card.addEventListener("click", function(event) {
                if (event.target.tagName !== "BUTTON") {
                    window.location.href =
                        "host-property.html?id=" + property.id;
                }
            });

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Dashboard error:", error);

        container.textContent =
            "Unable to load properties: " + error.message;
    }
}

async function editProperty(property) {

    const newName = prompt(
        "Enter property name:",
        property.name
    );

    if (newName === null || !newName.trim()) return;

    const newLocation = prompt(
        "Enter location:",
        property.location
    );

    if (newLocation === null || !newLocation.trim()) return;

    const newPrice = prompt(
        "Enter price per night:",
        property.price
    );

    if (
        newPrice === null ||
        !Number.isFinite(Number(newPrice)) ||
        Number(newPrice) <= 0
    ) {
        alert("Please enter a valid price.");
        return;
    }

    const newDescription = prompt(
        "Enter description:",
        property.description || ""
    );

    if (newDescription === null) return;

    try {

        const response = await fetch(
            `${API_URL}/properties/${property.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: newName.trim(),
                    location: newLocation.trim(),
                    price: Number(newPrice),
                    description: newDescription.trim()
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Update failed.");
        }

        alert("Property updated successfully!");

        displayProperties();

    } catch (error) {

        console.error(error);
        alert("Unable to update property: " + error.message);
    }
}

async function deleteProperty(propertyId) {

    const confirmed = confirm(
        "Are you sure you want to delete this property?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `${API_URL}/properties/${propertyId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Delete failed.");
        }

        alert("Property deleted successfully!");

        displayProperties();

    } catch (error) {

        console.error(error);
        alert("Unable to delete property: " + error.message);
    }
}

displayProperties();

