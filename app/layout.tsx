import type { Metadata } from "next";
import { Manrope } from "next/font/google";

import { AppProviders } from "@/providers/app-providers";

import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: "Kairex",
  description:
    "Kairex is a production-ready hospitality talent platform with Firebase authentication, dynamic CV creation, talent discovery, and employer wallet infrastructure."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} font-sans antialiased`}>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
