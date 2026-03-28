from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, EmailStr, Field


# ── Auth ──────────────────────────────────────────────────────────────
class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── SaaS Metrics ─────────────────────────────────────────────────────
class SaaSMetricsInput(BaseModel):
    arr: float = Field(..., gt=0)
    mrr: Optional[float] = None
    growth_rate: float
    gross_margin: float = Field(..., ge=0, le=1)
    logo_churn_rate: float = Field(default=0.0, ge=0, le=1)
    revenue_churn_rate: float = Field(default=0.0, ge=0, le=1)
    cac: float = Field(default=0.0, ge=0)
    ltv: float = Field(default=0.0, ge=0)
    nrr: float = Field(default=1.0, gt=0)
    customer_count: int = Field(default=0, ge=0)
    operating_expense: float = Field(default=0.0, ge=0)
    burn_rate: Optional[float] = None
    new_arr_prev_quarter: Optional[float] = None
    sales_marketing_spend_prev_quarter: Optional[float] = None


# ── DCF ──────────────────────────────────────────────────────────────
class DCFInput(BaseModel):
    forecast_years: int = Field(default=10, ge=3, le=20)
    wacc: Optional[float] = None
    terminal_growth_rate: float = Field(default=0.03, ge=0, le=0.06)
    terminal_exit_multiple: float = Field(default=10.0, ge=1, le=50)
    tax_rate: float = Field(default=0.21, ge=0, le=0.5)
    expansion_rate: float = Field(default=0.10, ge=0)
    contraction_rate: float = Field(default=0.02, ge=0)
    target_gross_margin: float = Field(default=0.80, ge=0, le=1)
    target_sm_pct: float = Field(default=0.20, ge=0, le=1)
    target_rd_pct: float = Field(default=0.15, ge=0, le=1)
    target_ga_pct: float = Field(default=0.08, ge=0, le=1)
    current_sm_pct: float = Field(default=0.40, ge=0, le=1)
    current_rd_pct: float = Field(default=0.25, ge=0, le=1)
    current_ga_pct: float = Field(default=0.12, ge=0, le=1)
    deceleration_rate: float = Field(default=0.85, ge=0.5, le=1)


# ── IP Valuation ─────────────────────────────────────────────────────
class IPInput(BaseModel):
    team_size: int = Field(..., gt=0)
    avg_loaded_cost_per_engineer: float = Field(default=200000, gt=0)
    development_months: int = Field(..., gt=0)
    stack_complexity: int = Field(default=3, ge=1, le=5)
    data_asset_value: float = Field(default=0, ge=0)
    time_to_market_months: int = Field(default=0, ge=0)
    annual_revenue: Optional[float] = None
    comparable_royalty_rate: float = Field(default=0.05, ge=0, le=0.25)


# ── Private Adjustments ──────────────────────────────────────────────
class PrivateAdjustmentInput(BaseModel):
    company_revenue: float = Field(..., gt=0)
    company_age_years: float = Field(..., gt=0)
    profitable: bool = False
    has_audited_financials: bool = False
    investor_type: str = Field(default="financial")
    control_stake: bool = False
    public_peer_betas: Optional[list[float]] = None


# ── Comparable ───────────────────────────────────────────────────────
class ComparableCreate(BaseModel):
    name: str
    ticker: Optional[str] = None
    ev_arr_multiple: float
    growth_rate: Optional[float] = None
    gross_margin: Optional[float] = None
    nrr: Optional[float] = None
    arr: Optional[float] = None
    rule_of_40: Optional[float] = None
    fcf_margin: Optional[float] = None
    as_of_date: Optional[str] = None

class ComparableOut(ComparableCreate):
    id: int
    class Config:
        from_attributes = True


# ── Valuation ────────────────────────────────────────────────────────
class ValuationCreate(BaseModel):
    name: str
    company_name: str
    inputs: dict
    outputs: dict

class ValuationOut(BaseModel):
    id: int
    name: str
    company_name: str
    inputs: dict
    outputs: Optional[dict] = None
    created_at: Optional[str] = None
    class Config:
        from_attributes = True
