export function chunkText(
  text,
  { maxTokens = 75, overlap = 20 } = {}
) {
  const clean = text.replace(/\s{2,}/g, ' ').replace(/\n+/g, '\n').trim();
  const sentences = clean.split(/(?<=[.?!])\s+(?=[A-Z])/g);

  const chunks = [];
  let chunk = [];
  let length = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i];
    const words = sentence.split(/\s+/);
    chunk.push(sentence);
    length += words.length;

    if (length >= maxTokens || i === sentences.length - 1) {
      chunks.push(chunk.join(' '));

      if (i < sentences.length - 1 && overlap > 0) {
        let backwards = [];
        let overlapWords = 0;
        for (let j = chunk.length - 1; j >= 0 && overlapWords < overlap; j--) {
          const w = chunk[j].split(/\s+/).length;
          backwards.unshift(chunk[j]);
          overlapWords += w;
        }
        chunk = backwards;
        length = overlapWords;
      } else {
       
        chunk = [];
        length = 0;
      }
    }
  }
  return chunks;
}

export function chunkTextByWords(
  text,
  { maxWords = 75, overlap = 20 } = {}
) {
  const words = text.split(/\s+/);
  const chunks = [];
  for (let i = 0; i < words.length; i += maxWords - overlap) {
    chunks.push(words.slice(i, i + maxWords).join(' '));
  }
  return chunks;
}