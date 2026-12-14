import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Intro from "@/components/Intro";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Emilio Regalado | Full Stack Developer",
  description:
    "Portfolio of Emilio Regalado, full stack developer with a backend focus and U.S. Army veteran.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement;if(localStorage.getItem("theme")==="light")d.dataset.theme="light";d.dataset.intro=sessionStorage.getItem("introSeen")||matchMedia("(prefers-reduced-motion: reduce)").matches?"skip":"play"}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Intro />
        <Nav />
        {children}
      </body>
    </html>
  );
}
