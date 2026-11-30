import Link from 'next/link'
import type { Metadata } from 'next'
import Analytics from '@/components/Analytics'
import { getPublicJournalArticles } from '@/lib/journal-content'
import { MAPS_DIRECTIONS_URL, shareMeta, SITE_NAME } from '@/lib/site'

const TITLE = `Wedding outfit guides for Trivandrum | ${SITE_NAME}`
const DESCRIPTION = 'Practical wedding outfit guides for brides, families and guests planning celebrations in Trivandrum and Kerala.'
export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/journal' },
  ...shareMeta(TITLE, DESCRIPTION, '/journal'),
}

export default async function JournalPage() {
  const posts = await getPublicJournalArticles()
  const featured = posts[0]
  const articles = posts.slice(1)
  return <main className="customer-home jr-page">
    <div className="ch-shell">
      <header className="ch-nav">
        <Link className="ch-brand" href="/" aria-label="Swaasa Wedding Rentals home"><img src="/logo-mark.png" alt="" width={200} height={196} /><span><b>Swaasa</b><small>Wedding Rentals</small></span></Link>
        <nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/customer-stories">Customer Stories</Link><a className="ch-nav-cta" href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">Plan a visit <span aria-hidden="true">↗</span></a></nav>
      </header>
      <nav className="ch-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">The Swaasa Journal</span></nav>
      <section className="jr-intro">
        <p className="ch-kicker">THE SWAASA JOURNAL · TRIVANDRUM</p>
        <h1>Wedding style,<br /><em>thoughtfully chosen.</em></h1>
        <p>Practical outfit guides for brides, families and guests planning wedding celebrations.</p>
      </section>
      {featured && <article className="jr-feature">
        <div className="jr-feature-copy"><p className="jr-eyebrow">{featured.category}</p><h2>{featured.title}</h2><p>{featured.description}</p><Link href={`/journal/${featured.slug}`} className="ch-button">Read the first-visit guide <span aria-hidden="true">↗</span></Link></div>
        <img src={featured.image} alt={featured.imageAlt} fetchPriority="high" />
      </article>}
      <div className="jr-list-head"><div><p className="ch-kicker">MORE HELPFUL READS</p><h2>Find your way to the right look</h2></div><p>Practical guides for every part of your celebration.</p></div>
      <section className="jr-page-grid" aria-label="Wedding style articles">
        {articles.map(article => <article className="jr-page-card" key={article.slug}>
          <Link className="jr-page-card-image" href={`/journal/${article.slug}`}><img src={article.image} alt={article.imageAlt} loading="lazy" decoding="async" /></Link>
          <div className="jr-page-card-copy"><p className="jr-eyebrow">{article.category}</p><h3><Link href={`/journal/${article.slug}`}>{article.title}</Link></h3><p>{article.description}</p><Link className="jr-read-link" href={`/journal/${article.slug}`}>Read the guide <span aria-hidden="true">↗</span></Link></div>
        </article>)}
        {!featured && <p>No journal posts are available at the moment.</p>}
      </section>
      <section className="jr-visit-note"><div><h2>Try your look in person.</h2><p>Visit Swaasa Boutique in Karamana, Trivandrum, and talk through fit and dates.</p></div><a className="ch-button" href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">Plan a visit <span aria-hidden="true">↗</span></a></section>
      <footer className="ch-footer"><Link className="ch-brand" href="/" aria-label="Swaasa home"><img src="/logo-mark.png" alt="" width={200} height={196} /><span><b>Swaasa</b><small>Wedding Rentals</small></span></Link><span><Link href="/journal">Journal</Link> · <Link href="/customer-stories">Customer Stories</Link><br />Thoughtfully chosen for your celebrations · Thiruvananthapuram, Kerala</span><Link href="/">Home</Link></footer>
    </div>
    <Analytics />
  </main>
}
