"""
services/detector.py
Signal-level rule-based detection for Lumina.
"""

from __future__ import annotations

import re


SIGNAL_RULES = [
    {
        "signal": "Uncertainty Injection",
        "pattern_category": "Misdirection",
        "phrases": [
            "may apply", "could lose", "might miss", "subject to change", "terms apply", 
            "conditions apply", "prices may vary", "depending on eligibility"
        ],
        "default_strength": "Weak",
        "dimension": "Uncertainty",
        "why": "Introduces uncertainty that can make the user less confident in evaluating the offer.",
    },
    {
        "signal": "Implied Consequences",
        "pattern_category": "Urgency",
        "phrases": [
            "don't miss out", "before it's gone", "before it is gone", "lose access", 
            "or miss", "or lose", "exclusive offer ends", "one-time opportunity"
        ],
        "default_strength": "Moderate",
        "dimension": "Risk Framing",
        "why": "Implies a negative outcome if the user does not act, increasing psychological pressure.",
    },
    {
        "signal": "Ambiguity / Vagueness",
        "pattern_category": "Misdirection",
        "phrases": [
            "starting at", "as low as", "for the first month", "limited offer", 
            "selected users", "additional charges may apply", "from ₹", "starting from",
            "from just", "introductory price", "standard rates apply after"
        ],
        "default_strength": "Weak",
        "dimension": "Ambiguity",
        "why": "Presents incomplete terms that may prevent a fully informed decision.",
    },
    {
        "signal": "Authority Framing",
        "pattern_category": "Social Pressure",
        "phrases": [
            "expert recommended", "trusted by professionals", "#1 choice", "award-winning", 
            "industry-leading", "officially certified", "doctor recommended"
        ],
        "default_strength": "Moderate",
        "dimension": "Social Influence",
        "why": "Suggests authority or superiority without necessarily providing proof in the copy.",
    },
    {
        "signal": "Social / Identity Pressure",
        "pattern_category": "Social Pressure",
        "phrases": [
            "join thousands", "smart users", "most people choose", "customers love this", 
            "best seller", "popular choice", "others are buying", "live demand",
            "people looking at this", "in high demand"
        ],
        "default_strength": "Moderate",
        "dimension": "Social Influence",
        "why": "Uses social proof or identity cues to steer the user toward conformity rather than independent judgment.",
    },
    {
        "signal": "Loss Aversion",
        "pattern_category": "Scarcity",
        "phrases": [
            "only 1 left", "only 2 left", "last chance", "don't miss out", 
            "limited stock", "running out", "almost gone", "final items"
        ],
        "default_strength": "Moderate",
        "dimension": "Risk Framing",
        "why": "Frames inaction as a loss, which can trigger fear of missing out.",
    },
    {
        "signal": "Urgency / Scarcity",
        "pattern_category": "Urgency",
        "phrases": [
            "hurry", "limited time", "today only", "ends tonight", "act now", 
            "selling fast", "expires soon", "fast-tracked", "instant access"
        ],
        "default_strength": "Strong",
        "dimension": "Pressure",
        "why": "Compresses decision time and nudges the user toward a faster response.",
    },
    {
        "signal": "Autonomy Manipulation",
        "pattern_category": "Forced Action",
        "phrases": [
            "sign up to continue", "create an account to continue", "must subscribe", 
            "card required", "auto-renew", "automatically renews", "cannot continue without", 
            "free trial converts", "default enrollment", "opt-out anytime"
        ],
        "default_strength": "Strong",
        "dimension": "Pressure",
        "why": "Limits free choice by adding forced commitment, default enrollment, or blocking friction.",
    },
    {
        "signal": "Confirmshaming",
        "pattern_category": "Confirmshaming",
        "phrases": [
            "no thanks I prefer paying more", "no thanks I don't want to save", 
            "I'll pay full price", "I'd rather pay more", "I don't like saving money",
            "No, I don't want a discount", "I prefer paying full price",
            "I am okay with missing out"
        ],
        "default_strength": "Strong",
        "dimension": "Pressure",
        "why": "Uses guilt or social embarrassment to manipulate the user into selecting a specific choice.",
    },
    {
        "signal": "Trick Questions",
        "pattern_category": "Misdirection",
        "phrases": [
            "uncheck if you don't want", "do not uncheck if you want", 
            "keep checked to opt-out", "only uncheck if"
        ],
        "default_strength": "Moderate",
        "dimension": "Ambiguity",
        "why": "Uses confusing wording in checkboxes or choices to trick the user into a specific option.",
    },
    {
        "signal": "Sneak into Basket",
        "pattern_category": "Hidden Cost",
        "phrases": [
            "added automatically", "protection plan included", "insurance pre-added",
            "small handling fee", "processing surcharge", "convenience charge"
        ],
        "default_strength": "Strong",
        "dimension": "Uncertainty",
        "why": "Adds extra items or fees to a purchase without the user's explicit action.",
    },
]

_PRICE_TEASER_PATTERNS = [
    re.compile(r"(?:only|just)\s*[₹$€£]?\s*\d+(?:\.\d{1,2})?\s*(?:for|/)\s*(?:the\s+)?first\s+(?:month|week|year)", re.IGNORECASE),
    re.compile(r"[₹$€£]\s*\d+(?:\.\d{1,2})?\s*(?:for|/)\s*(?:the\s+)?first\s+(?:month|week|year)", re.IGNORECASE),
]

