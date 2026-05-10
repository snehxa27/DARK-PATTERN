"""
services/analysis.py
Shared Lumina analysis pipeline.
"""

from __future__ import annotations

from models import Scan
from services.detector import build_recommendations, detect_dark_patterns
from services.explainer import build_llm_prompt, generate_explanation, generate_honest_rewrite, generate_reasoning
from services.highlighter import extract_highlighted_phrases, generate_highlighted_text
from services.scorer import (
    calculate_ai_confidence,
    calculate_breakdown,
    calculate_deception_score,
    calculate_ethics_score,
    calculate_risk_level,
    classify_intent,
    classify_user_impact,
)


def _build_detected_signals(matches: list[dict]) -> list[dict]:
    return [
        {
            "signal": match["signal"],
            "strength": match["strength"],
            "phrase": match["phrase"],
            "why_it_matters": match["why_it_matters"],
        }
        for match in matches
    ]


def build_analysis_report(text: str) -> dict:
    detection_result = detect_dark_patterns(text)
    matches = detection_result["matches"]
    patterns_detected = detection_result["patterns_detected"]
    transparency_signals = detection_result.get("transparency_signals", [])

    deception_score = calculate_deception_score(matches, transparency_signals)
    ethics_score = calculate_ethics_score(deception_score)
    risk_level = calculate_risk_level(deception_score)
    breakdown = calculate_breakdown(matches)
    user_impact = classify_user_impact(breakdown, deception_score)
    intent = classify_intent(deception_score)
    ai_confidence = calculate_ai_confidence(matches)
    highlighted_phrases = extract_highlighted_phrases(matches)
    recommendations = build_recommendations(patterns_detected)

    return {
        "text": text,
        "patterns_detected": patterns_detected,
        "detected_signals": _build_detected_signals(matches),
        "transparency_signals": transparency_signals,
        "deception_score": deception_score,
        "ethics_score": ethics_score,
        "risk_level": risk_level,
        "breakdown": breakdown,
        "user_impact": user_impact,
        "intent": intent,
        "ai_confidence": ai_confidence,
        "explanation": generate_explanation(matches, deception_score, intent, user_impact),
        "reasoning": generate_reasoning(matches, deception_score, risk_level),
        "highlighted_phrases": highlighted_phrases,
        "recommendations": recommendations,
        "highlighted_text": generate_highlighted_text(text, matches),
        "honest_rewrite": generate_honest_rewrite(text, matches),
        "llm_prompt": build_llm_prompt(text),
    }


def build_scan_response(scan: Scan) -> dict:
    report = build_analysis_report(scan.text)
    report["id"] = scan.id
    report["created_at"] = scan.created_at.isoformat()
    return report
