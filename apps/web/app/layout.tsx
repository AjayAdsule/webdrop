import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WebDrop",
  description: "AirDrop for the Web",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
