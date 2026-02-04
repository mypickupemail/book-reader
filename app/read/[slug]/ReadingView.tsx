"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

const MIN_SIZE = 14;
const MAX_SIZE = 28;
const DEFAULT_SIZE = 19;
const STEP = 2;

export default function ReadingView({
  title,
  content: initialContent,
  slug,
}: {
  title: string;
  content: string;
  slug: string;
}) {
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [commandMode, setCommandMode] = useState(false);
  const [commandText, setCommandText] = useState("");
  const [showNoteSuggestion, setShowNoteSuggestion] = useState(false);
  const [noteMode, setNoteMode] = useState(false);
  const [noteText, setNoteText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const commandRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLInputElement>(null);

  const decrease = () => setFontSize((s) => Math.max(MIN_SIZE, s - STEP));
  const increase = () => setFontSize((s) => Math.min(MAX_SIZE, s + STEP));

  const save = useCallback(async (text: string) => {
    setSaving(true);
    await fetch("/api/file", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, content: text }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }, [slug]);

  const toggleEdit = useCallback(() => {
    if (editing) {
      save(content);
      setEditing(false);
    } else {
      setEditing(true);
    }
  }, [editing, content, save]);

  // Focus textarea when entering edit mode
  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.scrollTop = 0;
    }
  }, [editing]);

  // Focus command input when entering command mode
  useEffect(() => {
    if (commandMode && commandRef.current) {
      commandRef.current.focus();
    }
  }, [commandMode]);

  // Focus note input
  useEffect(() => {
    if (noteMode && noteRef.current) {
      noteRef.current.focus();
    }
  }, [noteMode]);

  // Global / key listener for command mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (editing || commandMode || noteMode) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "/") {
        e.preventDefault();
        setCommandMode(true);
        setCommandText("");
        setShowNoteSuggestion(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [editing, commandMode, noteMode]);

  // Keyboard shortcut: Cmd+S to save in edit mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s" && editing) {
        e.preventDefault();
        save(content);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [editing, content, save]);

  const handleCommand = (text: string) => {
    if (text === "note" || text === "n") {
      setCommandMode(false);
      setCommandText("");
      setNoteMode(true);
      setNoteText("");
    } else {
      setCommandMode(false);
      setCommandText("");
    }
  };

  const handleCommandKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setCommandMode(false);
      setCommandText("");
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (showNoteSuggestion) {
        handleCommand("note");
      } else {
        handleCommand(commandText);
      }
      return;
    }
    if (e.key === "Tab" && showNoteSuggestion) {
      e.preventDefault();
      setCommandText("note");
      setShowNoteSuggestion(false);
    }
  };

  const handleCommandChange = (val: string) => {
    setCommandText(val);
    setShowNoteSuggestion(
      val.length > 0 && "note".startsWith(val.toLowerCase())
    );
  };

  const insertNote = async () => {
    if (!noteText.trim()) {
      setNoteMode(false);
      return;
    }
    const note = `\n\n[${noteText.trim()}]\n`;
    const updated = content + note;
    setContent(updated);
    await save(updated);
    setNoteMode(false);
    setNoteText("");
  };

  const handleNoteKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setNoteMode(false);
      setNoteText("");
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      insertNote();
    }
  };

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh" }}>
      {/* Top bar */}
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "rgba(250, 248, 245, 0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #e8e4de",
          zIndex: 10,
          padding: "12px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "#888",
            fontSize: 14,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M10 12L6 8L10 4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Save indicator */}
          {saved && (
            <span style={{ fontSize: 12, color: "#6b9e6b", fontWeight: 500 }}>
              Saved
            </span>
          )}
          {saving && (
            <span style={{ fontSize: 12, color: "#aaa" }}>Saving...</span>
          )}

          {/* Edit toggle */}
          <button
            onClick={toggleEdit}
            style={{
              height: 36,
              padding: "0 14px",
              border: editing ? "1px solid #7a9ec7" : "1px solid #ddd",
              borderRadius: 8,
              background: editing ? "#e8f0f8" : "white",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              color: editing ? "#4a7bab" : "#555",
            }}
          >
            {editing ? "Done" : "Edit"}
          </button>

          {/* Font controls */}
          <button
            onClick={decrease}
            disabled={fontSize <= MIN_SIZE}
            style={{
              width: 36,
              height: 36,
              border: "1px solid #ddd",
              borderRadius: 8,
              background: "white",
              cursor: fontSize <= MIN_SIZE ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: fontSize <= MIN_SIZE ? "#ccc" : "#555",
              fontWeight: 300,
            }}
            aria-label="Decrease font size"
          >
            &minus;
          </button>
          <span
            style={{
              fontSize: 12,
              color: "#aaa",
              width: 32,
              textAlign: "center",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {fontSize}
          </span>
          <button
            onClick={increase}
            disabled={fontSize >= MAX_SIZE}
            style={{
              width: 36,
              height: 36,
              border: "1px solid #ddd",
              borderRadius: 8,
              background: "white",
              cursor: fontSize >= MAX_SIZE ? "default" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: fontSize >= MAX_SIZE ? "#ccc" : "#555",
              fontWeight: 300,
            }}
            aria-label="Increase font size"
          >
            +
          </button>
        </div>
      </div>

      {/* Command palette */}
      {commandMode && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.3)",
            zIndex: 100,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            paddingTop: 120,
          }}
          onClick={() => { setCommandMode(false); setCommandText(""); }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 12,
              boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
              width: 400,
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #eee" }}>
              <span style={{ color: "#bbb", fontSize: 16, marginRight: 8 }}>/</span>
              <input
                ref={commandRef}
                type="text"
                value={commandText}
                onChange={(e) => handleCommandChange(e.target.value)}
                onKeyDown={handleCommandKey}
                placeholder="Type a command..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: 16,
                  fontFamily: "'Inter', sans-serif",
                  background: "transparent",
                }}
              />
            </div>
            {showNoteSuggestion && (
              <div
                style={{
                  padding: "10px 16px",
                  cursor: "pointer",
                  background: "#f5f3f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
                onClick={() => handleCommand("note")}
              >
                <div>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>note</span>
                  <span style={{ color: "#999", fontSize: 13, marginLeft: 10 }}>
                    Add an inline note [your text]
                  </span>
                </div>
                <span style={{ fontSize: 11, color: "#bbb", background: "#e8e5e0", padding: "2px 6px", borderRadius: 4 }}>
                  Enter
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Note input bar */}
      {noteMode && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            background: "white",
            borderTop: "1px solid #e0dbd3",
            padding: "16px 24px",
            zIndex: 100,
            boxShadow: "0 -4px 20px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            <div style={{ fontSize: 12, color: "#999", marginBottom: 8, fontWeight: 500 }}>
              ADD NOTE — press Enter to save, Esc to cancel
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: "#bbb", fontSize: 18 }}>[</span>
              <input
                ref={noteRef}
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={handleNoteKey}
                placeholder="Type your note..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: 16,
                  fontFamily: "'Lora', serif",
                  background: "transparent",
                  color: "#c47d2e",
                }}
              />
              <span style={{ color: "#bbb", fontSize: 18 }}>]</span>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <article
        style={{
          maxWidth: 640,
          margin: "0 auto",
          padding: "48px 24px 120px",
        }}
      >
        <h1
          style={{
            fontFamily: "'Lora', serif",
            fontSize: Math.round(fontSize * 1.7),
            fontWeight: 600,
            lineHeight: 1.2,
            marginBottom: 40,
            color: "#1a1a1a",
          }}
        >
          {title}
        </h1>

        {editing ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{
              width: "100%",
              minHeight: "70vh",
              border: "1px solid #ddd",
              borderRadius: 8,
              padding: 20,
              fontFamily: "'Lora', serif",
              fontSize,
              lineHeight: 1.75,
              color: "#2c2c2c",
              background: "white",
              outline: "none",
              resize: "vertical",
              boxSizing: "border-box",
            }}
          />
        ) : (
          <div
            style={{
              fontFamily: "'Lora', serif",
              fontSize,
              lineHeight: 1.75,
              color: "#2c2c2c",
            }}
            className="prose"
          >
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1
                    style={{
                      fontSize: Math.round(fontSize * 1.5),
                      fontWeight: 600,
                      marginTop: "1.8em",
                      marginBottom: "0.6em",
                      lineHeight: 1.3,
                    }}
                  >
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2
                    style={{
                      fontSize: Math.round(fontSize * 1.25),
                      fontWeight: 600,
                      marginTop: "1.6em",
                      marginBottom: "0.5em",
                      lineHeight: 1.3,
                    }}
                  >
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3
                    style={{
                      fontSize: Math.round(fontSize * 1.1),
                      fontWeight: 600,
                      marginTop: "1.4em",
                      marginBottom: "0.4em",
                      lineHeight: 1.3,
                    }}
                  >
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p style={{ marginBottom: "1.2em" }}>{children}</p>
                ),
                blockquote: ({ children }) => (
                  <blockquote
                    style={{
                      borderLeft: "3px solid #d4cfc7",
                      margin: "1.5em 0",
                      paddingLeft: "1.2em",
                      color: "#666",
                      fontStyle: "italic",
                    }}
                  >
                    {children}
                  </blockquote>
                ),
                hr: () => (
                  <hr
                    style={{
                      border: "none",
                      borderTop: "1px solid #e0dbd3",
                      margin: "2.5em 0",
                    }}
                  />
                ),
                em: ({ children }) => (
                  <em style={{ fontStyle: "italic" }}>{children}</em>
                ),
                strong: ({ children }) => (
                  <strong style={{ fontWeight: 600 }}>{children}</strong>
                ),
                ul: ({ children }) => (
                  <ul
                    style={{
                      paddingLeft: "1.5em",
                      marginBottom: "1.2em",
                    }}
                  >
                    {children}
                  </ul>
                ),
                li: ({ children }) => (
                  <li style={{ marginBottom: "0.4em" }}>{children}</li>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
          </div>
        )}
      </article>

      {/* Hint for / command */}
      {!editing && !commandMode && !noteMode && (
        <div
          style={{
            position: "fixed",
            bottom: 16,
            right: 20,
            fontSize: 12,
            color: "#ccc",
          }}
        >
          Press <span style={{ background: "#eee", padding: "2px 6px", borderRadius: 3, fontFamily: "monospace" }}>/</span> for commands
        </div>
      )}
    </div>
  );
}
