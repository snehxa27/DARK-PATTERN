"""
services/rewrite_engine.py
Transparent rewrite utilities for Lumina.
"""

from __future__ import annotations

from services.detector import detect_dark_patterns
from services.explainer import generate_honest_rewrite


def _escape_cell(value: str) -> str:
    return value.replace("|", "\\|").replace("\n", " ").strip()


def _build_change_summary(original_text: str, honest_version: str, matches: list[dict]) -> str:
    if original_text == honest_version:
        return "No rewrite needed because the text was already reasonably clear and non-manipulative."

    signal_names = []
    for match in matches:
        signal = match["signal"]
        if signal not in signal_names:
            signal_names.append(signal)

    if signal_names:
        joined = ", ".join(signal_names[:3])
        return f"Removed or softened manipulation cues tied to {joined.lower()} and improved clarity."

    return "Improved clarity and removed vague or potentially pressuring wording."


def build_rewrite_result(text: str) -> dict:
    detection_result = detect_dark_patterns(text)
    matches = detection_result["matches"]
    honest_version = generate_honest_rewrite(text, matches)
    change_summary = _build_change_summary(text, honest_version, matches)

    table_markdown = (
        "| Original Text | Honest Version | Change Summary |\n"
        "|---------------|----------------|----------------|\n"
        f'| "{_escape_cell(text)}" | "{_escape_cell(honest_version)}" | "{_escape_cell(change_summary)}" |'
    )

    return {
        "original_text": text,
        "honest_version": honest_version,
        "change_summary": change_summary,
        "table_markdown": table_markdown,
    }
