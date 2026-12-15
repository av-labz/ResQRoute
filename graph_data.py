
# graph_data.py

# Locations (vertices) in our emergency road network
LOCATIONS = [
    "Fire Station",
    "City Center",
    "College",
    "Bus Stand",
    "Railway Station",
    "Police Station",
    "Airport",
    "City Hospital"
]

# Roads (directed edges) with weights
# Each road is represented as: (start, destination, weight)
ROADS = [
    ("Fire Station", "City Center", 4),
    ("Fire Station", "College", 6),
    ("City Center", "Bus Stand", 3),
    ("City Center", "Police Station", 5),
    ("College", "Bus Stand", 2),
    ("College", "Railway Station", 4),
    ("Bus Stand", "City Hospital", 5),
    ("Police Station", "City Hospital", 3),
    ("Railway Station", "Airport", 4),
    ("Airport", "City Hospital", 2),
    ("Bus Stand", "Railway Station", 3),
    ("Police Station", "Airport", 6)
]


def get_graph():
    """Return copies of the default locations and roads."""
    return LOCATIONS.copy(), ROADS.copy()
