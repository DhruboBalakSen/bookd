'use server'

import { createClient } from '@/lib/supabase/server'
import { enrichBookmarkUrl } from '@/lib/bookmarks/enrich'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const BookmarkSchema = z.object({
  url: z.string().url('Please enter a valid URL'),
  title: z.string().min(1, 'Title is required').optional(),
})

export async function createBookmark(formData: FormData) {
  const url = formData.get('url') as string
  let title = formData.get('title') as string | undefined

  const result = BookmarkSchema.safeParse({ url, title: title || undefined })
  if (!result.success) {
    return { error: result.error.issues[0].message }
  }

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  // Attempt to enrich URL if title is missing
  if (!title) {
    title = url // fallback
    try {
      const enriched = await enrichBookmarkUrl(url)
      if (enriched.title) title = enriched.title
    } catch (e) {
      console.error('Failed to enrich URL', e)
    }
  }

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=128`

  const { error } = await supabase.from('bookmarks').insert({
    url,
    title,
    favicon_url: faviconUrl,
    user_id: user.id,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteBookmark(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { error } = await supabase.from('bookmarks').delete().eq('id', id).eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function incrementClicks(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized' }
  }

  const { data: bookmark, error: fetchError } = await supabase
    .from('bookmarks')
    .select('clicks')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !bookmark) return { error: fetchError?.message || 'Not found' }

  const { error } = await supabase
    .from('bookmarks')
    .update({ clicks: bookmark.clicks + 1 })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
