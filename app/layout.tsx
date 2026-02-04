import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Reader",
  description: "Read chapters and notes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <style>{`
          .file-link {
            display: block;
            padding: 14px 16px;
            border-radius: 8px;
            text-decoration: none;
            color: #2c2c2c;
            font-size: 17px;
            font-family: 'Lora', serif;
            transition: background 0.15s;
          }
          .file-link:hover {
            background: #f0ece6;
          }
        `}</style>
      </head>
      <body
        style={{
          margin: 0,
          background: "#faf8f5",
          color: "#2c2c2c",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
