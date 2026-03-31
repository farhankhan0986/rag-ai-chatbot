import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

export async function topKMatches(queryEmbedding, K = 5) {
  const { data, error } = await supabase.rpc('match_website_embeddings', {
    query_embedding: queryEmbedding,
    match_count: K
  });
  if (error) throw error;
  return data;
}