import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Farhan's AI Assistant",
  description:
    "Ask anything about Farhan Khan — powered by RAG: real document retrieval via Cohere embeddings, Supabase pgvector, and Groq Llama-3.3-70b.",
  keywords: ["RAG", "AI", "chatbot", "Farhan Khan", "Retrieval-Augmented Generation"],
  authors: [{ name: "Farhan Khan", url: "https://github.com/farhankhan0986" }],
  openGraph: {
    title: "Farhan's AI Assistant",
    description: "A RAG-powered AI chatbot that answers questions about Farhan Khan using real indexed documents.",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
