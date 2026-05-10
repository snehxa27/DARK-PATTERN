"""
services/explainer.py
Narrative explanation helpers for Lumina.
"""

from __future__ import annotations


def build_llm_prompt(text: str) -> str:
    return (
        "You are Lumina, an advanced AI forensic system for detecting hidden psychological manipulation. "
        "Analyze the text using signal detection, strength analysis, balanced scoring, user impact, "
        "intent classification, confidence estimation, and honest rewrite.\n\n"
        f"Text to analyze: {text}"
    )


def generate_explanation(matches: list[dict], deception_score: int, intent: str, user_impact: dict) -> str:
    if not matches:
        return (
            "The text reads as mostly informational or lightly promotional. No clear rule-based signals of "
            "coercion, hidden pressure, or autonomy reduction were detected, so the overall deception score remains low."
        )

    leading_signals = ", ".join(f"{match['signal']} ({match['strength']})" for match in matches[:3])
    return (
        f"Lumina detected the following leading signals: {leading_signals}. "
        f"These cues contribute to a deception score of {deception_score}/100 and an overall intent classification of {intent}. "
        f"The strongest concern is the way the wording may shape user judgment through subtle pressure rather than neutral clarity. "
        f"For an average user, this likely produces {user_impact['pressure'].lower()} pressure, "
        f"{user_impact['confusion'].lower()} confusion, and {user_impact['trust'].lower()} perceived trust."
    )


def generate_reasoning(matches: list[dict], deception_score: int, risk_level: str) -> str:
    if not matches:
        return (
            f"The score remains {deception_score}/100 with a {risk_level} risk classification because the text "
            "does not show meaningful stacked pressure signals. Any persuasive elements appear limited and do not clearly "
            "reduce autonomy or informed decision-making."
        )

    weak_count = sum(1 for match in matches if match["strength"] == "Weak")
    moderate_count = sum(1 for match in matches if match["strength"] == "Moderate")
    strong_count = sum(1 for match in matches if match["strength"] == "Strong")

    return (
        f"The final score of {deception_score}/100 reflects {weak_count} weak, {moderate_count} moderate, and {strong_count} strong signal(s). "
        "Lumina weighs the strength and likely behavioral impact of each cue rather than assuming every detected phrase is equally deceptive. "
        f"That keeps the overall classification at {risk_level} unless the text shows clear stacked coercion, hidden consequences, or forced commitment."
    )


def generate_honest_rewrite(text: str, matches: list[dict]) -> str:
    if not matches:
        return text

    rewritten = text
    prioritized_replacements = [
        ("join thousands of smart users today", "Many customers use this service"),
        ("join thousands of smart users", "Many customers use this service"),
        ("join thousands", "Many customers use this service"),
        ("smart users", "customers"),
        ("limited time", "available until the listed end date"),
        ("hurry", "please review the details"),
        ("act now", "continue if this option fits your needs"),
        ("sign up to continue", "you can create an account if you want to continue"),
        ("card required", "payment details are required only if you choose the paid plan"),
        ("auto-renew", "renews automatically unless canceled"),
        ("only 1 left", "current availability is limited"),
        ("only 2 left", "current availability is limited"),
    ]

    lower_rewritten = rewritten.lower()
    for old, new in prioritized_replacements:
        if old in lower_rewritten:
            start = lower_rewritten.find(old)
            rewritten = rewritten[:start] + new + rewritten[start + len(old):]
            lower_rewritten = rewritten.lower()

    if "for the first month" in lower_rewritten and "after that" not in lower_rewritten:
        rewritten = f"{rewritten} After the introductory period, the regular price should be stated clearly."

    return rewritten
