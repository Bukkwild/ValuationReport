from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from .auth import get_current_user

router = APIRouter(prefix="/api/valuations", tags=["valuations"])


@router.get("/", response_model=list[schemas.ValuationOut])
def list_valuations(db: Session = Depends(get_db),
                    user: models.User = Depends(get_current_user)):
    return (db.query(models.Valuation)
              .filter(models.Valuation.user_id == user.id)
              .order_by(models.Valuation.updated_at.desc())
              .all())


@router.get("/{val_id}", response_model=schemas.ValuationOut)
def get_valuation(val_id: int,
                  db: Session = Depends(get_db),
                  user: models.User = Depends(get_current_user)):
    val = (db.query(models.Valuation)
             .filter(models.Valuation.id == val_id,
                     models.Valuation.user_id == user.id)
             .first())
    if not val:
        raise HTTPException(404, "Not found")
    return val


@router.post("/", response_model=schemas.ValuationOut)
def save_valuation(body: schemas.ValuationCreate,
                   db: Session = Depends(get_db),
                   user: models.User = Depends(get_current_user)):
    val = models.Valuation(user_id=user.id, **body.model_dump())
    db.add(val)
    db.commit()
    db.refresh(val)
    return val


@router.delete("/{val_id}")
def delete_valuation(val_id: int,
                     db: Session = Depends(get_db),
                     user: models.User = Depends(get_current_user)):
    val = (db.query(models.Valuation)
             .filter(models.Valuation.id == val_id,
                     models.Valuation.user_id == user.id)
             .first())
    if not val:
        raise HTTPException(404, "Not found")
    db.delete(val)
    db.commit()
    return {"ok": True}
