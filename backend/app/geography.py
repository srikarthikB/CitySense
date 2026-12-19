import json
from functools import lru_cache
from pathlib import Path


BOUNDARY_TOLERANCE = 1e-10
BOUNDS = (40.49, 40.91, -74.26, -73.71)
BOROUGH_GEOJSON_PATH = (
    Path(__file__).resolve().parents[2]
    / "frontend"
    / "src"
    / "data"
    / "nyc-boroughs.json"
)


@lru_cache(maxsize=1)
def load_borough_features():
    with BOROUGH_GEOJSON_PATH.open(encoding="utf-8") as file:
        return json.load(file)["features"]


def _is_point_on_segment(latitude, longitude, first, second):
    x1, y1 = first
    x2, y2 = second
    delta_x = x2 - x1
    delta_y = y2 - y1
    segment_length = (delta_x ** 2 + delta_y ** 2) ** 0.5
    cross_product = (longitude - x1) * delta_y - (latitude - y1) * delta_x
    distance = (
        ((longitude - x1) ** 2 + (latitude - y1) ** 2) ** 0.5
        if segment_length == 0
        else abs(cross_product) / segment_length
    )

    return (
        distance <= BOUNDARY_TOLERANCE
        and min(x1, x2) - BOUNDARY_TOLERANCE
        <= longitude
        <= max(x1, x2) + BOUNDARY_TOLERANCE
        and min(y1, y2) - BOUNDARY_TOLERANCE
        <= latitude
        <= max(y1, y2) + BOUNDARY_TOLERANCE
    )


def _is_point_in_ring(latitude, longitude, ring):
    inside = False
    if len(ring) < 3:
        return False

    previous_index = len(ring) - 1
    for index, point in enumerate(ring):
        previous = ring[previous_index]
        if _is_point_on_segment(latitude, longitude, point, previous):
            return True

        x1, y1 = point
        x2, y2 = previous
        intersects = ((y1 > latitude) != (y2 > latitude)) and (
            longitude < ((x2 - x1) * (latitude - y1)) / (y2 - y1) + x1
        )
        if intersects:
            inside = not inside
        previous_index = index

    return inside


def get_borough_at_point(latitude, longitude):
    """Return the first matching borough; outer edges count inside, hole edges outside."""
    min_latitude, max_latitude, min_longitude, max_longitude = BOUNDS
    if not (
        min_latitude <= latitude <= max_latitude
        and min_longitude <= longitude <= max_longitude
    ):
        return None

    for feature in load_borough_features():
        geometry = feature.get("geometry") or {}
        if geometry.get("type") == "Polygon":
            polygons = [geometry.get("coordinates", [])]
        elif geometry.get("type") == "MultiPolygon":
            polygons = geometry.get("coordinates", [])
        else:
            continue

        for polygon in polygons:
            if not polygon:
                continue
            outer, *holes = polygon
            if (
                _is_point_in_ring(latitude, longitude, outer)
                and not any(
                    _is_point_in_ring(latitude, longitude, hole)
                    for hole in holes
                )
            ):
                return feature.get("properties", {}).get("boroname")

    return None
