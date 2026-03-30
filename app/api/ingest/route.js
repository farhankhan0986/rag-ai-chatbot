import { NextResponse } from 'next/server';
import { supabase } from './lib/supabase.js';
import { scrapeWebsite } from '@/lib/scraper.js';
import { chunkText } from '@/lib/chunker.js';
import { generateEmbeddings } from '@/lib/embedding.js';
import { upsertWebsiteEmbeddings } from '@/lib/vector.js';

export async function POST(request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required.' }, { status: 400 });
    }

    const scraped = await scrapeWebsite(url);

    const chunks = chunkText(scraped);

    const embeddings = await generateEmbeddings(chunks);

    const { data: website, error: websiteError } = await supabase
      .from('websites')
      .insert([{ url, raw_content: scraped }])
      .select().single();

    if (websiteError) throw websiteError;

    await upsertWebsiteEmbeddings(website.id, chunks, embeddings);

    return NextResponse.json({ ok: true, websiteId: website.id });
  } catch (err) {
    console.error('[INGEST_ERROR]', err);
    return NextResponse.json({ error: 'Failed to ingest website.' }, { status: 500 });
  }
}