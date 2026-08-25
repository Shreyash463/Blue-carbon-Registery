import json
import os
import threading
import copy
import hashlib
from datetime import datetime, timezone

class LocalJSONDatabase:
    _instance = None
    _lock = threading.Lock()
    
    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super(LocalJSONDatabase, cls).__new__(cls)
                cls._instance._init_db()
            return cls._instance
            
    def _init_db(self):
        self.data_dir = os.path.join(os.path.dirname(__file__), 'data')
        os.makedirs(self.data_dir, exist_ok=True)
        
        self.sites_file = os.path.join(self.data_dir, 'sites.json')
        self.ledger_file = os.path.join(self.data_dir, 'ledger.json')
        self.credits_file = os.path.join(self.data_dir, 'credits.json')
        
        # Load in memory
        self.sites = self._load_json(self.sites_file, [])
        self.ledger = self._load_json(self.ledger_file, [])
        self.credits = self._load_json(self.credits_file, [])
        if not self.credits:
            for i in range(1, 146):
                status = "tradeable" if i <= 116 else "held_in_reserve"
                self.credits.append({
                    "id": f"BCR-SITE004-{i:03d}",
                    "site_id": "SITE-004",
                    "status": status
                })
            self._save_json(self.credits_file, self.credits)
        
        # Compute hashes for ledger if they are placeholders
        changed = False
        for i, block in enumerate(self.ledger):
            if block.get('hash', '').startswith('<'):
                prev_hash = "0" if i == 0 else self.ledger[i-1]['hash']
                content = {
                    "index": block["index"],
                    "timestamp": block["timestamp"],
                    "action": block["action"],
                    "site_id": block["site_id"],
                    "data": block["data"]
                }
                raw = json.dumps(content, sort_keys=True) + prev_hash
                block["hash"] = hashlib.sha256(raw.encode()).hexdigest()
                block["previous_hash"] = prev_hash
                changed = True
        if changed:
            self._save_json(self.ledger_file, self.ledger)
            
    def _load_json(self, path, default_val):
        if not os.path.exists(path):
            return copy.deepcopy(default_val)
        try:
            with open(path, 'r') as f:
                return json.load(f)
        except Exception:
            return copy.deepcopy(default_val)
            
    def _save_json(self, path, data):
        with open(path, 'w') as f:
            json.dump(data, f, indent=2)

    def get_sites(self):
        with self._lock:
            return copy.deepcopy(self.sites)
            
    def get_site(self, site_id: str):
        with self._lock:
            for s in self.sites:
                if s['id'] == site_id:
                    return copy.deepcopy(s)
            return None
            
    def update_site(self, site_id: str, data: dict):
        with self._lock:
            for i, s in enumerate(self.sites):
                if s['id'] == site_id:
                    self.sites[i].update(data)
                    self._save_json(self.sites_file, self.sites)
                    return
                    
    def get_ledger(self):
        with self._lock:
            return copy.deepcopy(self.ledger)
            
    def append_block(self, block: dict):
        with self._lock:
            self.ledger.append(block)
            self._save_json(self.ledger_file, self.ledger)
            
    def update_block(self, index: int, block: dict):
        with self._lock:
            if 0 <= index < len(self.ledger):
                self.ledger[index] = block
                self._save_json(self.ledger_file, self.ledger)
                
    def get_credits(self):
        with self._lock:
            return copy.deepcopy(self.credits)
            
    def get_credit(self, credit_id: str):
        with self._lock:
            for c in self.credits:
                if c['id'] == credit_id:
                    return copy.deepcopy(c)
            return None
            
    def add_credit(self, credit: dict):
        with self._lock:
            self.credits.append(credit)
            self._save_json(self.credits_file, self.credits)
            
    def update_credit(self, credit_id: str, data: dict):
        with self._lock:
            for i, c in enumerate(self.credits):
                if c['id'] == credit_id:
                    self.credits[i].update(data)
                    self._save_json(self.credits_file, self.credits)
                    return
                    
    def get_credits_by_site(self, site_id: str):
        with self._lock:
            return [copy.deepcopy(c) for c in self.credits if c['site_id'] == site_id]

def get_database():
    return LocalJSONDatabase()
