import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Athletica - The Professional Sports Network",
  description:
    "Connect with athletes, coaches, scouts, and sports professionals worldwide. Build your career, discover talent, and grow your network on Athletica.",
  keywords: [
    "sports",
    "networking",
    "athletes",
    "coaches",
    "scouts",
    "tournaments",
    "professional sports",
  ],
  openGraph: {
    title: "Athletica - The Professional Sports Network",
    description:
      "Connect with athletes, coaches, scouts, and sports professionals worldwide.",
    siteName: "Athletica",
    type: "website",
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
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
