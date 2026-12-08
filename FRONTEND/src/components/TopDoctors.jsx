import React, { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { HiOutlineArrowRight } from 'react-icons/hi'




const DoctorCard = ({ item }) => {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => {
        navigate(`/appointment/${item._id}`)
        scrollTo(0, 0)
      }}
      className="group relative cursor-pointer bg-white rounded-3xl
      border border-gray-200 p-4 text-center
      shadow-sm hover:shadow-lg hover:-translate-y-1
      transition-all duration-300 w-full"
    >
      <span className={`absolute top-3 right-3 z-10 text-[10px]
        font-semibold px-3 py-1 rounded-full ${
          item.available
            ? 'bg-green-50 text-green-700'
            : 'bg-gray-100 text-gray-500'
        }`}>
        {item.available ? 'Available' : 'Unavailable'}
      </span>

      <div className="relative mx-auto w-36 h-36 sm:w-40 sm:h-40
        md:w-44 md:h-44 rounded-full overflow-hidden
        bg-gray-100 border-2 border-gray-200
        group-hover:border-green-500 transition-all duration-300">

        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-contain
          group-hover:scale-105 transition-transform duration-500"
        />

        <span className={`absolute bottom-2 right-2 w-4 h-4
          rounded-full border-[3px] border-white
          ${item.available ? 'bg-green-500' : 'bg-red-500'}`}>
        </span>
      </div>

      <div className="mt-3">
        <h3 className="text-sm sm:text-base font-semibold
          text-gray-800 truncate">
          {item.name}
        </h3>

        <p className="text-[11px] sm:text-xs text-gray-500 mt-1 truncate">
          {item.speciality}
        </p>

      </div>

    </div>
  )
}




const TopDoctors = () => {
  const navigate = useNavigate()
  const { doctors } = useContext(AppContext)

  return (
    <section className='py-6'>
      <div className='flex items-end justify-between mb-8'>
        <div>
          <p className='section-label mb-1.5'>Our Practitioners</p>
          <h2 className='section-title'>Top Practitioners</h2>
        </div>

        <button
          onClick={() => { navigate('/doctors'); scrollTo(0, 0) }}
          className='hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg text-sm font-medium text-primary hover:text-primary-dark hover:scale-95 hover:bg-gray-100 transition-transform'
        >
          View all <HiOutlineArrowRight className='w-4 h-4' />
        </button>
      </div>

      <div className='flex gap-4 overflow-x-auto pb-4 scrollbar-hide sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'>
        {doctors.slice(0, 5).map(item => (
          <div key={item._id} className='flex-shrink-0 w-[220px] sm:w-auto'>
            <DoctorCard item={item} />
          </div>
        ))}
      </div>

      <div className='text-center mt-8 sm:hidden'>
        <button
          onClick={() => { navigate('/doctors'); scrollTo(0, 0) }}
          className='btn-outline'
        >
          View All Practitioners
        </button>
      </div>
    </section>
  )
}

export default TopDoctors
