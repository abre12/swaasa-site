import { JOURNAL_ARTICLES, type JournalArticle, type JournalBlock } from '@/lib/journal'
import { supaPublicServer } from '@/lib/supabase/public-server'

type JournalRow = {
  id: string
  slug: string
  title: string
  category: string
  description: string
  image_url: string
  storage_path: string | null
  image_alt: string
  lead: string
  blocks: unknown
  sort_order: number
  created_at: string
}

const COLUMNS = 'id, slug, title, category, description, image_url, storage_path, image_alt, lead, blocks, sort_order, created_at'

function validBlocks(value: unknown, fallback: JournalBlock[]): JournalBlock[] {
  if (!Array.isArray(value)) return fallback
  const valid = value.filter((block: any) => block && (
    (block.type === 'paragraph' && typeof block.text === 'string') ||
    (block.type === 'heading' && typeof block.text === 'string') ||
    ((block.type === 'bullets' || block.type === 'steps') && Array.isArray(block.items)) ||
    (block.type === 'table' && Array.isArray(block.headings) && Array.isArray(block.rows)) ||
    (block.type === 'palette' && Array.isArray(block.rows))
  ))
  return valid as JournalBlock[]
}

function articleFromRow(row: JournalRow, fallback?: JournalArticle): JournalArticle {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    image: row.image_url,
    imageAlt: row.image_alt,
    lead: row.lead,
    blocks: validBlocks(row.blocks, fallback?.blocks ?? []),
  }
}

/** Merge owner-edited database posts over the bundled articles; database outages keep the public journal readable. */
export async function getPublicJournalArticles(): Promise<JournalArticle[]> {
  try {
    const sb = supaPublicServer()
    const { data, error } = await sb.from('site_journal_articles').select(COLUMNS).order('sort_order').order('created_at', { ascending: false })
    if (error) {
      console.error('Could not load managed Journal posts:', error.message)
      return JOURNAL_ARTICLES
    }

    const rows = (data ?? []) as JournalRow[]
    const bySlug = new Map(rows.map(row => [row.slug, row]))
    const defaults = JOURNAL_ARTICLES.map(article => {
      const row = bySlug.get(article.slug)
      if (!row) return { article, order: 100 + JOURNAL_ARTICLES.indexOf(article), created: '' }
      bySlug.delete(article.slug)
      return { article: articleFromRow(row, article), order: row.sort_order, created: row.created_at }
    })
    const added = rows.filter(row => bySlug.has(row.slug)).map(row => ({ article: articleFromRow(row), order: row.sort_order, created: row.created_at }))
    return [...defaults, ...added].sort((a, b) => a.order - b.order || b.created.localeCompare(a.created)).map(entry => entry.article)
  } catch (error) {
    console.error('Could not load managed Journal posts:', error)
    return JOURNAL_ARTICLES
  }
}

export async function getPublicJournalArticle(slug: string): Promise<JournalArticle | undefined> {
  return (await getPublicJournalArticles()).find(article => article.slug === slug)
}
