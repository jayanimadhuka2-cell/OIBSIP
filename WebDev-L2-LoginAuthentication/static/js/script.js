
/* =========================================
   NEXORA - FRONTEND INTERACTIONS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // Password Show / Hide
    const toggleButtons = document.querySelectorAll(".password-toggle");

    toggleButtons.forEach(button => {
        button.addEventListener("click", () => {
            const inputId = button.dataset.toggle;
            const passwordInput = document.getElementById(inputId);

            if (!passwordInput) return;

            const isPassword = passwordInput.type === "password";

            passwordInput.type = isPassword ? "text" : "password";
            button.textContent = isPassword ? "Hide" : "Show";
            button.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );
        });
    });


    // Registration Password Strength
    const passwordInput = document.getElementById("register-password");
    const strengthFill = document.getElementById("strength-fill");
    const strengthLabel = document.getElementById("strength-label");

    if (passwordInput && strengthFill && strengthLabel) {

        const lengthRule = document.querySelector('[data-rule="length"]');
        const numberRule = document.querySelector('[data-rule="number"]');

        passwordInput.addEventListener("input", () => {

            const password = passwordInput.value;

            const hasLength = password.length >= 8;
            const hasNumber = /\d/.test(password);

            lengthRule.classList.toggle("valid", hasLength);
            numberRule.classList.toggle("valid", hasNumber);

            let strength = 0;

            if (hasLength) strength++;
            if (hasNumber) strength++;
            if (/[A-Z]/.test(password)) strength++;
            if (/[^A-Za-z0-9]/.test(password)) strength++;

            const levels = [
                { width: "0%", text: "Password strength", color: "transparent" },
                { width: "25%", text: "Weak password", color: "#ff6b83" },
                { width: "50%", text: "Fair password", color: "#f3b65d" },
                { width: "75%", text: "Good password", color: "#70c8ee" },
                { width: "100%", text: "Strong password", color: "#4fe0ae" }
            ];

            const level = levels[strength];

            strengthFill.style.width = level.width;
            strengthFill.style.background = level.color;
            strengthLabel.textContent = level.text;
        });
    }


    // Form Validation
    const forms = document.querySelectorAll("[data-form]");

    forms.forEach(form => {

        form.addEventListener("submit", event => {

            const formType = form.dataset.form;
            const inputs = form.querySelectorAll("input[required]");

            // Check empty fields
            for (const input of inputs) {

                if (!input.value.trim()) {
                    event.preventDefault();
                    input.focus();
                    showClientError("Please fill in all required fields.");
                    return;
                }
            }

            // Registration validation
            if (formType === "register") {

                const password = document.getElementById("register-password").value;
                const confirmPassword = document.getElementById("confirm-password").value;

                if (password.length < 8 || !/\d/.test(password)) {
                    event.preventDefault();
                    showClientError(
                        "Password must contain at least 8 characters and 1 number."
                    );
                    return;
                }

                if (password !== confirmPassword) {
                    event.preventDefault();
                    showClientError("Passwords do not match.");
                    return;
                }
            }
        });
    });


    // Flash Message Close
    const closeButtons = document.querySelectorAll(".flash-close");

    closeButtons.forEach(button => {
        button.addEventListener("click", () => {
            button.closest(".flash-message").remove();
        });
    });

});


// Client-side error message
function showClientError(message) {

    let container = document.querySelector(".client-error");

    if (!container) {

        container = document.createElement("div");
        container.className = "flash-message error client-error";

        const main = document.querySelector(".main-content");
        main.prepend(container);
    }

    container.textContent = message;
}
