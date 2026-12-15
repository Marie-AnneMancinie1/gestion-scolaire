import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Collège Horizon — Gestion Scolaire",
  description: "Application de gestion académique du Collège Horizon",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
