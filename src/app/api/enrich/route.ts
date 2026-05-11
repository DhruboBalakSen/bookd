import { NextResponse } from 'next/server'
import { enrichBookmarkUrl } from '@/lib/bookmarks/enrich'

export async function POST(req: Request) {
  try {
    const { url } = await req.json()

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    const { title, ogImage } = await enrichBookmarkUrl(url)

    return NextResponse.json({
      title,
      ogImage,
    })
  } catch {
    return NextResponse.json({ error: 'Failed to enrich' }, { status: 500 })
  }
}
