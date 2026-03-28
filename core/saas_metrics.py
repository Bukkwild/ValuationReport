"""SaaS Metrics Engine — computes all derived operating KPIs from raw inputs."""

from __future__ import annotations


class SaaSMetricsEngine:

    def __init__(self, inputs: dict):
        self.arr: float = inputs["arr"]
        self.mrr: float = inputs.get("mrr") or self.arr / 12
        self.growth_rate: float = inputs["growth_rate"]
        self.gross_margin: float = inputs["gross_margin"]
        self.logo_churn_rate: float = inputs.get("logo_churn_rate", 0.0)
        self.revenue_churn_rate: float = inputs.get("revenue_churn_rate", 0.0)
        self.cac: float = inputs.get("cac", 0.0)
        self.ltv: float = inputs.get("ltv", 0.0)
        self.nrr: float = inputs.get("nrr", 1.0)
        self.customer_count: int = inputs.get("customer_count", 0)
        self.operating_expense: float = inputs.get("operating_expense", 0.0)
        self.burn_rate: float | None = inputs.get("burn_rate")
        self.new_arr_prev_quarter: float | None = inputs.get("new_arr_prev_quarter")
        self.sm_spend_prev_quarter: float | None = inputs.get("sales_marketing_spend_prev_quarter")

    # ------------------------------------------------------------------
    def rule_of_40(self) -> float:
        """Growth rate (%) + FCF margin (%).  >40 is healthy."""
        fcf_margin = self._fcf_margin()
        return round((self.growth_rate * 100) + (fcf_margin * 100), 1)

    def ltv_cac_ratio(self) -> float | None:
        if self.cac <= 0:
            return None
        return round(self.ltv / self.cac, 2)

    def cac_payback_months(self) -> float | None:
        if self.cac <= 0 or self.customer_count <= 0:
            return None
        arr_per_customer = self.arr / self.customer_count
        monthly_contribution = (arr_per_customer / 12) * self.gross_margin
        if monthly_contribution <= 0:
            return None
        return round(self.cac / monthly_contribution, 1)

    def magic_number(self) -> float | None:
        if self.new_arr_prev_quarter is None or self.sm_spend_prev_quarter is None:
            return None
        if self.sm_spend_prev_quarter <= 0:
            return None
        return round(self.new_arr_prev_quarter / self.sm_spend_prev_quarter, 2)

    def burn_multiple(self) -> float | None:
        if self.burn_rate is None or self.burn_rate == 0:
            return None
        net_new_arr = self.arr * self.growth_rate
        if net_new_arr <= 0:
            return None
        return round(abs(self.burn_rate) / net_new_arr, 2)

    def arr_per_customer(self) -> float | None:
        if self.customer_count <= 0:
            return None
        return round(self.arr / self.customer_count, 2)

    def implied_arr_trajectory(self, years: int = 5,
                                deceleration: float = 0.85) -> list[dict]:
        """Project ARR with decelerating growth."""
        trajectory = []
        current_arr = self.arr
        current_growth = self.growth_rate
        for yr in range(1, years + 1):
            current_arr *= (1 + current_growth)
            trajectory.append({
                "year": yr,
                "arr": round(current_arr, 2),
                "growth_rate": round(current_growth, 4),
            })
            current_growth *= deceleration
        return trajectory

    def gross_profit(self) -> float:
        return self.arr * self.gross_margin

    # ------------------------------------------------------------------
    def compute_all(self) -> dict:
        return {
            "arr": self.arr,
            "mrr": round(self.mrr, 2),
            "growth_rate": self.growth_rate,
            "gross_margin": self.gross_margin,
            "gross_profit": round(self.gross_profit(), 2),
            "logo_churn_rate": self.logo_churn_rate,
            "revenue_churn_rate": self.revenue_churn_rate,
            "nrr": self.nrr,
            "cac": self.cac,
            "ltv": self.ltv,
            "ltv_cac_ratio": self.ltv_cac_ratio(),
            "cac_payback_months": self.cac_payback_months(),
            "customer_count": self.customer_count,
            "arr_per_customer": self.arr_per_customer(),
            "rule_of_40": self.rule_of_40(),
            "magic_number": self.magic_number(),
            "burn_multiple": self.burn_multiple(),
            "fcf_margin": round(self._fcf_margin(), 4),
            "implied_arr_trajectory": self.implied_arr_trajectory(),
        }

    # ------------------------------------------------------------------
    def _fcf_margin(self) -> float:
        if self.operating_expense <= 0:
            return 0.0
        fcf = self.gross_profit() - self.operating_expense
        return fcf / self.arr if self.arr > 0 else 0.0
