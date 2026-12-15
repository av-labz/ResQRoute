def bellman_ford(vertices, edges, source, target=None):
    """
    Find shortest paths using the Bellman-Ford algorithm.

    vertices: list of location names
    edges: list of (start, destination, weight)
    source: starting location
    target: optional destination
    """

    if source not in vertices:
        raise ValueError("Source location does not exist.")

    if target is not None and target not in vertices:
        raise ValueError("Destination location does not exist.")

    # Initially, all distances are infinity except the source
    distance = {vertex: float("inf") for vertex in vertices}
    predecessor = {vertex: None for vertex in vertices}
    distance[source] = 0

    snapshots = []

    # Relax all edges at most V - 1 times
    for iteration in range(len(vertices) - 1):
        updated = False
        updated_edges = []

        for start, end, weight in edges:
            if distance[start] != float("inf"):
                new_distance = distance[start] + weight

                if new_distance < distance[end]:
                    distance[end] = new_distance
                    predecessor[end] = start
                    updated = True
                    updated_edges.append((start, end, weight))

        # Save this iteration for the visualization page
        snapshots.append({
            "iteration": iteration + 1,
            "distances": {
                vertex: (
                    distance[vertex]
                    if distance[vertex] != float("inf")
                    else None
                )
                for vertex in vertices
            },
            "updated_edges": updated_edges
        })

        # Stop early if no distance changed
        if not updated:
            break

    # Check for a reachable negative-weight cycle
    negative_cycle = False

    for start, end, weight in edges:
        if distance[start] != float("inf"):
            if distance[start] + weight < distance[end]:
                negative_cycle = True
                break

    # Reconstruct the shortest path if possible
    path = []

    if (
        target is not None
        and not negative_cycle
        and distance[target] != float("inf")
    ):
        current = target

        while current is not None:
            path.append(current)

            if current == source:
                break

            current = predecessor[current]

        path.reverse()

        if not path or path[0] != source:
            path = []

    # Convert infinity to None for easy JSON rendering
    final_distances = {
        vertex: (
            distance[vertex]
            if distance[vertex] != float("inf")
            else None
        )
        for vertex in vertices
    }

    return {
        "source": source,
        "target": target,
        "distances": final_distances,
        "predecessors": predecessor,
        "path": path,
        "total_cost": (
            distance[target]
            if target is not None
            and not negative_cycle
            and distance[target] != float("inf")
            else None
        ),
        "unreachable": (
            target is not None
            and distance[target] == float("inf")
        ),
        "negative_cycle": negative_cycle,
        "snapshots": snapshots
    }
