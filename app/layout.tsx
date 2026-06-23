import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zooli Vendor Panel",
  description: "Vendor partner dashboard for Zooli super-app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="h-full bg-[#F5F6FA] antialiased">{children}</body>
    </html>
  );
}
