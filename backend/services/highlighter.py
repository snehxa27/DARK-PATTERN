"""
services/highlighter.py
Helpers for extracting and rendering flagged phrases.
"""

from __future__ import annotations

import html


_CATEGORY_CLASS = {
    "Urgency": "high-risk",
    "Scarcity": "high-risk",
    "Misdirection": "medium-risk",
    "Forced Action": "high-risk",
    "Social Pressure": "medium-risk",
}


def extract_highlighted_phrases(matches: list[dict]) -> list[str]:
    return list(dict.fromkeys(match["phrase"] for match in matches))


def generate_highlighted_text(text: str, matches: list[dict]) -> str:
    """
    Return safe HTML with flagged phrases wrapped in span tags.
    """
    if not matches:
        return html.escape(text)

    parts: list[str] = []
    last_index = 0

    for match in sorted(matches, key=lambda item: item["start"]):
        start = match["start"]
        end = match["end"]
        css_class = _CATEGORY_CLASS.get(match["category"], "medium-risk")

        if start < last_index:
            continue

        parts.append(html.escape(text[last_index:start]))
        parts.append(
            f"<span class=\"{css_class}\">{html.escape(text[start:end])}</span>"
        )
        last_index = end

    parts.append(html.escape(text[last_index:]))
    return "".join(parts)

