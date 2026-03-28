"""Revenue Multiple Valuation — comparable company analysis using EV/ARR."""

from __future__ import annotations

import statistics


class RevenueMultipleValuation:

    def __init__(self, target_metrics: dict, comparables: list[dict]):
        self.target = target_metrics
        self.comparables = [c for c in comparables if c.get("ev_arr_multiple")]

    # ------------------------------------------------------------------
    def filter_comparables(self, *, min_growth: float | None = None,
                           max_growth: float | None = None,
                           min_arr: float | None = None) -> list[dict]:
        filtered = list(self.comparables)
        if min_growth is not None:
            filtered = [c for c in filtered
                        if (c.get("growth_rate") or 0) >= min_growth]
        if max_growth is not None:
            filtered = [c for c in filtered
                        if (c.get("growth_rate") or 0) <= max_growth]
        if min_arr is not None:
            filtered = [c for c in filtered
                        if (c.get("arr") or 0) >= min_arr]
        self.comparables = filtered
        return filtered

    # ------------------------------------------------------------------
    def compute_adjustments(self) -> dict:
        if not self.comparables:
            return {"growth_adj": 0, "profitability_adj": 0,
                    "size_discount": 0, "net_adjustment": 0}

        median_growth = statistics.median(
            c.get("growth_rate", 0) for c in self.comparables)
        median_margin = statistics.median(
            c.get("fcf_margin", 0) or 0 for c in self.comparables)
        median_arr = statistics.median(
            c.get("arr", 0) or 0 for c in self.comparables)

        target_growth = self.target.get("growth_rate", 0)
        target_margin = self.target.get("fcf_margin", 0)
        target_arr = self.target.get("arr", 0)

        # Growth premium/discount: +/- 1% multiple per 5pp growth delta
        growth_delta = target_growth - median_growth
        growth_adj = growth_delta / 0.05 * 0.01

        # Profitability adjustment: +/- 0.5% per 5pp margin delta
        margin_delta = target_margin - median_margin
        profitability_adj = margin_delta / 0.05 * 0.005

        # Size discount: smaller companies trade at a discount
        size_discount = 0.0
        if median_arr > 0 and target_arr < median_arr:
            ratio = target_arr / median_arr
            if ratio < 0.01:
                size_discount = -0.30
            elif ratio < 0.05:
                size_discount = -0.20
            elif ratio < 0.10:
                size_discount = -0.15
            elif ratio < 0.25:
                size_discount = -0.10
            elif ratio < 0.50:
                size_discount = -0.05

        net = growth_adj + profitability_adj + size_discount
        return {
            "growth_adj": round(growth_adj, 4),
            "profitability_adj": round(profitability_adj, 4),
            "size_discount": round(size_discount, 4),
            "net_adjustment": round(net, 4),
        }

    # ------------------------------------------------------------------
    def implied_valuations(self) -> dict:
        if not self.comparables:
            return {"error": "No comparable companies provided"}

        multiples = [c["ev_arr_multiple"] for c in self.comparables]
        med = statistics.median(multiples)
        avg = statistics.mean(multiples)
        lo = min(multiples)
        hi = max(multiples)

        adj = self.compute_adjustments()
        adj_med = med * (1 + adj["net_adjustment"])
        adj_avg = avg * (1 + adj["net_adjustment"])

        arr = self.target.get("arr", 0)

        return {
            "raw_median_multiple": round(med, 2),
            "raw_mean_multiple": round(avg, 2),
            "raw_min_multiple": round(lo, 2),
            "raw_max_multiple": round(hi, 2),
            "adjusted_median_multiple": round(adj_med, 2),
            "adjusted_mean_multiple": round(adj_avg, 2),
            "adjustments": adj,
            "ev_low": round(arr * lo * (1 + adj["net_adjustment"]), 2),
            "ev_mid": round(arr * adj_med, 2),
            "ev_high": round(arr * hi * (1 + adj["net_adjustment"]), 2),
            "comparables_used": len(self.comparables),
            "comparable_details": [
                {
                    "name": c.get("name"),
                    "ticker": c.get("ticker"),
                    "ev_arr": c.get("ev_arr_multiple"),
                    "growth": c.get("growth_rate"),
                    "gross_margin": c.get("gross_margin"),
                    "rule_of_40": c.get("rule_of_40"),
                } for c in self.comparables
            ],
        }

    # ------------------------------------------------------------------
    def compute_all(self) -> dict:
        return self.implied_valuations()
