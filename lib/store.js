import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

export async function storeEmbeddings(chunks, vectors, url = null) {
  for (let i = 0; i < chunks.length; ++i) {
    const { error } = await supabase.from('website_embeddings').insert([{
      chunk_text: chunks[i],
      embedding: vectors[i],
      url: url,
      chunk_index: i
    }]);
    if (error) throw error;
  }
  console.log(`Inserted ${chunks.length} vectors.`);
}