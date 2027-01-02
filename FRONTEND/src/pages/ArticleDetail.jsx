import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchArticleBySlug, fetchArticles } from '../services/articleService'

const formatDate = (date) => {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

const ArticleDetail = () => {
  const { slug } = useParams()
  const [article, setArticle] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadArticle = async () => {
      try {
        setLoading(true)
        setError('')

        const [current, published] = await Promise.all([
          fetchArticleBySlug(slug),
          fetchArticles()
        ])

        if (!active) return

        setArticle(current)
        setSuggestions(published.filter(item => item.slug !== current.slug).slice(0, 4))
        document.title = current.seoTitle || `${current.title} | Medico`
      } catch (err) {
        if (active) {
          setError(
            err.response?.status === 404
              ? 'Article not found.'
              : err.response?.data?.message || err.message || 'Unable to load article.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadArticle()
    return () => {
      active = false
      document.title = 'Medico'
    }
  }, [slug])

  useEffect(() => {
    if (!article?.seoDescription) return undefined

    const description = document.querySelector('meta[name="description"]')
    if (description) description.setAttribute('content', article.seoDescription)

    return () => {
      if (description) description.removeAttribute('content')
    }
  }, [article])

  if (loading) {
    return (
      <main className="page flex min-h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
      </main>
    )
  }

  if (error || !article) {
    return (
      <main className="page py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Medico Journal</p>
        <h1 className="mt-3 text-3xl font-semibold text-tx-1">Article unavailable</h1>
        <p className="mt-3 text-sm text-tx-2">{error}</p>
        <Link to="/articles" className="mt-6 inline-block text-sm font-semibold text-primary underline underline-offset-4">
          Back to articles
        </Link>
      </main>
    )
  }

  return (
    <main className="page !py-6 sm:!py-8">
      <nav aria-label="Breadcrumb" className="mb-7 flex items-center gap-2 text-xs text-tx-3">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/articles" className="hover:text-primary">Journal</Link>
        <span>/</span>
        <span className="truncate text-tx-2">{article.title}</span>
      </nav>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px] xl:gap-14">
        <article className="min-w-0">
          <header className="mx-auto max-w-4xl">
            {article.category && (
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-primary">
                {article.category}
              </p>
            )}

            <h1 className="mt-4 font-serif text-[2.35rem] font-medium leading-[1.08] tracking-[-0.035em] text-tx-1 sm:text-5xl lg:text-[3.45rem]">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-5 max-w-3xl font-serif text-xl leading-8 text-tx-2 sm:text-2xl sm:leading-9">
                {article.subtitle}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-border py-4 text-xs text-tx-3">
              {article.authorImage ? (
                <img src={article.authorImage} alt="" className="h-9 w-9 rounded-full object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {article.author?.charAt(0) || 'M'}
                </span>
              )}
              <div className="min-w-0">
                {article.author && <p className="font-semibold text-tx-1">{article.author}</p>}
                {article.authorRole && <p className="mt-0.5">{article.authorRole}</p>}
              </div>
              <span className="hidden h-5 w-px bg-border sm:block" />
              {article.publishAt && <time dateTime={article.publishAt}>{formatDate(article.publishAt)}</time>}
              {article.readingTime > 0 && <span>{article.readingTime} min read</span>}
            </div>
          </header>

          {article.image && (
            <figure className="mt-8">
              <img
                src={article.image}
                alt={article.title}
                className="aspect-[16/10] w-full rounded-sm object-cover sm:aspect-[16/8.5]"
              />
              {article.title && (
                <figcaption className="mt-2 text-right text-[11px] tracking-wide text-tx-3">
                  {article.category || 'Medico Journal'}
                </figcaption>
              )}
            </figure>
          )}

          {article.excerpt && (
            <p className="mx-auto mt-9 max-w-3xl border-b border-border pb-8 font-serif text-lg leading-8 text-tx-2 sm:text-xl sm:leading-9">
              {article.excerpt}
            </p>
          )}

          <div
            className="
              article-content mx-auto mt-8 max-w-3xl font-serif text-[17px] leading-8 text-tx-2 sm:text-lg sm:leading-9
              [&_a]:text-primary [&_a]:underline [&_blockquote]:my-8 [&_blockquote]:border-l-2
              [&_blockquote]:border-primary [&_blockquote]:pl-5 [&_blockquote]:font-serif [&_blockquote]:text-xl
              [&_h2]:mb-4 [&_h2]:mt-10 [&_h2]:font-sans [&_h2]:text-2xl [&_h2]:font-semibold
              [&_h2]:tracking-tight [&_h2]:text-tx-1 [&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:font-sans
              [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-tx-1 [&_img]:my-8 [&_img]:w-full
              [&_img]:rounded-sm [&_li]:mb-2 [&_ol]:mb-6 [&_ol]:list-decimal [&_ol]:pl-6
              [&_p]:mb-6 [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6
            "
            dangerouslySetInnerHTML={{ __html: article.content || '' }}
          />

          {Array.isArray(article.tags) && article.tags.length > 0 && (
            <div className="mx-auto mt-10 max-w-3xl border-t border-border pt-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-tx-3">Filed under</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {article.tags.map(tag => (
                  <span key={tag} className="rounded-full border border-border px-3 py-1.5 text-xs text-tx-2">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <Link
            to="/articles"
            className="mx-auto mt-12 flex max-w-3xl border-t border-border pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary"
          >
            Return to the journal
          </Link>
        </article>

        <aside aria-label="Recommended articles" className="h-fit lg:sticky lg:top-24">
          <div className="border-t-2 border-tx-1 pt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-tx-3">The edit</p>
            <h2 className="mt-1 font-serif text-2xl text-tx-1">Recommended reading</h2>
          </div>

          {suggestions.length > 0 ? (
            <div className="mt-5 divide-y divide-border border-b border-border">
              {suggestions.map(item => (
                <Link
                  key={item._id || item.slug}
                  to={`/articles/${item.slug}`}
                  className="group grid grid-cols-[92px_minmax(0,1fr)] gap-4 py-4 first:pt-0"
                >
                  <div className="h-20 overflow-hidden bg-primary/5">
                    {item.image ? (
                      <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="h-full w-full bg-primary/10" />
                    )}
                  </div>
                  <div className="min-w-0">
                    {item.category && (
                      <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-primary">{item.category}</p>
                    )}
                    <h3 className="mt-1 font-serif text-base leading-5 text-tx-1 group-hover:text-primary">
                      {item.title}
                    </h3>
                    {item.readingTime > 0 && (
                      <p className="mt-2 text-[10px] text-tx-3">{item.readingTime} min read</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-5 border-b border-border pb-5 text-sm text-tx-3">No other articles available.</p>
          )}

          <Link to="/articles" className="mt-5 block text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            View all articles
          </Link>
        </aside>
      </div>
    </main>
  )
}

export default ArticleDetail
