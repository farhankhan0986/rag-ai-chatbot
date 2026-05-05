import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

export async function scrapeWebsite(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; AIWebsiteBot/1.0)'
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch site: ${res.statusText}`);

  const html = await res.text();
  const $ = cheerio.load(html);

  $('script, style, noscript, iframe, header, footer, nav, aside, [aria-hidden="true"], .hidden, .sr-only, .ads, .advertisement').remove();

  let text = $('body').text();

  text = text.replace(/\s{2,}/g, ' ').replace(/\n+/g, '\n').trim();

  return text;
}