// import React from 'react'
// import { Link } from 'react-router-dom'
// import { HiOutlineArrowRight } from 'react-icons/hi'

// const Articles = () => {

//   const [articles, setArticles] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')

//   const getArticles = async () => {
//     try {
//       const data = await fetchAticles()
//       console.log(data);

//       setArticles(data)
//     } catch (error) {
//       setError(
//         error.response?.data?.message ||
//         error.message ||
//         'Something went wrong'
//       )
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className='page'>
//       <nav className='mb-6 flex items-center gap-2 text-xs text-tx-3'>
//         <Link to='/' className='hover:text-primary transition-colors'>Home</Link>
//         <span>/</span>
//         <span className='text-tx-2'>Articles</span>
//       </nav>

//       <div className='text-center mb-10'>
//         <p className='section-label mb-2'>Knowledge Hub</p>
//         <h1 className='text-3xl md:text-4xl font-semibold text-tx-1'>Editorial content will appear here</h1>
//         <p className='mt-4 text-sm md:text-base text-tx-2 max-w-2xl mx-auto'>Our blog library is managed from the admin dashboard so fresh articles can be published, scheduled, and previewed with ease.</p>
//       </div>

//       <div className='rounded-lg border border-border bg-white p-8 text-center shadow-card'>
//         <h2 className='text-xl font-semibold text-tx-1'>No public articles yet</h2>
//         <p className='mt-3 text-sm text-tx-2 max-w-lg mx-auto'>New articles will appear here once they are published from the admin panel.</p>
//         <Link to='/services' className='mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white'>Explore services <HiOutlineArrowRight className='w-4 h-4' /></Link>
//       </div>
//     </div>
//   )
// }

// export default Articles

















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
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-tx-2">
              Showing{' '}
              <span className="font-semibold text-tx-1">
                {startIndex + 1}–{Math.min(
                  startIndex + ARTICLES_PER_PAGE,
                  articles.length
                )}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-tx-1">
                {articles.length}
              </span>{' '}
              articles
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {currentArticles.map((article) => (
              <article
                key={article._id || article.id}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {article.image ? (
                  <Link
                    to={`/articles/${article.slug}`}
                    aria-label={`Read ${article.title}`}
                    className="block overflow-hidden bg-gray-100"
                  >
                    <img
                      src={article.image}
                      alt={article.title || 'Article image'}
                      loading="lazy"
                      className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-52"
                    />
                  </Link>
                ) : (
                  <div className="flex h-48 items-center justify-center bg-primary/5 sm:h-52">
                    <HiOutlineNewspaper className="h-16 w-16 text-primary/40" />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5 sm:p-6">

                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    {article.category && (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                        {article.category}
                      </span>
                    )}

                    {article.publishAt && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-tx-3">
                        <HiOutlineCalendar className="h-4 w-4" />
                        {formatDate(article.publishAt)}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-semibold leading-snug text-tx-1 transition-colors group-hover:text-primary line-clamp-2">
                    {article.title}
                  </h2>

                  {article.excerpt && (
                    <p className="mt-3 text-sm leading-6 text-tx-2 line-clamp-3">
                      {article.excerpt}
                    </p>
                  )}

                  <div className="mt-auto pt-5">

                    {article.author && (
                      <div className="mb-4 flex items-center gap-2 border-t border-border pt-4">
                        <HiOutlineUser className="h-4 w-4 text-tx-3" />

                        <span className="text-xs text-tx-3">
                          By{' '}
                          <span className="font-medium text-tx-2">
                            {article.author}
                          </span>
                        </span>
                      </div>
                    )}

                    <Link
                      to={`/articles/${article.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-light rounded-lg px-2 py-1 text-white bg-primary transition-all hover:scale-90 hover:gap-3"
                    >
                      Read Article
                    </Link>

                  </div>
                </div>
              </article>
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
