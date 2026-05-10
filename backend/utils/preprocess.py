"""
utils/preprocess.py
-------------------
Text cleaning utilities for the Dark Pattern Intelligence backend.
"""

import re


def preprocess(text: str) -> str:
    """
    Clean and normalize raw input text.
    - Strip leading/trailing whitespace
    - Collapse multiple spaces
    - Lowercase
    """
    if not text:
        return ""
    text = text.strip()
    text = re.sub(r"\s+", " ", text)
    text = text.lower()
    return text
