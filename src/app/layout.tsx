import type { Metadata } from "next";
import "./globals.css";
import Footer from "../components/ui/Footer";
import { Analytics } from "@vercel/analytics/react";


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
        <html lang="en">
            <head>
                <link
                    rel="preconnect"
                    href="https://fonts.googleapis.com"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body className="bg-background text-textPrimary font-sans antialiased">
                {children}
                <Analytics />
                <Footer />
            </body>
        </html>
    );
}
