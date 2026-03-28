import sys
import os

from fastapi import APIRouter, Depends

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", ".."))

from core.dcf_valuation import DCFValuation
from core.saas_metrics import SaaSMetricsEngine
from .. import schemas, models
from .auth import get_current_user

router = APIRouter(prefix="/api/dcf", tags=["dcf"])


@router.post("/calculate")
def calculate_dcf(metrics_input: schemas.SaaSMetricsInput,
                  dcf_input: schemas.DCFInput,
                  _user: models.User = Depends(get_current_user)):
    metrics = SaaSMetricsEngine(metrics_input.model_dump()).compute_all()

    dcf_params = dcf_input.model_dump()
    if dcf_params.get("wacc") is None:
        dcf_params["wacc"] = 0.12  # default; override via private_adjustments

    dcf = DCFValuation(dcf_params, metrics)
    result = dcf.compute_all()
    result["metrics"] = metrics
    return result
