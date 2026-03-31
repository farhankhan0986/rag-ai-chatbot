<div align="center">

# 🤖 Web Chatbot RAG System
**A full-stack Retrieval-Augmented Generation (RAG) conversational agent built with Next.js, Groq, Cohere, and Supabase.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Cohere](https://img.shields.io/badge/Cohere-Embeddings-3959A8?style=flat-square)](https://cohere.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3-F55036?style=flat-square)](https://groq.com/)

---

![UI Preview](https://img.shields.io/badge/UI_Preview-Chatbot-amber?style=for-the-badge)

</div>

## 📖 Overview

**Web Chatbot RAG** is a highly intelligent, specialized chatbot designed to converse with users naturally based on custom knowledge bases. It uses **Retrieval-Augmented Generation (RAG)** to scrape websites, chunk their text, embed the knowledge using Cohere, store it in Supabase (pgvector), and finally generate accurate, context-aware answers using the blazing-fast Groq inference API & Llama-3.3-70b.

## ✨ Features

- **🕸️ Automated Web Scraping & Ingestion**: Give it a URL, and it scrapes and cleans the content using `cheerio`.
- **🧩 Smart Text Chunking**: Breaks large documents into smaller semantic chunks for highly relevant similarity search.
- **🧠 Advanced Embeddings**: Uses `Cohere` (`embed-english-v3.0`) for high-quality semantic vector embeddings.
- **🗄️ Vector Database**: Backed by `Supabase` and `pgvector` to store chunks and perform blazing-fast cosine similarity searches (`top-K`).
- **⚡ Ultra-Fast LLM Inference**: Powered by `Groq` API running `Llama-3.3-70b-versatile` to answer queries naturally.
- **🎭 Human-Like Persona**: System prompt engineering ensures the chatbot handles greetings and small talk natively, hiding all mechanical RAG operations conceptually behind the scenes.
- **🎨 Beautiful UI**: Crafted using modern Next.js 16 App Router and styled with TailwindCSS v4 to provide a sleek chat interface.

## 🏗️ Architecture Stack

| Concept | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router), React 19 |
| **Styling** | TailwindCSS v4 |
| **Scraping** | `cheerio` |
| **Embeddings** | Cohere API (`embed-english-v3.0`) |
| **Database & Vector Search** | Supabase (`pgvector`, PostgreSQL RPC functions) |
| **LLM Inference** | Groq API (`llama-3.3-70b-versatile`) |


# RAG AI Chatbot

A **Retrieval-Augmented Generation (RAG) chatbot** built with Next.js (App Router), Supabase (with pgvector), and Groq or Cohere as the LLM backend.  
> Ask questions about your own documents, website, portfolio, or any embedded dataset with efficient semantic search and verifiable source citations.

<br>

## 🚀 Demo

- **Frontend:** Conversational chat UI with context/citations for every AI answer.
- **Backend:** RAG pipeline—vector embedding, nearest-neighbor search, prompt engineering, and LLM API (Groq/Cohere).
- **Self-hosted:** Deploy to Vercel and answer questions based only on what you embedded.

---

## 🗂️ Project Structure

```
web-chatbot-rag/
├── app/
│   ├── page.js                 # Main Chat UI component
│   └── api/
│       ├── ask/route.js        # RAG Search + Groq LLM Endpoint
│       └── ingest/route.js     # Web scraping + Chunking + Embedding ingestion
├── lib/
│   ├── chunker.js              # Logic to split text into optimal chunks
│   ├── embedding.js            # Calls Cohere API for vectors
│   ├── retrieve.js             # Calls Supabase RPC for Top-K matching
│   ├── scraper.js              # Cheerio-based web scraping
│   └── supabase.js             # Supabase client initialization
├── .env                        # Local secrets
└── package.json                # Project dependencies
```

---

## ⚡️ Features

- **Automated Web Scraping:** Point the built-in ingestion API at a URL and it scrapes, chunks, and embeds the page automatically via `cheerio`.
- **Semantic retrieval:** Finds the most relevant data chunks from your `websites` and vector tables using pgvector and Supabase.
- **LLM-complete answers:** Combines top-K context with LLM (Groq Llama-3.3-70b) to generate concise, accurate, conversational responses.
- **Source citations:** Every answer includes “context used” so answers are verifiable.
- **Frontend chat UI:** Beautiful, responsive, production-grade chatbox with user/AI roles and citation display.
- **Instant deployment:** Fully compatible with Vercel (works locally and on production HTTPS).

---

## 🛠️ Setup

### 1. **Clone and Install**

```bash
git clone https://github.com/yourusername/rag-chatbot.git
cd rag-chatbot
npm install
```

### 2. **Supabase Setup**

- [Create a Supabase project](https://app.supabase.com/)
- Enable the [pgvector extension](https://supabase.com/docs/guides/database/extensions/pgvector)
- Make a table like:

  ```sql
  create table website_embeddings (
    id serial primary key,
    url text,
    created_at timestamptz default now(),
    embedding vector(1024),  -- pgvector extension
    chunk_text text,
    chunk_index int,
    website_id int
  );
  ```

- Create the top-K SQL search function (example for cosine):

  ```sql
  create or replace function match_website_embeddings(
    query_embedding vector(1024),
    match_count int default 5
  )
  returns table (
    id int,
    chunk_text text,
    url text,
    chunk_index int,
    similarity float
  )
  language plpgsql
  as $$
  begin
    return query
      select
        website_embeddings.id,
        website_embeddings.chunk_text,
        website_embeddings.url,
        website_embeddings.chunk_index,
        1 - (website_embeddings.embedding <#> query_embedding) as similarity
      from
        website_embeddings
      order by
        website_embeddings.embedding <#> query_embedding
      limit match_count;
  end;
  $$;
  ```

- Insert your content in `website_embeddings` (write a script, or use SQL/CSV uploader).

### 3. **Environment Variables**

Create `.env` (or `.env.local`) with:

```
# SUPABASE
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-service-role-key

# RAG Model Provider (choose one)
COHERE_API_KEY=your-cohere-api-key
GROQ_API_KEY=your-groq-api-key

# (For OpenAI, if you switch later)
# OPENAI_API_KEY=your-openai-api-key
```

> **For production:** Set these in Vercel Dashboard’s “Environment Variables”—never commit keys.

### 4. **Embed & Index Your Data**

- Use the built-in `POST /api/ingest` endpoint! Send a JSON payload like `{ "url": "https://example.com" }`.
- The API will automatically scrape the site using `cheerio`, split the text via `lib/chunker.js`, generate Cohere vectors via `lib/embedding.js`, and store them in Supabase.

---

## 🖥️ Local Development

```bash
npm run dev
# Then open http://localhost:3000
```

- Type a question, get answers!
- The chatbot answers **only using your embedded data**.

---

## 🚀 **Deploy on Vercel**

1. Connect your repo → [Vercel](https://vercel.com/)
2. Set env vars on Vercel dashboard.
3. Hit deploy.  
   - Frontend = `/app/page.jsx`
   - API = `/app/api/ask/route.js` (runs on serverless, API keys secure)
4. Share your app!  
   (e.g., `https://yourapp.vercel.app`)

---

## 🙋‍♂️ **How Does It Work?**

1. **User Message:**  
   Chat UI posts question to `/api/ask`.
2. **Server API Route:**  
   - Embeds the question (vector via Cohere/Groq).
   - Finds top-K most similar `chunk_text` in `website_embeddings` using pgvector.
   - Builds a prompt:  
     > Context:\n[chunk 1...]\n[chunk 2...]\n\nQuestion: X
   - Calls LLM API (Groq, Cohere, etc.) with strict grounding instruction.
   - Returns LLM answer + cited chunks.
3. **UI:**  
   Shows chat with answer AND context used, so all responses are explainable.

---

## 🕵️‍♂️ Security & API Keys

- **Never** expose API keys (Cohere, Groq, Supabase “service” keys) in browser JS.
- All key usage happens in `/app/api/ask/route.js` (server-only code).
- Use Vercel’s encrypted environment variable handling in production.

---

## 💡 Customization

- **Bring your own data:**  
  Add/crawl/chunk/ingest your docs, site, blog, or knowledge base!
- **Switch model:**  
  Change to OpenAI, Claude, Cohere, Groq by updating the API call in the route.
- **UI tweaks:**  
  Update `/app/page.jsx` for multi-turn, uploads, streaming, etc.

---

## 👥 Use Cases

- Portfolio/resume Q&A  
- Company or product docs searchbot  
- Support/FAQ bot  
- Internal KB assistant  
- “Chat with my website” (if you build ingestion/upload flow)

---

## 📝 Example Question

```
Is farhankhan0986 a good developer?
```

- The chatbot will ONLY answer based on your embedded data. If not present, it responds honestly.

---

## 🏗️ Extending (Ideas)

- Allow users to upload PDFs or paste URLs (crawl and embed on the fly)
- Multi-turn memory
- Conversation streaming
- Admin dashboard for what’s embedded
- Usage/rate limiting

---

## 🙏 Credits

- [Supabase](https://supabase.com/) for Postgres + pgvector
- [Groq](https://groq.com/) and [Cohere](https://cohere.com/) for blazing fast LLM APIs
- [Cheerio](https://cheerio.js.org/) for lightning-fast HTML parsing
- [Next.js 16](https://nextjs.org/) App Router, React 19, and TailwindCSS v4

---

## 📄 License

MIT

---

> Star or fork this repo if you found it useful!  
> PRs for new LLM backends, prompt optimizations, or chunking improvements are welcome.


<div align="center">

# 🤖 Web Chatbot RAG System
**A full-stack Retrieval-Augmented Generation (RAG) conversational agent built with Next.js, Groq, Cohere, and Supabase.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Cohere](https://img.shields.io/badge/Cohere-Embeddings-3959A8?style=flat-square)](https://cohere.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3-F55036?style=flat-square)](https://groq.com/)

---

![UI Preview](https://img.shields.io/badge/UI_Preview-Chatbot-amber?style=for-the-badge)

</div>

## 📖 Overview

**Web Chatbot RAG** is a highly intelligent, specialized chatbot designed to converse with users naturally based on custom knowledge bases. It uses **Retrieval-Augmented Generation (RAG)** to scrape websites, chunk their text, embed the knowledge using Cohere, store it in Supabase (pgvector), and finally generate accurate, context-aware answers using the blazing-fast Groq inference API & Llama-3.3-70b.

## ✨ Features

- **🕸️ Automated Web Scraping & Ingestion**: Give it a URL, and it scrapes and cleans the content using `cheerio`.
- **🧩 Smart Text Chunking**: Breaks large documents into smaller semantic chunks for highly relevant similarity search.
- **🧠 Advanced Embeddings**: Uses `Cohere` (`embed-english-v3.0`) for high-quality semantic vector embeddings.
- **🗄️ Vector Database**: Backed by `Supabase` and `pgvector` to store chunks and perform blazing-fast cosine similarity searches (`top-K`).
- **⚡ Ultra-Fast LLM Inference**: Powered by `Groq` API running `Llama-3.3-70b-versatile` to answer queries naturally.
- **🎭 Human-Like Persona**: System prompt engineering ensures the chatbot handles greetings and small talk natively, hiding all mechanical RAG operations conceptually behind the scenes.
- **🎨 Beautiful UI**: Crafted using modern Next.js 16 App Router and styled with TailwindCSS v4 to provide a sleek chat interface.

## 🏗️ Architecture Stack

| Concept | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router), React 19 |
| **Styling** | TailwindCSS v4 |
| **Scraping** | `cheerio` |
| **Embeddings** | Cohere API (`embed-english-v3.0`) |
| **Database & Vector Search** | Supabase (`pgvector`, PostgreSQL RPC functions) |
| **LLM Inference** | Groq API (`llama-3.3-70b-versatile`) |

## 🚀 Getting Started

### Prerequisites

You need API keys and instances for the following services:
- **[Supabase](https://supabase.com/)**: Set up a new project and enable the `pgvector` extension.
- **[Cohere](https://dashboard.cohere.com/)**: For generating vector embeddings.
- **[Groq](https://console.groq.com/)**: For executing LLM inference.

### 1. Clone & Install dependencies

```bash
git clone https://github.com/farhankhan0986/web-chatbot-rag.git
cd web-chatbot-rag
npm install
```

### 2. Environment Variables

Create a `.env` file in the root of the project with the following keys:

```ini
# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Cohere API (Embeddings)
COHERE_API_KEY=your_cohere_api_key

# Groq API (LLM Inference)
GROQ_API_KEY=your_groq_api_key
```

### 3. Setup Database (Supabase)

You will need to run migrations or manual SQL in your Supabase project to generate the tables and RPC search function (`match_website_embeddings`). 
It requires creating a table for websites, a table to hold chunks/embeddings (`vector` data type), and a PL/pgSQL function to execute cosine similarity matching.

### 4. Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to interact with the RAG Chatbot UI!

## 🔌 API Endpoints

- **`POST /api/ingest`**: Provide a JSON body `{ "url": "https://example.com" }`. The system will scrape the URL, chunk the content, create embeddings via Cohere, and store them in Supabase.
- **`POST /api/ask`**: Provide a JSON body `{ "question": "Your question here" }`. The system embeds the query, retrieves the top 5 closest chunks from Supabase, and passes them as hidden context to Groq to generate a conversational response.

## 📂 Project Structure

```text
web-chatbot-rag/
├── app/
│   ├── page.js                 # Main Chat UI component
│   └── api/
│       ├── ask/route.js        # RAG Search + Groq LLM Endpoint
│       └── ingest/route.js     # Web scraping + Chunking + Embedding ingestion
├── lib/
│   ├── chunker.js              # Logic to split text into optimal chunks
│   ├── embedding.js            # Calls Cohere API for vectors
│   ├── retrieve.js             # Calls Supabase RPC for Top-K matching
│   ├── scraper.js              # Cheerio-based web scraping
│   └── supabase.js             # Supabase client initialization
├── .env                        # Local secrets
└── package.json                # Project dependencies
```

## 📜 License

Created by **Farhan Khan**. Feel free to use and adapt this project for your own RAG pipeline systems.
