import * as cheerio from 'cheerio'

export async function enrichBookmarkUrl(url: string) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 5000)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Bookd-Enrichment-Bot/1.0',
      },
    })

    const html = await response.text()
    const $ = cheerio.load(html)

    const title =
      $('meta[property="og:title"]').attr('content')?.trim() || $('title').text().trim() || undefined
    const ogImage = $('meta[property="og:image"]').attr('content')?.trim() || undefined

    return { title, ogImage }
  } finally {
    clearTimeout(timeoutId)
  }
}
