# 🤖 AI PDF Chatbot — React + FastAPI + Docker

An advanced **Retrieval-Augmented Generation (RAG)** chatbot that allows users to upload PDF documents and ask natural language questions. The application combines a **React (Vite)** frontend with a **FastAPI** backend and uses **FAISS vector search** with **Google Gemini**, **OpenAI**, or **Ollama** for intelligent document-based question answering.

Unlike the original Streamlit implementation, this version follows a modern **client-server architecture**, making the UI highly customizable, responsive, scalable, and production-ready.

---

# 🚀 Features

- 📄 Upload one or multiple PDF documents
- 🤖 AI-powered Question Answering using Retrieval-Augmented Generation (RAG)
- 🔍 Semantic Search using FAISS Vector Database
- 📑 Source Citation (Document + Page Number)
- 🖼️ Live PDF Page Preview
- 🔎 Keyword Search inside PDFs
- 💬 Chat History
- 📋 Copy Responses
- 📤 Export Chat
- 🌙 Light / Dark Theme
- 📱 Fully Responsive React UI
- 🎯 Suggested Questions
- ⚡ FastAPI REST API
- 🐳 Docker Support
- 🔑 Multiple LLM Providers
  - Google Gemini
  - OpenAI
  - Ollama

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- Context API
- CSS3
- JavaScript (ES6)

## Backend

- FastAPI
- LangChain
- HuggingFace Embeddings
- FAISS
- PyMuPDF
- Python

## AI

- Google Gemini
- OpenAI
- Ollama

## Deployment

- Docker
- Docker Compose

---

# 🏗 Architecture

```text
                React Frontend
               (Vite + Context)
                      │
                      │ REST API
                      ▼
               FastAPI Backend
                      │
      ┌───────────────┼────────────────┐
      │               │                │
      ▼               ▼                ▼
 PDF Loader      Embedding Model     LLM
(PyMuPDF)     (SentenceTransformer) Gemini/OpenAI/Ollama
      │
      ▼
Text Chunking
      │
      ▼
FAISS Vector Store
      │
      ▼
Retrieval-Augmented Generation (RAG)
      │
      ▼
Generated Answer + Source Citation
```

---

# 📁 Project Structure

```text
ai-pdf-chatbot-react/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── session_store.py
│   │   └── utils/
│   │       ├── chatbot.py
│   │       ├── embeddings.py
│   │       ├── pdf_loader.py
│   │       ├── text_splitter.py
│   │       └── vector_store.py
│   │
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
│
├── docker-compose.yml
├── README.md
└── LICENSE
```

---

# ⚙ Installation

## 1️⃣ Clone Repository

```bash
git clone <repository-url>
cd ai-pdf-chatbot-react
```

---

# 🖥 Backend Setup

```bash
cd backend

python -m venv venv
```

### Activate Virtual Environment

**macOS/Linux**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Create Environment File

```bash
cp .env.example .env
```

### Start Backend

```bash
uvicorn app.main:app --reload
```

Backend API

```
http://localhost:8000
```

Swagger Documentation

```
http://localhost:8000/docs
```

---

# 💻 Frontend Setup

Open another terminal.

```bash
cd frontend

npm install
```

Create Environment File

```bash
cp .env.example .env
```

Start React Application

```bash
npm run dev
```

Frontend

```
http://localhost:5173
```

---

# 🐳 Docker Deployment

## Build Containers

```bash
docker compose build
```

## Start Containers

```bash
docker compose up
```

## Run in Background

```bash
docker compose up -d
```

## Stop Containers

```bash
docker compose down
```

---

# 🔑 Environment Variables

## Backend (.env)

```env
GOOGLE_API_KEY=your_api_key_here

OPENAI_API_KEY=your_api_key_here

ALLOWED_ORIGINS=http://localhost:5173
```

---

## Frontend (.env)

```env
VITE_API_URL=http://localhost:8000
```

---

# 🧠 RAG Pipeline

```text
Upload PDF
      │
      ▼
Extract Text
      │
      ▼
Chunk Text
      │
      ▼
Generate Embeddings
      │
      ▼
Store in FAISS
      │
      ▼
User Question
      │
      ▼
Similarity Search
      │
      ▼
Retrieve Relevant Chunks
      │
      ▼
Generate AI Response
      │
      ▼
Return Answer + Source Citations
```

---

# ✨ Key Features

## 📄 PDF Processing

- Multi-PDF Upload
- Drag & Drop Support
- PDF Preview
- Page Rendering
- Keyword Search

---

## 🤖 Artificial Intelligence

- Retrieval-Augmented Generation (RAG)
- Multiple LLM Providers
- HuggingFace Embeddings
- FAISS Semantic Search
- Context-Aware Responses

---

## 🎨 User Experience

- Responsive Design
- Mobile Friendly
- Light & Dark Theme
- Loading Animations
- Chat Export
- Copy Response
- Suggested Questions

---

# 📦 Major Dependencies

## Backend

- FastAPI
- LangChain
- FAISS
- Sentence Transformers
- PyMuPDF
- Google Generative AI
- Python Dotenv

## Frontend

- React
- Vite
- Context API
- CSS3

---

# 🔮 Future Improvements

- User Authentication
- Database Integration
- Persistent Chat History
- Cloud Storage
- Streaming Responses
- Voice Input
- OCR Progress Tracking
- Real-time Upload Progress
- Multi-user Support
- Production Docker Deployment
- Kubernetes Deployment

---

Example:

```
docs/
├── home.png
├── upload.png
├── chat.png
└── preview.png
```

---

# 👨‍💻 Author

**Muhammad Asjid Butt**

Software Engineering Student  
COMSATS University Islamabad, Sahiwal Campus

- GitHub: https://github.com/AsjidButt053
- LinkedIn: https://www.linkedin.com/in/muhammad-asjid-butt/

---

# 📄 License

This project is developed for educational and learning purposes. Feel free to use, modify, and extend it for personal or academic projects.
