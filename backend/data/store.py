import json
import os
from datetime import datetime

# Path to the data store
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
STORE_PATH = os.path.join(DATA_DIR, "scans.json")

def initialize_store():
    """Ensure the JSON store exists."""
    if not os.path.exists(STORE_PATH):
        with open(STORE_PATH, "w") as f:
            json.dump([], f)

def get_all_scans():
    """Retrieve all scans from the store."""
    initialize_store()
    try:
        with open(STORE_PATH, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []

def save_scan(scan_data):
    """Save a new scan result to the store."""
    initialize_store()
    scans = get_all_scans()
    
    # Add timestamp and ID
    scan_entry = {
        "id": len(scans) + 1,
        "timestamp": datetime.now().isoformat(),
        **scan_data
    }
    
    scans.append(scan_entry)
    
    with open(STORE_PATH, "w") as f:
        json.dump(scans, f, indent=4)
        
    return scan_entry
