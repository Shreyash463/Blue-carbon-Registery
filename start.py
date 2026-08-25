import os
import sys
import subprocess
import shutil
from pathlib import Path

def print_banner():
    banner = """
╔══════════════════════════════════════════════════════╗
║          🌊 Blue Carbon Registry v1.0.0 🌿          ║
║                                                      ║
║  Dashboard:  http://localhost:8000                    ║
║  API Docs:   http://localhost:8000/docs               ║
║                                                      ║
║  Data Mode:  Mock (simulated satellite/drone/sensor)  ║
║  Database:   Local JSON                               ║
║  Gemini AI:  Mock (no API key configured)             ║
╚══════════════════════════════════════════════════════╝
"""
    print(banner)

def check_python_version():
    print("Checking Python version...")
    if sys.version_info < (3, 9):
        print("Error: Python 3.9 or higher is required.")
        sys.exit(1)
    print("Python version OK.")

def install_backend_deps():
    print("Checking backend dependencies...")
    req_file = Path("backend") / "requirements.txt"
    if req_file.exists():
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", str(req_file)])
            print("Backend dependencies installed successfully.")
        except subprocess.CalledProcessError as e:
            print(f"Error installing backend dependencies: {e}")
            sys.exit(1)
    else:
        print(f"Warning: {req_file} not found. Skipping backend dependency installation.")

def check_node_and_build_frontend():
    frontend_dir = Path("frontend")
    dist_dir = frontend_dir / "dist"
    
    if dist_dir.exists() and any(dist_dir.iterdir()):
        print("Frontend dist/ already exists and is not empty. Skipping build.")
        return

    print("Checking for Node.js...")
    if not shutil.which("npm"):
        print("Error: npm (Node.js) is required to build the frontend, but it was not found in PATH.")
        sys.exit(1)
    
    print("Node.js found. Installing frontend dependencies...")
    try:
        # Use shell=True on Windows for npm, otherwise Windows might not find the npm.cmd
        use_shell = sys.platform == "win32"
        
        subprocess.check_call(["npm", "install"], cwd=str(frontend_dir), shell=use_shell)
        print("Frontend dependencies installed.")
        
        print("Building frontend...")
        subprocess.check_call(["npm", "run", "build"], cwd=str(frontend_dir), shell=use_shell)
        print("Frontend built successfully.")
    except subprocess.CalledProcessError as e:
        print(f"Error building frontend: {e}")
        sys.exit(1)

def setup_env():
    env_example = Path(".env.example")
    env_file = Path(".env")
    if env_example.exists() and not env_file.exists():
        print("Copying .env.example to .env...")
        shutil.copy(env_example, env_file)
        
def start_server():
    setup_env()
    print_banner()
    print("Starting FastAPI server...")
    try:
        subprocess.run([sys.executable, "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"])
    except KeyboardInterrupt:
        print("\nShutting down server.")

if __name__ == "__main__":
    check_python_version()
    install_backend_deps()
    if Path("frontend").exists():
        check_node_and_build_frontend()
    else:
        print("Warning: frontend directory not found. Skipping frontend build.")
    start_server()
