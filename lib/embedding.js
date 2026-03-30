import fetch from 'node-fetch';


/**
 * Get a single embedding for one text chunk from OpenAI Embedding API.
 * @param {string} text - The text chunk.
 * @returns {Promise<number[]>} - 1536-dimensional embedding array.
 */
export async function embedChunk(text) {
  const response = await fetch('https://api.cohere.ai/v1/embed', {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.COHERE_API_KEY}`, // Use your env variable
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      texts: [text],                      // Cohere expects an array of texts!
      model: "embed-english-v3.0",        // Or v3.0-light for cheaper/faster
      input_type: "search_document"       // Use "search_query" for user queries
    })
  });
  if (!response.ok) throw new Error(`Cohere API Error: ${response.statusText}`);
  const result = await response.json();
  return result.embeddings[0]; // 1024-dimensional vector
}

export async function generateEmbeddings(chunks) {
  // Cohere allows batching for up to 96 docs/request in v3 API!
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