
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.querySelector("#login-email").value.trim();
    const password = document.querySelector("#login-password").value;

    loginMessage.textContent = "Logging in...";

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) {
            throw error;
        }

        const user = data.user;

        // Save basic user details for existing StayEasy pages
        localStorage.setItem(
            "stayEasyLoggedInUser",
            JSON.stringify({
                name: user.user_metadata.full_name || "",
                email: user.email
            })
        );

        loginMessage.textContent =
            "Login successful! Welcome to StayEasy ❤️";

        setTimeout(function() {
            window.location.href = "index.html";
        }, 1000);

    } catch (error) {

        console.error("Login error:", error);

        loginMessage.textContent = error.message;

    }

});

