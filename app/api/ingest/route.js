import { NextResponse } from 'next/server';
import { scrapeWebsite } from '@/lib/scraper.js';
import { chunkText } from '@/lib/chunker.js';
import { generateEmbeddings } from '@/lib/embedding.js';
import { storeEmbeddings } from '@/lib/store.js';

export async function POST(request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required.' }, { status: 400 });
    }

    const scraped = await scrapeWebsite(url);

    const chunks = chunkText(scraped);

    const embeddings = await generateEmbeddings(chunks);

    await storeEmbeddings(chunks, embeddings, url);

    return NextResponse.json({ ok: true, url });
  } catch (err) {
    console.error('[INGEST_ERROR]', err);
    return NextResponse.json({ error: 'Failed to ingest website.' }, { status: 500 });
  }
}