
import { useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { HiOutlineArrowRight } from 'react-icons/hi'

const Banner = () => {
  const navigate = useNavigate()

  return (
    <section className='my-10 sm:my-16 overflow-hidden rounded-2xl border border-border bg-white shadow-card'>
      <div className='flex flex-col md:flex-row items-center'>
        <div className='w-full md:w-3/5 px-5 sm:px-8 md:px-14 lg:px-20 pt-9 sm:py-12 md:py-16 text-center md:text-left'>
          <p className='text-primary text-xs sm:text-sm font-semibold mb-3 uppercase tracking-[0.2em]'>
            Ready to start?
          </p>

          <h2 className='text-2xl sm:text-3xl md:text-4xl font-semibold text-tx-1 leading-tight'>
            Book with trusted clinicians who make care feel calm and clear.
          </h2>

          <p className='text-tx-2 mt-3 sm:mt-4 text-xs sm:text-sm leading-6 sm:leading-7 max-w-md mx-auto md:mx-0'>
            Begin your next appointment with a professional team that values clarity, privacy, and a more thoughtful wellness experience.
          </p>

          <div className='flex flex-col sm:flex-row justify-center md:justify-start gap-3 mt-6 sm:mt-8'>
            <button
              onClick={() => { navigate('/login'); scrollTo(0, 0) }}
              className='inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 rounded-lg text-sm hover:bg-primary-dk transition-colors w-full sm:w-auto'
            >
              Create Free Account <HiOutlineArrowRight className='w-4 h-4' />
            </button>

            <button
              onClick={() => { navigate('/doctors'); scrollTo(0, 0) }}
              className='border border-primary text-primary font-medium px-5 py-3 rounded-lg text-sm hover:bg-surface-2 transition-colors w-full sm:w-auto'
            >
              Browse Practitioners
            </button>
          </div>
        </div>


        <div className='w-full md:w-2/5 flex justify-center md:justify-end items-end relative h-40 sm:h-52 md:h-[380px]'>
          <img
            className='h-full w-auto max-w-[85%] sm:max-w-xs md:max-w-sm object-contain md:absolute md:bottom-0 md:right-0'
            src={assets.appointment_img}
            alt='Book appointment'
          />
        </div>

      </div>
    </section>
  )
}

export default Banner
