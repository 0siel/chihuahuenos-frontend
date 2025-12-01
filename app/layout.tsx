import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import AppNavbar from "../components/Navbar";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chihuahueños Travel",
  description: "Book your bus tickets easily",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-white`}
        suppressHydrationWarning
      >
        <Providers>
          <div className="w-[100vw] h-screen overflow-auto bg-white text-black">
            <AuthProvider>
              <AppNavbar />
              <main className="w-full h-[92vh]">
                {children}
              </main>
            </AuthProvider>
          </div>
        </Providers>
      </body>
    </html>
  );
}
