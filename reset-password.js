const resetPasswordForm = document.querySelector("#reset-password-form");
const resetMessage = document.querySelector("#reset-message");

resetPasswordForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const newPassword = document.querySelector("#new-password").value;
    const confirmPassword = document.querySelector("#confirm-password").value;

    if (newPassword.length < 6) {
        resetMessage.textContent =
            "Password must contain at least 6 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        resetMessage.textContent =
            "Passwords do not match.";
        return;
    }

    resetMessage.textContent = "Updating password...";

    try {

        const { data, error } = await supabaseClient.auth.updateUser({
            password: newPassword
        });

        if (error) {
            throw error;
        }

        resetMessage.textContent =
            "Password updated successfully! Please log in.";

        resetPasswordForm.reset();

        setTimeout(function() {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {

        console.error("Update password error:", error);

        resetMessage.textContent = error.message;

    }

});
