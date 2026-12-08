import React, { useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { HiOutlineSearch, HiOutlineX, HiOutlineAdjustments } from 'react-icons/hi'
import Pagination from '../components/Pagination'

const SPECIALITIES = [
  'General Physician (GP)', 'Psychologist', 'Yogatherapist', 'Physiotherapist',
  'Ayurvedacharya', 'Naturopath', 'Homeopath', 'Pediatrician (Child Specialist)', 'Other',
]

const Doctors = () => {
  const { speciality } = useParams()
  const navigate = useNavigate()
  const { doctors } = useContext(AppContext)
  const [search, setSearch] = useState('')
  const [filterDoc, setFilterDoc] = useState([])
  const [showFilter, setShowFilter] = useState(false)
  const [page, setPage] = useState(1)
  const pageSize = 8

  const applyFilter = useCallback(() => {
    let result = doctors
    if (speciality) result = result.filter(d => d.speciality.toLowerCase() === speciality.toLowerCase())
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.speciality.toLowerCase().includes(q) ||
        (d.address?.line1 || '').toLowerCase().includes(q) ||
        (d.address?.line2 || '').toLowerCase().includes(q)
      )
    }
    setFilterDoc(result)
  }, [doctors, speciality, search])

  useEffect(() => { applyFilter() }, [applyFilter])
  useEffect(() => { setPage(1) }, [speciality, search])

  const totalPages = Math.ceil(filterDoc.length / pageSize)
  const paginatedDoctors = filterDoc.slice((page - 1) * pageSize, page * pageSize)
  useEffect(() => {
    if (page > Math.max(totalPages, 1)) setPage(Math.max(totalPages, 1))
  }, [page, totalPages])
  const changePage = (nextPage) => {
    setPage(nextPage)
    document.getElementById('doctor-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className='page'>
      <div className='mb-6'>
        <h1 className='text-2xl font-bold text-text-primary'>Find a Practitioner</h1>
        <p className='text-text-secondary text-sm mt-1'>Browse verified natural health practitioners by speciality or search by name.</p>
      </div>

      {/* Search */}
      <div className='relative mb-6 max-w-lg'>
        <HiOutlineSearch className='absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted' />
        <input
          type='text'
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder='Search by name, speciality, or location...'
          className='input pl-10 pr-10'
        />
        {search && (
          <button onClick={() => setSearch('')} className='absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary'>
            <HiOutlineX className='w-4 h-4' />
          </button>
        )}
      </div>

      <div className='flex flex-col sm:flex-row gap-6'>
        {/* Sidebar */}
        <aside className='sm:w-48 flex-shrink-0'>
          <button
            className='sm:hidden flex items-center gap-2 text-sm font-medium text-primary border border-primary px-4 py-2 rounded-lg mb-3'
            onClick={() => setShowFilter(p => !p)}
          >
            <HiOutlineAdjustments className='w-4 h-4' />
            {showFilter ? 'Hide Filters' : 'Filters'}
          </button>

          <div className={`flex-col gap-0.5 ${showFilter ? 'flex' : 'hidden sm:flex'}`}>
            <p className='label px-1 mb-2 uppercase tracking-wider'>Speciality</p>
            {SPECIALITIES.map(s => (
              <button
                key={s}
                onClick={() => { navigate(speciality === s ? '/doctors' : `/doctors/${s}`); scrollTo(0, 0) }}
                className={`text-left px-3 py-2.5 text-sm rounded-lg transition-colors ${speciality === s ? 'bg-primary text-white font-medium' : 'text-text-secondary hover:bg-surface-3 hover:text-text-primary'
                  }`}
              >
                {s}
              </button>
            ))}
            {speciality && (
              <button onClick={() => navigate('/doctors')} className='text-left px-3 py-2 text-xs text-error hover:bg-error-bg rounded-lg mt-1'>
                Clear filter
              </button>
            )}
          </div>
        </aside>

        {/* Results */}
        <div id='doctor-results' className='flex-1 scroll-mt-20'>
          <p className='text-sm text-text-muted mb-4'>
            {filterDoc.length} practitioner{filterDoc.length !== 1 ? 's' : ''} found
            {speciality ? ` in ${speciality}` : ''}
          </p>

          {filterDoc.length === 0 ? (
            <div className='card text-center py-20'>
              <HiOutlineSearch className='w-10 h-10 text-text-muted mx-auto mb-3' />
              <p className='text-text-secondary font-medium'>No practitioners found</p>
              <p className='text-text-muted text-sm mt-1'>Try adjusting your search or filters</p>
              <button onClick={() => { setSearch(''); navigate('/doctors') }} className='mt-4 text-primary text-sm underline'>
                Clear all filters
              </button>
            </div>
          ) : (
            <>

              <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                {paginatedDoctors.map(item => (
                  <div
                    key={item._id}
                    onClick={() => {
                      navigate(`/appointment/${item._id}`)
                      scrollTo(0, 0)
                    }}
                    className='group relative cursor-pointer bg-white rounded-3xl
      border border-gray-200 p-4 text-center
      shadow-sm hover:shadow-lg hover:-translate-y-1
      transition-all duration-300 w-full'
                  >
                    <span className={`absolute top-3 right-3 z-10 text-[10px]
        font-semibold px-3 py-1 rounded-full ${item.available
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                      }`}>
                      {item.available ? 'Available' : 'Unavailable'}
                    </span>

                    <div className='relative mx-auto w-36 h-36 sm:w-40 sm:h-40
        md:w-44 md:h-44 rounded-full overflow-hidden
        bg-gray-100 border-2 border-gray-200
        group-hover:border-green-500 transition-all duration-300'>

                      <img
                        src={item.image}
                        alt={item.name}
                        loading='lazy'
                        className='w-full h-full object-contain
          group-hover:scale-105 transition-transform duration-500'
                      />

                      <span className={`absolute bottom-2 right-2 w-4 h-4
          rounded-full border-[3px] border-white
          ${item.available ? 'bg-green-500' : 'bg-red-500'}`}>
                      </span>
                    </div>

                    <div className='mt-3'>
                      <h3 className='text-sm sm:text-base font-semibold text-gray-800 truncate'>
                        {item.name}
                      </h3>

                      <p className='text-[11px] sm:text-xs text-gray-500 mt-1 truncate'>
                        {item.speciality}
                      </p>

                      {item.fees && (
                        <p className='text-xs font-semibold text-green-700 mt-2'>
                          ₹{item.fees}
                          <span className='font-normal ml-1 text-gray-400'>session</span>
                        </p>
                      )}
                    </div>

                
                  </div>
                ))}
              </div>

              {React.createElement(Pagination, { currentPage: page, totalPages, onPageChange: changePage })}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Doctors
