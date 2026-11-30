import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { LOOK_TILES, modernTileImage } from '@/lib/home-content'
import { JOURNAL_ARTICLES } from '@/lib/journal'

// Keeps the site light on mobile data: a big picture or video added later fails here instead of slowing every visitor.
const pub = (...p: string[]) => path.join(process.cwd(), 'public', ...p)
const kb = (file: string) => statSync(file).size / 1024

describe('media weight', () => {
  it('keeps the category tile pictures small WebP files', () => {
    for (const tile of LOOK_TILES) {
      expect(tile.img).toMatch(/^\/category-images\/[a-z-]+\.webp$/)
      expect(existsSync(pub(tile.img)), tile.img).toBe(true)
      expect(kb(pub(tile.img)), tile.img).toBeLessThan(60)
    }
    expect(readdirSync(pub('category-images')).filter(f => f.endsWith('.png'))).toEqual([])
  })
  it('gives every journal article a picture that exists and is light', () => {
    for (const a of JOURNAL_ARTICLES) {
      expect(existsSync(pub(a.image)), a.image).toBe(true)
      expect(kb(pub(a.image)), a.image).toBeLessThan(350)
    }
  })
  it('keeps the hero video and every reel at about 1.5 MB or less', () => {
    const videos = ['hero.mp4', ...readdirSync(pub('reels')).filter(f => f.endsWith('.mp4')).map(f => path.join('reels', f))]
    expect(videos.length).toBeGreaterThan(1)
    for (const v of videos) expect(kb(pub(v)), v).toBeLessThan(1600)
  })
})

describe('modernTileImage', () => {
  it('maps the old bundled PNG addresses to the WebP files and leaves everything else alone', () => {
    expect(modernTileImage('/category-images/bridal-lehengas.png')).toBe('/category-images/bridal-lehengas.webp')
    expect(modernTileImage('/category-images/bridal-lehengas.webp')).toBe('/category-images/bridal-lehengas.webp')
    expect(modernTileImage('https://abc.supabase.co/storage/v1/object/public/home/custom.png')).toBe('https://abc.supabase.co/storage/v1/object/public/home/custom.png')
    expect(modernTileImage(null)).toBe(''); expect(modernTileImage(undefined)).toBe('')
  })
})
