"use client"
import { useState, useRef, useEffect } from "react";
import { SendHorizonal, Bot, User, Cpu } from "lucide-react";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]); // [{ role, content, context? }]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const chatBottomRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom on new message
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, loading]);

  const askRag = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    // Add user's question to messages
    setMessages((msgs) => [
      ...msgs,
      { role: "user", content: input }
    ]);
    setLoading(true);
    setError("");
    const currentInput = input;
    setInput("");

    // Call API
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: currentInput }),
      });
      const data = await response.json();
      setLoading(false);

      if (data.error) {
        setError(data.error);
        return;
      }

      // Add response to messages
      setMessages((msgs) => [
        ...msgs,
        { role: "assistant", content: data.answer, context: data.context }
      ]);
    } catch (err) {
      setLoading(false);
      setError("An error occurred. Please try again.");
    }
  };

  return (
    <>
    <DisclaimerModal />
    <div className="flex flex-col justify-center items-center bg-gray-950 min-h-screen font-sans selection:bg-purple-500/30">

      {/* Background ambient glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none" />

      <main className="flex w-full flex-col h-[100dvh] items-center p-4 lg:p-10 z-10">

        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-3 mb-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl">
          <Cpu className="w-5 h-5 text-purple-400" />
          <h1 className="text-xl font-bold bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent tracking-wide">
            RAG AI CHATBOT
          </h1>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm backdrop-blur-md">
            {error}
          </div>
        )}

        {/* Chat Container */}
        <div className="flex-1 w-full max-w-4xl flex flex-col justify-between bg-gray-900/60 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">

          <div className="flex-1 overflow-y-auto p-4 lg:p-8 flex flex-col gap-6 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

            {messages.length === 0 && !loading && (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-4">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <Bot className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-lg font-medium text-gray-400">How can I help you today?</p>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-4 w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {/* AI Avatar */}
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30 mt-1">
                    <Bot className="w-4 h-4 text-purple-400" />
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`relative px-5 py-3.5 max-w-[85%] lg:max-w-[75%] rounded-2xl text-sm lg:text-base leading-relaxed ${msg.role === "user"
                    ? "bg-linear-to-br from-purple-600 to-blue-600 text-white rounded-tr-sm shadow-lg shadow-purple-900/20"
                    : "bg-white/5 text-gray-200 border border-white/10 rounded-tl-sm"
                    }`}
                >
                  {/* Markdown-like simple rendering (handling bold and newlines) */}
                  <div className="whitespace-pre-wrap">
                    {msg.content.split('**').map((text, idx) =>
                      idx % 2 === 1 ? <strong key={idx} className="font-bold text-white">{text}</strong> : text
                    )}
                  </div>
                </div>

                {/* User Avatar */}
                {msg.role === "user" && (
                  <div className="w-8 h-8 shrink-0 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-500/30 mt-1">
                    <User className="w-4 h-4 text-blue-400" />
                  </div>
                )}
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex gap-4 w-full justify-start">
                <div className="w-8 h-8 shrink-0 rounded-full bg-purple-500/20 flex items-center justify-center border border-purple-500/30 mt-1">
                  <Bot className="w-4 h-4 text-purple-400" />
                </div>
                <div className="bg-white/5 border border-white/10 px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 lg:p-6 bg-gray-900/80 border-t border-white/10 backdrop-blur-xl">
            <form
              onSubmit={askRag}
              className="relative flex items-center max-w-4xl mx-auto bg-black/40 rounded-full border border-white/10 overflow-hidden focus-within:border-purple-500/50 focus-within:bg-black/60 transition-all duration-300 shadow-inner"
            >
              <input
                type="text"
                placeholder="Ask something about the knowledge base..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 bg-transparent px-6 py-4 text-gray-200 placeholder-gray-500 outline-none text-sm lg:text-base disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="absolute right-2 p-2.5 rounded-full bg-purple-600 text-white hover:bg-purple-500 disabled:bg-white/5 disabled:text-gray-500 transition-all duration-200 active:scale-95 flex items-center justify-center group"
              >
                <SendHorizonal className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>
            <p className="text-center text-xs text-gray-600 mt-3 font-medium tracking-wide w-full">
              AI can make mistakes. Verify important information.
            </p>
          </div>
        </div>
      </main>
    </div>
    </>
  );
}


function DisclaimerModal() {
  const [open, setOpen] = useState(true);

  // Prevent scroll when modal open
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed z-50 inset-0 bg-black/60 flex items-center justify-center backdrop-blur-md">
      <div className="bg-gray-900/90 border border-white/10 max-w-md w-full mx-4 rounded-3xl shadow-2xl p-6 md:p-8 relative flex flex-col gap-4 max-h-[85vh] overflow-y-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          onClick={() => setOpen(false)}
          className="absolute right-5 top-5 cursor-pointer text-gray-400 hover:text-white text-2xl transition-colors duration-200"
          aria-label="Close disclaimer"
        >
          &times;
        </button>
        
        <div className="mb-2 bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-bold text-2xl text-center">
          About this AI Chatbot
        </div>
        
        <p className="text-sm text-gray-300 leading-relaxed">
          <b className="text-white">Welcome!</b> This is a <b className="text-white">Retrieval-Augmented Generation (RAG)</b> AI chatbot.
        </p>
        
        <p className="text-sm text-gray-300 leading-relaxed">
          <span className="font-semibold text-purple-400">What’s different?</span> Unlike ordinary AI chatbots that guess based on general training, <span className="font-semibold text-white">RAG bots search real documents</span> and use those results as “grounded” context to give factual, verifiable answers.
        </p>
        
        <div className="text-sm text-gray-300 leading-relaxed">
          <b className="text-white mb-2 block">Behind the Scenes (The Pipeline):</b>
          <ol className="list-decimal ml-5 flex flex-col gap-2">
            <li><b className="text-white">Scraper & Chunker:</b> Raw websites are scraped using <span className="text-blue-400">Cheerio</span> and split into intelligent, readable text chunks.</li>
            <li><b className="text-white">Vector Embeddings:</b> Those chunks are passed through <span className="text-purple-400">Cohere</span> to create mathematical representations (vectors), which are stored in a <span className="text-green-400">Supabase pgvector</span> database.</li>
            <li><b className="text-white">Semantic Retrieval:</b> Your question is vectorized to find the most mathematically relevant context chunks in the database in milliseconds.</li>
            <li><b className="text-white">Generation:</b> <span className="text-orange-400">Groq (Llama-3.3-70b)</span> reads those specific chunks and forms a natural answer <b className="text-purple-400">based strictly on the retrieved data</b>.</li>
          </ol>
        </div>
        
        <p className="text-xs text-gray-400 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/10 mt-2">
          <span className="text-blue-400 font-semibold mb-1 block">Note</span>
          The AI cannot answer outside the indexed dataset. For best results, ask about the content currently embedded.
        </p>
        
        <div className="mt-4 flex justify-center w-full">
          <button
            onClick={() => setOpen(false)}
            className="w-full bg-purple-600 cursor-pointer hover:bg-purple-500 text-white font-medium rounded-xl py-3 px-5 transition-all duration-200 active:scale-95 shadow-lg shadow-purple-900/50 outline-none"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}