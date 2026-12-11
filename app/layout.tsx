import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Survei Kepuasan Orang Tua Murid — Qiza Education",
  description:
    "Survei kepuasan orang tua murid Qiza Education (Arafah (PG), Minna (TK-A), Ka'bah (TK-B)) — Cerdas, Ceria & Berakhlak.",
  icons: {
    icon: "/qiza-logo.png",
    shortcut: "/qiza-logo.png",
    apple: "/qiza-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F5F0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F7F5F0] text-[#1F2922] font-sans selection:bg-[#F18F52]/20">
        {children}
      </body>
    </html>
  );
}
