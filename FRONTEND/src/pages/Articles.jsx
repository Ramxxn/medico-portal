import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  HiOutlineArrowRight,
  HiOutlineCalendar,
  HiOutlineUser,
  HiOutlineNewspaper,
  HiOutlineRefresh
} from 'react-icons/hi'

import { fetchArticles } from '../services/articleService'
import Pagination from '../components/Pagination'

const ARTICLES_PER_PAGE = 6

const Articles = () => {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const getArticles = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await fetchArticles()
      console.log(data);

      setArticles(Array.isArray(data) ? data : [])
      setCurrentPage(1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load articles. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getArticles()
  }, [])

  const formatDate = (date) => {
    if (!date) return ''

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return ''

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const totalPages = Math.ceil(articles.length / ARTICLES_PER_PAGE)

  const startIndex = (currentPage - 1) * ARTICLES_PER_PAGE

  const currentArticles = articles.slice(
    startIndex,
    startIndex + ARTICLES_PER_PAGE
  )

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return

    setCurrentPage(page)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <main className="page">

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs text-tx-3"
      >
        <Link
          to="/"
          className="transition-colors hover:text-primary"
        >
          Home
        </Link>

        <span>/</span>

        <span className="text-tx-2">Articles</span>
      </nav>

      <header className="mb-10 text-center md:mb-12">

        <h1 className="text-2xl font-semibold leading-tight text-tx-1 sm:text-3xl md:text-4xl">
          Latest Articles & Insights
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-tx-2 sm:text-base">
          Explore healthcare insights, wellness tips, expert advice,
          and informative articles to help you make better decisions
          about your health and well-being.
        </p>
      </header>

      {loading && (
        <div
          className="flex min-h-64 flex-col items-center justify-center gap-4"
          role="status"
          aria-live="polite"
        >
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

          <p className="text-sm text-tx-2">
            Loading articles...
          </p>
        </div>
      )}

      {!loading && error && (
        <div
          className="rounded-xl border border-border bg-white px-5 py-12 text-center shadow-card sm:px-8"
          role="alert"
        >
          <HiOutlineNewspaper className="mx-auto h-12 w-12 text-tx-3" />

          <h2 className="mt-4 text-xl font-semibold text-tx-1">
            Unable to load articles
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-tx-2">
            {error}
          </p>

          <button
            type="button"
            onClick={getArticles}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <HiOutlineRefresh className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="rounded-xl border border-border bg-white px-5 py-12 text-center shadow-card sm:px-8">
          <HiOutlineNewspaper className="mx-auto h-12 w-12 text-tx-3" />

          <h2 className="mt-4 text-xl font-semibold text-tx-1">
            No articles available yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-tx-2">
            We are working on bringing you useful healthcare
            insights and wellness articles. Please check back soon.
          </p>

          <Link
            to="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Explore Services
            <HiOutlineArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {!loading && !error && articles.length > 0 && (
        <>


          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6">
            {currentArticles.map((article) => (
              <Link
                key={article._id || article.id}
                to={`/articles/${article.slug}`}
                className="group overflow-hidden rounded-xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {article.image ? (
                  <div className="h-44 overflow-hidden bg-gray-100 sm:h-48">
                    <img
                      src={article.image}
                      alt={article.title || 'Article image'}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex h-44 items-center justify-center bg-primary/5 sm:h-48">
                    <HiOutlineNewspaper className="h-12 w-12 text-primary/40" />
                  </div>
                )}

                <div className="p-4 sm:p-5">

                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-primary">
                      {article.category || 'Health & Wellness'}
                    </span>

                    {article.publishAt && (
                      <span className="shrink-0 text-xs text-tx-3">
                        {formatDate(article.publishAt)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <h2 className="line-clamp-2 text-base font-semibold leading-snug text-tx-1 transition-colors group-hover:text-primary">
                      {article.title}
                    </h2>

                    <HiOutlineArrowRight className="mt-1 h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-tx-3">
                    {article.excerpt || article.content?.replace(/<[^>]*>/g, '')}
                  </p>

                </div>
              </Link>
            ))}
          </div>


          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />

          <p className="mt-4 text-center text-xs text-tx-3">
            Page {currentPage} of {totalPages}
          </p>
        </>
      )}

    </main>
  )
}

export default Articles
