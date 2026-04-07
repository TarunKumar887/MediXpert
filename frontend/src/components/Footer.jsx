import React from 'react'
import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'

const Footer = () => {
    return (
        <div>
            <div className='flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm'>

                {/*--------Left Section----------*/}
                <div>
                    <img className='mb-5 w-40' src={assets.logo} alt="" />
                    <p className='w-full md:w-2/3 text-gray-600 leading-6'>MediXpert is a modern medical diagnostic platform designed to help doctors make faster and more accurate clinical decisions. Using advanced prediction models and an intuitive interface, it assists clinicians in analyzing patient data with ease.</p>
                </div>

                {/*--------Center Section----------*/}
                <div>
                    <p className='text-xl font-medium mb-5'>COMPANY</p>
                    <ul className='flex flex-col gap-2 text-gray-600'>
                        <li><Link to='/' onClick={() => scrollTo(0,0)}>Home</Link></li>
                        <li><Link to='/about' onClick={() => scrollTo(0,0)}>About us</Link></li>
                        <li><Link to='/contact' onClick={() => scrollTo(0,0)}>Contact us</Link></li>
                        <li>Privacy policy</li>
                    </ul>
                </div>

                {/*--------Right Section----------*/}
                <div>
                    <p className='text-xl font-medium mb-5'>GET IN TOUCH</p>
                    <ul className='flex flex-col gap-2 text-gray-600'>
                        <li>MediXpert Retina Center, Saket District Centre</li>
                        <li>Saket, New Delhi, Delhi 110017</li>
                        <li>+91 98765 43210</li>
                        <li>medixpertsupport@gmail.com</li>
                    </ul>
                </div>
            </div>

            {/*--------Copyright Text----------*/}
            <div>
                <hr />
                <p className='py-5 text-sm text-center'>Copyright 2026@ MediXpert - All Right Reserved.</p>
            </div>

        </div>



    )
}

export default Footer
