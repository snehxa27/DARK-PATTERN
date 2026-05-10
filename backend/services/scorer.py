"""
services/scorer.py
Signal-aware scoring utilities for Lumina.
"""

from __future__ import annotations


_STRENGTH_SCORES = {"Weak": 10, "Moderate": 22, "Strong": 45}
_TRANSPARENCY_BONUS = {
    "cancel anytime": 4,
    "regular price": 6,
    "billed monthly": 4,
    "billed annually": 4,
    "see full pricing": 3,
    "see terms": 2,
    "renewal price": 6,
    "after that": 4,
    "no hidden fees": 6,
}


def calculate_deception_score(matches: list[dict], transparency_signals: list[str] | None = None) -> int:
    if not matches:
        transparency_bonus = sum(_TRANSPARENCY_BONUS.get(signal, 0) for signal in set(transparency_signals or []))
        return max(0, 5 - min(transparency_bonus, 5))

    # Base score from pattern strengths
    score = sum(_STRENGTH_SCORES.get(match["strength"], 0) for match in matches)
    
    # Synergistic penalty for multiple patterns
    strong_count = sum(1 for match in matches if match["strength"] == "Strong")
    moderate_count = sum(1 for match in matches if match["strength"] == "Moderate")

    if strong_count >= 2:
        score += 20
    elif moderate_count >= 2:
        score += 10

    # Pattern diversity bonus
    categories = set(match["category"] for match in matches)
    if len(categories) >= 3:
        score += 15

    transparency_bonus = sum(_TRANSPARENCY_BONUS.get(signal, 0) for signal in set(transparency_signals or []))
    # Transparency can only reduce the score up to a point; it can't mask dark patterns entirely
    score -= min(transparency_bonus, 12)

    return max(0, min(100, score))


def calculate_ethics_score(deception_score: int) -> float:
    return round(max(0.0, min(1.0, 1 - (deception_score / 100))), 2)


def calculate_risk_level(deception_score: int) -> str:
    if deception_score <= 15:
        return "Low"
    if deception_score <= 40:
        return "Medium"
    return "High"


def calculate_breakdown(matches: list[dict]) -> dict:
    breakdown = {
        "Uncertainty": 0,
        "Pressure": 0,
        "Ambiguity": 0,
        "Social Influence": 0,
        "Risk Framing": 0,
    }
    contributions = {"Weak": 12, "Moderate": 24, "Strong": 38}

    for match in matches:
        dimension = match["dimension"]
        breakdown[dimension] = min(100, breakdown[dimension] + contributions[match["strength"]])

    return breakdown


def classify_user_impact(breakdown: dict, deception_score: int) -> dict:
    confusion_score = max(breakdown["Ambiguity"], breakdown["Uncertainty"])
    pressure_score = max(breakdown["Pressure"], breakdown["Risk Framing"], breakdown["Social Influence"])

    return {
        "confusion": _level_from_score(confusion_score),
        "pressure": _level_from_score(pressure_score),
        "trust": _trust_level_from_score(deception_score),
    }


def classify_intent(deception_score: int) -> str:
    if deception_score <= 15:
        return "Neutral"
    if deception_score <= 35:
        return "Ethical Persuasion"
    if deception_score <= 60:
        return "Soft Manipulation"
    return "Dark Pattern"


def calculate_ai_confidence(matches: list[dict]) -> int:
    if not matches:
        return 62

    concrete_evidence = min(len(matches) * 12, 28)
    strength_bonus = sum({"Weak": 4, "Moderate": 8, "Strong": 12}[match["strength"]] for match in matches[:4])
    return max(55, min(96, 48 + concrete_evidence + strength_bonus))


def _level_from_score(score: int) -> str:
    if score <= 25:
        return "Low"
    if score <= 55:
        return "Medium"
    return "High"


def _trust_level_from_score(deception_score: int) -> str:
    if deception_score <= 30:
        return "High"
    if deception_score <= 60:
        return "Medium"
    return "Low"
