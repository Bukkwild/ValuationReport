import sys
import os

from fastapi import APIRouter, Depends

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", ".."))

from core.ip_valuation import IPValuation
from .. import schemas, models
from .auth import get_current_user

router = APIRouter(prefix="/api/ip", tags=["ip"])


@router.post("/calculate")
def calculate_ip(body: schemas.IPInput,
                 _user: models.User = Depends(get_current_user)):
    engine = IPValuation(body.model_dump())
    return engine.compute_all()
