from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from backend.api import sites, ledger, credits
import os

app = FastAPI(
    title='Blue Carbon Registry',
    version='1.0.0',
    description='Blockchain-Audited Blue Carbon MRV & Credit Registry for Indian Mangrove Ecosystems'
)

# CORS for dev mode (when running frontend via `npm run dev` on port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes — must be registered BEFORE the catch-all
app.include_router(sites.router)
app.include_router(ledger.router)
app.include_router(credits.router)

# Serve frontend static files
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'frontend', 'dist')

if os.path.exists(frontend_dist):
    # Mount static assets (JS, CSS, images)
    assets_dir = os.path.join(frontend_dist, 'assets')
    if os.path.exists(assets_dir):
        app.mount('/assets', StaticFiles(directory=assets_dir), name='static-assets')

    @app.get('/{full_path:path}')
    async def serve_frontend(full_path: str):
        """Serve frontend SPA — any non-API path returns index.html."""
        file_path = os.path.join(frontend_dist, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        index_path = os.path.join(frontend_dist, 'index.html')
        if os.path.exists(index_path):
            return FileResponse(index_path)
        return {"message": "Blue Carbon Registry API is running. Frontend not built yet — run 'npm run build' in frontend/"}
else:
    @app.get('/')
    async def root():
        return {"message": "Blue Carbon Registry API is running. Frontend not built yet — run 'python start.py' to build and serve everything."}
