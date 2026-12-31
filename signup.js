const signupForm = document.querySelector("#signup-form");
const signupMessage = document.querySelector("#signup-message");

signupForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const email = document.querySelector("#email").value.trim();
    const password = document.querySelector("#password").value;

    if (password.length < 6) {
        signupMessage.textContent =
            "Password must contain at least 6 characters.";
        return;
    }

    signupMessage.textContent = "Creating your account...";

    try {

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: name
                }
            }
        });

        if (error) {
            throw error;
        }

        signupMessage.textContent =
            data.session
                ? "Account created successfully! You can now log in."
                : "Account created! Please verify your email before logging in.";

        signupForm.reset();

    } catch (error) {

        console.error("Signup error:", error);

        signupMessage.textContent = error.message;

    }

});
