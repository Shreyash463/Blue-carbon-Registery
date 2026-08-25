from fastapi import APIRouter, HTTPException
from backend.db.database import get_database
from backend.services.ledger import verify_chain, tamper_block
from pydantic import BaseModel
from typing import Any

router = APIRouter(prefix="/api/ledger", tags=["ledger"])

@router.get("")
def get_ledger():
    db = get_database()
    return db.get_ledger()

@router.get("/verify")
def verify_ledger():
    db = get_database()
    return verify_chain(db)

class TamperRequest(BaseModel):
    field: str
    new_value: Any

@router.post("/tamper/{block_index}")
def tamper(block_index: int, req: TamperRequest):
    db = get_database()
    block = tamper_block(db, block_index, req.field, req.new_value)
    if not block:
        raise HTTPException(status_code=404, detail="Block not found")
    return {"status": "tampered", "block": block}
