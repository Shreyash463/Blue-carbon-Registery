import hashlib
import json
from datetime import datetime, timezone

def compute_block_hash(block_content: dict, previous_hash: str) -> str:
    raw = json.dumps(block_content, sort_keys=True) + previous_hash
    return hashlib.sha256(raw.encode()).hexdigest()

def create_block(action: str, site_id: str, data: dict, db) -> dict:
    ledger = db.get_ledger()
    if not ledger:
        return None
        
    last_block = ledger[-1]
    new_index = last_block['index'] + 1
    prev_hash = last_block['hash']
    
    content = {
        "index": new_index,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "action": action,
        "site_id": site_id,
        "data": data
    }
    
    new_hash = compute_block_hash(content, prev_hash)
    
    block = {
        **content,
        "previous_hash": prev_hash,
        "hash": new_hash
    }
    
    db.append_block(block)
    return block

def verify_chain(db) -> dict:
    ledger = db.get_ledger()
    if not ledger:
        return {"valid": False, "total_blocks": 0}
        
    for i in range(1, len(ledger)):
        current = ledger[i]
        prev = ledger[i-1]
        
        if current['previous_hash'] != prev['hash']:
            return {
                "valid": False,
                "total_blocks": len(ledger),
                "broken_at_block": i,
                "expected_hash": prev['hash'],
                "actual_hash": current['previous_hash']
            }
            
        content = {
            "index": current["index"],
            "timestamp": current["timestamp"],
            "action": current["action"],
            "site_id": current["site_id"],
            "data": current["data"]
        }
        
        computed = compute_block_hash(content, current['previous_hash'])
        if computed != current['hash']:
            return {
                "valid": False,
                "total_blocks": len(ledger),
                "broken_at_block": i,
                "expected_hash": computed,
                "actual_hash": current['hash']
            }
            
    return {"valid": True, "total_blocks": len(ledger), "broken_at_block": None}

def tamper_block(db, block_index: int, field: str, new_value) -> dict:
    ledger = db.get_ledger()
    if 0 <= block_index < len(ledger):
        block = ledger[block_index]
        if field in block['data']:
            block['data'][field] = new_value
        else:
            block[field] = new_value
        db.update_block(block_index, block)
        return block
    return None
