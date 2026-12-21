import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ጃJa AI — Intelligence, amplified",
  description: "A unified AI workspace for thinking, creating, and building.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
