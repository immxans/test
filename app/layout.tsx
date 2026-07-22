import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Seatwise — Classroom Seating Chart Builder",
  description:
    "Drag-and-drop seating charts that match your real classroom. Save unlimited layouts, type names right on the desks, and export to print.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
