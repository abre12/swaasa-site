import Link from 'next/link'
import { getPublicJournalArticles } from '@/lib/journal-content'

export default async function JournalHomeSection() {
  const articles = await getPublicJournalArticles()
  if (!articles.length) return null
  return <section className="rn-sec jr-home" id="journal" aria-labelledby="jr-home-title">
    <div className="jr-home-head">
      <div>
        <p className="ch-kicker">THE SWAASA JOURNAL</p>
        <h2 id="jr-home-title">Helpful notes for your celebration</h2>
        <p>Practical outfit guides for weddings and special occasions.</p>
      </div>
      <Link href="/journal" className="jr-all-link">Read More <span aria-hidden="true">→</span></Link>
    </div>
    <div className="jr-home-grid">
      {articles.slice(0, 3).map(article => <Link className="jr-home-card" href={`/journal/${article.slug}`} key={article.slug}>
        <span className="jr-home-image"><img src={article.image} alt={article.imageAlt} loading="lazy" decoding="async" /></span>
        <span className="jr-home-copy"><span className="jr-home-category">{article.category}</span><span className="jr-home-title">{article.title}</span><span className="jr-home-description">{article.description}</span><span className="jr-read-link">Read the guide <span aria-hidden="true">↗</span></span></span>
      </Link>)}
    </div>
  </section>
}
