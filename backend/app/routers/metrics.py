import sys
import os

from fastapi import APIRouter, Depends

# Allow importing core/ from project root
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", ".."))

from core.saas_metrics import SaaSMetricsEngine
from .. import schemas, models
from .auth import get_current_user

router = APIRouter(prefix="/api/metrics", tags=["metrics"])


@router.post("/calculate")
def calculate_metrics(body: schemas.SaaSMetricsInput,
                      _user: models.User = Depends(get_current_user)):
    engine = SaaSMetricsEngine(body.model_dump())
    return engine.compute_all()
