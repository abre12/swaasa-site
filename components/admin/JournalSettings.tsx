'use client'

import { useEffect, useState } from 'react'
import { JOURNAL_ARTICLES, type JournalArticle } from '@/lib/journal'
import { blocksToMarkdown, markdownToBlocks } from '@/lib/journal-markdown'

const BUCKET = 'journal-images'
const MAX_BYTES = 12 * 1024 * 1024
const COLUMNS = 'id, slug, title, category, description, image_url, storage_path, image_alt, lead, blocks, sort_order, created_at'

type StoredRow = {
  id: string
  slug: string
  title: string
  category: string
  description: string
  image_url: string
  storage_path: string | null
  image_alt: string
  lead: string
  blocks: JournalArticle['blocks']
  sort_order: number
  created_at: string
}

type ManagedPost = JournalArticle & { id: string | null; storagePath: string | null; sortOrder: number; isDefault: boolean }
type PostDraft = {
  id: string | null
  slug: string
  title: string
  category: string
  description: string
  image: string
  imageAlt: string
  lead: string
  body: string
  storagePath: string | null
  sortOrder: number
  isDefault: boolean
  file: File | null
}

function draftFromPost(post: ManagedPost): PostDraft {
  return { ...post, body: blocksToMarkdown(post.blocks), file: null }
}

function newDraft(): PostDraft {
  return { id: null, slug: '', title: '', category: '', description: '', image: '', imageAlt: '', lead: '', body: '', storagePath: null, sortOrder: 0, isDefault: false, file: null }
}

function postFromRow(row: StoredRow, fallback?: JournalArticle): ManagedPost {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    image: row.image_url,
    imageAlt: row.image_alt,
    lead: row.lead,
    blocks: Array.isArray(row.blocks) ? row.blocks : fallback?.blocks ?? [],
    id: row.id,
    storagePath: row.storage_path,
    sortOrder: row.sort_order,
    isDefault: Boolean(fallback),
  }
}

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100)
}

