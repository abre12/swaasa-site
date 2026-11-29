'use client'

import { useEffect, useState } from 'react'
import { Ic } from './icons'

const COLUMNS = 'id, author, review_text, stars, when_label, review_url, sort_order, is_published'
type ReviewItem = {
  id: string | null
  localKey: string
  author: string
  review_text: string
  stars: number
  when_label: string
  review_url: string
  sort_order: number
  is_published: boolean
}

const makeKey = () => `review-${crypto.randomUUID()}`

export default function GoogleReviewsSettings({ ctx }: { ctx: any }) {
  const [items, setItems] = useState<ReviewItem[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [savingOrder, setSavingOrder] = useState(false)
  const [orderDirty, setOrderDirty] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    ctx.sb.from('site_google_reviews').select(COLUMNS).order('sort_order').order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (!current) return
        setLoading(false)
        if (error) { setError(`Could not load Google reviews: ${error.message}. Apply migration v41 if it has not been run.`); return }
        setError('')
        setItems((data ?? []).map((row: any) => ({
          id: row.id, localKey: row.id, author: row.author, review_text: row.review_text,
          stars: row.stars, when_label: row.when_label ?? '', review_url: row.review_url ?? '',
          sort_order: row.sort_order, is_published: row.is_published,
        })))
      }, (reason: unknown) => {
        if (!current) return
        setLoading(false)
        setError(`Could not load Google reviews: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      })
    return () => { current = false }
  }, [ctx.sb])

  function edit(key: string, patch: Partial<ReviewItem>) {
    setItems(rows => rows.map(row => row.localKey === key ? { ...row, ...patch } : row))
  }

  function add() {
    const localKey = makeKey()
    const sort_order = Math.min(0, ...items.map(row => row.sort_order)) - 10
    setItems(rows => [{ id: null, localKey, author: '', review_text: '', stars: 5, when_label: '', review_url: '', sort_order, is_published: true }, ...rows])
    setError('')
  }

  function reorder(fromKey: string, toKey: string) {
    if (fromKey === toKey) return
    setItems(rows => {
      const next = [...rows]
      const from = next.findIndex(row => row.localKey === fromKey)
      const to = next.findIndex(row => row.localKey === toKey)
      if (from < 0 || to < 0) return rows
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next.map((row, index) => ({ ...row, sort_order: (index + 1) * 10 }))
    })
    setOrderDirty(true)
  }

  function move(key: string, offset: -1 | 1) {
    const index = items.findIndex(row => row.localKey === key)
    const target = items[index + offset]
    if (target) reorder(key, target.localKey)
  }

  async function saveOrder() {
    if (items.some(item => !item.id)) { setError('Save new reviews before saving the display order.'); return }
    setSavingOrder(true)
    setError('')
    try {
      const results = await Promise.all(items.map((item, index) => ctx.sb.from('site_google_reviews').update({ sort_order: (index + 1) * 10 }).eq('id', item.id)))
      const failed = results.find((result: any) => result.error)
      if (failed?.error) throw new Error(failed.error.message)
      setOrderDirty(false)
      ctx.say('Google review order saved')
    } catch (reason) {
      setError(`Could not save the review order: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Google review order could not be saved')
    } finally { setSavingOrder(false) }
  }

  async function save(item: ReviewItem) {
    const author = item.author.trim()
    const review_text = item.review_text.trim()
    const when_label = item.when_label.trim()
    const review_url = item.review_url.trim()
    if (author.length < 2 || author.length > 120) { setError('Reviewer names must be between 2 and 120 characters.'); return }
    if (!review_text || review_text.length > 4000) { setError('Review text must be between 1 and 4,000 characters.'); return }
    if (when_label.length > 80 || review_url.length > 500) { setError('The date label is limited to 80 characters and the link to 500 characters.'); return }
    setBusy(item.localKey)
    setError('')
    try {
      const values = { author, review_text, stars: item.stars, when_label, review_url: review_url || null, sort_order: item.sort_order, is_published: item.is_published }
      const result = item.id
        ? await ctx.sb.from('site_google_reviews').update(values).eq('id', item.id).select(COLUMNS).single()
        : await ctx.sb.from('site_google_reviews').insert(values).select(COLUMNS).single()
      if (result.error) throw new Error(result.error.message)
      const row = result.data
      setItems(rows => rows.map(current => current.localKey === item.localKey ? {
        id: row.id, localKey: row.id, author: row.author, review_text: row.review_text,
        stars: row.stars, when_label: row.when_label ?? '', review_url: row.review_url ?? '',
        sort_order: row.sort_order, is_published: row.is_published,
      } : current))
      if (orderDirty) setOrderDirty(true)
      ctx.say('Google review saved')
    } catch (reason) {
      setError(`Could not save this Google review: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Google review could not be saved')
    } finally { setBusy(null) }
  }

  async function remove(item: ReviewItem) {
    if (item.id && !window.confirm(`Delete the review from ${item.author || 'this customer'}?`)) return
    setBusy(item.localKey)
    setError('')
    if (item.id) {
      const { error } = await ctx.sb.from('site_google_reviews').delete().eq('id', item.id)
      if (error) { setBusy(null); setError(`Could not delete this review: ${error.message}`); return }
    }
    setItems(rows => rows.filter(row => row.localKey !== item.localKey))
    setBusy(null)
    ctx.say(item.id ? 'Google review deleted' : 'New review discarded')
  }

  return <div className="stg-feature-settings">
    {error && <p className="stg-feature-error" role="alert">{error}</p>}
    <div className="stg-feature-intro">
      <div><h3 className="stg-gh">Featured Google reviews</h3><p className="stg-gd">Add or edit the genuine customer reviews shown on the homepage. These are shown alongside recent reviews from Google when live review access is configured. Drag to reorder; new reviews start at the top.</p></div>
      <div className="stg-feature-actions"><button className="btn alt sm" type="button" onClick={() => void saveOrder()} disabled={!orderDirty || busy !== null || savingOrder}>{savingOrder ? 'Saving order…' : 'Save order'}</button><button className="btn" type="button" onClick={add} disabled={loading || busy !== null || savingOrder}><Ic n="plus" s={17} /> Add review</button></div>
    </div>
    {loading ? <p className="mut">Loading reviews…</p> : items.length === 0
      ? <div className="stg-feature-empty"><Ic n="help" s={24} /><p>No featured reviews yet. Add a customer’s review text and name to show it on the homepage.</p></div>
      : <div className="stg-feature-list">{items.map((item, index) => {
        const locked = busy !== null || savingOrder
        return <article key={item.localKey} className="stg-feature-card" onDragOver={event => { if (dragging) { event.preventDefault(); event.dataTransfer.dropEffect = 'move' } }} onDrop={event => { event.preventDefault(); if (dragging) reorder(dragging, item.localKey); setDragging(null) }}>
          <div className="stg-feature-top">
            <div className="stg-feature-title">
              <div className="stg-story-order-controls"><span className="stg-story-drag-handle" draggable={!locked} title="Drag to reorder" aria-label="Drag to reorder" onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.localKey); setDragging(item.localKey) }} onDragEnd={() => setDragging(null)}>⠿</span><button type="button" disabled={locked || index === 0} onClick={() => move(item.localKey, -1)} aria-label="Move review up">↑</button><button type="button" disabled={locked || index === items.length - 1} onClick={() => move(item.localKey, 1)} aria-label="Move review down">↓</button></div>
              <b>Review {index + 1}{!item.id && <span className="stg-homeimage-new">New</span>}</b>
            </div>
            <button className="btn alt sm" type="button" disabled={locked} onClick={() => void remove(item)}><Ic n="xc" s={15} /> Delete</button>
          </div>
          <div className="stg-feature-grid">
            <label className="stg-f"><span className="stg-l">Customer name</span><input disabled={locked} value={item.author} maxLength={120} onChange={event => edit(item.localKey, { author: event.target.value })} placeholder="Name as shown on Google" /></label>
            <label className="stg-f"><span className="stg-l">Stars</span><select disabled={locked} value={item.stars} onChange={event => edit(item.localKey, { stars: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>)}</select></label>
            <label className="stg-f"><span className="stg-l">Review date (optional)</span><input disabled={locked} value={item.when_label} maxLength={80} onChange={event => edit(item.localKey, { when_label: event.target.value })} placeholder="e.g. 2 months ago" /></label>
            <label className="stg-f"><span className="stg-l">Link to the Google review (optional)</span><input disabled={locked} type="url" value={item.review_url} maxLength={500} onChange={event => edit(item.localKey, { review_url: event.target.value })} placeholder="https://maps.google.com/..." /></label>
            <label className="stg-f stg-feature-wide"><span className="stg-l">Review text</span><textarea disabled={locked} rows={4} maxLength={4000} value={item.review_text} onChange={event => edit(item.localKey, { review_text: event.target.value })} placeholder="Paste the customer’s review" /></label>
          </div>
          <div className="stg-feature-bottom"><label className="stg-feature-publish"><input type="checkbox" disabled={locked} checked={item.is_published} onChange={event => edit(item.localKey, { is_published: event.target.checked })} /> Show on the homepage</label><button className="btn sm" type="button" disabled={locked} onClick={() => void save(item)}>{busy === item.localKey ? 'Saving…' : item.id ? 'Save changes' : 'Add review'}</button></div>
        </article>
      })}</div>}
  </div>
}
