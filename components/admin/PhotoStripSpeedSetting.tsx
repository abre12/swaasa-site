'use client'

import { useEffect, useState } from 'react'

type SpeedColumn = 'homepage_lookbook_seconds' | 'customer_stories_gallery_seconds'

export default function PhotoStripSpeedSetting({ ctx, column, label, defaultSeconds }: {
  ctx: any
  column: SpeedColumn
  label: string
  defaultSeconds: number
}) {
  const [seconds, setSeconds] = useState(defaultSeconds)
  const [savedSeconds, setSavedSeconds] = useState(defaultSeconds)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    ctx.sb.from('site_gallery_settings').select(column).eq('id', 1).maybeSingle()
      .then(({ data, error }: any) => {
        if (!current) return
        setLoading(false)
        if (error) {
          setError(`Could not load this speed setting. Apply migration v42 if it has not been run. ${error.message}`)
          return
        }
        const value = Number(data?.[column])
        if (Number.isFinite(value)) {
          const safeValue = Math.min(180, Math.max(30, value))
          setSeconds(safeValue)
          setSavedSeconds(safeValue)
        }
      }, (reason: unknown) => {
        if (!current) return
        setLoading(false)
        setError(`Could not load this speed setting: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      })
    return () => { current = false }
  }, [ctx.sb, column])

  async function save() {
    setSaving(true)
    setError('')
    try {
      const result = await ctx.sb.from('site_gallery_settings').update({ [column]: seconds, updated_at: new Date().toISOString() }).eq('id', 1).select(column).single()
      if (result.error) throw new Error(result.error.message)
      setSavedSeconds(seconds)
      ctx.say(`${label} scroll speed saved`)
    } catch (reason) {
      setError(`Could not save the scroll speed: ${reason instanceof Error ? reason.message : 'Please try again.'}`)
      ctx.say('Scroll speed could not be saved')
    } finally {
      setSaving(false)
    }
  }

  return <section className="stg-speed-setting" aria-label={`${label} auto-scroll speed`}>
    <div className="stg-speed-copy">
      <b>Auto-scroll speed</b>
      <p>{label}. Set how long one full loop takes; a longer time moves more slowly.</p>
    </div>
    <div className="stg-speed-control">
      <label htmlFor={`speed-${column}`}>Loop duration</label>
      <input
        id={`speed-${column}`}
        type="range"
        min={30}
        max={180}
        step={1}
        value={seconds}
        disabled={loading || saving}
        onChange={event => setSeconds(Number(event.target.value))}
      />
      <output htmlFor={`speed-${column}`}>{seconds} seconds per loop</output>
    </div>
    <button className="btn alt sm" type="button" onClick={() => void save()} disabled={loading || saving || seconds === savedSeconds}>
      {saving ? 'Saving…' : 'Save speed'}
    </button>
    {error && <p className="stg-speed-error" role="alert">{error}</p>}
  </section>
}
