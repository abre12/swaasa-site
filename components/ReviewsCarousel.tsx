'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import type { GoogleReview } from '@/lib/reviews'
import type { StoryPhoto } from '@/lib/customer-stories'
import PhotoStrip from '@/app/customer-stories/PhotoStrip'

const Chev = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const Stars = ({ n = 5 }: { n?: number }) => <span className="ch-rv-stars" role="img" aria-label={`${n} out of 5 stars`}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>

export default function ReviewsCarousel({ reviews, mapsUrl, lookbookPhotos = [], lookbookDurationSeconds = 72 }: { reviews: GoogleReview[]; mapsUrl: string; lookbookPhotos?: StoryPhoto[]; lookbookDurationSeconds?: number }) {
  const track = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState<Set<string>>(() => new Set())

  const step = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.8), behavior: 'smooth' })
  }
  const toggle = (id: string) => setOpen(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n })

  return <section className="ch-reviews" aria-labelledby="ch-reviews-title">
    <div className="ch-reviews-brides-head">
      <h3 className="ch-kicker" id="ch-reviews-title">LOVED BY OUR BRIDES</h3>
      <Link className="ch-reviews-stories" href="/customer-stories">Read our Customer Stories <span aria-hidden="true">↗</span></Link>
    </div>
    {lookbookPhotos.length > 0 && <div className="ch-reviews-lookbook">
      <PhotoStrip photos={lookbookPhotos} captions variant="lookbook" durationSeconds={lookbookDurationSeconds} />
    </div>}

    {reviews.length > 0 ? <ul className="ch-reviews-track" ref={track} aria-label="Google reviews" tabIndex={0}>
      {reviews.map(r => {
        const long = r.text.length > 190
        const expanded = open.has(r.id)
        return <li className="ch-review" key={r.id}>
          <Stars n={r.stars} />
          <p className={long && !expanded ? 'ch-review-text is-clamped' : 'ch-review-text'}>{r.text}</p>
          {long && <button type="button" className="ch-review-more" onClick={() => toggle(r.id)} aria-expanded={expanded}>{expanded ? 'Show less' : 'Read more'}</button>}
          <div className="ch-review-by">
            {r.photo
              ? <img src={r.photo} alt="" width={36} height={36} loading="lazy" referrerPolicy="no-referrer" />
              : <span className="ch-review-initial" aria-hidden="true">{r.author.charAt(0).toUpperCase()}</span>}
            <span>
              {r.url ? <a href={r.url} target="_blank" rel="noopener noreferrer"><b>{r.author}</b></a> : <b>{r.author}</b>}
              <small>{r.when ? `${r.when} · ` : ''}Google review</small>
            </span>
          </div>
        </li>
      })}
    </ul> : <p className="ch-reviews-empty">Browse recent guest feedback and the latest rating on our Google listing.</p>}

    <div className="ch-reviews-footer">
      <a className="ch-reviews-all" href={mapsUrl} target="_blank" rel="noopener noreferrer">See all reviews on Google <span aria-hidden="true">↗</span></a>
      {reviews.length > 1 && <div className="ch-reviews-arrows">
        <button type="button" onClick={() => step(-1)} aria-label="Previous reviews"><Chev d="m15 6-6 6 6 6" /></button>
        <button type="button" onClick={() => step(1)} aria-label="Next reviews"><Chev d="m9 6 6 6-6 6" /></button>
      </div>}
    </div>
  </section>
}
