
const forgotPasswordForm = document.querySelector("#forgot-password-form");
const resetMessage = document.querySelector("#reset-message");

forgotPasswordForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.querySelector("#reset-email").value.trim();

    resetMessage.textContent = "Sending reset link...";

    try {

        const { error } = await supabaseClient.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: "http://localhost:3000/reset-password.html"
            }
        );

        if (error) {
            throw error;
        }

        resetMessage.textContent =
            "Password reset link sent! Please check your email.";

    } catch (error) {

        console.error("Password reset error:", error);

        resetMessage.textContent = error.message;

    }

});
