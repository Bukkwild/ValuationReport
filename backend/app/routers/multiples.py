import sys
import os

from fastapi import APIRouter, Depends

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", ".."))

from core.revenue_multiple import RevenueMultipleValuation
from core.saas_metrics import SaaSMetricsEngine
from .. import schemas, models
from .auth import get_current_user

router = APIRouter(prefix="/api/multiples", tags=["multiples"])


@router.post("/calculate")
def calculate_multiples(metrics_input: schemas.SaaSMetricsInput,
                        comparables: list[schemas.ComparableCreate],
                        _user: models.User = Depends(get_current_user)):
    metrics = SaaSMetricsEngine(metrics_input.model_dump()).compute_all()
    comps = [c.model_dump() for c in comparables]
    engine = RevenueMultipleValuation(metrics, comps)
    result = engine.compute_all()
    result["metrics"] = metrics
    return result
