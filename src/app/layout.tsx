import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SW License Builder — SolidWorks FlexNet Options File Visual Builder",
  description: "Visual builder for SolidWorks SolidNetWork License Manager options files. Create INCLUDE, EXCLUDE, RESERVE, MAX, TIMEOUT rules with validation and export.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
