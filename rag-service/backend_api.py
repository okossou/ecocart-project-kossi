import os
import shutil
import subprocess
from typing import List, Optional

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Charger .env AVANT tout
load_dotenv()

# RAG
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage
)
from llama_index.core.prompts import PromptTemplate
from llama_index.llms.openai import OpenAI
from llama_index.llms.ollama import Ollama
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.embeddings.huggingface import HuggingFaceEmbedding

# Audio transcription OpenAI Whisper
try:
    from openai import OpenAI as OpenAIClient
    whisper_client = OpenAIClient(api_key=os.getenv("OPENAI_API_KEY"))
except Exception:
    whisper_client = None


app = FastAPI(title="EcoCart - RAG Microservice PRO v2")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------
# Schemas
# -----------------------
class QueryRequest(BaseModel):
    question: str
    top_k: int = 5
    model_type: str = "openai"
    model_name: str = "gpt-4o-mini"

class SourceInfo(BaseModel):
    index: int
    score: Optional[float]
    text: str
    document_name: str
    page_number: Optional[int]

class QueryResponse(BaseModel):
    question: str
    answer: str
    model_used: str
    sources: List[SourceInfo]

# -----------------------
# Prompt RAG
# -----------------------
text_qa_template_str = (
    "Les informations ci-dessous proviennent des documents :\n"
    "------------------------------\n"
    "{context_str}\n"
    "------------------------------\n"
    "Réponds clairement et professionnellement avec ces infos uniquement.\n"
    "Si ce n'est pas dans les docs, dis :\n"
    "Je ne trouve pas cette information dans les documents fournis.\n"
    "Question : {query_str}\n"
    "Réponse : "
)
text_qa_template = PromptTemplate(text_qa_template_str)

# -----------------------
# Helpers
# -----------------------
DATA_DIR = "data"
PERSIST_DIR = "storage"
TMP_DIR = "tmp"
index: Optional[VectorStoreIndex] = None

AUDIO_EXT = [".mp3", ".wav", ".m4a", ".webm", ".ogg"]
VIDEO_EXT = [".mp4", ".mov", ".mkv", ".avi", ".webm"]

def get_llm(model_type: str, model_name: str):
    if model_type == "openai":
        return OpenAI(model=model_name, temperature=0.1)
    elif model_type == "ollama":
        return Ollama(model=model_name, base_url=os.getenv("OLLAMA_URL", "http://localhost:11434"))
    else:
        raise ValueError("Type de modèle non reconnu.")

def get_embeddings(model_type: str):
    if model_type == "openai":
        return OpenAIEmbedding(model="text-embedding-3-small")
    elif model_type == "ollama":
        return HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")
    else:
        raise ValueError("Type d'embeddings non reconnu.")

def build_or_load_index():
    global index
    embed_model = get_embeddings("openai")

    os.makedirs(DATA_DIR, exist_ok=True)

    if not os.path.exists(PERSIST_DIR):
        docs = SimpleDirectoryReader(DATA_DIR, filename_as_id=True).load_data()
        if len(docs) == 0:
            index = None
            return
        index = VectorStoreIndex.from_documents(docs, embed_model=embed_model)
        index.storage_context.persist(persist_dir=PERSIST_DIR)
    else:
        storage_context = StorageContext.from_defaults(persist_dir=PERSIST_DIR)
        index = load_index_from_storage(storage_context, embed_model=embed_model)

def force_reindex():
    global index
    if os.path.exists(PERSIST_DIR):
        shutil.rmtree(PERSIST_DIR)

    docs = SimpleDirectoryReader(DATA_DIR, filename_as_id=True).load_data()
    if len(docs) == 0:
        index = None
        return

    embed_model = get_embeddings("openai")
    index = VectorStoreIndex.from_documents(docs, embed_model=embed_model)
    index.storage_context.persist(persist_dir=PERSIST_DIR)

def transcribe_audio(path: str) -> str:
    if whisper_client is None:
        raise RuntimeError("Whisper non dispo.")
    with open(path, "rb") as audio:
        transcript = whisper_client.audio.transcriptions.create(
            model="whisper-1",
            file=audio
        )
    return transcript.text.strip()

def ffmpeg_available():
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
        return True
    except Exception:
        return False

def extract_audio_from_video(video_path: str) -> str:
    """Retourne le chemin du wav extrait. Nécessite ffmpeg."""
    os.makedirs(TMP_DIR, exist_ok=True)
    out_wav = os.path.join(TMP_DIR, os.path.splitext(os.path.basename(video_path))[0] + ".wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", video_path, out_wav],
        capture_output=True,
        check=True
    )
    return out_wav

@app.on_event("startup")
async def startup_event():
    print("🔵 Démarrage service RAG PRO v2...")
    build_or_load_index()
    print("✅ Index prêt" if index else "⚠️ Aucun document indexé")

# -----------------------
# Routes
# -----------------------
@app.get("/")
def home():
    return {"message": "EcoCart RAG PRO online"}

@app.get("/health")
def health():
    return {"index_loaded": index is not None}

