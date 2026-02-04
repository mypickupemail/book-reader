"use client";

import { useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

const MIN_SIZE = 14;
const MAX_SIZE = 28;
const DEFAULT_SIZE = 19;
const STEP = 2;

export default function ReadingView({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  const [fontSize, setFontSize] = useState(DEFAULT_SIZE);

  const decrease = () => setFontSize((s) => Math.max(MIN_SIZE, s - STEP));
  const increase = () => setFontSize((s) => Math.min(MAX_SIZE, s + STEP));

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

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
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
      </article>
    </div>
  );
}
