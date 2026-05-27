"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  SendHorizonal, Bot, User, Cpu, Sun, Moon, Info,
  Copy, Check, RefreshCw, Trash2, ChevronDown, ChevronUp,
  Database, Zap, ExternalLink, Keyboard, X,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════
   useTheme
═══════════════════════════════════════════════════════════ */
function useTheme() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("rag-theme");
    const html = document.documentElement;
    if (saved === "light") {
      html.classList.remove("dark");
      setIsDark(false);
    } else {
      html.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  const toggle = useCallback(() => {
    const html = document.documentElement;
    const wasDark = html.classList.contains("dark");
    if (wasDark) {
      html.classList.remove("dark");
      localStorage.setItem("rag-theme", "light");
      setIsDark(false);
    } else {
      html.classList.add("dark");
      localStorage.setItem("rag-theme", "dark");
      setIsDark(true);
    }
  }, []);

  return { isDark, toggle };
}

/* ═══════════════════════════════════════════════════════════
   Typing status messages cycling during load
═══════════════════════════════════════════════════════════ */
const TYPING_STATUSES = [
  "Searching knowledge base…",
  "Retrieving context…",
  "Ranking results…",
  "Generating answer…",
];

function useTypingStatus(active) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!active) { setIdx(0); return; }
    const t = setInterval(() => setIdx(i => (i + 1) % TYPING_STATUSES.length), 1800);
    return () => clearInterval(t);
  }, [active]);
  return TYPING_STATUSES[idx];
}

/* ═══════════════════════════════════════════════════════════
   Shared style tokens
═══════════════════════════════════════════════════════════ */
const css = {
  iconBtn: {
    width: "34px", height: "34px", borderRadius: "8px",
    border: "1px solid var(--border-default)",
    backgroundColor: "var(--bg-surface)",
    color: "var(--text-mid)",
    display: "flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", outline: "none", padding: 0, flexShrink: 0,
  },
  chip: {
    padding: "6px 14px", borderRadius: "999px",
    border: "1px solid var(--border-default)",
    backgroundColor: "var(--bg-surface)",
    color: "var(--text-mid)",
    fontSize: "0.8125rem", cursor: "pointer",
    outline: "none", fontFamily: "inherit",
  },
};

