'use client'

import { useEffect, useState } from 'react'

export default function JournalSettings({ ctx }: { ctx: any }) {
  const [enabled, setEnabled] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    ctx.sb.from('site_home_content').select('show_journal').eq('id', 1).maybeSingle()
      .then(({ data, error }: any) => {
        if (!current) return
        if (error) {
          setError(`Could not load the Journal setting: ${error.message}. Apply migration v43, then try again.`)
          return
        }
        setEnabled(data?.show_journal ?? true)
        setLoaded(true)
        setError('')
      }, (reason: unknown) => {
        if (!current) return
        setError(`Could not load the Journal setting: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      })
    return () => { current = false }
  }, [ctx.sb])

  async function save() {
    setSaving(true)
    setError('')
    try {
      const { error } = await ctx.sb.from('site_home_content')
        .update({ show_journal: enabled, updated_at: new Date().toISOString() }).eq('id', 1)
      if (error) throw new Error(error.message)
      ctx.say(enabled ? 'Journal section enabled on homepage' : 'Journal section hidden from homepage')
    } catch (reason) {
      setError(`Could not save the Journal setting: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Journal setting could not be saved')
    } finally {
      setSaving(false)
    }
  }

  return <div className="stg-body jr-admin">
    <div className="jr-admin-card">
      <div>
        <h3 className="stg-gh">Show the journal on the homepage</h3>
        <p className="stg-gd">Turn the journal preview on or off on the public home page. The full Journal page remains available at /journal.</p>
      </div>
      {error && <p className="jr-admin-error" role="alert">{error}</p>}
      <label className="jr-admin-toggle">
        <input type="checkbox" checked={enabled} disabled={!loaded || saving} onChange={event => setEnabled(event.target.checked)} />
        <span><b>{enabled ? 'Enabled' : 'Hidden'}</b><small>{enabled ? 'Visitors can see the journal preview on the homepage.' : 'The preview is hidden from the homepage.'}</small></span>
      </label>
      <div className="stg-foot"><button className="btn" type="button" onClick={() => void save()} disabled={!loaded || saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>
    </div>
  </div>
}
