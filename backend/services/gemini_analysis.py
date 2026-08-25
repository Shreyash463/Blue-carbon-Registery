import google.generativeai as genai
from backend.config import GEMINI_API_KEY

def analyze_verification(site: dict, satellite: dict, drone: dict, sensor: dict, consensus: dict, carbon: dict) -> dict:
    if not GEMINI_API_KEY:
        return mock_analysis(site, satellite, drone, sensor, consensus, carbon)
        
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        prompt = f"""
        Analyze the following blue carbon verification data:
        Site: {site['name']}
        Satellite Canopy: {satellite['canopy_cover_percent']}%
        Drone Canopy: {drone['canopy_cover_percent']}%
        Sensor Soil Carbon: {sensor['soil_carbon_percent']}%
        Consensus: {consensus['consensus']}
        Calculated Tonnage: {carbon['tonnage']}
        
        Provide a JSON response with:
        - summary: str
        - anomalies: list of str
        - confidence: float (0-1)
        - recommendation: str
        """
        resp = model.generate_content(prompt)
        # simplistic parsing for demo
        import json
        import re
        match = re.search(r'\{.*\}', resp.text, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        return mock_analysis(site, satellite, drone, sensor, consensus, carbon)
    except Exception:
        return mock_analysis(site, satellite, drone, sensor, consensus, carbon)

def mock_analysis(site, satellite, drone, sensor, consensus, carbon) -> dict:
    avg_canopy = (satellite.get('canopy_cover_percent', 0) + drone.get('canopy_cover_percent', 0)) / 2.0
    degraded = False
    anomalies = []
    
    if site.get('last_canopy_cover'):
        if avg_canopy < site['last_canopy_cover'] * 0.85:
            degraded = True
            anomalies.append(f"Significant canopy degradation detected: dropped from {site['last_canopy_cover']}% to {avg_canopy:.1f}%")
            
    if sensor.get('soil_salinity_ppt', 0) > 35:
        anomalies.append("High soil salinity detected.")
        
    summary = f"Analysis for {site['name']} shows average canopy cover of {avg_canopy:.1f}% and soil carbon of {sensor.get('soil_carbon_percent',0):.1f}%."
    if degraded:
        summary += " DEGRADATION DETECTED. Reversal recommended."
        recommendation = "Trigger reversal protocol immediately."
        confidence = 0.95
    else:
        summary += " Site appears healthy."
        recommendation = "Proceed with credit issuance."
        confidence = 0.88
        
    return {
        "summary": summary,
        "anomalies": anomalies,
        "confidence": confidence,
        "recommendation": recommendation
    }
