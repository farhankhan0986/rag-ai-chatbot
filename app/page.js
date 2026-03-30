"use client"
import { useState } from "react";
import { SendHorizonal } from "lucide-react";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages([...messages, input]);
    setInput("");
  }

  return (
    <div className="flex flex-col justify-center items-center dark:bg-slate-800 min-h-screen">
      <main className="flex w-full flex-col h-screen items-center gap-10 mt-20">

        <div className="px-6 py-2 rounded-3xl text-xl font-semibold bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-lg border border-slate-500">
          RAG AI CHATBOT
        </div>

        <div className="lg:w-[500px] w-[300px] lg:h-[500px] h-[300px] rounded-3xl p-6 bg-amber-50 text-black flex flex-col justify-between">

          {/* Display typed text */}
          <div className="flex-1 overflow-auto flex flex-col gap-2">
            {messages.map((msg, i) => (
              <p key={i} className="bg-slate-600 text-white px-3 py-2 rounded-2xl self-end max-w-[70%]">{msg}</p>
            ))}
          </div>

          {/* Input */}
          <div className="flex justify-center items-end gap-2">
            <input
              type="text"
              placeholder="Type Something..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="bg-white w-[400px] px-4 py-2 rounded-lg outline-none"
            />
            <button onClick={handleSend}
              className="bg-slate-600 p-2 rounded-xl cursor-pointer hover:bg-slate-700 active:scale-95 transition-all duration-100" >
              <SendHorizonal className="text-white text-lg" />
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}