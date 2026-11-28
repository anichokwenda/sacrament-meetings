import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap", // optimization
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.AUTH_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Sacrament Meeting Planner",
    template: "%s | Sacrament Meeting Planner",
  },
  description:
    "Plan, view, and print Harare West Ward sacrament meeting agendas.",
  openGraph: {
    title: "Sacrament Meeting Planner",
    description:
      "Plan, view, and print Harare West Ward sacrament meeting agendas.",
    type: "website",
    images: [
      {
        url: "/images/chapel.svg",
        width: 800,
        height: 600,
        alt: "Harare West Ward chapel interior",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--background)]">
        <Header />
        <main className="mx-auto max-w-5xl w-full px-6 py-8 flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}