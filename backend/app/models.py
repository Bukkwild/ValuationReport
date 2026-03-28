from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Float
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=func.now())


class Valuation(Base):
    __tablename__ = "valuations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    name = Column(String, nullable=False)
    company_name = Column(String, nullable=False)
    inputs = Column(JSON, nullable=False)
    outputs = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())


class Comparable(Base):
    __tablename__ = "comparables"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    name = Column(String, nullable=False)
    ticker = Column(String, nullable=True)
    ev_arr_multiple = Column(Float, nullable=False)
    growth_rate = Column(Float, nullable=True)
    gross_margin = Column(Float, nullable=True)
    nrr = Column(Float, nullable=True)
    arr = Column(Float, nullable=True)
    rule_of_40 = Column(Float, nullable=True)
    fcf_margin = Column(Float, nullable=True)
    as_of_date = Column(String, nullable=True)
