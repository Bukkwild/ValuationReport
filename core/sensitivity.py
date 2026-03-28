"""Shared sensitivity analysis helpers."""

from __future__ import annotations

from typing import Callable


def build_sensitivity_matrix(
    calc_fn: Callable[[float, float], float | None],
    param_a_values: list[float],
    param_b_values: list[float],
    param_a_name: str = "param_a",
    param_b_name: str = "param_b",
) -> dict:
    """Generic 2D sensitivity table generator.

    calc_fn(a, b) -> enterprise value or None if invalid.
    """
    rows = []
    for a in param_a_values:
        row = []
        for b in param_b_values:
            result = calc_fn(a, b)
            row.append(round(result, 2) if result is not None else None)
        rows.append(row)

    return {
        "row_labels": [round(a, 4) for a in param_a_values],
        "col_labels": [round(b, 4) for b in param_b_values],
        "rows": rows,
        "param_a": param_a_name,
        "param_b": param_b_name,
    }