function PostEditor({ draft, busy, onChange, onSave, onCancel, onImageError }: {
  draft: PostDraft
  busy: boolean
  onChange: (patch: Partial<PostDraft>) => void
  onSave: () => void
  onCancel: () => void
  onImageError: (message: string) => void
}) {
  const [preview, setPreview] = useState(draft.image)
  useEffect(() => {
    if (!draft.file) { setPreview(draft.image); return }
    const url = URL.createObjectURL(draft.file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [draft.file, draft.image])

  return <section className="jr-admin-editor" aria-label={draft.id || draft.isDefault ? 'Edit journal post' : 'Add journal post'}>
    <div className="jr-admin-editor-head"><div><p className="jr-eyebrow">{draft.id || draft.isDefault ? 'EDIT POST' : 'NEW POST'}</p><h4>{draft.title || 'New journal post'}</h4></div><button className="btn alt sm" type="button" onClick={onCancel} disabled={busy}>Cancel</button></div>
    <div className="jr-admin-editor-grid">
      <label className="stg-f"><span className="stg-l">Post title</span><input maxLength={180} value={draft.title} onChange={e => onChange({ title: e.target.value })} placeholder="A practical guide for your celebration" /></label>
      <label className="stg-f"><span className="stg-l">Category</span><input maxLength={80} value={draft.category} onChange={e => onChange({ category: e.target.value })} placeholder="e.g. Reception style" /></label>
      <label className="stg-f jr-admin-full"><span className="stg-l">Short summary</span><textarea rows={2} maxLength={320} value={draft.description} onChange={e => onChange({ description: e.target.value })} placeholder="A short description shown on the article cards" /></label>
      <label className="stg-f jr-admin-full"><span className="stg-l">Article address</span><span className="jr-admin-slug"><span>/journal/</span><input maxLength={100} value={draft.slug} disabled={draft.isDefault || busy} onChange={e => onChange({ slug: slugify(e.target.value) })} placeholder={draft.title ? slugify(draft.title) : 'your-post-address'} /></span><small>Use lowercase letters, numbers and dashes. Existing guide addresses stay fixed.</small></label>
      <div className="jr-admin-image-edit jr-admin-full">
        <div className="jr-admin-image-preview">{preview ? <img src={preview} alt="" /> : <span>Choose a cover image</span>}</div>
        <div className="jr-admin-image-fields">
          <label className="stg-f"><span className="stg-l">Cover image</span><input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e => {
            const file = e.target.files?.[0] ?? null
            if (file && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { onImageError('Choose a PNG, JPG or WebP image.'); e.target.value = ''; return }
            if (file && file.size > MAX_BYTES) { onImageError('Choose an image smaller than 12 MB.'); e.target.value = ''; return }
            onChange({ file })
          }} /></label>
          <label className="stg-f"><span className="stg-l">Image description</span><input maxLength={180} value={draft.imageAlt} onChange={e => onChange({ imageAlt: e.target.value })} placeholder="Describe the outfit and scene" /></label>
          {draft.file && <small>Selected: {draft.file.name}</small>}
        </div>
      </div>
      <label className="stg-f jr-admin-full"><span className="stg-l">Opening paragraph</span><textarea rows={3} maxLength={1200} value={draft.lead} onChange={e => onChange({ lead: e.target.value })} /></label>
      <label className="stg-f jr-admin-full"><span className="stg-l">Article content</span><textarea className="jr-admin-body-editor" rows={16} value={draft.body} onChange={e => onChange({ body: e.target.value })} placeholder="Write the article content here" /><small>Separate paragraphs with a blank line. Start a section heading with ##, use - for bullets or 1. for numbered steps, and use | between table columns. The colour guide uses :::palette|Label|Short note, then lines like - Coral | #d87862, and closes with :::.</small></label>
    </div>
    <div className="jr-admin-editor-actions"><small>Posts are visible on the public Journal page after saving.</small><button className="btn sm" type="button" onClick={onSave} disabled={busy}>{busy ? 'Saving…' : 'Save post'}</button></div>
  </section>
}

export default function JournalSettings({ ctx }: { ctx: any }) {
  const [enabled, setEnabled] = useState(true)
  const [visibilityLoaded, setVisibilityLoaded] = useState(false)
  const [visibilitySaving, setVisibilitySaving] = useState(false)
  const [visibilityError, setVisibilityError] = useState('')
  const [posts, setPosts] = useState<ManagedPost[]>([])
  const [postsLoaded, setPostsLoaded] = useState(false)
  const [postsError, setPostsError] = useState('')
  const [postsNotice, setPostsNotice] = useState('')
  const [draft, setDraft] = useState<PostDraft | null>(null)
  const [postSaving, setPostSaving] = useState(false)
  const [editorError, setEditorError] = useState('')

  useEffect(() => {
    let current = true
    Promise.all([
      ctx.sb.from('site_home_content').select('show_journal').eq('id', 1).maybeSingle(),
      ctx.sb.from('site_journal_articles').select(COLUMNS).order('sort_order').order('created_at', { ascending: false }),
    ]).then(([visibilityResult, articleResult]: any[]) => {
      if (!current) return
      if (visibilityResult.error) setVisibilityError(`Could not load the homepage setting: ${visibilityResult.error.message}. Apply migration v43.`)
      else { setEnabled(visibilityResult.data?.show_journal ?? true); setVisibilityLoaded(true); setVisibilityError('') }

      const defaults = JOURNAL_ARTICLES.map((article, index) => {
        const row = (articleResult.data ?? []).find((entry: StoredRow) => entry.slug === article.slug) as StoredRow | undefined
        return row ? postFromRow(row, article) : { ...article, id: null, storagePath: null, sortOrder: 100 + index, isDefault: true }
      })
      if (articleResult.error) {
        setPostsError(`Could not load Journal posts: ${articleResult.error.message}. Apply migration v44 to enable post management and image uploads.`)
        setPosts(defaults)
      } else {
        const known = new Set(JOURNAL_ARTICLES.map(article => article.slug))
        const custom = ((articleResult.data ?? []) as StoredRow[]).filter(row => !known.has(row.slug)).map(row => postFromRow(row))
        setPosts([...defaults, ...custom].sort((a, b) => a.sortOrder - b.sortOrder))
        setPostsError('')
      }
      setPostsLoaded(true)
    }, (reason: unknown) => {
      if (!current) return
      const message = reason instanceof Error ? reason.message : 'Please try again.'
      setVisibilityError(`Could not load the homepage setting: ${message}`)
      const defaults = JOURNAL_ARTICLES.map((article, index) => ({ ...article, id: null, storagePath: null, sortOrder: 100 + index, isDefault: true }))
      setPosts(defaults)
      setPostsError(`Could not load Journal posts: ${message}. Apply migration v44 to enable post management and image uploads.`)
      setPostsLoaded(true)
    })
    return () => { current = false }
  }, [ctx.sb])

  async function saveVisibility() {
    setVisibilitySaving(true)
    setVisibilityError('')
    try {
      const { error } = await ctx.sb.from('site_home_content').update({ show_journal: enabled, updated_at: new Date().toISOString() }).eq('id', 1)
      if (error) throw new Error(error.message)
      ctx.say(enabled ? 'Journal section enabled on homepage' : 'Journal section hidden from homepage')
    } catch (reason) {
      setVisibilityError(`Could not save the Journal setting: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Journal setting could not be saved')
    } finally { setVisibilitySaving(false) }
  }

  async function savePost() {
    if (!draft) return
    const title = draft.title.trim()
    const slug = draft.isDefault ? draft.slug : slugify(draft.slug || title)
    const blocks = markdownToBlocks(draft.body)
    if (!title || !draft.category.trim() || !draft.description.trim() || !draft.lead.trim() || !blocks.length) {
      setEditorError('Add a title, category, short summary, opening paragraph and article content before saving.')
      return
    }
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) { setEditorError('Use a valid article address with lowercase letters, numbers and dashes.'); return }
    if (posts.some(post => post.slug === slug && post.id !== draft.id)) { setEditorError('That article address is already in use.'); return }
    if (!draft.image && !draft.file) { setEditorError('Choose a cover image before saving this post.'); return }
    if (!draft.imageAlt.trim()) { setEditorError('Add an image description so the cover image is accessible.'); return }

    setPostSaving(true)
    setEditorError('')
    setPostsNotice('')
    let uploadedPath: string | null = null
    let savedToDatabase = false
    try {
      let imageUrl = draft.image
      let storagePath = draft.storagePath
      if (draft.file) {
        const extension = draft.file.name.split('.').pop()?.toLowerCase() || 'jpg'
        uploadedPath = `${slug}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await ctx.sb.storage.from(BUCKET).upload(uploadedPath, draft.file, { cacheControl: '31536000', contentType: draft.file.type, upsert: false })
        if (uploadError) throw new Error(uploadError.message)
        imageUrl = ctx.sb.storage.from(BUCKET).getPublicUrl(uploadedPath).data.publicUrl
        storagePath = uploadedPath
      }

      const payload = { slug, title, category: draft.category.trim(), description: draft.description.trim(), image_url: imageUrl, storage_path: storagePath, image_alt: draft.imageAlt.trim(), lead: draft.lead.trim(), blocks, sort_order: draft.sortOrder, updated_at: new Date().toISOString() }
      const query = draft.id
        ? ctx.sb.from('site_journal_articles').update(payload).eq('id', draft.id)
        : ctx.sb.from('site_journal_articles').insert(payload)
      const { data, error } = await query.select(COLUMNS).single()
      if (error) throw new Error(error.message)
      savedToDatabase = true
      const saved = postFromRow(data as StoredRow, JOURNAL_ARTICLES.find(article => article.slug === slug))
      setPosts(current => [...current.filter(post => post.id !== saved.id && post.slug !== saved.slug), saved].sort((a, b) => a.sortOrder - b.sortOrder))
      const oldPath = draft.storagePath
      if (oldPath && oldPath !== storagePath) {
        const { error: removeError } = await ctx.sb.storage.from(BUCKET).remove([oldPath])
        if (removeError) setPostsNotice(`Post saved, but an older cover image could not be removed: ${removeError.message}`)
      }
      setDraft(null)
      ctx.say('Journal post saved')
    } catch (reason) {
      if (uploadedPath && !savedToDatabase) { try { await ctx.sb.storage.from(BUCKET).remove([uploadedPath]) } catch {} }
      setEditorError(`Could not save this post: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Journal post could not be saved')
    } finally { setPostSaving(false) }
  }

  return <div className="stg-body jr-admin">
    <div className="jr-admin-card">
      <div>
        <h3 className="stg-gh">Show the journal on the homepage</h3>
        <p className="stg-gd">Turn the journal preview on or off on the public home page. The full Journal page remains available at /journal.</p>
      </div>
      {visibilityError && <p className="jr-admin-error" role="alert">{visibilityError}</p>}
      <label className="jr-admin-toggle">
        <input type="checkbox" checked={enabled} disabled={!visibilityLoaded || visibilitySaving} onChange={event => setEnabled(event.target.checked)} />
        <span><b>{enabled ? 'Enabled' : 'Hidden'}</b><small>{enabled ? 'Visitors can see the journal preview on the homepage.' : 'The preview is hidden from the homepage.'}</small></span>
      </label>
      <div className="stg-foot"><button className="btn" type="button" onClick={() => void saveVisibility()} disabled={!visibilityLoaded || visibilitySaving}>{visibilitySaving ? 'Saving…' : 'Save visibility'}</button></div>
    </div>

    <div className="jr-admin-posts-head"><div><h3 className="stg-gh">Journal posts</h3><p className="stg-gd">Edit a guide and its cover image, or add a new post. Changes appear on the public Journal page after saving.</p></div><button className="btn sm" type="button" onClick={() => { setEditorError(''); setDraft(newDraft()) }} disabled={!postsLoaded || Boolean(postsError) || postSaving}>Add a post</button></div>
    {postsError && <p className="jr-admin-error" role="alert">{postsError}</p>}
    {postsNotice && <p className="jr-admin-error" role="status">{postsNotice}</p>}
    <div className="jr-admin-post-list">
      {posts.map(post => <article className="jr-admin-post" key={post.id ?? post.slug}>
        <div className="jr-admin-post-thumb">{post.image && <img src={post.image} alt="" />}</div>
        <div className="jr-admin-post-meta"><p className="jr-eyebrow">{post.category}</p><h4>{post.title}</h4><small>/journal/{post.slug}</small></div>
        <button className="btn alt sm" type="button" onClick={() => { setEditorError(''); setDraft(draftFromPost(post)) }} disabled={Boolean(postsError) || postSaving}>Edit post</button>
      </article>)}
    </div>
    {draft && <>
      {editorError && <p className="jr-admin-error" role="alert">{editorError}</p>}
      <PostEditor draft={draft} busy={postSaving} onChange={patch => setDraft(current => current ? { ...current, ...patch } : current)} onSave={() => void savePost()} onCancel={() => { setDraft(null); setEditorError('') }} onImageError={setEditorError} />
    </>}
  </div>
}
