import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { PortalTransition } from "@/components/portal-bar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StreamForge — Watch • Join • Forge",
  description:
    "A premium cinematic entertainment control center. Stream, discover, and forge your entertainment universe.",
  keywords: ["streaming", "entertainment", "creator", "watch party", "live"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen antialiased">
        <AuthProvider>
          {children}
          <PortalTransition />
        </AuthProvider>
      </body>
    </html>
  );
}
