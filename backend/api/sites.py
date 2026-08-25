from fastapi import APIRouter, HTTPException
from backend.db.database import get_database
from backend.services.data_sources import SatelliteProvider, DroneProvider, SensorProvider
from backend.services.consensus import check_consensus
from backend.services.carbon_calc import calculate_carbon_tonnage
from backend.services.gemini_analysis import analyze_verification
from backend.services.ledger import create_block
from backend.config import BUFFER_RESERVE_PERCENT, REVERSAL_THRESHOLD_PERCENT
from datetime import datetime, timezone

router = APIRouter(prefix="/api/sites", tags=["sites"])

sat_provider = SatelliteProvider()
drone_provider = DroneProvider()
sensor_provider = SensorProvider()

@router.get("")
def get_sites():
    db = get_database()
    return db.get_sites()

@router.get("/{site_id}")
def get_site(site_id: str):
    db = get_database()
    site = db.get_site(site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return {
        "site": site,
        "latest_readings": {
            "satellite": sat_provider.get_readings(site_id),
            "drone": drone_provider.get_readings(site_id),
            "sensor": sensor_provider.get_readings(site_id)
        }
    }

@router.post("/{site_id}/verify")
def verify_site(site_id: str):
    db = get_database()
    site = db.get_site(site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")

    # Step 1: Pull data from all 3 sources
    sat_data = sat_provider.get_readings(site_id)
    drone_data = drone_provider.get_readings(site_id)
    sensor_data = sensor_provider.get_readings(site_id)

    # Step 2: Run consensus check
    consensus = check_consensus(sat_data, drone_data, sensor_data)
    if not consensus["consensus"]:
        return {
            "status": "failed",
            "reason": "Data sources failed consensus check",
            "consensus_details": consensus,
            "readings": {
                "satellite": sat_data,
                "drone": drone_data,
                "sensor": sensor_data
            }
        }

    # Step 3: Calculate carbon tonnage
    carbon = calculate_carbon_tonnage(site, sat_data, drone_data, sensor_data)

    # Step 4: Run AI analysis
    analysis = analyze_verification(site, sat_data, drone_data, sensor_data, consensus, carbon)

    # Step 5: Check for reversal
    avg_canopy = (sat_data.get('canopy_cover_percent', 0) + drone_data.get('canopy_cover_percent', 0)) / 2.0
    reversal_info = None

    if site.get('last_canopy_cover') and site['last_canopy_cover'] > 0:
        canopy_drop = site['last_canopy_cover'] - avg_canopy
        drop_percent = (canopy_drop / site['last_canopy_cover']) * 100

        if drop_percent > REVERSAL_THRESHOLD_PERCENT:
            # Find reserve credits for this site
            site_credits = db.get_credits_by_site(site_id)
            reserves = [c for c in site_credits if c['status'] == 'held_in_reserve']

            burn_count = max(1, int(len(reserves) * (drop_percent / 100.0)))
            burn_count = min(burn_count, len(reserves))  # can't burn more than exist
            burned = 0

            for c in reserves:
                if burned >= burn_count:
                    break
                db.update_credit(c['id'], {"status": "burned_reversal"})
                burned += 1

            if burned > 0:
                create_block("REVERSAL_BURN", site_id, {
                    "canopy_drop_percent": round(drop_percent, 2),
                    "previous_canopy": site['last_canopy_cover'],
                    "current_canopy": round(avg_canopy, 2),
                    "credits_burned": burned,
                    "reserves_remaining": len(reserves) - burned
                }, db)

                reversal_info = {
                    "canopy_drop_percent": round(drop_percent, 2),
                    "credits_burned": burned,
                    "previous_canopy": site['last_canopy_cover'],
                    "current_canopy": round(avg_canopy, 2)
                }

    # Step 6: Mint new credits
    tonnage = carbon['tonnage']
    buffer = int(tonnage * (BUFFER_RESERVE_PERCENT / 100.0))
    tradeable = tonnage - buffer

    # Write MINT block
    mint_block = create_block("MINT", site_id, {
        "credits_minted": tonnage,
        "tradeable": tradeable,
        "buffer": buffer,
        "verification_canopy": round(avg_canopy, 2)
    }, db)

    # Create individual credit records
    start_idx = site.get('total_credits_minted', 0) + 1
    for i in range(tonnage):
        status = "tradeable" if i < tradeable else "held_in_reserve"
        db.add_credit({
            "id": f"BCR-{site_id}-{start_idx + i:03d}",
            "site_id": site_id,
            "status": status,
            "minted_at": datetime.now(timezone.utc).isoformat()
        })

    # Step 7: Update site record
    db.update_site(site_id, {
        "last_verified": datetime.now(timezone.utc).isoformat(),
        "last_canopy_cover": round(avg_canopy, 2),
        "total_credits_minted": site.get('total_credits_minted', 0) + tonnage,
        "verification_count": site.get('verification_count', 0) + 1
    })

    return {
        "status": "success",
        "site": db.get_site(site_id),
        "readings": {
            "satellite": sat_data,
            "drone": drone_data,
            "sensor": sensor_data
        },
        "consensus": consensus,
        "carbon": carbon,
        "analysis": analysis,
        "reversal": reversal_info,
        "minted": {
            "total": tonnage,
            "tradeable": tradeable,
            "buffer": buffer,
            "ledger_block_hash": mint_block['hash'] if mint_block else None
        }
    }
