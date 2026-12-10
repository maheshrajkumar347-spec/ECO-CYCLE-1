import math
from typing import List, Optional, Tuple, Dict, Any

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance in kilometers between two points
    on the Earth using the Haversine formula.
    """
    R = 6371.0  # Earth radius in kilometers

    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)
    
    a = (math.sin(dLat / 2.0) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dLon / 2.0) ** 2)
    
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    distance_km = R * c
    return round(distance_km, 2)

def calculate_eta_minutes(distance_km: float, avg_speed_kmh: float = 20.0) -> int:
    """
    Estimate travel time in minutes assuming average urban tempo speed.
    """
    if distance_km <= 0.1:
        return 2
    time_hours = distance_km / avg_speed_kmh
    minutes = int(math.ceil(time_hours * 60)) + 3 # Add 3 min buffer for urban traffic
    return max(3, minutes)

def generate_route_waypoints(
    start_lat: float, start_lon: float,
    end_lat: float, end_lon: float,
    num_steps: int = 5
) -> List[Dict[str, float]]:
    """
    Generate intermediate GPS coordinates for smooth map tracking animations.
    """
    waypoints = []
    for i in range(num_steps + 1):
        ratio = i / float(num_steps)
        curr_lat = start_lat + (end_lat - start_lat) * ratio
        curr_lon = start_lon + (end_lon - start_lon) * ratio
        waypoints.append({
            "step": i,
            "latitude": round(curr_lat, 6),
            "longitude": round(curr_lon, 6)
        })
    return waypoints
