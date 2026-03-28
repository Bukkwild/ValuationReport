"""IP Valuation — Cost-to-Recreate and Relief-from-Royalty methods."""

from __future__ import annotations

import json
import os

_DEFAULTS_PATH = os.path.join(os.path.dirname(__file__), "..", "config",
                              "valuation_defaults.json")


def _load_defaults() -> dict:
    try:
        with open(_DEFAULTS_PATH, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


class IPValuation:

    def __init__(self, inputs: dict):
        defaults = _load_defaults()
        complexity_map = defaults.get("complexity_multipliers", {})

        self.team_size: int = inputs["team_size"]
        self.loaded_cost: float = inputs.get("avg_loaded_cost_per_engineer", 200_000)
        self.dev_months: int = inputs["development_months"]
        self.complexity: int = inputs.get("stack_complexity", 3)
        self.complexity_mult: float = float(
            complexity_map.get(str(self.complexity), 1.6))
        self.data_value: float = inputs.get("data_asset_value", 0)
        self.ttm_months: int = inputs.get("time_to_market_months", 0)
        self.annual_revenue: float | None = inputs.get("annual_revenue")
        self.royalty_rate: float = inputs.get("comparable_royalty_rate", 0.05)

    # ------------------------------------------------------------------
    def cost_to_recreate(self) -> dict:
        base = self.team_size * self.loaded_cost * (self.dev_months / 12)
        adjusted = base * self.complexity_mult

        # Time-to-market premium: opportunity cost of the delay
        ttm_premium = 0.0
        if self.ttm_months > 0 and self.annual_revenue and self.annual_revenue > 0:
            ttm_premium = self.annual_revenue * (self.ttm_months / 12)

        total = adjusted + self.data_value + ttm_premium

        return {
            "base_engineering_cost": round(base, 2),
            "complexity_multiplier": self.complexity_mult,
            "complexity_adjusted_cost": round(adjusted, 2),
            "data_asset_value": round(self.data_value, 2),
            "time_to_market_premium": round(ttm_premium, 2),
            "total": round(total, 2),
        }

    # ------------------------------------------------------------------
    def relief_from_royalty(self, projection_years: int = 10,
                            discount_rate: float = 0.12,
                            revenue_growth: float = 0.10) -> dict:
        if not self.annual_revenue or self.annual_revenue <= 0:
            return {"error": "annual_revenue required for relief-from-royalty"}

        annual_savings = []
        revenue = self.annual_revenue
        pv_total = 0.0

        for yr in range(1, projection_years + 1):
            royalty_saving = revenue * self.royalty_rate
            pv = royalty_saving / ((1 + discount_rate) ** yr)
            annual_savings.append({
                "year": yr,
                "revenue": round(revenue, 2),
                "royalty_saving": round(royalty_saving, 2),
                "pv": round(pv, 2),
            })
            pv_total += pv
            revenue *= (1 + revenue_growth)

        return {
            "royalty_rate": self.royalty_rate,
            "discount_rate": discount_rate,
            "projection_years": projection_years,
            "annual_detail": annual_savings,
            "pv_total": round(pv_total, 2),
        }

    # ------------------------------------------------------------------
    def compute_all(self) -> dict:
        ctr = self.cost_to_recreate()
        rfr = self.relief_from_royalty()
        return {
            "cost_to_recreate": ctr,
            "relief_from_royalty": rfr,
            "recommended_range": {
                "low": round(min(ctr["total"], rfr.get("pv_total", ctr["total"])), 2),
                "high": round(max(ctr["total"], rfr.get("pv_total", ctr["total"])), 2),
            },
        }
