import { useNavigate } from 'react-router-dom'




export const DoctorCard = ({ item }) => {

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
        font-semibold px-3 py-1 rounded-full ${item.available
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

        {item.fees && (
          <p className='text-xs font-semibold text-green-700 mt-2'>
            ₹{item.fees}
            <span className='font-normal ml-1 text-gray-400'>session</span>
          </p>
        )}

      </div>

    </div>
  )
}
