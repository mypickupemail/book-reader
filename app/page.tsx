import fs from "fs";
import path from "path";
import Link from "next/link";

const BOOK_ROOT = path.resolve(process.cwd(), "..");

interface FileEntry {
  name: string;
  path: string;
  folder: string;
}

function getMarkdownFiles(): FileEntry[] {
  const files: FileEntry[] = [];

  function scan(dir: string, folder: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith(".") || entry.name === "reader") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scan(full, entry.name);
      } else if (entry.name.endsWith(".md")) {
        files.push({
          name: entry.name.replace(".md", ""),
          path: path.relative(BOOK_ROOT, full),
          folder,
        });
      }
    }
  }

  scan(BOOK_ROOT, "");
  return files;
}

function formatName(name: string): string {
  return name
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const dynamic = "force-dynamic";

export default function Home() {
  const files = getMarkdownFiles();

  const grouped: Record<string, FileEntry[]> = {};
  for (const f of files) {
    const key = f.folder || "root";
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(f);
  }

  const folderOrder = ["chapters", "characters", "root"];
  const folderLabels: Record<string, string> = {
    chapters: "Chapters",
    characters: "Characters",
    root: "Overview",
  };

  return (
    <div
      style={{
        maxWidth: 640,
        margin: "0 auto",
        padding: "60px 24px",
      }}
    >
      <h1
        style={{
          fontFamily: "'Lora', serif",
          fontSize: 32,
          fontWeight: 600,
          marginBottom: 8,
          color: "#1a1a1a",
        }}
      >
        Book Reader
      </h1>
      <p
        style={{
          fontSize: 15,
          color: "#888",
          marginBottom: 48,
          lineHeight: 1.5,
        }}
      >
        Select a file to start reading.
      </p>

      {folderOrder.map((key) => {
        const items = grouped[key];
        if (!items) return null;
        return (
          <div key={key} style={{ marginBottom: 40 }}>
            <h2
              style={{
                fontSize: 13,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#999",
                marginBottom: 12,
              }}
            >
              {folderLabels[key] || key}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {items.map((f) => (
                <Link
                  key={f.path}
                  href={`/read/${encodeURIComponent(f.path)}`}
                  className="file-link"
                >
                  {formatName(f.name)}
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
