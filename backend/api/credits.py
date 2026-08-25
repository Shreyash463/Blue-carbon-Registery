from fastapi import APIRouter, HTTPException
from backend.db.database import get_database
from backend.services.ledger import create_block
from typing import Optional

router = APIRouter(prefix="/api/credits", tags=["credits"])

@router.get("")
def get_credits(status: Optional[str] = None):
    db = get_database()
    credits = db.get_credits()
    if status:
        credits = [c for c in credits if c['status'] == status]
    return credits

@router.post("/{credit_id}/retire")
def retire_credit(credit_id: str):
    db = get_database()
    credit = db.get_credit(credit_id)
    if not credit:
        raise HTTPException(status_code=404, detail="Credit not found")
        
    if credit['status'] != 'tradeable':
        raise HTTPException(status_code=400, detail=f"Credit cannot be retired. Current status: {credit['status']}")
        
    db.update_credit(credit_id, {"status": "retired"})
    
    create_block("RETIREMENT", credit['site_id'], {
        "credit_id": credit_id,
        "previous_status": credit['status']
    }, db)
    
    return {"status": "success", "credit": db.get_credit(credit_id)}
