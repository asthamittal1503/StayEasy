const hostForm = document.querySelector("#host-form");

hostForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const property = {
        id: Date.now(),
        name: document.querySelector("#host-name").value.trim(),
        location: document.querySelector("#host-location").value.trim(),
        price: Number(document.querySelector("#host-price").value),
        type: document.querySelector("#host-type").value,
        description: document.querySelector("#host-description").value.trim()
    };

    let hostProperties = JSON.parse(
        localStorage.getItem("stayEasyHostProperties")
    ) || [];

    hostProperties.push(property);

    localStorage.setItem(
        "stayEasyHostProperties",
        JSON.stringify(hostProperties)
    );

    document.querySelector("#host-message").textContent =
        "Your property '" + property.name +
        "' has been saved successfully! ❤️";

    hostForm.reset();

    console.log(hostProperties);

});