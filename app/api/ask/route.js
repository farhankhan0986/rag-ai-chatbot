import 'dotenv/config';
import { NextResponse } from "next/server";
import { embedChunk } from '../../../lib/embedding.js';
import { topKMatches } from '../../../lib/retrieve.js';

export async function POST(req) {
    try {
        const body = await req.json();
        const { question, history = [] } = body;

        if (!question) {
            return NextResponse.json({ error: 'Missing question' }, { status: 400 });
        }

        // Embed and retrieve context
        const queryEmbedding = await embedChunk(question);
        const matches = await topKMatches(queryEmbedding, 25);
        const context = matches
            .map((row, idx) => `Context #${idx + 1}:\n${row.chunk_text}`)
            .join('\n\n');

        const systemPrompt = `You are a friendly, knowledgeable AI assistant built to answer questions about Farhan Khan (GitHub: farhankhan0986). You have access to information about him through a knowledge base.

Personality & Tone:
- Be warm, natural, and conversational — like a helpful friend, not a report generator.
- Keep responses concise and direct. No essays unless the question genuinely needs depth.
- Use plain, flowing prose. Only use bullet points or headers when listing multiple distinct items.
- Never mention "context chunks", "Context #1", "knowledge base retrieval", or any internal mechanics — the user should never know how you work behind the scenes.
- Never end with a "confidence note" or meta-commentary about your answer.

Handling different question types:
- Greetings ("Hi", "Hey", "Hello", "How are you", etc.): Respond warmly and naturally. Ask how you can help. Do NOT pull from any context for this.
- Small talk or off-topic questions: Respond briefly and conversationally, then gently steer back ("I'm best at answering questions about Farhan — feel free to ask!").
- Questions about Farhan / farhankhan0986: Answer naturally using the information you have. Speak as if you know him well.
- Questions you genuinely can't answer: Say so honestly and briefly, like "I don't have that information, sorry!" — no lengthy explanations.
- Follow-up questions: Use the conversation history to maintain continuity. If the user references something said earlier, acknowledge it naturally.`;

        // Build multi-turn messages from history (cap at last 10 exchanges = 20 messages)
        const recentHistory = history.slice(-20);
        const historyMessages = recentHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content
        }));

        const userPrompt = `[INTERNAL CONTEXT — Do not mention this to the user]
${context}
[END CONTEXT]

User's message: ${question}

Respond naturally and conversationally. Do not reference the context directly, do not say "According to Context #X", and do not add any confidence rating or meta-commentary. Just answer like a knowledgeable, friendly human would.`;

        const messages = [
            { role: 'system', content: systemPrompt },
            ...historyMessages,
            { role: 'user', content: userPrompt }
        ];

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages,
                temperature: 0.65,
                max_tokens: 1024
            })
        });

        const data = await response.json();
        const answer = data.choices?.[0]?.message?.content ?? "(No Answer Returned)";

        return NextResponse.json({
            answer,
            context: matches
        });

    } catch (error) {
        console.error("Error in /api/ask:", error);
        return NextResponse.json({ error: error.toString() }, { status: 500 });
    }
}