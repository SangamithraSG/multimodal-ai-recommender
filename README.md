# 🧠 AI-Powered Multi-Modal E-Commerce Recommendation Engine

> **A research-grade final-year AI project** demonstrating intelligent product recommendations using visual similarity, semantic understanding, session modeling, and reinforcement learning — all fused into one adaptive system with full explainability.

![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.136-green?logo=fastapi)
![PyTorch](https://img.shields.io/badge/PyTorch-2.11-red?logo=pytorch)

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [How the Models Work](#how-the-models-work)
- [How to Run Locally](#how-to-run-locally)
- [API Endpoints](#api-endpoints)
- [Folder Structure](#folder-structure)

---

## 🎯 Project Overview

This project implements a **multi-modal intelligent recommendation system** for e-commerce that goes beyond traditional collaborative filtering. It combines:

1. **Image-based recommendations** — visual similarity via CNN embeddings
2. **Semantic text recommendations** — meaning-aware product matching
3. **Session-based modeling** — sequential behavior prediction
4. **Reinforcement learning policy** — adaptive weight optimization
5. **Explainable AI** — transparent reasoning for every recommendation
6. **Real-time adaptation** — dynamic updates as users browse

The system demonstrates how modern AI techniques can be fused into a hybrid recommendation engine with clear academic and practical value.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🖼️ **Visual Similarity** | ResNet-18 CNN extracts image features, FAISS finds nearest neighbors |
| 📝 **Semantic Search** | Sentence-BERT (all-MiniLM-L6-v2) embeds product text for meaning-based matching |
| 🔄 **Session Modeling** | GRU-based sequence model tracks browsing patterns |
| 🎰 **RL Policy** | Thompson Sampling contextual bandit adapts fusion weights in real-time |
| 💡 **Explainability** | Every recommendation shows which signal dominated and why |
| 📊 **Analytics Dashboard** | Precision@K, NDCG@K, Coverage, Diversity, cold-start analysis via Recharts |
| 🎨 **Premium UI** | Dark glassmorphic design, Framer Motion animations, responsive layout |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Landing  │  │ Product      │  │ Analytics         │  │
│  │ Page     │  │ Details      │  │ Dashboard         │  │
│  └──────────┘  └──────────────┘  └───────────────────┘  │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP / JSON
┌─────────────────────▼───────────────────────────────────┐
│                   FastAPI Backend                         │
│  ┌────────────────────────────────────────────────────┐  │
│  │              Hybrid Recommendation Engine           │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐           │  │
│  │  │ Image    │ │ Text     │ │ Session  │           │  │
│  │  │ Engine   │ │ Engine   │ │ Engine   │           │  │
│  │  │ (FAISS)  │ │ (FAISS)  │ │ (GRU)    │           │  │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘           │  │
│  │       └─────────────┼───────────┘                   │  │
│  │              ┌──────▼──────┐                         │  │
│  │              │  RL Bandit  │ (Thompson Sampling)     │  │
│  │              │  Fusion     │                         │  │
│  │              └──────┬──────┘                         │  │
│  │              ┌──────▼──────┐                         │  │
│  │              │ Explainer   │                         │  │
│  │              └─────────────┘                         │  │
│  └────────────────────────────────────────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐                      │
│  │ SQLite DB    │  │ FAISS Index  │                      │
│  │ (Products,   │  │ (Image +     │                      │
│  │  Sessions)   │  │  Text Vecs)  │                      │
│  └──────────────┘  └──────────────┘                      │
└──────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite** — fast SPA framework
- **Tailwind CSS** — utility-first styling
- **shadcn/ui** — accessible component primitives
- **Framer Motion** — smooth animations
- **Lucide Icons** — modern iconography
- **Recharts** — analytics visualizations

### Backend
- **Python 3.11** + **FastAPI** — async API framework
- **Pydantic** — request/response validation
- **Uvicorn** — ASGI server

### AI / ML
- **PyTorch** — deep learning framework
- **torchvision (ResNet-18)** — CNN image feature extraction
- **sentence-transformers (all-MiniLM-L6-v2)** — semantic text embeddings
- **FAISS** — vector similarity search
- **scikit-learn** — baseline evaluation metrics
- **Thompson Sampling** — contextual bandit RL policy

### Data / Storage
- **SQLite** — local relational database
- **JSON** — seed product dataset

---

## 🧪 How the Models Work

### 1. Image Recommendation Engine
- Each product generates a 512-dim feature vector using a **ResNet-18** CNN backbone (pretrained on ImageNet)
- Vectors are L2-normalized and indexed in **FAISS (IndexFlatL2)**
- Given a product, we query the FAISS index to find K-nearest neighbors by visual similarity
- Products in the same category naturally cluster due to shared visual patterns

### 2. Semantic Text Engine
- Product titles, descriptions, categories, and features are concatenated into a rich text payload
- **Sentence-BERT (all-MiniLM-L6-v2)** encodes this into a 384-dim embedding
- These embeddings capture semantic meaning — "comfortable ergonomic office chair" is close to "adjustable desk seat with lumbar support"
- FAISS enables sub-millisecond retrieval

### 3. Session-Based Model
- A **GRU** (Gated Recurrent Unit) network is designed to process sequences of product interactions
- The model takes a sequence of viewed product IDs and predicts the next likely item category
- In demo mode, a heuristic approximation matches session categories to boost relevant products

### 4. Reinforcement Learning Policy
- A **Thompson Sampling contextual bandit** maintains Beta distributions over 3 arms: Image, Text, Session
- Each arm represents the weight given to that recommendation signal in the hybrid fusion
- When a user clicks or adds to cart, the corresponding arm receives a positive reward
- Over time, the policy learns which signal produces the best engagement for the current session

### 5. Hybrid Fusion
```
final_score = (w_image × image_similarity) + (w_text × text_similarity) + (w_session × session_score)
```
Where `w_image`, `w_text`, `w_session` are dynamically sampled from the RL bandit each request.

### 6. Explainability
- For each recommended product, the system identifies the **dominant contributing signal**
- It generates a natural language explanation (e.g., "Because it visually matches the item you are browsing")
- The frontend displays per-item explanations and an aggregated weight breakdown panel

---

## 🚀 How to Run Locally

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm

### Step 1: Clone and Setup Backend

```bash
cd multimodal_ai_proj

# Create and activate virtual environment
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install fastapi uvicorn pydantic torch torchvision scikit-learn faiss-cpu sentence-transformers pandas numpy sqlalchemy httpx Pillow
```

### Step 2: Generate Data and Build Indices

```bash
cd backend
python generate_data.py        # Creates mock product dataset
python build_indices.py        # Builds FAISS vector indices (~1-2 min)
```

### Step 3: Start Backend Server

```bash
cd backend
python main.py
# API runs at http://localhost:8000
```

### Step 4: Setup and Start Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

### Step 5: Open Browser
Navigate to `http://localhost:5173` — browse products, click items, and watch the AI adapt in real-time!

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | List all products |
| `GET` | `/product/{id}` | Get product details |
| `POST` | `/recommend/hybrid` | Get hybrid AI recommendations |
| `POST` | `/session/event` | Log a user interaction event |
| `GET` | `/analytics` | Get RL weights and model comparison metrics |

---

## 📂 Folder Structure

```
multimodal_ai_proj/
├── backend/
│   ├── main.py                 # FastAPI application entry point
│   ├── database.py             # SQLite data access layer
│   ├── schemas.py              # Pydantic models
│   ├── models_engine.py        # AI model definitions (ResNet, SBERT, GRU, Bandit)
│   ├── recommender.py          # Hybrid recommendation engine
│   ├── build_indices.py        # FAISS index builder script
│   ├── generate_data.py        # Mock dataset generator
│   ├── data/
│   │   ├── products.json       # Product catalog
│   │   └── database.sqlite     # SQLite database
│   └── models/
│       └── saved/
│           ├── image_faiss.index
│           ├── text_faiss.index
│           └── id_map.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main application shell
│   │   ├── main.jsx            # Entry point
│   │   ├── index.css           # Global styles + design tokens
│   │   ├── components/
│   │   │   ├── ProductCard.jsx
│   │   │   ├── RecommendationCarousel.jsx
│   │   │   └── ui/             # shadcn/ui primitives
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── ProductDetailsPage.jsx
│   │   │   └── AnalyticsDashboard.jsx
│   │   └── lib/
│   │       └── utils.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── venv/
└── README.md
```

---

## 📄 License

This project is developed as a final-year academic project.

---

*Built with ❤️ using PyTorch, FastAPI, React, and modern AI techniques.*
