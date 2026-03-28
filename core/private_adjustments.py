"""Private Company Adjustments — DLOM, size premium, synthetic beta, control premium."""

from __future__ import annotations

import json
import os
import statistics

_DEFAULTS_PATH = os.path.join(os.path.dirname(__file__), "..", "config",
                              "valuation_defaults.json")


def _load_defaults() -> dict:
    try:
        with open(_DEFAULTS_PATH, "r") as f:
            return json.load(f)
    except FileNotFoundError:
        return {}


class PrivateCompanyAdjustments:

    def __init__(self, base_ev: float, inputs: dict):
        self.defaults = _load_defaults()
        self.base_ev = base_ev
        self.revenue: float = inputs.get("company_revenue", 0)
        self.age_years: float = inputs.get("company_age_years", 1)
        self.profitable: bool = inputs.get("profitable", False)
        self.audited: bool = inputs.get("has_audited_financials", False)
        self.investor_type: str = inputs.get("investor_type", "financial")
        self.control_stake: bool = inputs.get("control_stake", False)
        self.peer_betas: list[float] = inputs.get("public_peer_betas", [])

    # ------------------------------------------------------------------
    def _company_stage(self) -> str:
        if self.revenue <= 0:
            return "pre_revenue"
        if self.revenue < 2_000_000:
            return "early_stage"
        if self.revenue < 20_000_000:
            return "growth"
        return "mature"

    # ------------------------------------------------------------------
    def dlom(self) -> dict:
        """Discount for Lack of Marketability (restricted stock studies)."""
        stage = self._company_stage()
        ranges = self.defaults.get("dlom_ranges", {}).get(stage, {"min": 0.15, "max": 0.30})
        base_discount = (ranges["min"] + ranges["max"]) / 2

        # Adjustments
        if self.profitable:
            base_discount -= 0.05
        if self.audited:
            base_discount -= 0.03
        if self.age_years >= 5:
            base_discount -= 0.02

        discount = max(0.05, min(0.50, base_discount))
        adjusted_ev = self.base_ev * (1 - discount)

        return {
            "stage": stage,
            "discount_pct": round(discount, 4),
            "discount_amount": round(self.base_ev * discount, 2),
            "adjusted_ev": round(adjusted_ev, 2),
        }

    # ------------------------------------------------------------------
    def size_premium(self) -> dict:
        """Small company risk premium (Duff & Phelps build-up)."""
        tiers = self.defaults.get("small_company_premium_tiers", {})
        premium = 0.0
        tier_name = "large"

        for name, tier in sorted(tiers.items(),
                                  key=lambda x: x[1].get("revenue_max") or float("inf")):
            cap = tier.get("revenue_max")
            if cap is None or self.revenue <= cap:
                premium = tier["premium"]
                tier_name = name
                break

        return {
            "tier": tier_name,
            "premium_pct": round(premium, 4),
            "description": f"Revenue ${self.revenue:,.0f} falls in '{tier_name}' tier",
        }

    # ------------------------------------------------------------------
    def synthetic_beta(self) -> dict:
        """Unlevered beta from public SaaS peers."""
        if not self.peer_betas:
            return {
                "unlevered_beta": 1.2,
                "source": "default (no peers provided)",
                "peers_used": 0,
            }

        avg_beta = statistics.mean(self.peer_betas)
        return {
            "unlevered_beta": round(avg_beta, 3),
            "source": "median of provided public peers",
            "peers_used": len(self.peer_betas),
        }

    # ------------------------------------------------------------------
    def control_premium(self) -> dict:
        """Control premium if acquiring majority stake."""
        if not self.control_stake:
            return {"applicable": False, "premium_pct": 0.0}

        # Typical control premiums: 20-40% (Mergerstat data)
        premium = 0.25 if self.investor_type == "financial" else 0.30
        return {
            "applicable": True,
            "premium_pct": round(premium, 4),
            "premium_amount": round(self.base_ev * premium, 2),
        }

    # ------------------------------------------------------------------
    def cost_of_equity(self) -> dict:
        """CAPM build-up with size premium."""
        rfr = self.defaults.get("risk_free_rate", 0.043)
        erp = self.defaults.get("equity_risk_premium", 0.055)
        beta_info = self.synthetic_beta()
        size = self.size_premium()

        ke = rfr + beta_info["unlevered_beta"] * erp + size["premium_pct"]

        return {
            "risk_free_rate": rfr,
            "equity_risk_premium": erp,
            "beta": beta_info["unlevered_beta"],
            "size_premium": size["premium_pct"],
            "cost_of_equity": round(ke, 4),
        }

    # ------------------------------------------------------------------
    def apply_all(self) -> dict:
        dlom_result = self.dlom()
        size_result = self.size_premium()
        beta_result = self.synthetic_beta()
        control_result = self.control_premium()
        ke_result = self.cost_of_equity()

        # Chain adjustments
        ev = self.base_ev
        ev_after_dlom = ev * (1 - dlom_result["discount_pct"])
        if control_result["applicable"]:
            ev_after_control = ev_after_dlom * (1 + control_result["premium_pct"])
        else:
            ev_after_control = ev_after_dlom

        return {
            "base_ev": round(self.base_ev, 2),
            "dlom": dlom_result,
            "size_premium": size_result,
            "synthetic_beta": beta_result,
            "control_premium": control_result,
            "cost_of_equity": ke_result,
            "adjusted_ev": round(ev_after_control, 2),
        }
