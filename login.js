const loginForm = document.querySelector("#login-form");

// Listen for form submission
loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    // Get entered details
    const email = document.querySelector("#login-email").value;
    const password = document.querySelector("#login-password").value;

    // Get saved account
    const savedUser = JSON.parse(
        localStorage.getItem("stayEasyUser")
    );

    // Check whether account exists
    if (!savedUser) {

        document.querySelector("#login-message").textContent =
            "Please create an account first.";

        return;
    }
if (email === savedUser.email &&
    password === savedUser.password) {

    // Save login status
    localStorage.setItem(
        "stayEasyLoggedInUser",
        JSON.stringify({
            name: savedUser.name,
            email: savedUser.email
        })
    );

document.querySelector("#login-message").textContent =
    "Login successful! Welcome to StayEasy ❤️";

setTimeout(function() {
    window.location.href = "index.html";}, 1500);

} else {

    document.querySelector("#login-message").textContent =
        "Incorrect email or password.";
    } 
});
