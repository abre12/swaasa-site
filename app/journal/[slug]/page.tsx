import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import GuidePage from '@/components/GuidePage'
import JournalArticleBlocks from '@/components/JournalArticleBlocks'
import { JOURNAL_ARTICLES, getJournalArticle } from '@/lib/journal'
import { breadcrumbSchema } from '@/lib/seo-content'
import { jsonLdString, shareMeta, SITE_NAME, siteUrl } from '@/lib/site'

type RouteProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return JOURNAL_ARTICLES.map(article => ({ slug: article.slug }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params
  const article = getJournalArticle(slug)
  if (!article) return { title: `Journal guide | ${SITE_NAME}` }
  const path = `/journal/${article.slug}`
  return { title: `${article.title} | ${SITE_NAME}`, description: article.description, alternates: { canonical: path }, ...shareMeta(article.title, article.description, path) }
}

export default async function JournalArticlePage({ params }: RouteProps) {
  const { slug } = await params
  const article = getJournalArticle(slug)
  if (!article) notFound()
  const path = `/journal/${article.slug}`
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    image: `${siteUrl()}${article.image}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${siteUrl()}${path}` },
    author: { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@type': 'Organization', name: SITE_NAME },
  }
  return <GuidePage crumb="The Swaasa Journal">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString([breadcrumbSchema(article.title, path), structuredData]) }} />
      <div className="jr-article">
        <Link className="jr-back-link" href="/journal">← All journal guides</Link>
        <p className="ch-kicker">{article.category}</p>
        <h1>{article.title}</h1>
        <p className="ch-doc-lead">{article.lead}</p>
        <img className="jr-article-image" src={article.image} alt={article.imageAlt} width={1200} height={760} fetchPriority="high" />
        <JournalArticleBlocks blocks={article.blocks} />
        <div className="jr-article-more"><p>Planning a visit to the Karamana studio?</p><Link href="/#plan-a-visit">Tell us about your occasion and preferred date ↗</Link></div>
      </div>
    </GuidePage>
}
