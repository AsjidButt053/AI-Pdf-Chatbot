# 🤖 AI PDF Chatbot — React + FastAPI + Docker

An advanced **Retrieval-Augmented Generation (RAG)** chatbot that allows users to upload PDF documents and ask natural-language questions about their contents.

The application combines a **React + Vite frontend** with a **FastAPI backend**, **HuggingFace embeddings**, **FAISS vector search**, and multiple Large Language Model (LLM) providers.

The chatbot supports:

- **Google Gemini**
- **OpenAI GPT**
- **Ollama with Qwen 2.5 0.5B**

The complete application is containerized using **Docker Compose** with separate frontend, backend, and Ollama services.

---

## 📌 Project Overview

The **AI PDF Chatbot** is an intelligent document question-answering system designed to help users quickly understand information contained in PDF documents.

Instead of manually searching through lengthy documents, users can upload one or multiple PDFs and ask questions in natural language. The system retrieves the most relevant sections from the uploaded documents and provides them as context to the selected Large Language Model.

The project uses **Retrieval-Augmented Generation (RAG)** to improve the relevance of answers by grounding responses in the uploaded documents.

The system supports both cloud-based and locally hosted LLMs, giving users flexibility in model selection.

---

# 🚀 Key Features

## 📄 PDF Processing

- Upload one or multiple PDF documents
- Drag-and-drop PDF upload
- PDF text extraction using PyMuPDF
- OCR support for scanned PDFs using Tesseract
- Multiple PDF indexing
- Configurable chunk size
- Configurable chunk overlap
- Configurable number of retrieved chunks
- PDF page preview
- Keyword search inside PDFs
- Source and page metadata preservation

## 🧠 RAG & AI

- Retrieval-Augmented Generation (RAG)
- Semantic document search
- HuggingFace embeddings
- FAISS vector database
- Context-aware question answering
- Source and page citations
- Conversation history
- Suggested questions
- Quick AI actions
- Document-grounded responses

## 🤖 Multiple LLM Providers

### Google Gemini

Cloud-based LLM integration using Google's Gemini API.

### OpenAI GPT

Cloud-based LLM integration using the OpenAI API.

### Ollama

Local LLM inference through an Ollama Docker container.

### Local Model

