'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import type { StoryPhoto } from '@/lib/customer-stories'

type StripLayout = { copyCount: number; loopWidth: number }

export default function PhotoStrip({ photos, captions = false, variant = 'stories', durationSeconds = 64 }: {
  photos: StoryPhoto[]
  captions?: boolean
  variant?: 'stories' | 'lookbook'
  durationSeconds?: number
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const pointerInside = useRef(false)
  const pointerActive = useRef(false)
  const keyboardFocused = useRef(false)
  const modalOpen = useRef(false)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const [paused, setPaused] = useState(false)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [layout, setLayout] = useState<StripLayout>({ copyCount: 1, loopWidth: 0 })
  const activePhoto = activeIndex === null ? null : photos[activeIndex] ?? null
  const isOpen = activePhoto !== null
  const loopDurationSeconds = Math.min(180, Math.max(30, durationSeconds))

  useEffect(() => {
    const node = viewport.current
    const firstSet = node?.querySelector<HTMLElement>('[data-photo-set="first"]')
    const track = node?.querySelector<HTMLElement>('.cs-photo-strip-track')
    if (!node || !firstSet || !track || photos.length < 2) return

    const measure = () => {
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
      const loopWidth = firstSet.getBoundingClientRect().width + gap
      if (loopWidth <= 0) return
      const copyCount = Math.max(6, 2 * Math.ceil(node.clientWidth / loopWidth) + 4)
      setLayout(current => current.copyCount === copyCount && Math.abs(current.loopWidth - loopWidth) < 1
        ? current
        : { copyCount, loopWidth })
    }

    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(firstSet)
    measure()
    return () => observer.disconnect()
  }, [photos.length, captions, variant])

  useEffect(() => {
    const node = viewport.current
    if (!node || layout.copyCount < 2 || layout.loopWidth <= 0) return
    const frame = window.requestAnimationFrame(() => {
      node.scrollLeft = Math.floor(layout.copyCount / 2) * layout.loopWidth
    })
    return () => window.cancelAnimationFrame(frame)
  }, [layout.copyCount, layout.loopWidth])

  const closePhoto = useCallback(() => {
    modalOpen.current = false
    setActiveIndex(null)
    setPaused(pointerInside.current || pointerActive.current || keyboardFocused.current)
    window.requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }, [])

  const movePhoto = useCallback((offset: -1 | 1) => {
    setActiveIndex(index => index === null || photos.length < 2 ? index : (index + offset + photos.length) % photos.length)
  }, [photos.length])

  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePhoto()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        movePhoto(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        movePhoto(1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closePhoto, movePhoto])

  function openPhoto(index: number, button: HTMLButtonElement) {
    opener.current = button
    modalOpen.current = true
    setPaused(true)
    setActiveIndex(index)
  }

  function swipeStartAt(event: React.TouchEvent) {
    const touch = event.touches[0]
    if (touch) swipeStart.current = { x: touch.clientX, y: touch.clientY }
  }

  function swipeEndAt(event: React.TouchEvent) {
    const start = swipeStart.current
    const touch = event.changedTouches[0]
    swipeStart.current = null
    if (!start || !touch) return
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) movePhoto(dx < 0 ? 1 : -1)
  }

  if (!photos.length) return null
  const copies = Array.from({ length: photos.length > 1 ? layout.copyCount : 1 }, (_, index) => index)
  const moving = photos.length > 1 && layout.loopWidth > 0
  const trackStyle = {
    '--cs-loop-distance': `${-layout.loopWidth}px`,
    '--cs-loop-duration': `${loopDurationSeconds}s`,
  } as CSSProperties
  const regionLabel = variant === 'lookbook'
    ? 'Curated bridal lookbook. The photos move continuously from right to left. Hover or focus to pause; swipe or click to view larger.'
    : 'Customer celebration photos. The gallery moves continuously from right to left. Hover to pause and enlarge, click to view a larger photo, or swipe to browse.'

  return <>
    <div
      className={`cs-photo-strip${variant === 'lookbook' ? ' cs-photo-strip-lookbook' : ''}`}
      ref={viewport}
      role="region"
      aria-label={regionLabel}
      aria-roledescription="photo gallery"
      data-paused={paused}
      tabIndex={0}
      onFocus={event => {
        if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
          keyboardFocused.current = true
          setPaused(true)
        }
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          keyboardFocused.current = false
          if (!pointerInside.current && !pointerActive.current && !modalOpen.current) setPaused(false)
        }
      }}
      onPointerEnter={() => {
        pointerInside.current = true
        setPaused(true)
      }}
      onPointerLeave={() => {
        pointerInside.current = false
        if (!pointerActive.current && !keyboardFocused.current && !modalOpen.current) setPaused(false)
      }}
      onPointerDown={() => {
        pointerActive.current = true
        setPaused(true)
      }}
      onPointerUp={event => {
        pointerActive.current = false
        if (event.pointerType === 'touch') pointerInside.current = false
        if (!pointerInside.current && !keyboardFocused.current && !modalOpen.current) setPaused(false)
      }}
      onPointerCancel={() => {
        pointerActive.current = false
        if (!pointerInside.current && !keyboardFocused.current && !modalOpen.current) setPaused(false)
      }}
    >
      <div className="cs-photo-strip-track" data-moving={moving} style={trackStyle}>
        {copies.map(copyIndex => <div
          className="cs-photo-strip-set"
          data-photo-set={copyIndex === 0 ? 'first' : undefined}
          key={`photo-set-${copyIndex}`}
          aria-hidden={copyIndex !== 0}
        >
          {photos.map((photo, index) => <button
            className="cs-photo-strip-photo"
            type="button"
            key={`${photo.url}-strip-${copyIndex}-${index}`}
            aria-label={`View larger: ${photo.alt || 'customer celebration photo'}`}
            tabIndex={copyIndex === 0 ? undefined : -1}
            onClick={event => openPhoto(index, event.currentTarget)}
          >
            {captions ? <>
              <span className="cs-photo-strip-frame"><img src={photo.url} alt={copyIndex === 0 ? photo.alt : ''} loading={index < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false} /></span>
              <span className="cs-photo-strip-caption">{photo.alt}</span>
            </> : <img src={photo.url} alt={copyIndex === 0 ? photo.alt : ''} loading={index < 3 ? 'eager' : 'lazy'} decoding="async" draggable={false} />}
          </button>)}
        </div>)}
      </div>
    </div>
    {activePhoto && <div
      className="cs-photo-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${activeIndex! + 1} of ${photos.length}: ${activePhoto.alt}`}
      onClick={closePhoto}
      onTouchStart={swipeStartAt}
      onTouchEnd={swipeEndAt}
    >
      <button className="cs-photo-lightbox-close" type="button" ref={closeButton} onClick={closePhoto} aria-label="Close enlarged photo">×</button>
      {photos.length > 1 && <>
        <button className="cs-photo-lightbox-nav is-previous" type="button" onClick={event => { event.stopPropagation(); movePhoto(-1) }} aria-label="Previous photo">‹</button>
        <button className="cs-photo-lightbox-nav is-next" type="button" onClick={event => { event.stopPropagation(); movePhoto(1) }} aria-label="Next photo">›</button>
      </>}
      <img src={activePhoto.url} alt={activePhoto.alt} onClick={event => event.stopPropagation()} draggable={false} />
      <p className="cs-photo-lightbox-caption">{activePhoto.alt}</p>
    </div>}
  </>
}
