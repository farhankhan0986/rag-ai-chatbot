import { scrapeWebsite } from './lib/scraper.js';
import { chunkTextByWords, chunkText } from './lib/chunker.js';
import { generateEmbeddings } from './lib/embedding.js';
import { storeEmbeddings } from './lib/store.js';
import 'dotenv/config';

// console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY);

const content = await scrapeWebsite('https://dev-vault-alpha.vercel.app/projects/allprojects');
// console.log(content);

const chunks = chunkText(content, {maxTokens: 75, overlap: 20});
console.log(chunks);

const vectors = await generateEmbeddings(chunks);
console.log(vectors.length, vectors[0].length); // Expect 1536


await storeEmbeddings(chunks, vectors, 'https://dev-vault-alpha.vercel.app/#projects');
// const userQuestion = "What are the requirements for visa sponsorship?";
// const queryEmbedding = await embedChunk(userQuestion);

// const matches = await topKMatches(queryEmbedding, 5);

// console.log("Top 5 semantic matches:");
// matches.forEach((row, idx) => {
//   console.log(`#${idx + 1}: Score ${row.similarity.toFixed(4)}\n${row.text}`);
// });

// check.js
// import { embedChunk } from './lib/embedding.js';
// import { topKMatches } from './lib/retrieve.js';

// (async () => {
//   try {
//     const userQuestion = "How many repositories does farhankhan0986 have?";
//     const queryEmbedding = await embedChunk(userQuestion);

//     const matches = await topKMatches(queryEmbedding, 5);

//     console.log("Top 5 semantic matches:");
//     matches.forEach((row, idx) => {
//   console.log(`#${idx + 1}: Score ${row.similarity.toFixed(4)}\n${row.chunk_text}`);
// });
//   } catch (err) {
//     console.error('Error in semantic search:', err);
//   }
// })();