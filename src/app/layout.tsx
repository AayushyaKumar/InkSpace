import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InkSpace - Collaborative Drawing & Whiteboard",
  description:
    "Create beautiful drawings, diagrams, and notes with InkSpace. A modern, infinite canvas whiteboard with real-time collaboration features.",
  keywords: "drawing, whiteboard, canvas, collaboration, diagrams, notes",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Outfit:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#09090f] text-white font-['Inter']">
        {children}
      </body>
    </html>
  );
}
