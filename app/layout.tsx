import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const title = "Abhiram Nagabothu, software engineer";
const description =
  "Software engineer at Societe Generale Global Solution Centre in Bengaluru. Work, projects you can play with, quantum and biomedical research, and how to get in touch.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body className="tone-night">{children}</body>
    </html>
  );
}