_TRANSPARENCY_CUES = [
    "cancel anytime",
    "regular price",
    "billed monthly",
    "billed annually",
    "see full pricing",
    "see terms",
    "renewal price",
    "after that",
    "no hidden fees",
]

PATTERN_METADATA = {
    "Urgency": {
        "psychology": "time pressure and fear of missing out",
        "trust_impact": "It reduces deliberation and can push users into rushed decisions.",
    },
    "Scarcity": {
        "psychology": "scarcity bias and fear of missing out",
        "trust_impact": "It can make availability feel artificially constrained and less transparent.",
    },
    "Misdirection": {
        "psychology": "information asymmetry and cognitive overload",
        "trust_impact": "It weakens transparency by hiding important tradeoffs or costs.",
    },
    "Forced Action": {
        "psychology": "friction, commitment pressure, and default bias",
        "trust_impact": "It limits user autonomy and can create resentment after conversion.",
    },
    "Social Pressure": {
        "psychology": "social proof and conformity pressure",
        "trust_impact": "It can overstate consensus and shift decisions away from user intent.",
    },
}

_STRENGTH_ORDER = {"Weak": 1, "Moderate": 2, "Strong": 3}


def _calculate_strength(text: str, phrase: str, default_strength: str) -> str:
    strength = default_strength
    if text.count("!") >= 2 and strength != "Strong":
        strength = "Moderate" if strength == "Weak" else "Strong"

    if any(token in phrase.lower() for token in ["auto-renew", "must subscribe", "cannot continue", "only 1 left", "only 2 left"]):
        strength = "Strong"

    return strength


def _find_signal_matches(text: str, rule: dict) -> list[dict]:
    matches: list[dict] = []
    seen_phrases: set[str] = set()

    for phrase in rule["phrases"]:
        pattern = re.compile(rf"\b{re.escape(phrase)}\b", re.IGNORECASE)
        for found in pattern.finditer(text):
            matched_text = found.group(0)
            dedupe_key = f"{rule['signal']}::{matched_text.lower()}"
            if dedupe_key in seen_phrases:
                continue

            seen_phrases.add(dedupe_key)
            matches.append(
                {
                    "signal": rule["signal"],
                    "category": rule["pattern_category"],
                    "phrase": matched_text,
                    "strength": _calculate_strength(text, matched_text, rule["default_strength"]),
                    "dimension": rule["dimension"],
                    "why_it_matters": rule["why"],
                    "start": found.start(),
                    "end": found.end(),
                }
            )

    return matches


def detect_dark_patterns(text: str) -> dict:
    signal_matches: list[dict] = []
    for rule in SIGNAL_RULES:
        signal_matches.extend(_find_signal_matches(text, rule))

    lower_text = text.lower()
    teaser_spans: list[tuple[int, int]] = []
    for pattern in _PRICE_TEASER_PATTERNS:
        for found in pattern.finditer(text):
            span = (found.start(), found.end())
            if any(not (span[1] <= existing[0] or span[0] >= existing[1]) for existing in teaser_spans):
                continue
            teaser_spans.append(span)
            signal_matches.append(
                {
                    "signal": "Promotional Price Framing",
                    "category": "Misdirection",
                    "phrase": found.group(0),
                    "strength": "Moderate" if "after that" not in lower_text and "regular price" not in lower_text else "Weak",
                    "dimension": "Ambiguity",
                    "why_it_matters": "Highlights an introductory price without necessarily explaining what happens after the offer ends.",
                    "start": found.start(),
                    "end": found.end(),
                }
            )

    matches = sorted(signal_matches, key=lambda item: item["start"])
    patterns_detected = list(dict.fromkeys(match["category"] for match in matches))
    transparency_signals = [cue for cue in _TRANSPARENCY_CUES if cue in lower_text]

    return {
        "patterns_detected": patterns_detected,
        "matches": matches,
        "transparency_signals": transparency_signals,
    }


def build_recommendations(patterns_detected: list[str]) -> list[str]:
    recommendations: list[str] = []

    if "Urgency" in patterns_detected:
        recommendations.append("Replace urgency language with clear deadlines and truthful timing details.")
    if "Scarcity" in patterns_detected:
        recommendations.append("Show real inventory or availability information only when it is accurate and verifiable.")
    if "Misdirection" in patterns_detected:
        recommendations.append("State all important terms, prices, and conditions in plain language near the claim itself.")
    if "Forced Action" in patterns_detected:
        recommendations.append("Remove unnecessary forced sign-up, card gates, or auto-renew defaults from the primary flow.")
    if "Social Pressure" in patterns_detected:
        recommendations.append("Use social proof only when it is specific, current, and supported by evidence rather than identity pressure.")

    if not recommendations:
        recommendations.append("Keep the wording transparent, specific, and easy to evaluate without emotional pressure.")

    return recommendations


def strongest_signal_strength(matches: list[dict]) -> str:
    if not matches:
        return "Weak"
    strongest = max(matches, key=lambda item: _STRENGTH_ORDER[item["strength"]])
    return strongest["strength"]
