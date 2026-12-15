document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("routeForm");
    const sourceSelect = document.getElementById("source");
    const destinationSelect = document.getElementById("destination");
    const errorBox = document.getElementById("routeError");
    const submitButton = document.getElementById("optimizeButton");

    if (!form) return;

    form.addEventListener("submit", event => {
        if (
            !sourceSelect.value ||
            !destinationSelect.value ||
            sourceSelect.value === destinationSelect.value
        ) {
            event.preventDefault();

            if (errorBox) {
                errorBox.textContent =
                    sourceSelect.value === destinationSelect.value
                        ? "Choose different starting and destination locations."
                        : "Please select both locations.";

                errorBox.hidden = false;
            }

            return;
        }

        if (errorBox) {
            errorBox.hidden = true;
            errorBox.textContent = "";
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Calculating Route...";
        }
    });
});
