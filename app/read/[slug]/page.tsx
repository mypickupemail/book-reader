import fs from "fs";
import path from "path";
import ReadingView from "./ReadingView";

const BOOK_ROOT = path.resolve(process.cwd(), "..");

export const dynamic = "force-dynamic";

function formatTitle(slug: string): string {
  const name = decodeURIComponent(slug)
    .replace(/\.md$/, "")
    .split("/")
    .pop()!;
  return name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ReadPage({ params }: { params: { slug: string } }) {
  const filePath = path.join(BOOK_ROOT, decodeURIComponent(params.slug));

  if (!filePath.startsWith(BOOK_ROOT) || !fs.existsSync(filePath)) {
    return (
      <div style={{ padding: 60, textAlign: "center", color: "#999" }}>
        File not found.
      </div>
    );
  }

  const content = fs.readFileSync(filePath, "utf-8");
  const title = formatTitle(params.slug);

  return <ReadingView title={title} content={content} slug={params.slug} />;
}
