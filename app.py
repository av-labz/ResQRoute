from flask import Flask, render_template, request, redirect, url_for, jsonify, session
from algorithm import bellman_ford
from graph_data import get_graph

app = Flask(__name__)
app.secret_key = "resqroute-demo-secret-key"

# Load the default road network
LOCATIONS, ROADS = get_graph()


@app.route("/")
def home():
    return render_template(
        "index.html",
        location_count=len(LOCATIONS),
        road_count=len(ROADS)
    )


@app.route("/route", methods=["GET", "POST"])
def route():
    error = None

    if request.method == "POST":
        source = request.form.get("source", "")
        target = request.form.get("destination", "")

        if source not in LOCATIONS or target not in LOCATIONS:
            error = "Please select valid locations."

        elif source == target:
            error = "Start and destination must be different."

        else:
            result = bellman_ford(LOCATIONS, ROADS, source, target)

            session["last_result"] = result
            session["last_source"] = source
            session["last_target"] = target

            return redirect(url_for("results"))

    return render_template(
        "route.html",
        locations=LOCATIONS,
        error=error
    )


@app.route("/results")
def results():
    result = session.get("last_result")

    if not result:
        return redirect(url_for("route"))

    return render_template(
        "results.html",
        result=result,
        source=session.get("last_source"),
        target=session.get("last_target")
    )


@app.route("/algorithm")
def algorithm_page():
    result = session.get("last_result")

    if not result:
        result = bellman_ford(
            LOCATIONS,
            ROADS,
            LOCATIONS[0],
            LOCATIONS[-1]
        )

    return render_template(
        "algorithm.html",
        result=result,
        locations=LOCATIONS,
        roads=ROADS
    )


@app.route("/network")
def network():
    return render_template(
        "network.html",
        locations=LOCATIONS,
        roads=ROADS
    )


# API: return current road network
@app.route("/api/network")
def get_network():
    return jsonify({
        "locations": LOCATIONS,
        "roads": [
            {"source": start, "target": end, "weight": weight}
            for start, end, weight in ROADS
        ]
    })


# API: calculate a route and return visualization data
@app.route("/api/optimize", methods=["POST"])
def optimize_route():
    data = request.get_json(silent=True) or {}

    source = data.get("source")
    target = data.get("destination")

    if source not in LOCATIONS or target not in LOCATIONS:
        return jsonify({"error": "Invalid source or destination."}), 400

    if source == target:
        return jsonify({
            "error": "Start and destination must be different."
        }), 400

    result = bellman_ford(LOCATIONS, ROADS, source, target)

    if result["negative_cycle"]:
        return jsonify({
            "error": "A reachable negative-weight cycle was detected."
        }), 422

    return jsonify(result)


# API: add a new location
@app.route("/api/location", methods=["POST"])
def add_location():
    data = request.get_json(silent=True) or {}
    name = data.get("name", "").strip()

    if not name:
        return jsonify({"error": "Location name is required."}), 400

    if len(name) > 60:
        return jsonify({"error": "Location name is too long."}), 400

    if name in LOCATIONS:
        return jsonify({"error": "Location already exists."}), 400

    LOCATIONS.append(name)

    return jsonify({
        "message": "Location added successfully.",
        "locations": LOCATIONS
    }), 201


# API: add a directed road
@app.route("/api/road", methods=["POST"])
def add_road():
    data = request.get_json(silent=True) or {}

    source = data.get("source")
    target = data.get("target")
    weight = data.get("weight")

    if source not in LOCATIONS or target not in LOCATIONS:
        return jsonify({"error": "Invalid road endpoints."}), 400

    if source == target:
        return jsonify({"error": "A road must connect different locations."}), 400

    try:
        weight = float(weight)

        if not weight.is_integer():
            return jsonify({"error": "Use a whole-number weight."}), 400

        weight = int(weight)

    except (TypeError, ValueError):
        return jsonify({"error": "Weight must be a valid number."}), 400

    if any(a == source and b == target for a, b, _ in ROADS):
        return jsonify({"error": "This directed road already exists."}), 400

    ROADS.append((source, target, weight))

    return jsonify({"message": "Road added successfully."}), 201


# API: delete a directed road
@app.route("/api/road", methods=["DELETE"])
def delete_road():
    data = request.get_json(silent=True) or {}

    source = data.get("source")
    target = data.get("target")

    for index, (a, b, weight) in enumerate(ROADS):
        if a == source and b == target:
            ROADS.pop(index)
            return jsonify({"message": "Road deleted successfully."})

    return jsonify({"error": "Road not found."}), 404


if __name__ == "__main__":
    app.run(debug=True)

