import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const BOOK_ROOT = path.resolve(process.cwd(), "..");

function safePath(slug: string): string | null {
  const filePath = path.join(BOOK_ROOT, decodeURIComponent(slug));
  if (!filePath.startsWith(BOOK_ROOT)) return null;
  return filePath;
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });

  const filePath = safePath(slug);
  if (!filePath || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const content = fs.readFileSync(filePath, "utf-8");
  return NextResponse.json({ content });
}

export async function PUT(req: NextRequest) {
  const { slug, content } = await req.json();
  if (!slug || typeof content !== "string") {
    return NextResponse.json({ error: "Missing slug or content" }, { status: 400 });
  }

  const filePath = safePath(slug);
  if (!filePath) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  fs.writeFileSync(filePath, content, "utf-8");
  return NextResponse.json({ ok: true });
}
