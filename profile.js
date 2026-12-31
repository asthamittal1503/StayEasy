
const profileName = document.querySelector("#profile-name");
const profileEmail = document.querySelector("#profile-email");
const profileForm = document.querySelector("#profile-form");
const profileMessage = document.querySelector("#profile-message");
const logoutButton = document.querySelector("#logout-button");

async function loadProfile() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.href = "login.html";
        return;
    }

    profileEmail.textContent = data.user.email || "";
    profileName.value =
        data.user.user_metadata?.full_name || "";
}

profileForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = profileName.value.trim();

    if (!name) {
        profileMessage.textContent = "Please enter your name.";
        return;
    }

    const { error } = await supabaseClient.auth.updateUser({
        data: {
            full_name: name
        }
    });

    if (error) {
        profileMessage.textContent = error.message;
        return;
    }

    profileMessage.textContent = "Profile updated successfully!";
});

logoutButton.addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        profileMessage.textContent = error.message;
        return;
    }

    window.location.href = "login.html";
});

loadProfile();
