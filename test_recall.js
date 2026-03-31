import { embedChunk } from './lib/embedding.js';
import { topKMatches } from './lib/retrieve.js';

(async () => {
    const question = "describe one project of farhan";
    const embed = await embedChunk(question);
    const matches = await topKMatches(embed, 15);
    console.log(`Returned ${matches.length} matches:`);
    matches.forEach(m => console.log(`[SCORE: ${m.similarity}] Text: ${m.chunk_text.substring(0, 50)}...`));
})();
