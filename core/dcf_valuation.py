"""SaaS-adapted Discounted Cash Flow valuation engine."""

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


class DCFValuation:

    def __init__(self, inputs: dict, metrics: dict):
        defaults = _load_defaults()

        # Core metrics from SaaSMetricsEngine
        self.arr: float = metrics["arr"]
        self.growth_rate: float = metrics["growth_rate"]
        self.gross_margin: float = metrics["gross_margin"]
        self.nrr: float = metrics.get("nrr", 1.0)
        self.revenue_churn_rate: float = metrics.get("revenue_churn_rate", 0.0)

        # DCF parameters
        self.forecast_years: int = inputs.get(
            "forecast_years", defaults.get("default_forecast_years", 10))
        self.wacc: float = inputs.get("wacc", 0.12)
        self.terminal_growth: float = inputs.get(
            "terminal_growth_rate", defaults.get("default_terminal_growth", 0.03))
        self.terminal_exit_multiple: float = inputs.get(
            "terminal_exit_multiple", defaults.get("default_exit_multiple", 10.0))
        self.tax_rate: float = inputs.get(
            "tax_rate", defaults.get("default_tax_rate", 0.21))

        # Cohort modeling
        self.expansion_rate: float = inputs.get("expansion_rate", 0.10)
        self.contraction_rate: float = inputs.get("contraction_rate", 0.02)

        # Margin evolution targets (at maturity)
        self.target_gross_margin: float = inputs.get("target_gross_margin", 0.80)
        self.target_sm_pct: float = inputs.get("target_sm_pct", 0.20)
        self.target_rd_pct: float = inputs.get("target_rd_pct", 0.15)
        self.target_ga_pct: float = inputs.get("target_ga_pct", 0.08)

        # Current operating cost percentages (defaults for early-stage SaaS)
        self.current_sm_pct: float = inputs.get("current_sm_pct", 0.40)
        self.current_rd_pct: float = inputs.get("current_rd_pct", 0.25)
        self.current_ga_pct: float = inputs.get("current_ga_pct", 0.12)

        self.deceleration: float = inputs.get(
            "deceleration_rate", defaults.get("deceleration_rate", 0.85))
        self.convergence_years: int = defaults.get("margin_convergence_years", 7)

    # ------------------------------------------------------------------
    def build_revenue_forecast(self) -> list[dict]:
        """Cohort-aware: existing ARR decays by churn, expansion added."""
        forecast = []
        beginning_arr = self.arr
        growth = self.growth_rate

        for yr in range(1, self.forecast_years + 1):
            churn_loss = beginning_arr * self.revenue_churn_rate
            expansion = beginning_arr * self.expansion_rate
            contraction = beginning_arr * self.contraction_rate
            net_existing = beginning_arr - churn_loss + expansion - contraction
            new_arr_needed = beginning_arr * growth - (net_existing - beginning_arr)
            new_arr = max(0, new_arr_needed)
            ending_arr = net_existing + new_arr

            forecast.append({
                "year": yr,
                "beginning_arr": round(beginning_arr, 2),
                "churn_loss": round(churn_loss, 2),
                "expansion": round(expansion, 2),
                "contraction": round(contraction, 2),
                "new_arr": round(new_arr, 2),
                "ending_arr": round(ending_arr, 2),
                "yoy_growth": round(growth, 4),
            })

            beginning_arr = ending_arr
            growth *= self.deceleration

        return forecast

    # ------------------------------------------------------------------
    def build_margin_schedule(self, revenue_forecast: list[dict]) -> list[dict]:
        """Model margin expansion toward maturity targets."""
        schedule = []
        for entry in revenue_forecast:
            yr = entry["year"]
            revenue = entry["ending_arr"]

            # Linear convergence toward targets
            progress = min(1.0, yr / self.convergence_years)

            gm = self.gross_margin + (self.target_gross_margin - self.gross_margin) * progress
            sm = self.current_sm_pct + (self.target_sm_pct - self.current_sm_pct) * progress
            rd = self.current_rd_pct + (self.target_rd_pct - self.current_rd_pct) * progress
            ga = self.current_ga_pct + (self.target_ga_pct - self.current_ga_pct) * progress

            gross_profit = revenue * gm
            opex = revenue * (sm + rd + ga)
            ebitda = gross_profit - opex
            ebitda_margin = ebitda / revenue if revenue > 0 else 0

            # Simplified FCF: EBITDA * (1 - tax) - capex (assume 3% of revenue)
            capex_pct = 0.03
            fcf = ebitda * (1 - self.tax_rate) - revenue * capex_pct

            schedule.append({
                "year": yr,
                "revenue": round(revenue, 2),
                "gross_margin": round(gm, 4),
                "sm_pct": round(sm, 4),
                "rd_pct": round(rd, 4),
                "ga_pct": round(ga, 4),
                "gross_profit": round(gross_profit, 2),
                "ebitda": round(ebitda, 2),
                "ebitda_margin": round(ebitda_margin, 4),
                "fcf": round(fcf, 2),
            })

        return schedule

    # ------------------------------------------------------------------
    def terminal_value_gordon(self, final_fcf: float) -> float:
        if self.wacc <= self.terminal_growth:
            return 0.0
        tv = final_fcf * (1 + self.terminal_growth) / (self.wacc - self.terminal_growth)
        return round(tv, 2)

    def terminal_value_exit_multiple(self, final_arr: float) -> float:
        return round(final_arr * self.terminal_exit_multiple, 2)

    # ------------------------------------------------------------------
    def discount_cash_flows(self, margin_schedule: list[dict],
                            terminal_value: float) -> dict:
        pv_fcfs = []
        total_pv_fcf = 0.0
        for entry in margin_schedule:
            yr = entry["year"]
            pv = entry["fcf"] / ((1 + self.wacc) ** yr)
            pv_fcfs.append({"year": yr, "fcf": entry["fcf"], "pv": round(pv, 2)})
            total_pv_fcf += pv

        n = len(margin_schedule)
        pv_terminal = terminal_value / ((1 + self.wacc) ** n)
        ev = total_pv_fcf + pv_terminal

        return {
            "enterprise_value": round(ev, 2),
            "pv_of_fcfs": round(total_pv_fcf, 2),
            "pv_of_terminal": round(pv_terminal, 2),
            "pct_terminal": round(pv_terminal / ev * 100, 1) if ev > 0 else 0,
            "yearly_detail": pv_fcfs,
        }

    # ------------------------------------------------------------------
    def sensitivity_matrix(self, growth_steps: int = 5,
                           discount_steps: int = 5) -> dict:
        """2D matrix: rows = terminal growth, cols = WACC."""
        growth_range = [self.terminal_growth + (i - growth_steps // 2) * 0.005
                        for i in range(growth_steps)]
        discount_range = [self.wacc + (i - discount_steps // 2) * 0.01
                          for i in range(discount_steps)]

        rev_forecast = self.build_revenue_forecast()
        schedule = self.build_margin_schedule(rev_forecast)
        final_fcf = schedule[-1]["fcf"] if schedule else 0

        rows = []
        for tg in growth_range:
            row = []
            for dr in discount_range:
                if dr <= tg:
                    row.append(None)
                    continue
                tv = final_fcf * (1 + tg) / (dr - tg)
                pv_fcf = sum(e["fcf"] / ((1 + dr) ** e["year"])
                             for e in schedule)
                pv_tv = tv / ((1 + dr) ** len(schedule))
                row.append(round(pv_fcf + pv_tv, 2))
            rows.append(row)

        return {
            "row_labels": [round(g, 4) for g in growth_range],
            "col_labels": [round(d, 4) for d in discount_range],
            "rows": rows,
            "param_a": "terminal_growth_rate",
            "param_b": "wacc",
        }

    # ------------------------------------------------------------------
    def compute_all(self) -> dict:
        rev_forecast = self.build_revenue_forecast()
        margin_schedule = self.build_margin_schedule(rev_forecast)

        final_fcf = margin_schedule[-1]["fcf"] if margin_schedule else 0
        final_arr = rev_forecast[-1]["ending_arr"] if rev_forecast else 0

        tv_gordon = self.terminal_value_gordon(final_fcf)
        tv_exit = self.terminal_value_exit_multiple(final_arr)

        dcf_gordon = self.discount_cash_flows(margin_schedule, tv_gordon)
        dcf_exit = self.discount_cash_flows(margin_schedule, tv_exit)

        sensitivity = self.sensitivity_matrix()

        return {
            "revenue_forecast": rev_forecast,
            "margin_schedule": margin_schedule,
            "terminal_value_gordon": tv_gordon,
            "terminal_value_exit_multiple": tv_exit,
            "ev_gordon": dcf_gordon,
            "ev_exit_multiple": dcf_exit,
            "wacc": self.wacc,
            "terminal_growth_rate": self.terminal_growth,
            "terminal_exit_multiple": self.terminal_exit_multiple,
            "forecast_years": self.forecast_years,
            "sensitivity": sensitivity,
        }
