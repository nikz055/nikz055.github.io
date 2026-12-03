import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import "./globals.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel", weight: ["400", "600", "700"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-body" });
const inter = Inter({ subsets: ["latin"], variable: "--font-ui" });

export const metadata: Metadata = {
  metadataBase: new URL("https://nikz055.github.io"),
  title: "Nikhil Rajiv | Computer Vision Engineer · LLM Engineer · Edge AI Engineer",
  description:
    "Portfolio of Nikhil Rajiv, M.Tech AI student and Computer Vision / LLM / Edge AI Engineer who makes vision and language models fast enough for edge devices. Explore it as a blocky pixel world, or switch to Recruiter mode.",
  openGraph: {
    title: "Nikhil Rajiv · explore my portfolio as a pixel world",
    description: "Computer Vision Engineer · LLM Engineer · Edge AI Engineer.",
    url: "https://nikz055.github.io",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#5ca7ff" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="day" className={`${pixel.variable} ${mono.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
