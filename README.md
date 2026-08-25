# Blue Carbon Registry
**Blockchain-Audited Blue Carbon MRV & Credit Registry for Indian Mangrove Ecosystems**  
*(SIH 2026 — Problem Statement SIH26193)*

## Quick Start
* **Prerequisites**: Python 3.9+, Node.js 18+
* **ONE command**: `python start.py`

That's it. The script handles everything else (installing dependencies, building the frontend, and starting the server).

## What This Is
Carbon credit registries struggle with verifying that carbon was actually sequestered, and dealing with reversals when the carbon sink is destroyed by natural disasters. This problem is particularly acute in blue carbon ecosystems like Indian mangroves, which are subject to cyclones and coastal erosion.

Our Blue Carbon Registry solves these issues by automating the MRV (Monitoring, Reporting, and Verification) process and ensuring the integrity of the carbon credits issued. We require consensus across three independent data sources (satellite, drone, and ground sensors) before any credit is minted, which prevents phantom credits.

Furthermore, we utilize a buffer-reserve mechanism as a key innovation. 20% of every mint is automatically held in a buffer reserve. If ecosystem degradation is detected during subsequent verification, credits from this reserve are proportionally burned. All of these actions are secured by a hash-linked cryptographic ledger, providing a tamper-proof audit trail.

## Architecture
**Data Sources** (Satellite/Drone/Sensor) → **Consensus Engine** → **Carbon Calculator** → **Credit Minter** → **Hash-Linked Ledger**

* **Single-origin deployment**: FastAPI serves both the React frontend and API from one process.
* **Database**: Local JSON database (Firestore-swappable).

## Demo Flow (Step by Step)
1. **Open the Dashboard**: Show the 4 Indian mangrove sites being monitored. Point out the total credits counter.
2. **Click into Sundarbans West**: Show the three data source panels (satellite, drone, sensors). Explain these represent real-world MRV data collection.
3. **Click 'Run Verification'**: Watch the pipeline execute: data consensus → carbon calculation → credit minting. New credits appear with an 80/20 tradeable/buffer split.
4. **Navigate to Ledger**: Show the new mint block in the hash chain. Point out how each block's hash links to the previous — this is the tamper-proof audit trail.
5. **Click 'Verify Ledger Integrity'**: Green checkmark confirms the entire chain is intact.
6. **Demo the tamper detection**: Use the dev tools to corrupt a block, then verify again — watch it turn red and pinpoint exactly where tampering occurred. This is the live proof of tamper-evidence.
7. **Navigate to Credits**: Show the credit table with tradeable and held-in-reserve status. Retire one credit — it's permanently burned and logged.
8. **The killer demo (Gulf of Kutch reversal)**: Click into SITE-004 (Gulf of Kutch). Run verification. The mock data simulates cyclone damage (canopy loss from 78% to ~55%). Watch the system automatically detect the degradation, burn proportional reserve credits, and log a `REVERSAL_BURN` event. THIS is what makes this design better than existing registries.

## What to Say to Judges
"Existing carbon credit registries, like the Toucan Protocol's tokenized carbon model that collapsed in 2021-22 when approximately 28% of credits turned out to be low-quality 'zombie' credits, suffer from two fundamental problems: they can't independently verify that the carbon was actually sequestered, and they have no mechanism to handle reversals when the carbon sink is destroyed by natural disasters. Our Blue Carbon Registry solves both: we require consensus across three independent data sources (satellite, drone, and ground sensors) before any credit is minted — preventing phantom credits — and we automatically hold 20% of every mint in a buffer reserve that gets proportionally burned if we detect ecosystem degradation on subsequent verification. This is the same concept as an insurance reserve, applied to carbon credits, with the entire audit trail cryptographically linked so no one can retroactively alter the record."

## Tech Stack
* **Backend**: Python, FastAPI, Uvicorn
* **Frontend**: React, Vite, TailwindCSS
* **Database**: Local JSON (Firestore-compatible interface)
* **AI Analysis**: Google Gemini API (with mock fallback)
* **Audit Trail**: SHA-256 hash-linked ledger
* **Data Sources**: Mock generators (Sentinel Hub integration path available)

## API Documentation
* `GET /api/sites` - List all monitored sites.
* `GET /api/sites/{site_id}` - Get details for a specific site.
* `POST /api/mrv/verify/{site_id}` - Trigger MRV verification pipeline for a site.
* `GET /api/ledger` - Fetch the entire hash-linked ledger.
* `POST /api/ledger/verify` - Verify the cryptographic integrity of the ledger.
* `GET /api/credits` - List all issued credits (tradeable, reserve, retired).
* `POST /api/credits/{credit_id}/retire` - Retire a specific credit.

## Configuration
| Variable | Description | Default |
|----------|-------------|---------|
| `DATA_SOURCE_MODE` | Data source mode: 'mock' or 'live' | `mock` |
| `DB_MODE` | Database mode: 'local' (JSON) or 'firestore' | `local` |
| `GEMINI_API_KEY` | Google Gemini API key | |
| `BUFFER_RESERVE_PERCENT` | Percentage held back from each mint | `20` |
| `REVERSAL_THRESHOLD_PERCENT` | Canopy loss threshold to trigger burn | `15` |
| `PORT` | Server port | `8000` |

## Project Structure
```text
.
├── .env.example
├── README.md
├── start.py
├── run.bat
├── run.sh
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
└── frontend/
    ├── package.json
    ├── src/
    └── ...
```

## Future Roadmap
* Real Sentinel-2 satellite integration via Copernicus API
* IoT sensor network integration (LoRaWAN mangrove monitoring stations)
* Multi-stakeholder permissioned access (state forest departments, NABARD, project developers)
* Integration with Verra VCS or Gold Standard certification pipeline
* Mobile app for field verification teams
