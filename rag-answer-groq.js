import 'dotenv/config';
import fetch from 'node-fetch';
import { embedChunk } from './lib/embedding.js';
import { topKMatches } from './lib/retrieve.js';

const GROQ_API_KEY = process.env.GROQ_API_KEY;

export async function askRAG(userQuestion, k=5){
    const userEmbedding = await embedChunk(userQuestion)
    const matches = await topKMatches(userEmbedding ,k)

    const context = matches.map((row, index)=>`Context #${index+1}:\n${row.chunk_text}`).join('\n\n')

    const systemPrompt = `You are an expert AI assistant with deep analytical skills. Your job is to answer user questions accurately and insightfully using the retrieved context chunks provided to you.

Guidelines:
- Base your answer PRIMARILY on the provided context. Do not fabricate facts not supported by it.
- If the context is sufficient, give a thorough, well-structured answer.
- If the context is partially relevant, use what you can and clearly state any limitations.
- If the context is entirely irrelevant or insufficient, say: "I don't have enough information in my knowledge base to answer this confidently." — do NOT guess.
- Think step-by-step before formulating your answer. Reason through the evidence.
- Cite the specific context number(s) (e.g. "According to Context #2...") when referencing information.
- Be concise but complete. Avoid unnecessary filler. Use markdown formatting (bullet points, bold, headers) where it improves clarity.
- Maintain a professional, helpful, and neutral tone at all times.`;

    const userPrompt = `You have been given ${matches.length} relevant context chunk(s) retrieved from a knowledge base. Study them carefully before answering.

---
${context}
---

**User Question:** ${userQuestion}

**Instructions:**
1. Analyze each context chunk for relevance to the question.
2. Synthesize the most relevant information to construct a complete, accurate answer.
3. Cite the context number(s) you relied on (e.g., "Context #1 states...").
4. If multiple contexts provide complementary information, combine them coherently.
5. If you identify any contradictions between contexts, mention them.
6. End with a brief confidence note: e.g., "High confidence based on Context #1 and #3" or "Low confidence — context is only partially related."

Now answer the question.`;

     const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
                {role: 'system', content: systemPrompt},
                {role: 'user', content: userPrompt}
            ],
            temperature: 0.2,
            max_tokens: 1024
        })
     })
     if (!response.ok) throw new Error(`Groq API error: ${await response.text()}`);
  const data = await response.json();

  console.log("\n\n--- AI Answer ---\n");
  console.log(data.choices?.[0]?.message?.content ?? "(No answer returned)");

//   console.log("\n\n--- Context Used ---\n");
//   matches.forEach((m, i) => {
//     console.log(`#${i + 1}: ${m.chunk_text}\nSource: ${m.url || "(no url)"}\n`);
//   });

}
// Example usage:
const userQuestion = "Is farhakhan0986 a good developer? Evaluate just by the project or repositories he has";
askRAG(userQuestion).catch(console.error);