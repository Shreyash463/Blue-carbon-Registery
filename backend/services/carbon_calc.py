import math

def calculate_carbon_tonnage(site: dict, satellite_data: dict, drone_data: dict, sensor_data: dict) -> dict:
    """Calculate annual carbon sequestration in tonnes CO2 equivalent.
    
    Uses India-calibrated allometric equations for mangrove ecosystems.
    Annual sequestration rate is typically 6-8 tCO2/ha/year for healthy mangroves.
    """
    area_hectares = site.get('area_hectares', 0)
    
    # Get canopy and biomass metrics from satellite and drone
    sat_canopy = satellite_data.get('canopy_cover_percent', 0)
    drone_canopy = drone_data.get('canopy_cover_percent', 0)
    avg_canopy = (sat_canopy + drone_canopy) / 2.0
    canopy_fraction = avg_canopy / 100.0
    
    sat_biomass_kg_ha = satellite_data.get('biomass_density_kg_per_ha', 0)
    
    # Annual biomass increment rate for Indian mangroves: ~3-5% of standing biomass
    # This represents new growth, not total stock
    annual_increment_rate = 0.04  # 4% annual biomass growth
    annual_biomass_increment_kg_ha = sat_biomass_kg_ha * annual_increment_rate
    
    # Scale by canopy health — degraded canopy means lower sequestration
    effective_area = area_hectares * canopy_fraction
    
    # Above-ground annual biomass increment (tonnes)
    above_ground_increment = (annual_biomass_increment_kg_ha * effective_area) / 1000.0
    
    # Below-ground increment (root-to-shoot ratio 0.39 for mangroves)
    below_ground_increment = above_ground_increment * 0.39
    
    total_biomass_increment = above_ground_increment + below_ground_increment
    
    # Carbon fraction of biomass (IPCC default for mangroves)
    carbon_sequestered = total_biomass_increment * 0.47
    
    # Convert carbon to CO2 equivalent
    co2_equivalent = carbon_sequestered * 3.67
    
    # Soil carbon annual accumulation (mangrove soils accumulate ~0.2 tC/ha/yr)
    soil_carbon_percent = sensor_data.get('soil_carbon_percent', 0)
    soil_carbon_factor = min(soil_carbon_percent / 5.0, 1.0)  # normalize to baseline
    soil_carbon_annual = effective_area * 0.2 * soil_carbon_factor * 3.67  # tCO2/yr
    
    total_co2 = co2_equivalent + soil_carbon_annual
    
    # Round down to integer credits
    tonnage = max(1, math.floor(total_co2))
    
    # Cap per verification for demo sanity (max ~500 credits per site)
    tonnage = min(tonnage, 500)
    
    return {
        "tonnage": int(tonnage),
        "above_ground_biomass_increment": round(above_ground_increment, 2),
        "below_ground_biomass_increment": round(below_ground_increment, 2),
        "carbon_sequestered": round(carbon_sequestered, 2),
        "co2_equivalent": round(co2_equivalent, 2),
        "soil_carbon_contribution": round(soil_carbon_annual, 2),
        "effective_area_ha": round(effective_area, 2),
        "canopy_health_factor": round(canopy_fraction, 3),
        "calculation_breakdown": (
            f"Annual sequestration: {total_co2:.1f} tCO2e from {effective_area:.0f} effective ha "
            f"(canopy health: {avg_canopy:.1f}%). "
            f"Above-ground: {co2_equivalent:.1f} tCO2e, Soil: {soil_carbon_annual:.1f} tCO2e."
        )
    }
