import React from 'react'
import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi'

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null

  const getPages = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index + 1)
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages]
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
  }

  return (
    <nav aria-label='Pagination' className='mt-8 flex items-center justify-center gap-1'>
      <button
        type='button'
        aria-label='Previous page'
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        className='pagination-button'
      >
        <HiOutlineChevronLeft className='h-4 w-4' />
      </button>
      {getPages().map((item, index) => item === '...' ? (
        <span key={`ellipsis-${index}`} className='px-2 text-sm text-text-muted'>...</span>
      ) : (
        <button
          key={item}
          type='button'
          aria-current={currentPage === item ? 'page' : undefined}
          onClick={() => onPageChange(item)}
          className={`pagination-button ${currentPage === item ? 'bg-primary border-primary text-white' : ''}`}
        >
          {item}
        </button>
      ))}
      <button
        type='button'
        aria-label='Next page'
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className='pagination-button'
      >
        <HiOutlineChevronRight className='h-4 w-4' />
      </button>
    </nav>
  )
}

export default Pagination
