// Fallback homepage category cards. Live values are owner-managed in Supabase; keep these defaults
// in sync with the seed rows in migration-v36-homepage-category-images.sql.
export type LookTile = { title: string; note: string; img: string; alt: string }

export const LOOK_TILES: LookTile[] = [
  { title: 'Bridal Lehengas', note: 'For the ceremony', img: '/category-images/bridal-lehengas.webp', alt: 'Bride in a ruby red and antique gold lehenga inside a warm bridal boutique' },
  { title: 'Reception Looks', note: 'Soft and graceful', img: '/category-images/reception-looks.webp', alt: 'A woman in a champagne and rose reception lehenga in a warm boutique interior' },
  { title: 'Sangeet & Mehendi', note: 'Colour for the celebrations', img: '/category-images/sangeet-mehendi.webp', alt: 'Dancer in an emerald and fuchsia lehenga at an evening mehendi celebration' },
  { title: 'Bridesmaids', note: 'For the people by your side', img: '/category-images/bridesmaids.webp', alt: 'Two friends in sage and lilac festive outfits at a Kerala wedding courtyard' },
  { title: 'Other occasions', note: 'Find a look for what is ahead', img: '/category-images/other-occasions.webp', alt: 'A woman in a dusty rose luxury salwar suit on a heritage verandah' },
]

/**
 * The five bundled tile pictures are now small WebP files (the old 1 MB PNGs were removed to save mobile data). Rows saved in Supabase before that
 * still point at "/category-images/<name>.png", so those addresses are mapped to the WebP file of the same name. Uploaded pictures and any other address pass through unchanged.
 */
export function modernTileImage(url: string | null | undefined): string {
  const value = url ?? ''
  return value.replace(/^(\/category-images\/[A-Za-z0-9-]+)\.png$/, '$1.webp')
}

export const HERO_IMAGE = { src: '/home-hero-luxury.jpg', alt: 'Bride wearing an embroidered wine-red lehenga in a bridal boutique' }
export const STUDIO_IMAGE = { src: '/studio-boutique-visit.jpg', alt: 'A visitor exploring colourful occasion wear at the Swaasa boutique' }
export const STUDIO_STEPS = [
  { title: 'Choose your look', detail: 'Browse our occasion wear and find the outfit you love.' },
  { title: 'Book your outfit', detail: 'We will fit and alter it so it feels made for you.' },
  { title: 'Enjoy your event', detail: 'Wear it with confidence, then simply return it to our studio.' },
] as const
