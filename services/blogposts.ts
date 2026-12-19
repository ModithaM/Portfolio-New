// Server-side only: imported by app/blog/page.tsx (a server component).
import { BlogApiItem, BlogApiResponse, Post } from '@/types'

const FEED_URL =
  'https://api.rss2json.com/v1/api.json?rss_url=' +
  encodeURIComponent('https://medium.com/feed/@moditham')

// Keep in sync with `revalidate` in app/blog/page.tsx (one week).
const REVALIDATE_SECONDS = 604800

const EXCERPT_WORDS = 30

/**
 * Fetch Medium posts on the server, cached by Next.js for a week.
 *
 * Throws instead of returning [] on failure. During a background
 * revalidation Next.js then keeps serving the last good page, so an rss2json
 * outage never blanks /blog. (Only HTTP 200 responses enter the fetch cache,
 * and rss2json reports errors as 422.)
 */
export async function getAllPosts(): Promise<Post[]> {
  const res = await fetch(FEED_URL, {
    next: { revalidate: REVALIDATE_SECONDS },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch blog posts: HTTP ${res.status}`)
  }

  const data: BlogApiResponse = await res.json()
  if (data.status !== 'ok' || !Array.isArray(data.items)) {
    throw new Error('Failed to fetch blog posts: bad feed response')
  }

  return data.items.map(toPost)
}

function toPost(item: BlogApiItem): Post {
  return {
    title: item.title,
    link: item.link,
    pubDate: formatDate(item.pubDate),
    image: extractImageSrc(item.description) || item.thumbnail || '',
    description: extractExcerpt(item.description),
  }
}

// Medium puts the cover image first, as <figure><img src="..."></figure>.
function extractImageSrc(html: string): string {
  const match = html.match(/<figure[^>]*>[\s\S]*?<img[^>]*\ssrc="([^"]+)"/i)
  return match ? decodeEntities(match[1]) : ''
}

function extractExcerpt(html: string): string {
  const text = decodeEntities(
    html
      .replace(/<figure[\s\S]*?<\/figure>/gi, ' ') // drop images + captions
      .replace(/<[^>]+>/g, ' '),
  )
  const words = text.split(/\s+/).filter(Boolean)
  const excerpt = words.slice(0, EXCERPT_WORDS).join(' ')
  return words.length > EXCERPT_WORDS ? `${excerpt}…` : excerpt
}

// rss2json returns "YYYY-MM-DD HH:mm:ss" in UTC.
function formatDate(pubDate: string): string {
  const date = new Date(pubDate.replace(' ', 'T') + 'Z')
  if (Number.isNaN(date.getTime())) return pubDate
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) =>
      String.fromCodePoint(parseInt(n, 16)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}
