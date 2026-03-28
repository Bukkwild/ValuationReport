import json
import os

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/api/comparables", tags=["comparables"])

_SEED_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "..", "config",
                          "comparable_companies.json")


def _seed_if_empty(db: Session):
    """Load seed comparables on first access."""
    if db.query(models.Comparable).filter(models.Comparable.user_id.is_(None)).count() > 0:
        return
    if not os.path.exists(_SEED_PATH):
        return
    with open(_SEED_PATH, "r") as f:
        comps = json.load(f)
    for c in comps:
        db.add(models.Comparable(
            user_id=None,
            name=c["name"],
            ticker=c.get("ticker"),
            ev_arr_multiple=c["ev_arr_multiple"],
            growth_rate=c.get("growth_rate"),
            gross_margin=c.get("gross_margin"),
            nrr=c.get("nrr"),
            arr=c.get("arr"),
            rule_of_40=c.get("rule_of_40"),
            fcf_margin=c.get("fcf_margin"),
            as_of_date=c.get("as_of_date"),
        ))
    db.commit()


@router.get("/", response_model=list[schemas.ComparableOut])
def list_comparables(db: Session = Depends(get_db),
                     user: models.User = Depends(get_current_user)):
    _seed_if_empty(db)
    return (db.query(models.Comparable)
              .filter((models.Comparable.user_id.is_(None)) |
                      (models.Comparable.user_id == user.id))
              .all())


@router.post("/", response_model=schemas.ComparableOut)
def create_comparable(body: schemas.ComparableCreate,
                      db: Session = Depends(get_db),
                      user: models.User = Depends(get_current_user)):
    comp = models.Comparable(user_id=user.id, **body.model_dump())
    db.add(comp)
    db.commit()
    db.refresh(comp)
    return comp


@router.delete("/{comp_id}")
def delete_comparable(comp_id: int,
                      db: Session = Depends(get_db),
                      user: models.User = Depends(get_current_user)):
    comp = db.query(models.Comparable).filter(models.Comparable.id == comp_id).first()
    if not comp:
        raise HTTPException(404, "Not found")
    if comp.user_id is not None and comp.user_id != user.id:
        raise HTTPException(403, "Not authorized")
    db.delete(comp)
    db.commit()
    return {"ok": True}
