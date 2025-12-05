import axios from "axios";

const BASE_URL = import.meta.env.VITE_RAG_API_URL || "http://127.0.0.1:8333";

const ragApi = axios.create({ baseURL: BASE_URL });

// 1) Question texte
export const askAssistant = async (question) => {
  const body = {
    question,
    top_k: 5,
    model_type: "openai",
    model_name: "gpt-4o-mini",
  };
  const { data } = await ragApi.post("/query", body);
  return data;
};

// 2) Audio fichier (upload) -> Whisper -> RAG
export const askAssistantFromAudio = async (audioFile) => {
  const form = new FormData();
  form.append("file", audioFile);

  const { data } = await ragApi.post("/audio-query", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// 3) Upload documents
export const uploadDocument = async (file) => {
  const form = new FormData();
  form.append("file", file);

  const { data } = await ragApi.post("/upload-doc", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

// 4) Liste documents
export const listDocuments = async () => {
  const { data } = await ragApi.get("/documents");
  return data.documents || [];
};

// 5) Supprimer document
export const deleteDocument = async (filename) => {
  const { data } = await ragApi.delete(`/documents/${filename}`);
  return data;
};
