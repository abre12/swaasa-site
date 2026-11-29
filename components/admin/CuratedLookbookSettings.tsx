'use client'

import { useEffect, useState } from 'react'
import { Ic } from './icons'
import PhotoStripSpeedSetting from './PhotoStripSpeedSetting'

const BUCKET = 'customer-story-images'
const MAX_BYTES = 12 * 1024 * 1024
const COLUMNS = 'id, image_url, storage_path, caption, sort_order, is_published'
type LookbookItem = {
  id: string | null
  localKey: string
  image_url: string | null
  storage_path: string | null
  original_storage_path: string | null
  caption: string
  sort_order: number
  is_published: boolean
  file: File | null
}

function makeKey() { return `lookbook-${crypto.randomUUID()}` }

function LookbookCard({ item, index, count, busy, onCaption, onFile, onFileError, onPublish, onSave, onDelete, onMove, onDragStart, onDragOver, onDrop, onDragEnd }: {
  item: LookbookItem
  index: number
  count: number
  busy: boolean
  onCaption: (value: string) => void
  onFile: (file: File) => void
  onFileError: (message: string) => void
  onPublish: (value: boolean) => void
  onSave: () => void
  onDelete: () => void
  onMove: (offset: -1 | 1) => void
  onDragStart: (event: React.DragEvent<HTMLSpanElement>) => void
  onDragOver: (event: React.DragEvent<HTMLElement>) => void
  onDrop: (event: React.DragEvent<HTMLElement>) => void
  onDragEnd: () => void
}) {
  const [preview, setPreview] = useState<string | null>(item.image_url)
  useEffect(() => {
    if (!item.file) { setPreview(item.image_url); return }
    const url = URL.createObjectURL(item.file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [item.file, item.image_url])

  return <article className="stg-feature-card stg-lookbook-card" onDragOver={onDragOver} onDrop={onDrop}>
    <div className="stg-feature-top">
      <div className="stg-feature-title">
        <div className="stg-story-order-controls"><span className="stg-story-drag-handle" draggable={!busy} title="Drag to reorder" aria-label="Drag to reorder" onDragStart={onDragStart} onDragEnd={onDragEnd}>⠿</span><button type="button" disabled={busy || index === 0} onClick={() => onMove(-1)} aria-label="Move photo up">↑</button><button type="button" disabled={busy || index === count - 1} onClick={() => onMove(1)} aria-label="Move photo down">↓</button></div>
        <b>Look {index + 1}{!item.id && <span className="stg-homeimage-new">New</span>}</b>
      </div>
      <button className="btn alt sm" type="button" disabled={busy} onClick={onDelete}><Ic n="xc" s={15} /> Delete photo</button>
    </div>
    <div className="stg-lookbook-edit">
      <div className="stg-lookbook-preview">{preview ? <img src={preview} alt="" /> : <div><Ic n="camera" s={24} /><span>Choose a photo</span></div>}</div>
      <div className="stg-lookbook-fields">
        <label className="stg-f"><span className="stg-l">Dress description <small>(shown as the quiet caption)</small></span><input disabled={busy} value={item.caption} maxLength={180} onChange={event => onCaption(event.target.value)} placeholder="e.g. Rose-gold embroidered reception lehenga" /></label>
        <label className="stg-f"><span className="stg-l">Replace photo (optional)</span><input disabled={busy} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (!file) return
          if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { onFileError('Choose a PNG, JPG or WebP photo.'); return }
          if (file.size > MAX_BYTES) { onFileError('Choose a photo smaller than 12 MB.'); return }
          onFile(file)
        }} /></label>
        <label className="stg-feature-publish"><input type="checkbox" disabled={busy} checked={item.is_published} onChange={event => onPublish(event.target.checked)} /> Show in the homepage lookbook</label>
      </div>
    </div>
    <div className="stg-feature-bottom"><small>{item.file ? `Selected: ${item.file.name} · uploads when saved.` : item.image_url ? 'Portrait crop shown below the Google reviews.' : 'Choose a photo and add a dress description.'}</small><button className="btn sm" type="button" disabled={busy} onClick={onSave}>{busy ? 'Saving…' : item.id ? 'Save changes' : 'Add to lookbook'}</button></div>
  </article>
}

