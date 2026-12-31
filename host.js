
const API_URL = "http://localhost:5000/api";

const hostForm = document.querySelector("#host-form");
const message = document.querySelector("#host-message");

hostForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const property = {
        name: document.querySelector("#host-name").value.trim(),
        location: document.querySelector("#host-location").value.trim(),
        price: Number(document.querySelector("#host-price").value),
        type: document.querySelector("#host-type").value,
        description: document.querySelector("#host-description").value.trim(),
        image_url: document.querySelector("#host-image").value.trim(),
        guests: Number(document.querySelector("#host-guests").value),
        bedrooms: Number(document.querySelector("#host-bedrooms").value),
        bathrooms: Number(document.querySelector("#host-bathrooms").value),
        amenities: document.querySelector("#host-amenities").value
            .split(",")
            .map(item => item.trim())
            .filter(item => item !== "")
    };

    try {
        message.textContent = "Saving your property...";

        // Get logged-in user's Supabase session
        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (!data.session) {
            throw new Error("Please log in first.");
        }

        const response = await fetch(`${API_URL}/properties`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${data.session.access_token}`
            },
            body: JSON.stringify(property)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Unable to save property."
            );
        }

        message.textContent =
            "Your property '" + result.name +
            "' has been saved successfully!";

        hostForm.reset();

        console.log("Saved property:", result);

    } catch (error) {
        console.error("Property saving error:", error);
        message.textContent =
            "Error saving property: " + error.message;
    }
});
