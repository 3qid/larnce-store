import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
//  الاستيراد الصحيح باستخدام المسار المباشر
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Larnce Store",
  description:
    "Shop card games, board games and game tables with fast delivery across the UAE.",
  icons: {
    icon: "/larnce-icon.svg",
    shortcut: "/larnce-icon.svg",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider>
          <Navbar />

          <main className="flex-grow">
            {children}
          </main>

          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}