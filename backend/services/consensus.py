def check_consensus(satellite_data: dict, drone_data: dict, sensor_data: dict, tolerance: float = 15.0) -> dict:
    """Check if multiple data sources agree within tolerance."""
    sat_canopy = satellite_data.get('canopy_cover_percent', 0)
    drone_canopy = drone_data.get('canopy_cover_percent', 0)
    
    canopy_diff = abs(sat_canopy - drone_canopy)
    passes = canopy_diff <= tolerance
    
    # Agreement score: 100% = perfect match, 0% = completely divergent
    agreement_score = max(0, round(100 - (canopy_diff / tolerance) * 100, 2)) if tolerance > 0 else 0
    
    # Also check health index sanity (drone-only metric)
    health_index = drone_data.get('health_index', 0.5)
    health_concern = health_index < 0.4
    
    details = f"Canopy cover: satellite {sat_canopy:.1f}% vs drone {drone_canopy:.1f}% (diff: {canopy_diff:.1f}%, tolerance: {tolerance}%)."
    if health_concern:
        details += f" Warning: low drone health index ({health_index:.2f})."
    
    return {
        "consensus": bool(passes),
        "agreement_score": agreement_score,
        "canopy_difference": round(canopy_diff, 2),
        "details": details,
        "metrics_compared": ["canopy_cover_percent", "health_index"]
    }
