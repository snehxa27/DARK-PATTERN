"""
model/train_model.py
Trains a TF-IDF + Logistic Regression classifier for dark pattern detection.
Run once:  python model/train_model.py
Saves: model/model.pkl  and  model/vectorizer.pkl
"""

import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

DATASET = [
    ("Hurry! Only a few hours left to grab this deal!", "Fake Urgency"),
    ("Act now before the offer expires tonight!", "Fake Urgency"),
    ("Limited time offer — don't miss out!", "Fake Urgency"),
    ("Time is running out. Order before midnight!", "Fake Urgency"),
    ("Last chance to buy at this price!", "Fake Urgency"),
    ("Today only — offer ends at 11:59 PM.", "Fake Urgency"),
    ("Selling fast! Get yours before it's gone.", "Fake Urgency"),
    ("This deal expires in 10 minutes. Act now!", "Fake Urgency"),
    ("Don't wait — prices go up tomorrow!", "Fake Urgency"),
    ("Only 1 left in stock. Order soon!", "Fake Scarcity"),
    ("Few items left — grab yours now.", "Fake Scarcity"),
    ("Almost sold out. Only 3 remaining!", "Fake Scarcity"),
    ("Limited stock available. Buy before it runs out.", "Fake Scarcity"),
    ("Nearly gone — only a few left!", "Fake Scarcity"),
    ("High demand: only 2 items left.", "Fake Scarcity"),
    ("Stock running low. Order immediately.", "Fake Scarcity"),
    ("Extra charge of Rs.99 added at checkout.", "Hidden Cost"),
    ("Shipping fee: Rs.149 applied to your order.", "Hidden Cost"),
    ("Added fee for express delivery included.", "Hidden Cost"),
    ("Convenience fee of Rs.49 will be charged.", "Hidden Cost"),
    ("Processing fee added automatically.", "Hidden Cost"),
    ("Service charge of 5% applies.", "Hidden Cost"),
    ("Surcharge for card payment: Rs.29.", "Hidden Cost"),
    ("Handling fee Rs.59 added to total.", "Hidden Cost"),
    ("Travel insurance auto-selected. Uncheck to remove.", "Preselection"),
    ("Newsletter subscription added automatically.", "Preselection"),
    ("Premium support pre-selected for your order.", "Preselection"),
    ("Donation to charity auto-selected at checkout.", "Preselection"),
    ("Extended warranty checked by default.", "Preselection"),
    ("Priority shipping already selected. Deselect if not needed.", "Preselection"),
    ("No thanks, I don't want to save money.", "Confirm Shaming"),
    ("I prefer to pay full price.", "Confirm Shaming"),
    ("No thanks, I hate getting free shipping.", "Confirm Shaming"),
    ("I don't want a better deal.", "Confirm Shaming"),
    ("Recommended plan highlighted for best value.", "Misdirection"),
    ("Most popular choice — selected for you.", "Misdirection"),
    ("Editor's choice automatically applied.", "Misdirection"),
    ("Top-rated option pre-loaded for convenience.", "Misdirection"),
    ("Thank you for shopping with us!", "none"),
    ("Your order has been placed successfully.", "none"),
    ("Please review your cart before checkout.", "none"),
    ("Enter your delivery address below.", "none"),
    ("Choose your preferred payment method.", "none"),
    ("We value your privacy. Read our policy.", "none"),
    ("Free returns within 30 days.", "none"),
    ("Your item will arrive in 3-5 business days.", "none"),
    ("Customer support is available 24/7.", "none"),
    ("Sign in to track your order.", "none"),
]

texts, labels = zip(*DATASET)

X_train, X_test, y_train, y_test = train_test_split(
    texts, labels, test_size=0.2, random_state=42
)

vectorizer = TfidfVectorizer(ngram_range=(1, 3), min_df=1, max_features=5000, sublinear_tf=True)
X_train_vec = vectorizer.fit_transform(X_train)
X_test_vec  = vectorizer.transform(X_test)

model = LogisticRegression(max_iter=1000, C=1.0, solver="lbfgs")
model.fit(X_train_vec, y_train)

y_pred = model.predict(X_test_vec)
print("\n=== Classification Report ===")
print(classification_report(y_test, y_pred, zero_division=0))

save_dir = os.path.dirname(os.path.abspath(__file__))
joblib.dump(model,      os.path.join(save_dir, "model.pkl"))
joblib.dump(vectorizer, os.path.join(save_dir, "vectorizer.pkl"))
print("\n[OK] model.pkl and vectorizer.pkl saved to:", save_dir)
