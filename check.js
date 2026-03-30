import { scrapeWebsite } from './lib/scraper.js';
import { chunkTextByWords, chunkText } from './lib/chunker.js';
import { generateEmbeddings } from './lib/embedding.js';
import { storeEmbeddings } from './lib/store.js';
import 'dotenv/config';

// console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY);

const content = await scrapeWebsite('https://github.com/farhankhan0986');
// console.log(content);

const chunks = chunkText(content, {maxTokens: 75, overlap: 20});
// console.log(chunks);

const vectors = await generateEmbeddings(chunks);
// console.log(vectors.length, vectors[0].length); // Expect 1536


await storeEmbeddings(chunks, vectors, 'https://github.com/farhankhan0986');