@app.get("/models")
def models():
    return {
        "openai": ["gpt-4o-mini", "gpt-4-turbo"],
        "ollama": ["llama3.2", "mistral", "codellama"],
    }

@app.post("/query", response_model=QueryResponse)
def query_docs(req: QueryRequest):
    global index
    if index is None:
        raise HTTPException(500, "Index introuvable. Ajoute un document.")

    llm = get_llm(req.model_type, req.model_name)

    query_engine = index.as_query_engine(
        llm=llm,
        text_qa_template=text_qa_template,
        similarity_top_k=req.top_k,
        temperature=0.5,
    )

    response = query_engine.query(req.question)

    sources = []
    for i, node in enumerate(response.source_nodes, start=1):
        meta = node.node.metadata
        sources.append(SourceInfo(
            index=i,
            score=float(node.score) if node.score else None,
            text=node.text[:350] + " ...",
            document_name=meta.get("file_name", "inconnu"),
            page_number=meta.get("page_label"),
        ))

    return QueryResponse(
        question=req.question,
        answer=str(response),
        model_used=f"{req.model_type}/{req.model_name}",
        sources=sources
    )

# -----------------------
# Upload documents (PDF/DOCX/IMG/TXT/AUDIO/VIDEO)
# -----------------------
@app.post("/upload-doc")
async def upload_doc(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower()
    allowed = [
        ".pdf", ".docx", ".txt", ".md",
        ".png", ".jpg", ".jpeg", ".webp",
        *AUDIO_EXT, *VIDEO_EXT
    ]

    if ext not in allowed:
        raise HTTPException(400, f"Type non supporté: {ext}")

    os.makedirs(DATA_DIR, exist_ok=True)
    save_path = os.path.join(DATA_DIR, file.filename)

    with open(save_path, "wb") as f:
        f.write(await file.read())

    warning = None

    # Si audio → transcrire et stocker en .txt indexable
    if ext in AUDIO_EXT:
        if whisper_client:
            try:
                text = transcribe_audio(save_path)
                txt_path = save_path + ".txt"
                with open(txt_path, "w", encoding="utf-8") as t:
                    t.write(text)
            except Exception:
                warning = "Audio sauvegardé mais transcription échouée."
        else:
            warning = "Audio sauvegardé mais Whisper non dispo."

    # Si video → extraire audio si ffmpeg dispo
    if ext in VIDEO_EXT:
        if ffmpeg_available() and whisper_client:
            try:
                wav = extract_audio_from_video(save_path)
                text = transcribe_audio(wav)
                txt_path = save_path + ".txt"
                with open(txt_path, "w", encoding="utf-8") as t:
                    t.write(text)
            except Exception:
                warning = "Vidéo sauvegardée mais extraction/transcription échouée."
        else:
            warning = "Vidéo sauvegardée. Pour indexer, installe ffmpeg."

    force_reindex()
    return {"message": "Fichier uploadé + indexé", "filename": file.filename, "warning": warning}

@app.get("/documents")
def documents():
    os.makedirs(DATA_DIR, exist_ok=True)
    docs = sorted(os.listdir(DATA_DIR))
    return {"documents": docs}

@app.delete("/documents/{filename}")
def delete_doc(filename: str):
    path = os.path.join(DATA_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(404, "Document introuvable.")

    os.remove(path)

    # supprimer transcript si existe
    if os.path.exists(path + ".txt"):
        os.remove(path + ".txt")

    force_reindex()
    return {"message": "Document supprimé + index mis à jour", "filename": filename}

@app.post("/audio-query", response_model=QueryResponse)
async def audio_query(file: UploadFile = File(...)):
    global index

    if whisper_client is None:
        raise HTTPException(500, "Whisper non dispo. Ajoute OPENAI_API_KEY.")

    os.makedirs(TMP_DIR, exist_ok=True)
    temp_path = os.path.join(TMP_DIR, file.filename)
    with open(temp_path, "wb") as f:
        f.write(await file.read())

    try:
        question_text = transcribe_audio(temp_path)
    except Exception:
        raise HTTPException(500, "Erreur transcription audio.")
    finally:
        try:
            os.remove(temp_path)
        except:
            pass

    if index is None:
        raise HTTPException(500, "Index introuvable. Ajoute un document.")

    llm = get_llm("openai", "gpt-4o-mini")
    query_engine = index.as_query_engine(
        llm=llm,
        text_qa_template=text_qa_template,
        similarity_top_k=5
    )
    response = query_engine.query(question_text)

    sources = []
    for i, node in enumerate(response.source_nodes, start=1):
        meta = node.node.metadata
        sources.append(SourceInfo(
            index=i,
            score=float(node.score) if node.score else None,
            text=node.text[:350] + " ...",
            document_name=meta.get("file_name", "inconnu"),
            page_number=meta.get("page_label"),
        ))

    return QueryResponse(
        question=question_text,
        answer=str(response),
        model_used="openai/gpt-4o-mini",
        sources=sources
    )

@app.post("/reindex")
def reindex():
    force_reindex()
    return {"message": "Réindexation réussie"}
