import { supaPublicServer } from '@/lib/supabase/public-server'

export const DEFAULT_HOMEPAGE_LOOKBOOK_SECONDS = 72
export const DEFAULT_CUSTOMER_STORIES_GALLERY_SECONDS = 64

function clampSeconds(value: unknown, fallback: number) {
  const seconds = Number(value)
  return Number.isFinite(seconds) ? Math.min(180, Math.max(30, Math.round(seconds))) : fallback
}

export async function getPhotoStripSpeeds() {
  try {
    const sb = supaPublicServer()
    const { data, error } = await sb
      .from('site_gallery_settings')
      .select('homepage_lookbook_seconds, customer_stories_gallery_seconds')
      .eq('id', 1)
      .maybeSingle()

    if (error || !data) {
      return {
        homepageLookbookSeconds: DEFAULT_HOMEPAGE_LOOKBOOK_SECONDS,
        customerStoriesGallerySeconds: DEFAULT_CUSTOMER_STORIES_GALLERY_SECONDS,
      }
    }

    return {
      homepageLookbookSeconds: clampSeconds(data.homepage_lookbook_seconds, DEFAULT_HOMEPAGE_LOOKBOOK_SECONDS),
      customerStoriesGallerySeconds: clampSeconds(data.customer_stories_gallery_seconds, DEFAULT_CUSTOMER_STORIES_GALLERY_SECONDS),
    }
  } catch {
    return {
      homepageLookbookSeconds: DEFAULT_HOMEPAGE_LOOKBOOK_SECONDS,
      customerStoriesGallerySeconds: DEFAULT_CUSTOMER_STORIES_GALLERY_SECONDS,
    }
  }
}
