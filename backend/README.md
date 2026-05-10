# Dark Pattern Intelligence — Backend

A hybrid rule-based + ML Flask backend that analyses text for dark UX patterns.

---

## Project Structure

```
backend/
├── app.py                  ← Flask entry point
├── requirements.txt
├── model/
│   ├── train_model.py      ← Train & save ML model
│   ├── model.pkl           ← Saved Logistic Regression (generated)
│   └── vectorizer.pkl      ← Saved TF-IDF vectorizer (generated)
├── routes/
│   └── analyze.py          ← POST /analyze blueprint
├── services/
│   ├── detector.py         ← Rule-based + ML detection
│   ├── scorer.py           ← Ethics score & risk level
│   ├── explainer.py        ← Pattern → explanation mapping
│   └── highlighter.py      ← HTML span wrapping
└── utils/
    └── preprocess.py       ← Text cleaning
```

---

## Quick Start

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Train the ML model (run once)
```bash
python model/train_model.py
```
This creates `model/model.pkl` and `model/vectorizer.pkl`.

### 3. Start the server
```bash
python app.py
```
Server runs at **http://localhost:5000**

---

## API

### POST `/analyze`

**Request:**
```json
{ "text": "Only 1 left! Hurry! Add insurance Rs.99 extra charge" }
```

**Response:**
```json
{
  "patterns": [
    { "type": "Fake Urgency",   "confidence": 0.85, "matched_text": "hurry" },
    { "type": "Fake Scarcity",  "confidence": 0.85, "matched_text": "only 1 left" },
    { "type": "Hidden Cost",    "confidence": 0.85, "matched_text": "extra charge" }
  ],
  "highlighted_text": "<span class=\"high-risk\">Only 1 left</span>! <span class=\"high-risk\">Hurry</span>!...",
  "ethics_score": 20,
  "risk_level": "High",
  "explanation": "This content creates artificial time pressure... Additional charges are concealed..."
}
```

### GET `/health`
Returns `{"status": "ok", "service": "Dark Pattern Intelligence"}`

---

## Detection Patterns

| Pattern          | Keywords (examples)                        | Score deduction |
|------------------|--------------------------------------------|-----------------|
| Fake Urgency     | hurry, act now, limited time               | −25             |
| Fake Scarcity    | only 1 left, few items left                | −25             |
| Hidden Cost      | extra charge, shipping fee, surcharge      | −30             |
| Preselection     | auto-selected, added automatically         | −20             |
| Confirm Shaming  | no thanks I don't want to save             | −20             |
| Misdirection     | recommended, most popular                  | −15             |

## Risk Levels

| Score  | Risk Level |
|--------|------------|
| 0–40   | High       |
| 41–70  | Medium     |
| 71–100 | Low        |

---

## CORS

CORS is enabled for `http://localhost:3000` (React dev server).
To add more origins, edit `create_app()` in `app.py`.
