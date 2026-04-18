import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ridgeway Overnight Review",
  description:
    "An AI-first overnight intelligence workspace for Ridgeway Site operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