export default function CuratedLookbookSettings({ ctx }: { ctx: any }) {
  const [items, setItems] = useState<LookbookItem[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState<string | null>(null)
  const [savingOrder, setSavingOrder] = useState(false)
  const [orderDirty, setOrderDirty] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    ctx.sb.from('site_lookbook_photos').select(COLUMNS).order('sort_order').order('created_at', { ascending: false })
      .then(({ data, error }: any) => {
        if (!current) return
        setLoading(false)
        if (error) { setError(`Could not load the lookbook: ${error.message}. Apply migration v41 if it has not been run.`); return }
        setError('')
        setItems((data ?? []).map((row: any) => ({
          id: row.id, localKey: row.id, image_url: row.image_url, storage_path: row.storage_path,
          original_storage_path: row.storage_path, caption: row.caption, sort_order: row.sort_order,
          is_published: row.is_published, file: null,
        })))
      }, (reason: unknown) => {
        if (!current) return
        setLoading(false)
        setError(`Could not load the lookbook: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      })
    return () => { current = false }
  }, [ctx.sb])

  function edit(key: string, patch: Partial<LookbookItem>) {
    setItems(rows => rows.map(row => row.localKey === key ? { ...row, ...patch } : row))
  }

  function addPhotos(files: FileList | null) {
    const selected = Array.from(files ?? [])
    const invalid = selected.find(file => !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > MAX_BYTES)
    if (invalid) { setError(invalid.size > MAX_BYTES ? 'Each photo must be smaller than 12 MB.' : 'Choose PNG, JPG or WebP photos.'); return }
    if (!selected.length) return
    setError('')
    const start = Math.min(0, ...items.map(row => row.sort_order))
    const drafts = selected.map((file, index): LookbookItem => ({
      id: null, localKey: makeKey(), image_url: null, storage_path: null, original_storage_path: null,
      caption: '', sort_order: start - (selected.length - index) * 10, is_published: true, file,
    }))
    setItems(rows => [...drafts, ...rows])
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
    if (items.some(item => !item.id)) { setError('Save new photos before saving the display order.'); return }
    setSavingOrder(true)
    setError('')
    try {
      const results = await Promise.all(items.map((item, index) => ctx.sb.from('site_lookbook_photos').update({ sort_order: (index + 1) * 10 }).eq('id', item.id)))
      const failed = results.find((result: any) => result.error)
      if (failed?.error) throw new Error(failed.error.message)
      setOrderDirty(false)
      ctx.say('Lookbook order saved')
    } catch (reason) {
      setError(`Could not save the lookbook order: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Lookbook order could not be saved')
    } finally { setSavingOrder(false) }
  }

  async function save(item: LookbookItem) {
    const caption = item.caption.trim()
    if (caption.length < 5 || caption.length > 180) { setError('Add a dress description between 5 and 180 characters.'); return }
    if (!item.id && !item.file) { setError('Choose a photo before adding it to the lookbook.'); return }
    setBusy(item.localKey)
    setError('')
    let uploadedPath: string | null = null
    let savedToDatabase = false
    try {
      let image_url = item.image_url
      let storage_path = item.storage_path
      if (item.file) {
        const ext = item.file.type === 'image/jpeg' ? 'jpg' : item.file.type === 'image/webp' ? 'webp' : 'png'
        uploadedPath = `${crypto.randomUUID()}.${ext}`
        const { error: uploadError } = await ctx.sb.storage.from(BUCKET).upload(uploadedPath, item.file, { cacheControl: '31536000', contentType: item.file.type, upsert: false })
        if (uploadError) throw new Error(uploadError.message)
        image_url = ctx.sb.storage.from(BUCKET).getPublicUrl(uploadedPath).data.publicUrl
        storage_path = uploadedPath
      }
      const values = { image_url, storage_path, caption, sort_order: item.sort_order, is_published: item.is_published }
      const result = item.id
        ? await ctx.sb.from('site_lookbook_photos').update(values).eq('id', item.id).select(COLUMNS).single()
        : await ctx.sb.from('site_lookbook_photos').insert(values).select(COLUMNS).single()
      if (result.error) throw new Error(result.error.message)
      savedToDatabase = true
      const row = result.data
      setItems(rows => rows.map(current => current.localKey === item.localKey ? {
        id: row.id, localKey: row.id, image_url: row.image_url, storage_path: row.storage_path,
        original_storage_path: row.storage_path, caption: row.caption, sort_order: row.sort_order,
        is_published: row.is_published, file: null,
      } : current))
      ctx.say('Lookbook photo saved')
      if (item.original_storage_path && item.original_storage_path !== row.storage_path) {
        const { error: cleanupError } = await ctx.sb.storage.from(BUCKET).remove([item.original_storage_path])
        if (cleanupError) setError(`Saved, but the replaced photo could not be removed: ${cleanupError.message}`)
      }
    } catch (reason) {
      if (uploadedPath && !savedToDatabase) { try { await ctx.sb.storage.from(BUCKET).remove([uploadedPath]) } catch {} }
      setError(`Could not save this lookbook photo: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Lookbook photo could not be saved')
    } finally { setBusy(null) }
  }

  async function remove(item: LookbookItem) {
    if (item.id && !window.confirm('Delete this photo from the homepage lookbook?')) return
    setBusy(item.localKey)
    setError('')
    if (item.id) {
      const { error } = await ctx.sb.from('site_lookbook_photos').delete().eq('id', item.id)
      if (error) { setBusy(null); setError(`Could not delete this lookbook photo: ${error.message}`); return }
      if (item.original_storage_path) {
        const { error: cleanupError } = await ctx.sb.storage.from(BUCKET).remove([item.original_storage_path])
        if (cleanupError) setError(`Photo removed from the lookbook, but its stored file could not be deleted: ${cleanupError.message}`)
      }
    }
    setItems(rows => rows.filter(row => row.localKey !== item.localKey))
    setBusy(null)
    ctx.say(item.id ? 'Lookbook photo deleted' : 'New lookbook photo discarded')
  }

  return <div className="stg-feature-settings">
    <PhotoStripSpeedSetting ctx={ctx} column="homepage_lookbook_seconds" label="Homepage lookbook" defaultSeconds={72} />
    {error && <p className="stg-feature-error" role="alert">{error}</p>}
    <div className="stg-feature-intro">
      <div><h3 className="stg-gh">Curated homepage lookbook</h3><p className="stg-gd">Add individual portrait photos and a short dress description for each. The newest additions start first; drag the grip or use the arrows to set a different order, then save it. Photos appear in the gentle auto-moving strip above the Google review cards. Their review-card photos are kept separate.</p></div>
      <div className="stg-feature-actions"><button className="btn alt sm" type="button" onClick={() => void saveOrder()} disabled={!orderDirty || busy !== null || savingOrder}>{savingOrder ? 'Saving order…' : 'Save order'}</button><label className="btn stg-feature-upload">Add photos<input type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={loading || busy !== null || savingOrder} onChange={event => { addPhotos(event.currentTarget.files); event.currentTarget.value = '' }} /></label></div>
    </div>
    {loading ? <p className="mut">Loading lookbook…</p> : items.length === 0
      ? <div className="stg-feature-empty"><Ic n="camera" s={24} /><p>No lookbook photos yet. Add a few real customer looks to begin the homepage carousel.</p></div>
      : <div className="stg-feature-list">{items.map((item, index) => {
        const locked = busy !== null || savingOrder
        return <LookbookCard key={item.localKey} item={item} index={index} count={items.length} busy={locked}
          onCaption={caption => edit(item.localKey, { caption })}
          onFile={file => { setError(''); edit(item.localKey, { file }) }}
          onFileError={message => setError(message)}
          onPublish={is_published => edit(item.localKey, { is_published })}
          onSave={() => void save(item)} onDelete={() => void remove(item)}
          onMove={offset => move(item.localKey, offset)}
          onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.localKey); setDragging(item.localKey) }}
          onDragOver={event => { if (dragging) { event.preventDefault(); event.dataTransfer.dropEffect = 'move' } }}
          onDrop={event => { event.preventDefault(); if (dragging) reorder(dragging, item.localKey); setDragging(null) }}
          onDragEnd={() => setDragging(null)} />
      })}</div>}
  </div>
}
