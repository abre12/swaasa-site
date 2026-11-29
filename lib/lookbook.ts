import { supaPublicServer } from '@/lib/supabase/public-server'

export type LookbookPhoto = {
  id: string
  url: string
  caption: string
  storagePath: string
  createdAt: string
}

/** Published lookbook photos, newest first unless the owner has rearranged them. */
export async function getCuratedLookbook(): Promise<LookbookPhoto[]> {
  try {
    const sb = supaPublicServer()
    const { data, error } = await sb.from('site_lookbook_photos')
      .select('id, image_url, storage_path, caption, created_at')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (error) {
      console.error('Could not load the curated lookbook:', error.message)
      return []
    }
    return (data ?? []).map(row => ({
      id: row.id,
      url: row.image_url,
      caption: row.caption,
      storagePath: row.storage_path,
      createdAt: row.created_at,
    }))
  } catch (error) {
    console.error('Could not load the curated lookbook:', error)
    return []
  }
}
