import 'dotenv/config';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export async function GET() {
  try {
    // Count total chunks
    const { count: totalChunks, error: countError } = await supabase
      .from('website_embeddings')
      .select('*', { count: 'exact', head: true });

    if (countError) throw countError;

    // Get the most recently ingested source URL
    const { data: latest, error: latestError } = await supabase
      .from('website_embeddings')
      .select('url, created_at')
      .order('created_at', { ascending: false })
      .limit(1);

    if (latestError) throw latestError;

    // Get distinct source URLs count
    const { data: sources, error: sourcesError } = await supabase
      .from('website_embeddings')
      .select('url');

    const distinctSources = sourcesError
      ? 0
      : new Set((sources || []).map(r => r.url).filter(Boolean)).size;

    return NextResponse.json({
      totalChunks: totalChunks ?? 0,
      distinctSources,
      latestSource: latest?.[0]?.url ?? null,
      lastIngested: latest?.[0]?.created_at ?? null,
      model: 'llama-3.3-70b-versatile',
      embedModel: 'cohere/embed-english-v3.0',
    });
  } catch (err) {
    console.error('[STATS_ERROR]', err);
    return NextResponse.json(
      {
        totalChunks: 0,
        distinctSources: 0,
        latestSource: null,
        lastIngested: null,
        model: 'llama-3.3-70b-versatile',
        embedModel: 'cohere/embed-english-v3.0',
      },
      { status: 200 } // return 200 with defaults so UI still renders
    );
  }
}
