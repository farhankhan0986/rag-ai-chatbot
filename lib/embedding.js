import fetch from 'node-fetch';
import 'dotenv/config';

export async function embedChunk(text) {
  const response = await fetch('https://api.cohere.ai/v1/embed', {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.COHERE_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      texts: [text],
      model: "embed-english-v3.0",
      input_type: "search_document"
    })
  });
  if (!response.ok) throw new Error(`Cohere API Error: ${response.statusText}`);
  const result = await response.json();
  return result.embeddings[0];
}

export async function generateEmbeddings(chunks) {
  const response = await fetch('https://api.cohere.ai/v1/embed', {
    method: 'POST',
    headers: {
      "Authorization": `Bearer ${process.env.COHERE_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      texts: chunks,
      model: "embed-english-v3.0",
      input_type: "search_document"
    })
  });
  const result = await response.json();
  return result.embeddings;
}