```text
qwen2.5:0.5b

🎨 User Experience
Modern React interface
Responsive design
Mobile-friendly layout
Light and dark themes
Interactive sidebar
LLM provider selection
Model configuration
Embedding configuration
OCR configuration
Indexed document display
Chat history
Copy responses
Export chat
PDF preview
Search inside PDFs
Loading states
Suggested questions
🐳 Docker
Dockerized React frontend
Dockerized FastAPI backend
Ollama Docker container
Docker Compose orchestration
Persistent Ollama model volume
Reproducible development environment
🛠 Technology Stack
Frontend
React.js
Vite
JavaScript (ES6)
Context API
CSS3
Lucide React
Backend
Python
FastAPI
LangChain
FAISS
Sentence Transformers
HuggingFace
PyMuPDF
Tesseract OCR
Pydantic
LLM Providers
Google Gemini
OpenAI
Ollama
Qwen 2.5 0.5B
DevOps & Tools
Docker
Docker Compose
Git
GitHub
Jupyter Notebook
Google Colab
🏗 System Architecture
                         ┌──────────────────────┐
                         │    React Frontend    │
                         │        Vite          │
                         └──────────┬───────────┘
                                    │
                              REST / JSON
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   FastAPI Backend    │
                         │                      │
                         │ Session Management   │
                         │ PDF Processing       │
                         │ RAG Pipeline         │
                         │ REST APIs            │
                         └──────────┬───────────┘
                                    │
                      ┌─────────────┼─────────────┐
                      │             │             │
                      ▼             ▼             ▼
                PDF Processing   Embeddings    LLM Layer
                      │             │             │
                      ▼             ▼        ┌────┼────┐
                 PyMuPDF/OCR    HuggingFace   │    │    │
                      │             │       Gemini OpenAI Ollama
                      │             ▼                    │
                      │           FAISS                 Qwen
                      │             │
                      └─────────────┤
                                    ▼
                           Retrieved Context
                                    │
                                    ▼
                             Generated Answer
                                    │
                                    ▼
                             Source + Page Info
🧠 RAG Workflow

The system follows this Retrieval-Augmented Generation workflow:

User Uploads PDF
       │
       ▼
Extract PDF Text
       │
       ├── Digital PDF → PyMuPDF
       │
       └── Scanned PDF → Tesseract OCR
       │
       ▼
Split Text into Chunks
       │
       ▼
Generate Embeddings
       │
       ▼
Store Embeddings in FAISS
       │
       ▼
User Asks Question
       │
       ▼
Semantic Similarity Search
       │
       ▼
Retrieve Relevant Chunks
       │
       ▼
Build Prompt with Retrieved Context
       │
       ▼
Selected LLM
   ┌───┼────────┐
   ▼   ▼        ▼
Gemini OpenAI Ollama
               │
               ▼
          Qwen 2.5 0.5B
       │
       ▼
Generate Answer
       │
       ▼
Return Answer + Sources
📁 Project Structure
AI-Pdf-Chatbot/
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
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
│
├── docker-compose.yml
├── README.md
├── Report.docx
└── .gitignore
⚙ Installation
1. Clone Repository
git clone <repository-url>
cd AI-Pdf-Chatbot
🖥 Backend Setup
cd backend

Create a virtual environment:

python -m venv venv
macOS / Linux
source venv/bin/activate
Windows
venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Create the environment file:

cp .env.example .env

Start the FastAPI backend:

uvicorn app.main:app --host 0.0.0.0 --port 8000

Backend:

http://localhost:8000

Swagger API documentation:

http://localhost:8000/docs
💻 Frontend Setup

Open another terminal:

cd frontend

Install dependencies:

npm install

Create the environment file:

cp .env.example .env

Set:

VITE_API_URL=http://localhost:8080

Start the React application:

npm run dev

Frontend:

http://localhost:5173
🐳 Docker Setup

The recommended way to run the complete project is Docker Compose.

Build Containers
docker compose build
Start Containers
docker compose up
Start in Background
docker compose up -d
Check Container Status
docker compose ps

Expected containers:

pdf-frontend
pdf-backend
pdf-ollama
Stop Containers
docker compose down
🤖 Ollama Setup

The project uses Ollama as a locally hosted LLM service.

The current local model is:

qwen2.5:0.5b

Check installed models:

docker exec -it pdf-ollama ollama list

Download the model if it is not already installed:

docker exec -it pdf-ollama ollama pull qwen2.5:0.5b

Test the model:

docker exec -it pdf-ollama ollama run qwen2.5:0.5b

The FastAPI backend communicates with the Ollama Docker service using:

http://ollama:11434

The browser communicates with the FastAPI backend through:

http://localhost:8080
🔑 Environment Variables
Backend .env

Create:

backend/.env

Example:

LLM_PROVIDER=ollama

GOOGLE_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-2.0-flash

OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini

OLLAMA_BASE_URL=http://ollama:11434
OLLAMA_MODEL=qwen2.5:0.5b

ALLOWED_ORIGINS=http://localhost:5173
Security

Never commit your actual .env file or API keys to GitHub.

Use:

backend/.env.example

for sharing the environment variable structure.

🌐 Frontend Environment Variables

Create:

frontend/.env

Example:

VITE_API_URL=http://localhost:8080
🔌 API Endpoints
Method	Endpoint	Description
POST	/api/session	Create a new session
POST	/api/upload	Upload and process PDF documents
POST	/api/chat	Ask a question
POST	/api/search	Search inside uploaded PDFs
POST	/api/reset	Reset the current session
GET	/api/preview	Preview a PDF page
GET	/docs	FastAPI Swagger documentation
📄 PDF Processing

The PDF processing pipeline includes:

PDF upload
Text extraction
OCR for scanned PDFs
Text cleaning
Text chunking
Metadata preservation
Embedding generation
FAISS indexing

The system preserves document and page information so relevant sources can be displayed with generated answers.

🧩 System Modules
Frontend Module

Responsible for:

User interface
PDF upload
Chat interface
LLM selection
Theme management
Document list
Chat history
Search
PDF preview
Quick actions
Backend Module

Responsible for:

REST API
Session management
PDF processing
RAG pipeline
LLM configuration
Search
PDF preview
PDF Processing Module

Responsible for:

PDF reading
Text extraction
OCR
Text chunking
Metadata handling
Embedding Module

Responsible for:

Loading embedding models
Converting document chunks into vectors
FAISS Vector Store

Responsible for:

Storing embeddings
Similarity search
Retrieving relevant document chunks
LLM Module

Responsible for:

Google Gemini
OpenAI
Ollama
Prompt generation
Answer generation
🖼 User Interface

The application includes:

Main Chat Interface
Chat messages
PDF upload
Quick actions
Source references
Sidebar
LLM provider selection
Model name
API key configuration
Embedding settings
OCR settings
Chunk size
Chunk overlap
Top-K retrieval
Indexed documents
Chat history
PDF Preview

Users can open relevant PDF pages from source references.

Search

Users can search for keywords inside uploaded PDF documents.

Themes
Light Mode
Dark Mode
📸 Screenshots

If screenshots are added to the repository, the recommended structure is:

docs/
├── home.png
├── sidebar.png
├── upload.png
├── chat.png
├── sources.png
└── pdf-preview.png

Then include them using:

![Main Interface](docs/home.png)

![Sidebar and LLM Settings](docs/sidebar.png)

![PDF Upload](docs/upload.png)

![Chat Response](docs/chat.png)

![PDF Preview](docs/pdf-preview.png)
🧪 Testing

The application was tested for:

Session creation
PDF upload
PDF text extraction
OCR
Text chunking
Embedding generation
FAISS indexing
Similarity retrieval
RAG question answering
Source/page references
Chat history
PDF search
PDF preview
Gemini
OpenAI
Ollama
Docker containers
LLM Testing
Provider	Model	Status
Google Gemini	Gemini model	✅ Tested
OpenAI	GPT model	✅ Integrated and tested
Ollama	Qwen 2.5 0.5B	✅ Successfully tested

OpenAI usage requires an account with available API credits/quota.

📊 Results

The final system successfully demonstrates:

PDF document question answering
Retrieval-Augmented Generation
Semantic search using FAISS
HuggingFace embeddings
OCR support
Multiple PDF processing
Source/page citations
Chat history
PDF search
PDF preview
Quick actions
Multiple LLM providers
Local LLM inference with Ollama
Dockerized frontend and backend
Dockerized Ollama service

The complete application was successfully tested using Docker Compose with:

pdf-frontend
pdf-backend
pdf-ollama
🛠 Challenges & Solutions
Challenge 1 — Ollama Connection

The backend initially experienced connection issues when using the LangChain Ollama integration.

Solution
Verified Docker networking
Verified Ollama service
Verified the installed model
Tested the official Ollama Python client
Replaced the problematic ChatOllama generation path
Connected FastAPI directly to the official Ollama client
Successfully generated local responses
Challenge 2 — Frontend Dependency

The frontend initially failed because lucide-react was not available inside the Docker environment.

Solution
Installed lucide-react
Updated frontend dependencies
Rebuilt the frontend Docker image
Verified the package inside the container
Challenge 3 — OpenAI API Quota

The OpenAI API returned an insufficient-quota error during development.

Solution
Kept OpenAI integration available
Used Gemini for cloud-based testing
Added Ollama as a local LLM alternative
Challenge 4 — Session Handling

The backend uses session-based in-memory state. Restarting the backend clears active sessions.

Solution
Added session creation
Recreated sessions when required
Maintained session-specific document and chat state
⚠️ Current Limitations
Sessions are currently stored in memory.
Restarting the backend clears active sessions.
FAISS indexes are session-based.
Large PDFs may require additional processing time.
OCR processing can be slower for scanned documents.
Ollama response speed depends on CPU and memory resources.
Local small models may provide lower-quality responses than larger cloud models.
Cloud LLMs require valid API keys and available quotas.
The project is currently intended primarily for local and educational use.
Cloud deployment has not yet been implemented.
🔮 Future Improvements
User authentication
Persistent chat history
Persistent document storage
Cloud object storage
Persistent vector database
Streaming LLM responses
Real-time PDF processing progress
Improved OCR progress tracking
Voice input
Multi-user support
Larger local LLM models
Additional LLM providers
Mobile application / PWA
Cloud deployment
Kubernetes deployment
Production monitoring and logging
📄 Project Report

The complete project report is included in the repository:

Report.docx

The report contains:

Introduction
Problem Statement
Objectives
Scope
Technology Stack
System Architecture
Methodology
System Modules
UI Screenshots
UML Diagrams
Results
Testing
Challenges and Solutions
Future Approach
Conclusion
📚 UML & System Design

The project report includes:

Use Case Diagram
Class Diagram
Sequence Diagram
Activity Diagram
Component Diagram
Deployment Diagram

The UML diagrams are included directly inside Report.docx, so separate UML files are not required in this repository.

📦 Project Requirements

The project requires:

Python 3.11
Node.js and npm
Docker
Docker Compose
Internet connection for Gemini and OpenAI
Ollama for local LLM inference
🔒 Security Notes
Never commit .env files.
Never commit API keys.
Never expose API keys in frontend source code.
Keep cloud API credentials only on the backend.
Use .env.example for configuration templates.
Use OLLAMA_BASE_URL=http://ollama:11434 for backend-to-Ollama Docker communication.
Rotate API keys immediately if they are accidentally exposed.
👨‍💻 Author

Muhammad Asjid Butt

AI / Machine Learning Intern

Zynvex Solutions

GitHub: https://github.com/AsjidButt053
LinkedIn: https://www.linkedin.com/in/muhammad-asjid-butt/
📄 License

This project was developed for educational and internship purposes.

You are free to use, modify, and extend the project for personal or academic use.
🎨 User Experience
Modern React interface
Responsive design
Mobile-friendly layout
Light and dark themes
Interactive sidebar
LLM provider selection
Model configuration
Embedding configuration
OCR configuration
Indexed document display
Chat history
Copy responses
Export chat
PDF preview
Search inside PDFs
Loading states
Suggested questions
🐳 Docker
Dockerized React frontend
Dockerized FastAPI backend
Ollama Docker container
Docker Compose orchestration
Persistent Ollama model volume
Reproducible development environment
🛠 Technology Stack
Frontend
React.js
Vite
JavaScript (ES6)
Context API
CSS3
Lucide React
Backend
Python
FastAPI
LangChain
FAISS
Sentence Transformers
HuggingFace
PyMuPDF
Tesseract OCR
Pydantic
LLM Providers
Google Gemini
OpenAI
Ollama
Qwen 2.5 0.5B
DevOps & Tools
Docker
Docker Compose
Git
GitHub
Jupyter Notebook
Google Colab
🏗 System Architecture
                         ┌──────────────────────┐
                         │    React Frontend    │
                         │        Vite          │
                         └──────────┬───────────┘
                                    │
                              REST / JSON
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   FastAPI Backend    │
                         │                      │
                         │ Session Management   │
                         │ PDF Processing       │
                         │ RAG Pipeline         │
                         │ REST APIs            │
                         └──────────┬───────────┘
                                    │
                      ┌─────────────┼─────────────┐
                      │             │             │
                      ▼             ▼             ▼
                PDF Processing   Embeddings    LLM Layer
                      │             │             │
                      ▼             ▼        ┌────┼────┐
                 PyMuPDF/OCR    HuggingFace   │    │    │
                      │             │       Gemini OpenAI Ollama
                      │             ▼                    │
                      │           FAISS                 Qwen
                      │             │
                      └─────────────┤
                                    ▼
                           Retrieved Context
                                    │
                                    ▼
                             Generated Answer
                                    │
                                    ▼
                             Source + Page Info
🧠 RAG Workflow

The system follows this Retrieval-Augmented Generation workflow:

User Uploads PDF
       │
       ▼
Extract PDF Text
       │
       ├── Digital PDF → PyMuPDF
       │
       └── Scanned PDF → Tesseract OCR
       │
       ▼
Split Text into Chunks
       │
       ▼
Generate Embeddings
       │
       ▼
Store Embeddings in FAISS
       │
       ▼
User Asks Question
       │
       ▼
Semantic Similarity Search
       │
       ▼
Retrieve Relevant Chunks
       │
       ▼
Build Prompt with Retrieved Context
       │
       ▼
Selected LLM
   ┌───┼────────┐
   ▼   ▼        ▼
Gemini OpenAI Ollama
               │
               ▼
          Qwen 2.5 0.5B
       │
       ▼
Generate Answer
       │
       ▼
Return Answer + Sources
📁 Project Structure
AI-Pdf-Chatbot/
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
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env.example
│
├── docker-compose.yml
├── README.md
├── Report.docx
└── .gitignore
⚙ Installation
1. Clone Repository
git clone <repository-url>
cd AI-Pdf-Chatbot
🖥 Backend Setup
cd backend

Create a virtual environment:

python -m venv venv
macOS / Linux
source venv/bin/activate
Windows
venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Create the environment file:

cp .env.example .env

Start the FastAPI backend:

uvicorn app.main:app --host 0.0.0.0 --port 8000

Backend:

http://localhost:8000

Swagger API documentation:

http://localhost:8000/docs
💻 Frontend Setup

Open another terminal:

cd frontend

Install dependencies:

npm install

Create the environment file:

cp .env.example .env

Set:

VITE_API_URL=http://localhost:8080

Start the React application:

npm run dev

Frontend:

http://localhost:5173
🐳 Docker Setup

The recommended way to run the complete project is Docker Compose.

Build Containers
docker compose build
Start Containers
docker compose up
Start in Background
docker compose up -d
Check Container Status
docker compose ps

Expected containers:

pdf-frontend
pdf-backend
pdf-ollama
Stop Containers
docker compose down
🤖 Ollama Setup

The project uses Ollama as a locally hosted LLM service.

The current local model is:

qwen2.5:0.5b

Check installed models:

docker exec -it pdf-ollama ollama list

Download the model if it is not already installed:

docker exec -it pdf-ollama ollama pull qwen2.5:0.5b

Test the model:

docker exec -it pdf-ollama ollama run qwen2.5:0.5b

The FastAPI backend communicates with the Ollama Docker service using:

http://ollama:11434

The browser communicates with the FastAPI backend through:

http://localhost:8080
🔑 Environment Variables
Backend .env

Create:

backend/.env

Example:

LLM_PROVIDER=ollama

GOOGLE_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-2.0-flash

OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini

OLLAMA_BASE_URL=http://ollama:11434
OLLAMA_MODEL=qwen2.5:0.5b

ALLOWED_ORIGINS=http://localhost:5173
Security

Never commit your actual .env file or API keys to GitHub.

Use:

backend/.env.example

for sharing the environment variable structure.

🌐 Frontend Environment Variables

Create:

frontend/.env

Example:

VITE_API_URL=http://localhost:8080
🔌 API Endpoints
Method	Endpoint	Description
POST	/api/session	Create a new session
POST	/api/upload	Upload and process PDF documents
POST	/api/chat	Ask a question
POST	/api/search	Search inside uploaded PDFs
POST	/api/reset	Reset the current session
GET	/api/preview	Preview a PDF page
GET	/docs	FastAPI Swagger documentation
📄 PDF Processing

The PDF processing pipeline includes:

PDF upload
Text extraction
OCR for scanned PDFs
Text cleaning
Text chunking
Metadata preservation
Embedding generation
FAISS indexing

The system preserves document and page information so relevant sources can be displayed with generated answers.

🧩 System Modules
Frontend Module

Responsible for:

User interface
PDF upload
Chat interface
LLM selection
Theme management
Document list
Chat history
Search
PDF preview
Quick actions
Backend Module

Responsible for:

REST API
Session management
PDF processing
RAG pipeline
LLM configuration
Search
PDF preview
PDF Processing Module

Responsible for:

PDF reading
Text extraction
OCR
Text chunking
Metadata handling
Embedding Module

Responsible for:

Loading embedding models
Converting document chunks into vectors
FAISS Vector Store

Responsible for:

Storing embeddings
Similarity search
Retrieving relevant document chunks
LLM Module

Responsible for:

Google Gemini
OpenAI
Ollama
Prompt generation
Answer generation
🖼 User Interface

The application includes:

Main Chat Interface
Chat messages
PDF upload
Quick actions
Source references
Sidebar
LLM provider selection
Model name
API key configuration
Embedding settings
OCR settings
Chunk size
Chunk overlap
Top-K retrieval
Indexed documents
Chat history
PDF Preview

Users can open relevant PDF pages from source references.

Search

Users can search for keywords inside uploaded PDF documents.

Themes
Light Mode
Dark Mode
📸 Screenshots

If screenshots are added to the repository, the recommended structure is:

docs/
├── home.png
├── sidebar.png
├── upload.png
├── chat.png
├── sources.png
└── pdf-preview.png

Then include them using:

![Main Interface](docs/home.png)

![Sidebar and LLM Settings](docs/sidebar.png)

![PDF Upload](docs/upload.png)

![Chat Response](docs/chat.png)

![PDF Preview](docs/pdf-preview.png)
🧪 Testing

The application was tested for:

Session creation
PDF upload
PDF text extraction
OCR
Text chunking
Embedding generation
FAISS indexing
Similarity retrieval
RAG question answering
Source/page references
Chat history
PDF search
PDF preview
Gemini
OpenAI
Ollama
Docker containers
LLM Testing
Provider	Model	Status
Google Gemini	Gemini model	✅ Tested
OpenAI	GPT model	✅ Integrated and tested
Ollama	Qwen 2.5 0.5B	✅ Successfully tested

OpenAI usage requires an account with available API credits/quota.

📊 Results

The final system successfully demonstrates:

PDF document question answering
Retrieval-Augmented Generation
Semantic search using FAISS
HuggingFace embeddings
OCR support
Multiple PDF processing
Source/page citations
Chat history
PDF search
PDF preview
Quick actions
Multiple LLM providers
Local LLM inference with Ollama
Dockerized frontend and backend
Dockerized Ollama service

The complete application was successfully tested using Docker Compose with:

pdf-frontend
pdf-backend
pdf-ollama
🛠 Challenges & Solutions
Challenge 1 — Ollama Connection

The backend initially experienced connection issues when using the LangChain Ollama integration.

Solution
Verified Docker networking
Verified Ollama service
Verified the installed model
Tested the official Ollama Python client
Replaced the problematic ChatOllama generation path
Connected FastAPI directly to the official Ollama client
Successfully generated local responses
Challenge 2 — Frontend Dependency

The frontend initially failed because lucide-react was not available inside the Docker environment.

Solution
Installed lucide-react
Updated frontend dependencies
Rebuilt the frontend Docker image
Verified the package inside the container
Challenge 3 — OpenAI API Quota

The OpenAI API returned an insufficient-quota error during development.

Solution
Kept OpenAI integration available
Used Gemini for cloud-based testing
Added Ollama as a local LLM alternative
Challenge 4 — Session Handling

The backend uses session-based in-memory state. Restarting the backend clears active sessions.

Solution
Added session creation
Recreated sessions when required
Maintained session-specific document and chat state
⚠️ Current Limitations
Sessions are currently stored in memory.
Restarting the backend clears active sessions.
FAISS indexes are session-based.
Large PDFs may require additional processing time.
OCR processing can be slower for scanned documents.
Ollama response speed depends on CPU and memory resources.
Local small models may provide lower-quality responses than larger cloud models.
Cloud LLMs require valid API keys and available quotas.
The project is currently intended primarily for local and educational use.
Cloud deployment has not yet been implemented.
🔮 Future Improvements
User authentication
Persistent chat history
Persistent document storage
Cloud object storage
Persistent vector database
Streaming LLM responses
Real-time PDF processing progress
Improved OCR progress tracking
Voice input
Multi-user support
Larger local LLM models
Additional LLM providers
Mobile application / PWA
Cloud deployment
Kubernetes deployment
Production monitoring and logging
📄 Project Report

The complete project report is included in the repository:

Report.docx

The report contains:

Introduction
Problem Statement
Objectives
Scope
Technology Stack
System Architecture
Methodology
System Modules
UI Screenshots
UML Diagrams
Results
Testing
Challenges and Solutions
Future Approach
Conclusion
📚 UML & System Design

The project report includes:

Use Case Diagram
Class Diagram
Sequence Diagram
Activity Diagram
Component Diagram
Deployment Diagram

The UML diagrams are included directly inside Report.docx, so separate UML files are not required in this repository.

📦 Project Requirements

The project requires:

Python 3.11
Node.js and npm
Docker
Docker Compose
Internet connection for Gemini and OpenAI
Ollama for local LLM inference
🔒 Security Notes
Never commit .env files.
Never commit API keys.
Never expose API keys in frontend source code.
Keep cloud API credentials only on the backend.
Use .env.example for configuration templates.
Use OLLAMA_BASE_URL=http://ollama:11434 for backend-to-Ollama Docker communication.
Rotate API keys immediately if they are accidentally exposed.
👨‍💻 Author

Muhammad Asjid Butt

AI / Machine Learning Intern

Zynvex Solutions

GitHub: https://github.com/AsjidButt053
LinkedIn: https://www.linkedin.com/in/muhammad-asjid-butt/
📄 License

This project was developed for educational and internship purposes.

You are free to use, modify, and extend the project for personal or academic use.
