"""ALTURA deterministic rule engine (Python port of src/lib/engine.ts).

AI reads. Rules decide. Every result is reproducible and explainable.
No third-party packages are needed for this module.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

BASELINE_BUDGET = 180_000
TIGHT_LIMIT = 0.88

STRATEGIES: list[dict[str, Any]] = [
    {"id": "S1", "short": "Repair premises", "baseCost": 240_000, "days": 21, "coverage": 100, "risk": 0.55, "requires": [], "group": None},
    {"id": "S2", "short": "Temporary location", "baseCost": 117_000, "days": 7, "coverage": 75, "risk": 0.35, "requires": ["temp_location", "transport", "utilities"], "group": "S2"},
    {"id": "S3", "short": "Online + delivery", "baseCost": 46_000, "days": 3, "coverage": 40, "risk": 0.40, "requires": ["supplier_alt", "transport"], "group": "S3"},
    {"id": "S4", "short": "Partner restaurant", "baseCost": 42_000, "days": 2, "coverage": 55, "risk": 0.45, "requires": ["partner", "transport"], "group": None},
]

ALTERNATIVES: dict[str, dict[str, Any]] = {
    "rent_oven": {"group": "S2", "cost": 18_000, "requires": [], "provides": "equipment_rental"},
    "borrow_oven": {"group": "S2", "cost": 6_000, "requires": ["partner"], "provides": "equipment_borrow"},
    "shared_kitchen": {"group": "S3", "cost": 22_000, "requires": [], "provides": "shared_kitchen"},
    "outsource_prep": {"group": "S3", "cost": 30_000, "requires": ["supplier_alt"], "provides": "outsourced_prep"},
}

DEFAULT_SUBS = {"S2": "rent_oven", "S3": "shared_kitchen"}
EVENT_KEYS = ["partnerDown", "supplierDown", "tempLocationDown", "transportDown", "equipmentFail"]

NON_ESSENTIAL = [
    {"key": "relaunch", "label": "Relaunch marketing", "amount": 15_000},
    {"key": "branding", "label": "Menu & brand refresh", "amount": 8_000},
    {"key": "overtime", "label": "Staff overtime", "amount": 6_000},
    {"key": "loyalty", "label": "Loyalty discounts", "amount": 5_000},
]

PROVIDED = {"equipment_rental", "equipment_borrow", "shared_kitchen", "outsourced_prep"}


def _clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return min(high, max(low, value))


def _available(events: dict[str, bool]) -> set[str]:
    avail = {"partner", "supplier_alt", "temp_location", "transport", "utilities", "shared_kitchen", "outsourced_prep", "equipment_borrow"}
    if events.get("partnerDown"):
        avail.discard("partner")
    if events.get("supplierDown"):
        avail.discard("supplier_alt")
    if events.get("tempLocationDown"):
        avail.discard("temp_location")
    if events.get("transportDown"):
        avail.discard("transport")
    if not events.get("equipmentFail"):
        avail.add("equipment_rental")
    return avail


def alt_cost(alt_id: str, overrides: dict[str, float] | None = None) -> int:
    overrides = overrides or {}
    value = overrides.get(alt_id)
    if isinstance(value, (int, float)) and value >= 0:
        return int(round(value))
    return int(ALTERNATIVES[alt_id]["cost"])


def evaluate_all(budget: int, events: dict[str, bool] | None = None, subs: dict[str, str] | None = None, overrides: dict[str, float] | None = None) -> list[dict[str, Any]]:
    """Return one evaluation per strategy, with status, score and rank."""
    events = events or {}
    subs = {**DEFAULT_SUBS, **(subs or {})}
    avail = _available(events)
    results: list[dict[str, Any]] = []

    for strategy in STRATEGIES:
        alt_id = subs.get(strategy["group"]) if strategy["group"] else None
        if alt_id not in ALTERNATIVES:
            alt_id = None
        alt = ALTERNATIVES.get(alt_id) if alt_id else None
        cost = strategy["baseCost"] + (alt_cost(alt_id, overrides) if alt else 0)
        needs = list(strategy["requires"])
        if alt:
            needs += [alt["provides"], *alt["requires"]]
        missing = sorted({n for n in needs if n not in avail and n not in PROVIDED or (alt and n in alt["requires"] and n not in avail)})
        shortfall = max(0, cost - budget)

        reasons: list[str] = []
        for key in missing:
            reasons.append(f"Resource unavailable: {key}")
        if shortfall > 0:
            reasons.append(f"Budget shortfall of Rs {shortfall:,}")

        if missing or shortfall > 0:
            status = "infeasible"
        elif cost > budget * TIGHT_LIMIT:
            status = "tight"
        else:
            status = "feasible"

        if status != "infeasible":
            reasons.insert(0, "All required resources are available")
            if status == "tight":
                reasons.append("Uses more than 88% of available funds — very little reserve left")
            else:
                reasons.append("Fits the recovery budget with a reserve left")

        headroom = _clamp(1 - cost / max(budget, 1))
        speed = _clamp(1 - min(strategy["days"], 30) / 30)
        score = round(100 * (0.45 * strategy["coverage"] / 100 + 0.25 * speed + 0.2 * headroom + 0.1 * (1 - strategy["risk"])))

        results.append({
            "id": strategy["id"],
            "short": strategy["short"],
            "alt": alt_id,
            "cost": cost,
            "days": strategy["days"],
            "coverage": strategy["coverage"],
            "status": status,
            "missing": missing,
            "shortfall": shortfall,
            "reasons": reasons,
            "score": score,
            "rank": None,
        })

    feasible = [r for r in results if r["status"] != "infeasible"]
    feasible.sort(key=lambda r: (0 if r["status"] == "feasible" else 1, -r["score"]))
    for index, item in enumerate(feasible, start=1):
        item["rank"] = index
    return results


def top_strategy(evals: list[dict[str, Any]]) -> dict[str, Any] | None:
    ranked = sorted((e for e in evals if e["rank"] is not None), key=lambda e: e["rank"])
    return ranked[0] if ranked else None


def budget_plan(budget: int, essential: int, austerity: bool = False, overrides: dict[str, float] | None = None) -> dict[str, Any]:
    overrides = overrides or {}
    items = []
    for item in NON_ESSENTIAL:
        base = overrides.get(item["key"], item["amount"])
        if not isinstance(base, (int, float)) or base < 0:
            base = item["amount"]
        amount = round(base * 0.4) if austerity else int(base)
        items.append({**item, "amount": amount})
    non_essential = sum(i["amount"] for i in items)
    total = essential + non_essential
    return {
        "essential": essential,
        "nonEssential": non_essential,
        "nonEssentialItems": items,
        "total": total,
        "remaining": budget - total,
        "overBudget": total > budget,
    }


def _self_test() -> None:
    evals = evaluate_all(BASELINE_BUDGET)
    assert len(evals) == 4
    s1 = next(e for e in evals if e["id"] == "S1")
    assert s1["status"] == "infeasible", s1
    s2 = next(e for e in evals if e["id"] == "S2")
    assert s2["cost"] == 135_000, s2
    s3 = next(e for e in evals if e["id"] == "S3")
    assert s3["cost"] == 68_000, s3
    top = top_strategy(evals)
    assert top is not None and top["rank"] == 1
    assert next(e for e in evaluate_all(BASELINE_BUDGET, {"partnerDown": True}) if e["id"] == "S4")["status"] == "infeasible"
    assert next(e for e in evaluate_all(BASELINE_BUDGET, {}, {"S2": "borrow_oven"}) if e["id"] == "S2")["cost"] == 123_000
    assert alt_cost("rent_oven", {"rent_oven": 25_000}) == 25_000
    plan = budget_plan(BASELINE_BUDGET, 68_000, False)
    assert plan["nonEssential"] == 34_000 and plan["remaining"] == 78_000
    assert budget_plan(BASELINE_BUDGET, 68_000, True)["nonEssential"] < plan["nonEssential"]
    print("altura_engine self-test passed:", [(e["id"], e["status"], e["cost"], e["score"], e["rank"]) for e in evals])


if __name__ == "__main__":
    _self_test()
