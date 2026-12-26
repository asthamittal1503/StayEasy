const signupForm = document.querySelector("#signup-form");

signupForm.addEventListener("submit", function(event) {

    // Prevent page from refreshing
    event.preventDefault();

    // Get user input
    const name = document.querySelector("#name").value;
    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    // Check password length
    if (password.length < 6) {

        document.querySelector("#signup-message").textContent =
            "Password must contain at least 6 characters.";

        return;
    }

    // Create user object
    const user = {
        name: name,
        email: email,
        password: password
    };

    // Save user information
    localStorage.setItem("stayEasyUser", JSON.stringify(user));

    // Show success message
    document.querySelector("#signup-message").textContent =
        "Account created successfully! ❤️";

    // Clear form
    signupForm.reset();

});
