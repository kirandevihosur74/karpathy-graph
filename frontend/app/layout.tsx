import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Provider } from "@/components/Provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["200", "300", "400", "600"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Karpathy Context Graph",
  description:
    "Years of Karpathy's talks as one knowledge graph — TwelveLabs + OpenAI + Strands + Neo4j",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable}>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
