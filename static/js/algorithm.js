document.addEventListener("DOMContentLoaded", () => {
    const dataElement = document.getElementById("algorithmData");

    if (!dataElement) return;

    const previousButton = document.getElementById("previousStep");
    const nextButton = document.getElementById("nextStep");
    const resetButton = document.getElementById("resetSteps");
    const iterationLabel = document.getElementById("iterationLabel");
    const stepDescription = document.getElementById("stepDescription");

    let snapshots = [];

    try {
        snapshots = JSON.parse(dataElement.textContent || "[]");
    } catch (error) {
        stepDescription.textContent = "Could not load algorithm snapshots.";
        return;
    }

    let initialDistances = {};

    try {
        initialDistances = JSON.parse(
            dataElement.dataset.initialDistances || "{}"
        );
    } catch (error) {
        initialDistances = {};
    }

    const source = JSON.parse(dataElement.dataset.source || "null");
    const target = JSON.parse(dataElement.dataset.target || "null");

    const distanceCells = Array.from(
        document.querySelectorAll("[data-vertex]")
    );

    // Step zero shows the initial state. The remaining steps use
    // the distance snapshots recorded by the Python implementation.
    let currentStep = 0;
    const maxStep = snapshots.length;

    function formatDistance(value) {
        return value === null || value === undefined ||
            value === Infinity
            ? "∞"
            : String(value);
    }

    function renderStep() {
        const snapshot = currentStep > 0
            ? snapshots[currentStep - 1]
            : null;

        const distances = snapshot
            ? snapshot.distances
            : initialDistances;

        distanceCells.forEach(cell => {
            const vertex = cell.dataset.vertex;
            cell.textContent = formatDistance(distances[vertex]);

            cell.style.color = vertex === source
                ? "#ff818b"
                : "";
        });

        if (currentStep === 0) {
            iterationLabel.textContent = "Initial State";
            stepDescription.textContent =
                `Initialization: distance to ${source} is 0. ` +
                "All other distances begin at infinity.";
        } else {
            iterationLabel.textContent =
                `Iteration ${snapshot.iteration}`;

            const updatedEdges = snapshot.updated_edges || [];

            if (updatedEdges.length > 0) {
                stepDescription.textContent =
                    `Iteration ${snapshot.iteration}: ` +
                    `${updatedEdges.length} edge(s) improved a distance.`;
            } else {
                stepDescription.textContent =
                    `Iteration ${snapshot.iteration}: ` +
                    "No distances improved during this pass.";
            }
        }

        if (currentStep === maxStep && maxStep > 0) {
            stepDescription.textContent +=
                " All recorded relaxation passes have been displayed.";
        }

        if (target && currentStep > 0) {
            const targetDistance = distances[target];

            if (targetDistance === null ||
                targetDistance === undefined) {
                stepDescription.textContent +=
                    ` The destination ${target} is currently unreachable.`;
            } else {
                stepDescription.textContent +=
                    ` Current cost to ${target}: ${targetDistance}.`;
            }
        }

        previousButton.disabled = currentStep === 0;
        nextButton.disabled = currentStep >= maxStep;
    }

    previousButton.addEventListener("click", () => {
        if (currentStep > 0) {
            currentStep--;
            renderStep();
        }
    });

    nextButton.addEventListener("click", () => {
        if (currentStep < maxStep) {
            currentStep++;
            renderStep();
        }
    });

    resetButton.addEventListener("click", () => {
        currentStep = 0;
        renderStep();
    });

    renderStep();
});