/* ═══════════════════════════════════════════════════════════
   IconBtn
═══════════════════════════════════════════════════════════ */
function IconBtn({ onClick, title, style = {}, children }) {
  return (
    <button
      onClick={onClick} title={title}
      className="theme-interactive"
      style={{ ...css.iconBtn, ...style }}
      onMouseEnter={e => {
        e.currentTarget.style.backgroundColor = "var(--bg-subtle)";
        e.currentTarget.style.color = "var(--text-high)";
        e.currentTarget.style.borderColor = "var(--border-strong)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = style.backgroundColor || "var(--bg-surface)";
        e.currentTarget.style.color = style.color || "var(--text-mid)";
        e.currentTarget.style.borderColor = style.borderColor || "var(--border-default)";
      }}
    >
      {children}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════
   CopyButton
═══════════════════════════════════════════════════════════ */
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={copy} title="Copy"
      className="theme-interactive"
      style={{
        width: "26px", height: "26px", borderRadius: "6px",
        border: "1px solid var(--border-default)",
        backgroundColor: "var(--bg-raised)",
        color: copied ? "var(--text-high)" : "var(--text-low)",
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", outline: "none", padding: 0,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border-strong)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border-default)"; }}
    >
      {copied
        ? <Check style={{ width: "12px", height: "12px" }} />
        : <Copy style={{ width: "12px", height: "12px" }} />
      }
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════
   SourcesPanel — expandable context chunks per bot message
═══════════════════════════════════════════════════════════ */
function SourcesPanel({ context }) {
  const [open, setOpen] = useState(false);
  if (!context || context.length === 0) return null;

  const uniqueUrls = [...new Set(context.map(c => c.source_url).filter(Boolean))];

  return (
    <div style={{ marginTop: "6px" }}>
      <button
        onClick={() => setOpen(o => !o)}
        className="theme-interactive"
        style={{
          display: "flex", alignItems: "center", gap: "5px",
          fontSize: "0.75rem", color: "var(--text-low)",
          background: "none", border: "none", cursor: "pointer",
          outline: "none", padding: "2px 0", fontFamily: "inherit",
        }}
        onMouseEnter={e => { e.currentTarget.style.color = "var(--text-mid)"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "var(--text-low)"; }}
      >
        <Database style={{ width: "11px", height: "11px" }} />
        {context.length} source{context.length !== 1 ? "s" : ""} retrieved
        {open
          ? <ChevronUp style={{ width: "11px", height: "11px" }} />
          : <ChevronDown style={{ width: "11px", height: "11px" }} />
        }
      </button>

      {open && (
        <div
          className="theme-surface"
          style={{
            marginTop: "6px", borderRadius: "10px",
            border: "1px solid var(--border-default)",
            backgroundColor: "var(--bg-subtle)",
            overflow: "hidden",
          }}
        >
          {/* Distinct URLs */}
          {uniqueUrls.length > 0 && (
            <div style={{
              padding: "8px 12px",
              borderBottom: "1px solid var(--border-default)",
              display: "flex", flexWrap: "wrap", gap: "6px",
            }}>
              {uniqueUrls.map((url, i) => (
                <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                  style={{
                    display: "flex", alignItems: "center", gap: "3px",
                    fontSize: "0.72rem", color: "var(--text-mid)",
                    textDecoration: "none", padding: "2px 8px",
                    borderRadius: "999px",
                    border: "1px solid var(--border-default)",
                    backgroundColor: "var(--bg-surface)",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = "var(--text-high)"; }}
                  onMouseLeave={e => { e.currentTarget.style.color = "var(--text-mid)"; }}
                >
                  <ExternalLink style={{ width: "9px", height: "9px" }} />
                  {new URL(url).hostname}
                </a>
              ))}
            </div>
          )}

          {/* Context snippets */}
          <div style={{
            maxHeight: "200px", overflowY: "auto",
            display: "flex", flexDirection: "column",
          }}
            className="no-scrollbar"
          >
            {context.slice(0, 5).map((c, i) => (
              <div key={i} style={{
                padding: "8px 12px",
                borderBottom: i < Math.min(context.length, 5) - 1
                  ? "1px solid var(--border-default)" : "none",
              }}>
                <p style={{
                  fontSize: "0.72rem", fontWeight: 600,
                  color: "var(--text-low)", margin: "0 0 3px",
                  textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  Chunk {i + 1}
                </p>
                <p style={{
                  fontSize: "0.8rem", color: "var(--text-mid)",
                  margin: 0, lineHeight: 1.55,
                  display: "-webkit-box", WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical", overflow: "hidden",
                }}>
                  {c.chunk_text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Avatar
═══════════════════════════════════════════════════════════ */
function Avatar({ children }) {
  return (
    <div className="theme-surface" style={{
      width: "30px", height: "30px", flexShrink: 0,
      borderRadius: "8px",
      backgroundColor: "var(--bg-raised)",
      border: "1px solid var(--border-default)",
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "var(--shadow-xs)", marginTop: "1px",
    }}>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MessageBubble
═══════════════════════════════════════════════════════════ */
function MessageBubble({ msg, isLast, onRegenerate }) {
  const isUser = msg.role === "user";
  const [hovered, setHovered] = useState(false);

  const renderContent = (text) =>
    text.split("**").map((part, idx) =>
      idx % 2 === 1
        ? <strong key={idx} style={{ fontWeight: 600 }}>{part}</strong>
        : part
    );

  return (
    <div
      className="msg-enter"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
        gap: "4px",
      }}
    >
      <div style={{
        display: "flex", gap: "10px", width: "100%",
        justifyContent: isUser ? "flex-end" : "flex-start",
        alignItems: "flex-start",
      }}>
        {!isUser && (
          <Avatar>
            <Bot style={{ width: "14px", height: "14px", color: "var(--text-mid)" }} />
          </Avatar>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "4px", maxWidth: "min(82%, 620px)" }}>
          <div
            className="theme-surface"
            style={{
              padding: "10px 14px",
              borderRadius: isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
              fontSize: "0.9rem", lineHeight: 1.65,
              backgroundColor: isUser ? "var(--user-bg)" : "var(--bot-bg)",
              color: isUser ? "var(--user-fg)" : "var(--bot-fg)",
              border: isUser ? "none" : "1px solid var(--bot-border)",
              boxShadow: "var(--shadow-xs)",
              whiteSpace: "pre-wrap", wordBreak: "break-word",
            }}
          >
            {renderContent(msg.content)}
          </div>

          {/* Sources panel for bot messages */}
          {!isUser && msg.context && (
            <SourcesPanel context={msg.context} />
          )}
        </div>

        {isUser && (
          <Avatar>
            <User style={{ width: "14px", height: "14px", color: "var(--text-mid)" }} />
          </Avatar>
        )}
      </div>

      {/* Action row — shown on hover */}
      {hovered && (
        <div style={{
          display: "flex", gap: "4px",
          justifyContent: isUser ? "flex-end" : "flex-start",
          paddingLeft: isUser ? 0 : "40px",
          paddingRight: isUser ? "40px" : 0,
        }}>
          <CopyButton text={msg.content} />
          {!isUser && isLast && onRegenerate && (
            <button
              onClick={onRegenerate} title="Regenerate"
              className="theme-interactive"
              style={{
                display: "flex", alignItems: "center", gap: "4px",
                padding: "3px 8px", borderRadius: "6px",
                border: "1px solid var(--border-default)",
                backgroundColor: "var(--bg-raised)",
                color: "var(--text-low)",
                fontSize: "0.72rem", cursor: "pointer",
                outline: "none", fontFamily: "inherit",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = "var(--text-high)";
                e.currentTarget.style.borderColor = "var(--border-strong)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = "var(--text-low)";
                e.currentTarget.style.borderColor = "var(--border-default)";
              }}
            >
              <RefreshCw style={{ width: "11px", height: "11px" }} />
              Regenerate
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TypingBubble
═══════════════════════════════════════════════════════════ */
function TypingBubble({ status }) {
  return (
    <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
      <Avatar>
        <Bot style={{ width: "14px", height: "14px", color: "var(--text-mid)" }} />
      </Avatar>
      <div className="theme-surface" style={{
        padding: "10px 16px",
        borderRadius: "14px 14px 14px 4px",
        backgroundColor: "var(--bot-bg)",
        border: "1px solid var(--bot-border)",
        boxShadow: "var(--shadow-xs)",
        display: "flex", flexDirection: "column", gap: "8px",
      }}>
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          {["dot-1", "dot-2", "dot-3"].map(cls => (
            <span key={cls} className={cls} style={{
              display: "block", width: "6px", height: "6px",
              borderRadius: "50%", backgroundColor: "var(--text-low)",
            }} />
          ))}
        </div>
        <p style={{
          fontSize: "0.75rem", color: "var(--text-low)",
          margin: 0, letterSpacing: "0.01em",
        }}>
          {status}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   InputForm
═══════════════════════════════════════════════════════════ */
function InputForm({ input, setInput, onSubmit, loading, inputRef }) {
  const formRef = useRef(null);
  const canSend = !loading && input.trim().length > 0;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="theme-surface"
      style={{
        maxWidth: "720px", margin: "0 auto",
        display: "flex", alignItems: "center", gap: "8px",
        backgroundColor: "var(--input-bg)",
        border: "1px solid var(--input-border)",
        borderRadius: "12px", padding: "6px 6px 6px 16px",
        boxShadow: "var(--shadow-xs)",
      }}
      onFocus={() => {
        if (formRef.current) {
          formRef.current.style.borderColor = "var(--accent)";
          formRef.current.style.boxShadow = "0 0 0 3px var(--input-focus-ring)";
        }
      }}
      onBlur={() => {
        if (formRef.current) {
          formRef.current.style.borderColor = "var(--input-border)";
          formRef.current.style.boxShadow = "var(--shadow-xs)";
        }
      }}
    >
      <input
        ref={inputRef}
        type="text"
        placeholder="Ask something… (Ctrl+K to focus)"
        value={input}
        onChange={e => setInput(e.target.value)}
        disabled={loading}
        style={{
          flex: 1, background: "transparent", border: "none", outline: "none",
          fontSize: "0.9375rem", color: "var(--text-high)",
          caretColor: "var(--text-high)", padding: "6px 0",
          fontFamily: "inherit", minWidth: 0,
        }}
      />
      <button
        type="submit" disabled={!canSend}
        className="theme-interactive"
        style={{
          flexShrink: 0, width: "36px", height: "36px", borderRadius: "8px",
          border: "none",
          backgroundColor: canSend ? "var(--accent)" : "var(--bg-muted)",
          color: canSend ? "var(--accent-fg)" : "var(--text-low)",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: canSend ? "pointer" : "not-allowed", outline: "none", padding: 0,
        }}
        onMouseEnter={e => { if (canSend) e.currentTarget.style.backgroundColor = "var(--accent-hover)"; }}
        onMouseLeave={e => { if (canSend) e.currentTarget.style.backgroundColor = "var(--accent)"; }}
      >
        <SendHorizonal style={{ width: "16px", height: "16px" }} />
      </button>
    </form>
  );
}

/* ═══════════════════════════════════════════════════════════
   EmptyState
═══════════════════════════════════════════════════════════ */
function EmptyState({ setInput, stats }) {
  const cards = [
    { icon: <User style={{ width: "16px", height: "16px" }} />, label: "Who is Farhan?", q: "Who is Farhan Khan?" },
    { icon: <Zap style={{ width: "16px", height: "16px" }} />, label: "Projects & Skills", q: "What projects and skills does Farhan have?" },
    { icon: <Database style={{ width: "16px", height: "16px" }} />, label: "Background", q: "Tell me about Farhan's background and experience." },
  ];

  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: "20px", minHeight: "260px", padding: "40px 20px",
    }}>
      {/* Logo */}
      <div className="theme-surface" style={{
        width: "56px", height: "56px", borderRadius: "16px",
        backgroundColor: "var(--bg-raised)",
        border: "1px solid var(--border-default)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "var(--shadow-sm)",
      }}>
        <Bot style={{ width: "24px", height: "24px", color: "var(--text-mid)" }} />
      </div>

      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: "1.0625rem", fontWeight: 600, color: "var(--text-high)", margin: "0 0 6px" }}>
          Hi! I'm Farhan's AI Assistant
        </p>
        <p style={{ fontSize: "0.8125rem", color: "var(--text-low)", margin: 0, maxWidth: "310px", lineHeight: 1.6 }}>
          Ask me anything. I'll search the knowledge base and give you a grounded answer.
        </p>
      </div>

      {/* Quick-start cards */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", maxWidth: "480px" }}>
        {cards.map(({ icon, label, q }) => (
          <button
            key={label}
            onClick={() => setInput(q)}
            className="theme-interactive"
            style={{
              display: "flex", alignItems: "center", gap: "7px",
              padding: "8px 14px", borderRadius: "10px",
              border: "1px solid var(--border-default)",
              backgroundColor: "var(--bg-surface)",
              color: "var(--text-mid)", fontSize: "0.8125rem",
              cursor: "pointer", outline: "none", fontFamily: "inherit",
              boxShadow: "var(--shadow-xs)",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = "var(--bg-subtle)";
              e.currentTarget.style.color = "var(--text-high)";
              e.currentTarget.style.borderColor = "var(--border-strong)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = "var(--bg-surface)";
              e.currentTarget.style.color = "var(--text-mid)";
              e.currentTarget.style.borderColor = "var(--border-default)";
            }}
          >
            <span style={{ color: "var(--text-low)" }}>{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {/* Stats strip */}
      {stats && (
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center" }}>
          {[
            { label: "Chunks indexed", value: stats.totalChunks?.toLocaleString() ?? "—" },
            { label: "Sources", value: stats.distinctSources ?? "—" },
            { label: "LLM", value: "Llama 3.3 70b" },
          ].map(({ label, value }) => (
            <div key={label} className="theme-surface" style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              padding: "8px 14px", borderRadius: "8px",
              border: "1px solid var(--border-default)",
              backgroundColor: "var(--bg-surface)",
            }}>
              <span style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--text-high)" }}>{value}</span>
              <span style={{ fontSize: "0.69rem", color: "var(--text-low)", marginTop: "2px" }}>{label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Keyboard hint */}
      <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
        <Keyboard style={{ width: "12px", height: "12px", color: "var(--text-low)" }} />
        <span style={{ fontSize: "0.72rem", color: "var(--text-low)" }}>
          <kbd style={{
            padding: "1px 5px", borderRadius: "4px",
            border: "1px solid var(--border-default)",
            backgroundColor: "var(--bg-subtle)",
            fontFamily: "monospace", fontSize: "0.72rem",
            color: "var(--text-mid)",
          }}>Ctrl+K</kbd>
          {" "}to focus · {" "}
          <kbd style={{
            padding: "1px 5px", borderRadius: "4px",
            border: "1px solid var(--border-default)",
            backgroundColor: "var(--bg-subtle)",
            fontFamily: "monospace", fontSize: "0.72rem",
            color: "var(--text-mid)",
          }}>Esc</kbd>
          {" "}to blur
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ClearConfirm — modal to confirm chat clear
═══════════════════════════════════════════════════════════ */
function ClearConfirm({ onConfirm, onCancel }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      backgroundColor: "var(--modal-scrim)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "16px", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)",
    }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="modal-enter theme-surface" style={{
        backgroundColor: "var(--modal-bg)",
        border: "1px solid var(--modal-border)",
        borderRadius: "14px", boxShadow: "var(--shadow-xl)",
        maxWidth: "360px", width: "100%",
        padding: "24px",
        display: "flex", flexDirection: "column", gap: "16px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            backgroundColor: "var(--error-bg)", border: "1px solid var(--error-border)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Trash2 style={{ width: "16px", height: "16px", color: "var(--error-fg)" }} />
          </div>
          <h3 style={{ margin: 0, fontSize: "0.9375rem", fontWeight: 600, color: "var(--text-high)" }}>
            Clear conversation?
          </h3>
        </div>
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--text-mid)", lineHeight: 1.55 }}>
          This will remove all messages from this session. The knowledge base remains unchanged.
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            onClick={onCancel}
            className="theme-interactive"
            style={{
              flex: 1, padding: "9px 0", borderRadius: "8px",
              border: "1px solid var(--border-default)",
              backgroundColor: "var(--bg-subtle)", color: "var(--text-mid)",
              fontSize: "0.875rem", fontWeight: 500, cursor: "pointer",
              outline: "none", fontFamily: "inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "var(--bg-muted)"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "var(--bg-subtle)"; }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="theme-interactive"
            style={{
              flex: 1, padding: "9px 0", borderRadius: "8px", border: "none",
              backgroundColor: "var(--error-fg)", color: "#fff",
              fontSize: "0.875rem", fontWeight: 500, cursor: "pointer",
              outline: "none", fontFamily: "inherit",
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   DisclaimerModal
═══════════════════════════════════════════════════════════ */
function DisclaimerModal({ onClose, stats }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    const h = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  const pipeline = [
    { title: "Scraper & Chunker", desc: "Websites scraped with Cheerio and split into smart text chunks." },
    { title: "Vector Embeddings", desc: "Chunks embedded via Cohere embed-english-v3.0 and stored in Supabase pgvector." },
    { title: "Semantic Retrieval", desc: "Your question is vectorized; the closest chunks are retrieved in milliseconds." },
    { title: "Generation", desc: "Groq (Llama-3.3-70b) reads those chunks and returns a grounded, natural answer." },
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        backgroundColor: "var(--modal-scrim)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "16px", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)",
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="modal-enter no-scrollbar theme-surface"
        style={{
          backgroundColor: "var(--modal-bg)",
          border: "1px solid var(--modal-border)",
          borderRadius: "16px", boxShadow: "var(--shadow-xl)",
          maxWidth: "500px", width: "100%", maxHeight: "88dvh",
          overflowY: "auto", position: "relative",
          display: "flex", flexDirection: "column",
        }}
      >
        {/* Header */}
        <div className="theme-surface" style={{
          padding: "22px 22px 16px",
          borderBottom: "1px solid var(--border-default)",
          display: "flex", alignItems: "flex-start", gap: "12px",
        }}>
          <div className="theme-surface" style={{
            width: "36px", height: "36px", borderRadius: "10px",
            backgroundColor: "var(--accent)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Cpu style={{ width: "18px", height: "18px", color: "var(--accent-fg)" }} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-high)", margin: "0 0 4px" }}>
              Farhan's AI Assistant
            </h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-mid)", margin: 0, lineHeight: 1.5 }}>
              A <strong style={{ color: "var(--text-high)" }}>Retrieval-Augmented Generation</strong> chatbot — answers from real docs, not guesswork.
            </p>
          </div>
          <button
            onClick={onClose} className="theme-interactive"
            style={{
              width: "28px", height: "28px", borderRadius: "6px",
              border: "1px solid var(--border-default)", backgroundColor: "var(--bg-subtle)",
              color: "var(--text-mid)", display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", outline: "none", flexShrink: 0, padding: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "var(--bg-muted)"; e.currentTarget.style.color = "var(--text-high)"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "var(--bg-subtle)"; e.currentTarget.style.color = "var(--text-mid)"; }}
          >
            <X style={{ width: "14px", height: "14px" }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: "18px" }}>

          {/* Stats badges */}
          {stats && (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[
                { label: `${stats.totalChunks?.toLocaleString() ?? "—"} chunks`, icon: <Database style={{ width: "11px", height: "11px" }} /> },
                { label: `${stats.distinctSources ?? "—"} sources`, icon: <ExternalLink style={{ width: "11px", height: "11px" }} /> },
                { label: "Llama 3.3 70b", icon: <Zap style={{ width: "11px", height: "11px" }} /> },
                { label: "Cohere embeddings", icon: <Cpu style={{ width: "11px", height: "11px" }} /> },
              ].map(({ label, icon }) => (
                <div key={label} className="theme-surface" style={{
                  display: "flex", alignItems: "center", gap: "5px",
                  padding: "4px 10px", borderRadius: "999px",
                  border: "1px solid var(--border-default)",
                  backgroundColor: "var(--bg-subtle)",
                  fontSize: "0.75rem", color: "var(--text-mid)",
                }}>
                  <span style={{ color: "var(--text-low)" }}>{icon}</span>
                  {label}
                </div>
              ))}
            </div>
          )}

          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-low)", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 8px" }}>
              What makes it different
            </p>
            <p style={{ fontSize: "0.875rem", color: "var(--text-mid)", margin: 0, lineHeight: 1.6 }}>
              Unlike generic AI that guesses from training data, this bot{" "}
              <strong style={{ color: "var(--text-high)" }}>searches real documents</strong>{" "}
              and uses them as grounded context — so every answer is traceable and factual.
            </p>
          </div>

          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-low)", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 10px" }}>
              The pipeline
            </p>
            <ol style={{ margin: 0, paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {pipeline.map(({ title, desc }, i) => (
                <li key={i} style={{ fontSize: "0.875rem", color: "var(--text-mid)", lineHeight: 1.55 }}>
                  <strong style={{ color: "var(--text-high)", fontWeight: 600 }}>{title}:</strong>{" "}{desc}
                </li>
              ))}
            </ol>
          </div>

          {/* Features */}
          <div>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-low)", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 10px" }}>
              Features
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {[
                "Multi-turn conversation memory (last 10 exchanges)",
                "Copy any message to clipboard",
                "Regenerate the last bot response",
                "Expandable source chunks per answer",
                "Keyboard shortcuts: Ctrl+K, Escape",
                "Dark / Light mode with smooth transition",
              ].map(f => (
                <div key={f} style={{ display: "flex", alignItems: "baseline", gap: "8px", fontSize: "0.875rem", color: "var(--text-mid)" }}>
                  <span style={{ color: "var(--text-low)", fontSize: "0.7rem" }}>✓</span>
                  {f}
                </div>
              ))}
            </div>
          </div>

          <div className="theme-surface" style={{
            padding: "12px 14px", borderRadius: "8px",
            backgroundColor: "var(--bg-subtle)", border: "1px solid var(--border-default)",
          }}>
            <p style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--text-low)", textTransform: "uppercase", letterSpacing: "0.07em", margin: "0 0 4px" }}>
              Note
            </p>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-mid)", margin: 0, lineHeight: 1.55 }}>
              Answers are based strictly on the indexed dataset. For best results, ask about Farhan's skills, projects, and background.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="theme-surface" style={{ padding: "14px 22px 20px", borderTop: "1px solid var(--border-default)" }}>
          <button
            onClick={onClose} className="theme-interactive"
            style={{
              width: "100%", padding: "10px 16px", borderRadius: "8px", border: "none",
              backgroundColor: "var(--accent)", color: "var(--accent-fg)",
              fontSize: "0.875rem", fontWeight: 500, cursor: "pointer",
              outline: "none", fontFamily: "inherit", boxShadow: "var(--shadow-xs)",
            }}
            onMouseEnter={e => { e.currentTarget.style.backgroundColor = "var(--accent-hover)"; }}
            onMouseLeave={e => { e.currentTarget.style.backgroundColor = "var(--accent)"; }}
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Main Page
═══════════════════════════════════════════════════════════ */
export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [stats, setStats] = useState(null);

  const chatBottomRef = useRef(null);
  const inputRef = useRef(null);
  const { isDark, toggle } = useTheme();
  const typingStatus = useTypingStatus(loading);

  // Fetch stats on mount
  useEffect(() => {
    fetch("/api/stats")
      .then(r => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  // Auto-scroll
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  // Keyboard shortcuts
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const askRag = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input };
    setMessages(m => [...m, userMsg]);
    setLoading(true);
    setError("");
    const q = input;
    setInput("");

    try {
      // Pass conversation history (exclude the message just added)
      const history = messages; // current messages before this turn

      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history }),
      });
      const data = await res.json();
      setLoading(false);

      if (data.error) { setError(data.error); return; }

      setMessages(m => [...m, {
        role: "assistant",
        content: data.answer,
        context: data.context,
      }]);
    } catch {
      setLoading(false);
      setError("An error occurred. Please try again.");
    }
  };

  const regenerate = async () => {
    if (loading) return;
    // Find the last user message
    const lastUserMsg = [...messages].reverse().find(m => m.role === "user");
    if (!lastUserMsg) return;

    // Remove the last bot message
    setMessages(m => {
      const withoutLast = [...m];
      // Find and remove last assistant message
      for (let i = withoutLast.length - 1; i >= 0; i--) {
        if (withoutLast[i].role === "assistant") {
          withoutLast.splice(i, 1);
          break;
        }
      }
      return withoutLast;
    });

    setLoading(true);
    setError("");

    try {
      const history = messages.filter((m, i) => {
        // history up to (but not including) the last assistant message
        const lastAssistantIdx = [...messages].map(x => x.role).lastIndexOf("assistant");
        return i < lastAssistantIdx;
      });

      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: lastUserMsg.content, history }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.error) { setError(data.error); return; }
      setMessages(m => [...m, { role: "assistant", content: data.answer, context: data.context }]);
    } catch {
      setLoading(false);
      setError("An error occurred. Please try again.");
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
    setShowClearConfirm(false);
  };

  const lastBotIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  })();

  return (
    <div style={{
      minHeight: "100dvh", display: "flex", flexDirection: "column",
      backgroundColor: "var(--bg-page)", color: "var(--text-high)",
    }}>
      {showDisclaimer && <DisclaimerModal onClose={() => setShowDisclaimer(false)} stats={stats} />}
      {showClearConfirm && <ClearConfirm onConfirm={clearChat} onCancel={() => setShowClearConfirm(false)} />}

      {/* ── HEADER ── */}
      <header className="theme-surface" style={{
        position: "sticky", top: 0, zIndex: 40,
        backgroundColor: "var(--header-bg)",
        borderBottom: "1px solid var(--header-border)",
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
      }}>
        <div style={{
          maxWidth: "960px", margin: "0 auto", padding: "0 20px",
          height: "56px", display: "flex", alignItems: "center",
          justifyContent: "space-between",
        }}>
          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div className="theme-surface" style={{
              width: "32px", height: "32px", borderRadius: "8px",
              backgroundColor: "var(--accent)",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <Cpu style={{ width: "16px", height: "16px", color: "var(--accent-fg)" }} />
            </div>
            <div>
              <h1 style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-high)", margin: 0, lineHeight: 1.2 }}>
                Farhan's AI Assistant
              </h1>
              <p style={{ fontSize: "0.69rem", color: "var(--text-low)", margin: 0, lineHeight: 1 }}>
                RAG · Llama-3.3-70b · Cohere
              </p>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {messages.length > 0 && (
              <IconBtn onClick={() => setShowClearConfirm(true)} title="Clear conversation">
                <Trash2 style={{ width: "14px", height: "14px" }} />
              </IconBtn>
            )}
            <IconBtn onClick={() => setShowDisclaimer(true)} title="About">
              <Info style={{ width: "14px", height: "14px" }} />
            </IconBtn>
            <IconBtn onClick={toggle} title={isDark ? "Light mode" : "Dark mode"}>
              {isDark
                ? <Sun key="sun" className="theme-icon-enter" style={{ width: "14px", height: "14px" }} />
                : <Moon key="moon" className="theme-icon-enter" style={{ width: "14px", height: "14px" }} />
              }
            </IconBtn>
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main style={{
        flex: 1, display: "flex", flexDirection: "column",
        maxWidth: "960px", width: "100%", margin: "0 auto", minHeight: 0,
      }}>
        {error && (
          <div className="theme-surface" style={{
            margin: "12px 20px 0", padding: "10px 16px", borderRadius: "8px",
            backgroundColor: "var(--error-bg)", border: "1px solid var(--error-border)",
            color: "var(--error-fg)", fontSize: "0.8125rem", fontWeight: 500,
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <span>{error}</span>
            <button onClick={() => setError("")} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--error-fg)", padding: 0, display: "flex",
            }}>
              <X style={{ width: "14px", height: "14px" }} />
            </button>
          </div>
        )}

        {/* Messages */}
        <div className="no-scrollbar" style={{
          flex: 1, overflowY: "auto", padding: "24px 20px",
          display: "flex", flexDirection: "column", gap: "16px",
        }}>
          {messages.length === 0 && !loading && (
            <EmptyState setInput={setInput} stats={stats} />
          )}

          {messages.map((msg, i) => (
            <MessageBubble
              key={i}
              msg={msg}
              isLast={i === lastBotIdx}
              onRegenerate={msg.role === "assistant" && i === lastBotIdx ? regenerate : null}
            />
          ))}

          {loading && <TypingBubble status={typingStatus} />}

          <div ref={chatBottomRef} />
        </div>

        {/* ── INPUT FOOTER ── */}
        <div className="theme-surface" style={{
          position: "sticky", bottom: 0,
          backgroundColor: "var(--footer-bg)",
          borderTop: "1px solid var(--footer-border)",
          backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
          padding: "12px 20px 18px",
        }}>
          <InputForm
            input={input} setInput={setInput}
            onSubmit={askRag} loading={loading}
            inputRef={inputRef}
          />
          <p style={{
            textAlign: "center", fontSize: "0.69rem", color: "var(--text-low)",
            marginTop: "8px", marginBottom: 0, letterSpacing: "0.01em",
          }}>
            AI can make mistakes. Verify important information.
          </p>
        </div>
      </main>
    </div>
  );
}