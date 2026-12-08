import { useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { HiOutlineArrowRight } from 'react-icons/hi'
import { DoctorCard } from './DoctorCard'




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
