# 🕵️‍♂️ Dark Pattern Intelligence (Lumina)

**Lumina** is a premium, full-stack cybersecurity platform designed to detect and dissect **Dark Patterns**—deceptive user interface strategies used to manipulate users into making choices they didn't intend to.

![Project Status](https://img.shields.io/badge/Status-Active-success)
![Tech Stack](https://img.shields.io/badge/Stack-Flask%20%7C%20React%20%7C%20PostgreSQL-blue)

---

## 🌟 Key Features

- **Real-Time Analysis**: Paste any website text or marketing copy to get an instant "Deception Score."
- **Visual UX Fixer**: Automatically transforms "Toxic" deceptive components into clean, ethical designs.
- **Chrome Extension**: Forensic scanning of live websites directly from your browser.
- **ML + Rule-Based Engine**: Uses a hybrid approach (Natural Language Processing + Heuristics) to identify Scarcity, Urgency, Hidden Costs, and more.
- **Deep Insights**: Detailed reasoning for every flag, including "Why it matters" and "User impact."

---

## 🛠 Tech Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: PostgreSQL (SQLAlchemy ORM)
- **ML Libraries**: Scikit-learn, Joblib (TF-IDF Vectorization)
- **Utilities**: BeautifulSoup4 (Web Scraping), ReportLab (PDF Generation)

### Frontend
- **Framework**: React 18 (Vite + TypeScript)
- **UI Library**: Tailwind CSS + Shadcn/UI
- **Icons**: Lucide-React
- **State Management**: TanStack Query (React Query)

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL server

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Configuration:**
Create a `.env` file in the `backend` folder (or copy `.env.example`):
```env
DATABASE_URL=postgresql://username:password@localhost:5432/lumina_db
PORT=5001
```

**Run Server:**
```bash
python app.py
```

### 3. Frontend Setup
```bash
cd Fronted
npm install
```

**Configuration:**
Create a `.env` file in the `Fronted` folder:
```env
VITE_API_URL=http://localhost:5001
```

**Run App:**
```bash
npm run dev
```

### 4. Chrome Extension
1. Open Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `extension` folder from this project.

---

## 🛡 Security & Privacy
- This project uses **Environment Variables** to protect database credentials.
- Ensure your `.env` files are never committed to version control (already configured in `.gitignore`).

---

## 📸 Screenshots
*(You can add your own screenshots here to wow your viewers!)*

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.

---

**Developed with ❤️ for a more transparent web.**
