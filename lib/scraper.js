import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

/**
 * Scrape and extract main page text from a website URL.
 * Cleans out scripts/styles/ads/navs for RAG use.
 * @param {string} url - The website URL to scrape.
 * @returns {Promise<string>} - Cleaned visible text from the page.
 */
export async function scrapeWebsite(url) {
  // Fetch raw HTML
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; AIWebsiteBot/1.0)'
    },
  });
  if (!res.ok) throw new Error(`Failed to fetch site: ${res.statusText}`);

  const html = await res.text();
  const $ = cheerio.load(html);

  // Remove common non-content elements
  $('script, style, noscript, iframe, header, footer, nav, aside, [aria-hidden="true"], .hidden, .sr-only, .ads, .advertisement').remove();

  // Extract main text (can refine selector as needed)
  let text = $('body').text();

  // Clean up whitespace, newlines
  text = text.replace(/\s{2,}/g, ' ').replace(/\n+/g, '\n').trim();

  return text;
}