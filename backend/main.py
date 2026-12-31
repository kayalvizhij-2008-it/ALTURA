"""Optional FastAPI wrapper around the ALTURA rule engine.

Run locally:
    pip install -r backend/requirements.txt
    uvicorn backend.main:app --reload --port 8000

The front end does not need this service. It runs the same rules in the browser.
"""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .altura_engine import (
    BASELINE_BUDGET,
    DEFAULT_SUBS,
    budget_plan,
    evaluate_all,
    top_strategy,
)

app = FastAPI(title="ALTURA rule engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Scenario(BaseModel):
    budget: int = Field(default=BASELINE_BUDGET, ge=0, le=500_000)
    events: dict[str, bool] = Field(default_factory=dict)
    subs: dict[str, str] = Field(default_factory=lambda: dict(DEFAULT_SUBS))
    costOverrides: dict[str, float] = Field(default_factory=dict)
    austerity: bool = False


class PlanRequest(BaseModel):
    budget: int = Field(default=BASELINE_BUDGET, ge=0, le=500_000)
    essential: int = Field(ge=0)
    austerity: bool = False
    costOverrides: dict[str, float] = Field(default_factory=dict)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "engine": "deterministic-rules"}


@app.post("/evaluate")
def evaluate(scenario: Scenario) -> dict[str, Any]:
    evals = evaluate_all(scenario.budget, scenario.events, scenario.subs, scenario.costOverrides)
    top = top_strategy(evals)
    plan = budget_plan(scenario.budget, top["cost"] if top else 0, scenario.austerity, scenario.costOverrides)
    return {"evaluations": evals, "top": top, "plan": plan}


@app.post("/plan")
def plan_endpoint(request: PlanRequest) -> dict[str, Any]:
    return budget_plan(request.budget, request.essential, request.austerity, request.costOverrides)
