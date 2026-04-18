# 📚 Ergosphere Document Intelligence Platform

**Ergosphere** is a Full-Stack, Privacy-First Document Intelligence Platform designed for structural RAG (Retrieval-Augmented Generation). Operating with 100% local execution, it empowers users to scrape, analyze, summarize, and intelligently query their book catalogs without ever exposing sensitive data to external APIs.

---

## ✨ Core Features

- **Local LLM Integration:** True privacy-first architecture using **LM Studio** and **Meta-Llama-3.1 (8B)** to process data entirely locally, ensuring zero data leakage.
- **Intelligent Extraction:** Automatically generates structured, JSON-based Executive Summaries and Algorithmic Recommendations ("If you like X, you'll like Y"). Features a robust, self-healing "Regenerate" capability for data robustness.
- **Deep Query RAG:** An interactive, conversational chat interface backed by `sentence-transformers` (all-MiniLM-L6-v2) and **ChromaDB** vector search for high-fidelity semantic retrieval.
- **Source Citations:** Trust but verify—the system strictly cites exact book sources for every AI-generated RAG answer, eliminating hallucinations.
- **Premium UI:** Built with **React** and **Tailwind CSS**, featuring advanced aesthetics such as hover physics, shimmer loading states, and a typewriter chat effect to deliver an exceptional user experience.

---

## 🏗️ System Architecture

- **Backend:** Python / Django REST Framework
- **Database (Relational):** MySQL (Stores document metadata, summaries, and recommendations)
- **Database (Vector):** ChromaDB (Stores chunked document embeddings for semantic search)
- **AI/LLM Engine:** Local LM Studio (serving an OpenAI-compatible API) with SentenceTransformers
- **Frontend:** React.js bootstrapped with Vite, styled with Tailwind CSS

---

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed on your system:
- **Node.js** (v18+ recommended)
- **Python** (3.10+)
- **MySQL Server**
- **LM Studio:** Must be installed with the **Meta-Llama-3.1-8B-Instruct-GGUF** model loaded.

---

## 🚀 Step-by-Step Setup Guide

### Step 1: LM Studio Setup
1. Open up **LM Studio**.
2. Download and load the **Meta-Llama-3.1-8B-Instruct-GGUF** model.
3. Start the Local Inference Server on **Port 1234** (default configuration). Ensure it is running before proceeding.

### Step 2: Backend Setup
Open a terminal and set up the Django environment:

```bash
# Form the project root, create a virtual environment
python -m venv venv

# Activate the virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

# Install required backend dependencies
pip install -r requirements.txt

# Configure your MySQL Database in the Django settings, then run setup:
python manage.py makemigrations
python manage.py migrate

# Start the Django backend server
python manage.py runserver
```

### Step 3: Frontend Setup
Open a *new* terminal window and set up the React app:

```bash
# Navigate to the frontend directory
cd frontend

# Install the necessary dependencies
npm install

# Start the Vite development frontend server
npm run dev
```

---

## 🔌 API Reference

- **`GET /api/books/`**
  Retrieves a listing of all processed books and documents available in the MySQL catalog.

- **`POST /api/books/process/`**
  Triggers the intelligent extraction pipeline. Generates chunked embeddings, structured Executive Summaries, and Algorithmic Recommendations using the local LLM.
  - *Payload Examples:* `{"book_id": "123"}`

- **`POST /api/query/`**
  The primary Deep Query RAG interface. Accepts natural language questions, performs vector similarity search via ChromaDB, and returns an LLM-synthesized answer featuring strict source citations.
  - *Payload Examples:* `{"question": "What is the overarching theme of these mystery novels?"}`

---

## 📸 Showcase

> *Screenshots demonstrating the Premium UI, interactive chat, and intelligent extraction.*

1. **Dashboard Overview**
   ![Dashboard](assets/dashboard.png)

2. **Executive Summaries & Recommendations**
   ![Book Detail](assets/detail.png)

3. **Deep Query RAG Chatbot**
   ![Q&A Interface](assets/chat.png)
