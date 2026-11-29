import { supaPublicServer } from '@/lib/supabase/public-server'

/** Whether the journal teaser is shown on the home page. A failed settings read leaves it visible. */
export async function getHomepageJournalVisibility(): Promise<boolean> {
  try {
    const sb = supaPublicServer()
    const { data, error } = await sb.from('site_home_content').select('show_journal').eq('id', 1).maybeSingle()
    if (error) {
      console.error('Could not load homepage journal visibility:', error.message)
      return true
    }
    return data?.show_journal ?? true
  } catch (error) {
    console.error('Could not load homepage journal visibility:', error)
    return true
  }
}
