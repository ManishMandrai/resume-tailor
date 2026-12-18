import type { Metadata } from "next";
import "./globals.css";
import Footer from "../components/ui/Footer";
import { Analytics } from "@vercel/analytics/react";
import { Inter } from "next/font/google";


const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AI Resume Tailor — Tailor Your Resume to Any Job",
  description:
    "Upload your resume, paste a job description, and let AI rewrite your resume with the right keywords. Download a polished, ATS-friendly PDF in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-background text-textPrimary font-sans antialiased">
        {children}
        <Analytics />
        <Footer />
      </body>
    </html>
  );
}