document.addEventListener("DOMContentLoaded", () => {
    const graphContainer = document.getElementById("networkGraph");
    const messageBox = document.getElementById("networkMessage");
    const locationCount = document.getElementById("locationCount");
    const roadCount = document.getElementById("roadCount");
    const roadTableBody = document.getElementById("roadTableBody");

    let network = { locations: [], roads: [] };

    function showMessage(message, isError = false) {
        messageBox.textContent = message;
        messageBox.hidden = false;
        messageBox.className = isError
            ? "alert alert-error"
            : "alert alert-success";
    }

    function makeElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        return element;
    }

    async function requestJSON(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {})
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "The request failed.");
        }

        return data;
    }

    async function loadNetwork() {
        graphContainer.replaceChildren(
            makeElement("p", "", "Loading road network...")
        );

        try {
            network = await requestJSON("/api/network");
            renderNetwork();
            renderRoadTable();

            locationCount.textContent = network.locations.length;
            roadCount.textContent = network.roads.length;

            // Refresh location options after a node is added.
            updateLocationOptions();
        } catch (error) {
            graphContainer.replaceChildren(
                makeElement("p", "muted-text", error.message)
            );
            showMessage(error.message, true);
        }
    }

    function renderNetwork() {
        graphContainer.replaceChildren();

        if (network.locations.length === 0) {
            graphContainer.append(
                makeElement("p", "muted-text", "No locations are available.")
            );
            return;
        }

        const list = makeElement("div", "network-node-list");

        network.locations.forEach((location, index) => {
            const card = makeElement("div", "network-node-card");
            const number = makeElement("span", "network-node-number",
                String(index + 1).padStart(2, "0"));
            const name = makeElement("strong", "network-node-name", location);

            const outgoing = network.roads.filter(
                road => road.source === location
            ).length;

            const detail = makeElement(
                "span",
                "network-node-detail",
                `${outgoing} outgoing road${outgoing === 1 ? "" : "s"}`
            );

            card.append(number, name, detail);
            list.append(card);
        });

        const heading = makeElement("h3", "", "Network Locations");
        graphContainer.append(heading, list);

        const roadHeading = makeElement("h3", "network-road-heading",
            "Directed Connections");
        graphContainer.append(roadHeading);

        if (network.roads.length === 0) {
            graphContainer.append(
                makeElement("p", "muted-text", "No roads are available.")
            );
            return;
        }

        const roadList = makeElement("div", "network-edge-list");

        network.roads.forEach(road => {
            const item = makeElement("div", "network-edge-item");
            const source = makeElement("span", "network-edge-location",
                road.source);
            const arrow = makeElement("span", "network-edge-arrow", "→");
            const target = makeElement("span", "network-edge-location",
                road.target);
            const weight = makeElement("span", "network-edge-weight",
                `Cost: ${road.weight}`);

            item.append(source, arrow, target, weight);
            roadList.append(item);
        });

        graphContainer.append(roadList);
    }

    function renderRoadTable() {
        roadTableBody.replaceChildren();

        network.roads.forEach(road => {
            const row = document.createElement("tr");

            [road.source, road.target, road.weight].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.append(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = makeElement(
                "button",
                "btn btn-secondary delete-road",
                "Delete"
            );

            deleteButton.type = "button";
            deleteButton.dataset.source = road.source;
            deleteButton.dataset.target = road.target;

            actionCell.append(deleteButton);
            row.append(actionCell);
            roadTableBody.append(row);
        });
    }

    function updateLocationOptions() {
        ["roadSource", "roadTarget"].forEach(id => {
            const select = document.getElementById(id);
            const previousValue = select.value;

            select.replaceChildren(
                new Option("Select location", "")
            );

            network.locations.forEach(location => {
                select.add(new Option(location, location));
            });

            if (network.locations.includes(previousValue)) {
                select.value = previousValue;
            }
        });
    }

    document.getElementById("refreshNetwork")
        .addEventListener("click", loadNetwork);

    document.getElementById("addLocationForm")
        .addEventListener("submit", async event => {
            event.preventDefault();

            const name = document.getElementById("newLocation")
                .value.trim();

            try {
                const result = await requestJSON("/api/location", {
                    method: "POST",
                    body: JSON.stringify({ name })
                });

                event.target.reset();
                await loadNetwork();
                showMessage(result.message);
            } catch (error) {
                showMessage(error.message, true);
            }
        });

    document.getElementById("addRoadForm")
        .addEventListener("submit", async event => {
            event.preventDefault();

            const source = document.getElementById("roadSource").value;
            const target = document.getElementById("roadTarget").value;
            const weight = Number(
                document.getElementById("roadWeight").value
            );

            if (source === target) {
                showMessage(
                    "A road must connect two different locations.",
                    true
                );
                return;
            }

            if (!Number.isFinite(weight) || !Number.isInteger(weight)) {
                showMessage("Enter a valid whole-number road cost.", true);
                return;
            }

            try {
                const result = await requestJSON("/api/road", {
                    method: "POST",
                    body: JSON.stringify({ source, target, weight })
                });

                event.target.reset();
                await loadNetwork();
                showMessage(result.message);
            } catch (error) {
                showMessage(error.message, true);
            }
        });

    roadTableBody.addEventListener("click", async event => {
        const button = event.target.closest(".delete-road");
        if (!button) return;

        const source = button.dataset.source;
        const target = button.dataset.target;

        if (!confirm(`Delete the road ${source} → ${target}?`)) {
            return;
        }

        try {
            const result = await requestJSON("/api/road", {
                method: "DELETE",
                body: JSON.stringify({ source, target })
            });

            await loadNetwork();
            showMessage(result.message);
        } catch (error) {
            showMessage(error.message, true);
        }
    });

    loadNetwork();
});
