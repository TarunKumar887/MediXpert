import React, {useContext} from 'react'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../context/AppContext';
import { assets } from '../assets/assets'
import SafeImage from './SafeImage'

const TopDoctors = () => {

    const navigate = useNavigate()
    const {doctors} = useContext(AppContext)
    const featuredDoctors = doctors.filter((doctor) => doctor.featured)

  return (
    <div className='flex flex-col items-center gap-4 my-16 text-gray-900'>
      <h1 className='text-3xl font-medium'>Top Doctors to Book</h1>
      <p className='sm:w-1/3 text-center text-sm'>Meet our featured ophthalmologists for diabetic retinopathy care.</p>
      <div className='w-full grid grid-cols-auto gap-4 pt-5 gap-y-6 px-3 sm:px-0'>
        {featuredDoctors.map((item,index)=>(
            <div onClick={()=>navigate(`/appointment/${item._id}`)} className='border border-blue-200 rounded-xl overflow-hidden cursor-pointer hover:translate-y-[-10px] transition-all duration-500' key={index}>
               <div className='relative'>
                 <div className='absolute left-1/2 top-3 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-semibold text-gray-900 shadow-sm'>
                    <svg viewBox='0 0 20 20' className='h-4 w-4 fill-current' aria-hidden='true'>
                      <path d='M10 1.5 12.6 6.8l5.9.9-4.2 4.1 1 5.8L10 14.8 4.7 17.6l1-5.8L1.5 7.7l5.9-.9L10 1.5Z' />
                    </svg>
                    Best in field
                 </div>
                 <SafeImage className='bg-blue-50' src={item.image} fallbackSrc={assets.profile_pic} alt={item.name || 'Doctor'} />
               </div>
               <div className='flex flex-col items-center p-4 text-center'>
                <div className='flex items-center justify-center gap-2 text-sm text-center text-green-500'>
                    <p className='w-2 h-2 bg-green-500 rounded-full'></p><p>Available</p>
                </div>
                <p className='text-gray-900 text-lg font-medium'>{item.name}</p>
                <p className='text-gray-600 text-sm'>{item.speciality}</p>
               </div>
            </div>
        ))}
      </div>
      <button onClick={()=>{navigate('/doctors'); scrollTo(0,0)}} className='bg-blue-50 text-gray-600 px-12 py-3 rounded-full mt-10'>more</button>
    </div>
  )
}

export default TopDoctors
