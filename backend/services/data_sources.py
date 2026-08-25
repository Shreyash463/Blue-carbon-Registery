import random
from datetime import datetime, timezone

class SatelliteProvider:
    def get_readings(self, site_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        if site_id == "SITE-004":
            return {
                "ndvi": 0.35 + random.uniform(-0.02, 0.02),
                "canopy_cover_percent": 55.0 + random.uniform(-2, 2),
                "biomass_density_kg_per_ha": 85000 + random.uniform(-1000, 1000),
                "timestamp": now
            }
        else:
            return {
                "ndvi": 0.65 + random.uniform(-0.05, 0.05),
                "canopy_cover_percent": 75.0 + random.uniform(-5, 5),
                "biomass_density_kg_per_ha": 120000 + random.uniform(-5000, 5000),
                "timestamp": now
            }

class DroneProvider:
    def get_readings(self, site_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        if site_id == "SITE-004":
            return {
                "canopy_cover_percent": 54.0 + random.uniform(-2, 2),
                "canopy_height_m": 4.5 + random.uniform(-0.5, 0.5),
                "tree_density_per_ha": 1800 + random.uniform(-100, 100),
                "health_index": 0.4 + random.uniform(-0.05, 0.05),
                "timestamp": now
            }
        else:
            return {
                "canopy_cover_percent": 76.0 + random.uniform(-4, 4),
                "canopy_height_m": 7.5 + random.uniform(-0.5, 0.5),
                "tree_density_per_ha": 2500 + random.uniform(-150, 150),
                "health_index": 0.8 + random.uniform(-0.05, 0.05),
                "timestamp": now
            }

class SensorProvider:
    def get_readings(self, site_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        if site_id == "SITE-004":
            return {
                "soil_salinity_ppt": 38.0 + random.uniform(-2, 2),
                "water_level_m": 0.8 + random.uniform(-0.1, 0.1),
                "soil_carbon_percent": 2.5 + random.uniform(-0.2, 0.2),
                "temperature_c": 32.0 + random.uniform(-1, 1),
                "humidity_percent": 65.0 + random.uniform(-5, 5),
                "timestamp": now
            }
        else:
            return {
                "soil_salinity_ppt": 28.0 + random.uniform(-2, 2),
                "water_level_m": 1.2 + random.uniform(-0.1, 0.1),
                "soil_carbon_percent": 4.5 + random.uniform(-0.3, 0.3),
                "temperature_c": 28.0 + random.uniform(-1, 1),
                "humidity_percent": 80.0 + random.uniform(-5, 5),
                "timestamp": now
            }
