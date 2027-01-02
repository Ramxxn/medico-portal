import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  HiOutlineArrowLeft,
  HiOutlineCalendar,
  HiOutlineNewspaper,
  HiOutlineUser
} from 'react-icons/hi'

import { fetchArticleBySlug, fetchArticles } from '../services/articleService'

const formatDate = (date) => {
  if (!date) return ''

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return ''

  return parsedDate.toLocaleDateString('en-IN', {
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

        const [currentArticle, publishedArticles] = await Promise.all([
          fetchArticleBySlug(slug),
          fetchArticles()
        ])

        if (!active) return

        setArticle(currentArticle)
        setSuggestions(
          publishedArticles
            .filter((item) => item.slug !== currentArticle.slug)
            .slice(0, 4)
        )
      } catch (err) {
        if (active) {
          setError(
            err.response?.status === 404
              ? 'We could not find this article.'
              : err.response?.data?.message || err.message || 'Unable to load this article.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadArticle()

    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <main className="page flex min-h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      </main>
    )
  }

  if (error || !article) {
    return (
      <main className="page text-center">
        <HiOutlineNewspaper className="mx-auto h-14 w-14 text-tx-3" />
        <h1 className="mt-4 text-2xl font-semibold text-tx-1">
          Article unavailable
        </h1>
        <p className="mt-2 text-sm text-tx-2">{error}</p>
        <Link
          to="/articles"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white"
        >
          <HiOutlineArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
      </main>
    )
  }

  return (
    <main className="page">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-tx-3">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/articles" className="hover:text-primary">Articles</Link>
        <span>/</span>
        <span className="truncate text-tx-2">{article.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-12">
        <article>
          {article.image && (
            <img
              src={article.image}
              alt={article.title}
              className="mb-8 aspect-[16/9] w-full rounded-2xl object-cover"
            />
          )}

          <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-tx-3">
            {article.category && (
              <span className="font-semibold uppercase tracking-wide text-primary">
                {article.category}
              </span>
            )}
            {article.author && (
              <span className="inline-flex items-center gap-1.5">
                <HiOutlineUser className="h-4 w-4" />
                {article.author}
              </span>
            )}
            {article.publishAt && (
              <span className="inline-flex items-center gap-1.5">
                <HiOutlineCalendar className="h-4 w-4" />
                {formatDate(article.publishAt)}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-semibold leading-tight text-tx-1 sm:text-4xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-5 border-l-4 border-primary pl-4 text-lg leading-8 text-tx-2">
              {article.excerpt}
            </p>
          )}

          <div
            className="article-content mt-8 text-base leading-8 text-tx-2 [&_a]:text-primary [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-tx-1 [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-tx-1 [&_img]:my-6 [&_img]:rounded-xl [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-5 [&_ul]:list-disc"
            dangerouslySetInnerHTML={{ __html: article.content || '' }}
          />
        </article>

        <aside aria-label="Suggested articles" className="h-fit lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg font-semibold text-tx-1">Recommended reading</h2>
          {suggestions.length > 0 ? (
            <div className="space-y-4">
              {suggestions.map((suggestion) => (
                <Link
                  key={suggestion._id || suggestion.slug}
                  to={`/articles/${suggestion.slug}`}
                  className="group flex gap-3 rounded-xl border border-border bg-white p-3 transition-shadow hover:shadow-card"
                >
                  {suggestion.image ? (
                    <img
                      src={suggestion.image}
                      alt=""
                      loading="lazy"
                      className="h-20 w-24 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                      <HiOutlineNewspaper className="h-7 w-7 text-primary/40" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-tx-1 group-hover:text-primary">
                      {suggestion.title}
                    </p>
                    {suggestion.category && (
                      <p className="mt-2 text-xs text-primary">{suggestion.category}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-tx-3">No other articles available.</p>
          )}
        </aside>
      </div>
    </main>
  )
}

export default ArticleDetail
