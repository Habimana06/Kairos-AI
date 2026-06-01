import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { ToastNotifications } from "@/components/ToastNotifications";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Umurava Talent Screen",
  description: "AI-assisted recruiter screening with explainable rankings",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans antialiased">
        <Providers>
          {children}
          <ToastNotifications />
        </Providers>
      </body>
    </html>
  );
}
