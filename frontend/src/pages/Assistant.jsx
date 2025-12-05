import { useEffect, useRef, useState, useMemo } from "react";
import {
  askAssistant,
  askAssistantFromAudio,
  uploadDocument,
  listDocuments,
  deleteDocument,
} from "../api/ragApi";
import ReactMarkdown from "react-markdown";
import "../styles/assistant.css";

const STORAGE_KEY = "ecocart_assistant_history";

const QUICK_PROMPTS = [
  "Quels sont les délais de livraison ?",
  "Quelle est votre politique de retour ?",
  "Aide-moi à choisir un produit EcoCart.",
  "Comment suivre ma commande ?",
  "De quoi parle ce document PDF ?",
];

export default function AssistantPro() {
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastQuestion, setLastQuestion] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [documents, setDocuments] = useState([]);

  // ✅ Micro record state
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const fileInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const bottomRef = useRef(null);

  // admin check simple (tu peux relier à ton AuthContext)
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("ecocart_user") || "null");
    } catch {
      return null;
    }
  }, []);
  const isAdmin = storedUser?.role === "admin";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    refreshDocuments();
  }, []);

  const refreshDocuments = async () => {
    const docs = await listDocuments();
    setDocuments(docs);
  };

  // ---------------- Dictée navigateur ----------------
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognitionRef = useRef(null);

  const startListening = () => {
    if (!SpeechRecognition) {
      alert("Ton navigateur ne supporte pas la dictée vocale.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "fr-FR";
    rec.interimResults = false;

    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setQuestion((prev) => (prev ? prev + " " : "") + text);
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
  };

  // ---------------- TTS navigateur ----------------
  const speak = (text) => {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "fr-FR";
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // ---------------- Micro RECORD (Whisper) ----------------
  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert("Micro non supporté.");
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    audioChunksRef.current = [];
    recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
    recorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });

      // stop tracks
      stream.getTracks().forEach((t) => t.stop());

      // envoyez au backend
      const audioFile = new File([blob], "recording.webm", { type: blob.type });
      await resendFromAudio(audioFile);
    };

    mediaRecorderRef.current = recorder;
    setRecording(true);
    recorder.start();
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  // ---------------- Send text ----------------
  const send = async (custom) => {
    const q = custom || question;
    if (!q.trim()) return;

    setQuestion("");
    setLastQuestion(q);

    setMessages((m) => [
      ...m,
      { from: "me", text: q, createdAt: Date.now() },
    ]);
    setLoading(true);

    try {
      const res = await askAssistant(q);
      const bot = {
        from: "bot",
        text: res.answer,
        sources: res.sources,
        model_used: res.model_used,
        createdAt: Date.now(),
      };
      setMessages((m) => [...m, bot]);
      speak(res.answer);
    } catch {
      setMessages((m) => [
        ...m,
        { from: "bot", text: "Erreur : le service RAG ne répond pas." },
      ]);
    }

    setLoading(false);
  };

  const regenerate = () => {
    if (lastQuestion) send(lastQuestion);
  };

  // ✅ Clear chat
  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // ---------------- Audio file -> RAG ----------------
  const resendFromAudio = async (file) => {
    if (!file) return;

    setMessages((m) => [
      ...m,
      { from: "me", text: `🎧 Audio envoyé : ${file.name}` },
    ]);
    setLoading(true);

    try {
      const res = await askAssistantFromAudio(file);
      setMessages((m) => [
        ...m,
        {
          from: "bot",
          text: res.answer,
          sources: res.sources,
          transcript: res.question,
          model_used: res.model_used,
        },
      ]);
      speak(res.answer);
    } catch {
      setMessages((m) => [
        ...m,
        { from: "bot", text: "Erreur transcription audio." },
      ]);
    }
    setLoading(false);
  };

  // ---------------- Upload docs (admin only) ----------------
  const handleAudio = () => audioInputRef.current.click();
  const handleAudioSelected = (e) =>
    resendFromAudio(e.target.files[0]);

  const handleUploadFile = () => fileInputRef.current.click();
  const uploadDoc = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setMessages((m) => [
      ...m,
      { from: "me", text: `📄 Document importé : ${file.name}` },
    ]);
    setLoading(true);

    try {
      const res = await uploadDocument(file);
      await refreshDocuments();

      setMessages((m) => [
        ...m,
        {
          from: "bot",
          text: res.warning
            ? `Document indexé ✅ (note: ${res.warning})`
            : "Document indexé avec succès ✅",
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        { from: "bot", text: "Erreur indexation document." },
      ]);
    }
    setLoading(false);
  };

  const removeDoc = async (name) => {
    await deleteDocument(name);
    refreshDocuments();
  };

  const lastBot = useMemo(
    () => [...messages].reverse().find((m) => m.from === "bot"),
    [messages]
  );

  return (
    <div className="assistant-layout">
      <div className="assistant-left">
        <div className="assistant-header">
          <h2>Assistant EcoCart</h2>
          <div className="assistant-header-actions">
            <button className="btn-small" onClick={regenerate}>
              🔄 Régénérer
            </button>
            <button className="btn-small" onClick={clearChat}>
              🧹 Effacer
            </button>
            {isSpeaking && (
              <button className="btn-small" onClick={stopSpeaking}>
                🔇 Stop voix
              </button>
            )}
          </div>
        </div>

        <div className="quick-prompts">
          {QUICK_PROMPTS.map((p, i) => (
            <button key={i} className="quick-btn" onClick={() => send(p)}>
              {p}
            </button>
          ))}
        </div>

        <div className="messages">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.from}`}>
              <div className="avatar">{m.from === "me" ? "🧑‍💻" : "🤖"}</div>
              <div className="bubble">
                <ReactMarkdown>{m.text}</ReactMarkdown>
                {m.transcript && (
                  <div className="transcript">🎙 {m.transcript}</div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="msg bot">
              <div className="avatar">🤖</div>
              <div className="bubble loading">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="input-zone">
          <input
            className="input"
            placeholder="Pose ta question…"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />

          {/* Upload FILE (admin only) */}
          {isAdmin && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={uploadDoc}
              />
              <button className="btn-icon" onClick={handleUploadFile}>
                📎
              </button>
            </>
          )}

          {/* Upload AUDIO file */}
          <input
            ref={audioInputRef}
            type="file"
            hidden
            accept="audio/*"
            onChange={handleAudioSelected}
          />
          <button className="btn-icon" onClick={handleAudio}>
            🎧
          </button>

          {/* Micro RECORD Whisper */}
          {!recording ? (
            <button className="btn-icon" onClick={startRecording}>
              🎙️
            </button>
          ) : (
            <button className="btn-icon" onClick={stopRecording}>
              ⏹️
            </button>
          )}

          {/* Dictée navigateur */}
          {!listening ? (
            <button className="btn-icon" onClick={startListening}>
              🎤
            </button>
          ) : (
            <button className="btn-icon" onClick={stopListening}>
              ⏹️
            </button>
          )}

          <button className="btn-send" onClick={() => send()}>
            Envoyer
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN — SOURCES + DOCUMENTS */}
      <div className="assistant-right">
        <h3>📚 Sources</h3>
        {!lastBot?.sources?.length && (
          <p className="muted">Pose une question.</p>
        )}

        {lastBot?.sources?.map((s, i) => (
          <div className="source-card" key={i}>
            <strong>Source {i + 1}</strong>
            <p className="src-file">{s.document_name}</p>
            <p className="src-text">{s.text}</p>
          </div>
        ))}

        {isAdmin && (
          <>
            <h3>📂 Documents indexés</h3>
            <div className="doc-list">
              {documents.map((d) => (
                <div key={d} className="doc-item">
                  <span>{d}</span>
                  <button onClick={() => removeDoc(d)}>🗑️</button>
                </div>
              ))}

              {!documents.length && (
                <p className="muted">Aucun document indexé.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
