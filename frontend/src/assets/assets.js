import appointment_img from './appointment_img.png'
import header_img from './header_img.png'
import group_profiles from './group_profiles.png'
import profile_pic from './profile_pic.png'
import contact_image from './contact_image.png'
import about_image from './about_image.png'
import logo from './logo.svg'
import dropdown_icon from './dropdown_icon.svg'
import menu_icon from './menu_icon.svg'
import cross_icon from './cross_icon.png'
import chats_icon from './chats_icon.svg'
import verified_icon from './verified_icon.svg'
import arrow_icon from './arrow_icon.svg'
import info_icon from './info_icon.svg'
import upload_icon from './upload_icon.png'
import stripe_logo from './stripe_logo.png'
import razorpay_logo from './razorpay_logo.png'
import doc1 from './doc1.png'
import doc2 from './doc2.png'
import doc3 from './doc3.png'
import doc4 from './doc4.png'
import doc5 from './doc5.png'
import doc6 from './doc6.png'
import doc7 from './doc7.png'
import doc8 from './doc8.png'
import doc9 from './doc9.png'
import doc10 from './doc10.png'
import doc11 from './doc11.png'
import doc12 from './doc12.png'
import doc13 from './doc13.png'
import doc14 from './doc14.png'
import doc15 from './doc15.png'
import General_physician from './General_physician.svg'


export const assets = {
    appointment_img,
    header_img,
    group_profiles,
    logo,
    chats_icon,
    verified_icon,
    info_icon,
    profile_pic,
    arrow_icon,
    contact_image,
    about_image,
    menu_icon,
    cross_icon,
    dropdown_icon,
    upload_icon,
    stripe_logo,
    razorpay_logo
}

export const specialityData = [
    {
        speciality: 'Ophthalmologist',
        image: General_physician
    },
]

const hospitalAddress = {
    line1: 'MediXpert Retina Center, Saket District Centre',
    line2: 'Saket, New Delhi, Delhi 110017'
}

const doctorAvailability = {
    doc1: ['Mon, 9:00 AM - 12:00 PM', 'Wed, 2:00 PM - 6:00 PM', 'Fri, 10:00 AM - 1:00 PM'],
    doc2: ['Tue, 11:00 AM - 3:00 PM', 'Thu, 9:00 AM - 1:00 PM', 'Sat, 10:00 AM - 2:00 PM'],
    doc3: ['Mon, 8:30 AM - 12:30 PM', 'Wed, 1:00 PM - 4:00 PM', 'Fri, 9:00 AM - 12:00 PM'],
    doc4: ['Tue, 9:30 AM - 1:30 PM', 'Thu, 3:00 PM - 6:00 PM', 'Sat, 9:00 AM - 12:00 PM'],
    doc5: ['Mon, 10:00 AM - 2:00 PM', 'Thu, 11:00 AM - 4:00 PM', 'Sat, 1:00 PM - 5:00 PM'],
    doc6: ['Tue, 8:00 AM - 11:00 AM', 'Wed, 3:00 PM - 7:00 PM', 'Fri, 1:00 PM - 4:00 PM'],
    doc7: ['Mon, 1:00 PM - 5:00 PM', 'Thu, 9:00 AM - 12:00 PM', 'Sat, 10:00 AM - 1:00 PM'],
    doc8: ['Tue, 10:00 AM - 1:00 PM', 'Fri, 2:00 PM - 6:00 PM', 'Sat, 9:00 AM - 11:30 AM'],
    doc9: ['Mon, 9:00 AM - 11:30 AM', 'Wed, 12:00 PM - 4:00 PM', 'Fri, 10:30 AM - 1:30 PM'],
    doc10: ['Tue, 8:30 AM - 12:30 PM', 'Thu, 10:00 AM - 2:00 PM', 'Sat, 11:00 AM - 3:00 PM'],
    doc11: ['Mon, 11:00 AM - 3:00 PM', 'Wed, 9:00 AM - 12:00 PM', 'Fri, 2:00 PM - 6:00 PM'],
    doc12: ['Tue, 9:00 AM - 1:00 PM', 'Thu, 1:00 PM - 5:00 PM', 'Sat, 9:30 AM - 12:30 PM'],
    doc13: ['Mon, 10:00 AM - 2:00 PM', 'Wed, 8:30 AM - 11:30 AM', 'Fri, 1:00 PM - 4:00 PM'],
    doc14: ['Tue, 12:00 PM - 4:00 PM', 'Thu, 9:30 AM - 12:30 PM', 'Sat, 10:00 AM - 1:00 PM'],
    doc15: ['Mon, 8:00 AM - 12:00 PM', 'Wed, 2:00 PM - 5:00 PM', 'Fri, 11:00 AM - 3:00 PM'],
}

const doctorHighlights = {
    doc1: ['Retinal imaging', 'Diabetes eye screening', 'Follow-up planning'],
    doc2: ['Laser treatment', 'Retinal swelling care', 'Patient counseling'],
    doc3: ['Early diagnosis', 'Retina photography', 'Risk assessment'],
    doc4: ['Macular edema review', 'Vision monitoring', 'Long-term care'],
    doc5: ['Advanced retina care', 'Complex diabetic cases', 'Treatment planning'],
    doc6: ['Anti-VEGF support', 'Diagnostics', 'Treatment coordination'],
    doc7: ['Vision preservation', 'Screening follow-ups', 'Lifestyle guidance'],
    doc8: ['Comprehensive eye exams', 'Adult diabetic care', 'OCT review'],
    doc9: ['Non-proliferative disease care', 'Routine monitoring', 'Symptom review'],
    doc10: ['Retinal laser therapy', 'Follow-up scheduling', 'Macula checks'],
    doc11: ['Vision rehabilitation', 'Long-term retinal care', 'Patient education'],
    doc12: ['Surgical retina support', 'High-risk case review', 'Treatment escalation'],
    doc13: ['Regular diabetic screening', 'Retina assessment', 'Preventive care'],
    doc14: ['Proliferative disease treatment', 'Urgent retinal review', 'Advanced care'],
    doc15: ['Macular edema care', 'Retina consultation', 'Ongoing monitoring'],
}

export const doctors = [
    {
        _id: 'doc1',
        name: 'Dr. Arjun Mehta',
        email: 'arjun.mehta@medixpert.com',
        image: doc1,
        speciality: 'Ophthalmologist',
        featured: true,
        age: 45,
        focus: 'Diabetic retinopathy screening and retinal imaging',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Arjun Mehta focuses on early detection of diabetic retinopathy with retina imaging, preventive eye care, and structured follow-up planning for long-term vision protection.',
        availability: doctorAvailability.doc1,
        highlights: doctorHighlights.doc1,
        fees: 650,
        address: hospitalAddress
    },
    {
        _id: 'doc2',
        name: 'Dr. Nisha Sharma',
        email: 'nisha.sharma@medixpert.com',
        image: doc2,
        speciality: 'Ophthalmologist',
        featured: true,
        age: 38,
        focus: 'Laser treatment for diabetic retinal damage',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Nisha Sharma specializes in retinal laser therapy and counseling for diabetic patients with progressive eye changes and swelling-related complications.',
        availability: doctorAvailability.doc2,
        highlights: doctorHighlights.doc2,
        fees: 800,
        address: hospitalAddress
    },
    {
        _id: 'doc3',
        name: 'Dr. Sanya Verma',
        email: 'sanya.verma@medixpert.com',
        image: doc3,
        speciality: 'Ophthalmologist',
        age: 34,
        focus: 'Early-stage diabetic eye disease evaluation',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Sanya Verma works with patients at the early stage of diabetic retinal disease and helps identify risks before major vision changes develop.',
        availability: doctorAvailability.doc3,
        highlights: doctorHighlights.doc3,
        fees: 550,
        address: hospitalAddress
    },
    {
        _id: 'doc4',
        name: 'Dr. Karan Malhotra',
        email: 'karan.malhotra@medixpert.com',
        image: doc4,
        speciality: 'Ophthalmologist',
        age: 41,
        focus: 'Macular edema monitoring and vision protection',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Dr. Karan Malhotra provides structured monitoring for diabetic macular edema and focuses on preserving central vision through timely intervention.',
        availability: doctorAvailability.doc4,
        highlights: doctorHighlights.doc4,
        fees: 600,
        address: hospitalAddress
    },
    {
        _id: 'doc5',
        name: 'Dr. Meera Iyer',
        email: 'meera.iyer@medixpert.com',
        image: doc5,
        speciality: 'Ophthalmologist',
        featured: true,
        age: 47,
        focus: 'Advanced retinal care for diabetic patients',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Meera Iyer manages complex retinal cases in diabetic patients and supports treatment planning for vision-threatening disease progression.',
        availability: doctorAvailability.doc5,
        highlights: doctorHighlights.doc5,
        fees: 900,
        address: hospitalAddress
    },
    {
        _id: 'doc6',
        name: 'Dr. Vivek Nair',
        email: 'vivek.nair@medixpert.com',
        image: doc6,
        speciality: 'Ophthalmologist',
        age: 44,
        focus: 'Retina diagnostics and anti-VEGF treatment plans',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Vivek Nair focuses on retinal diagnostics, anti-VEGF planning, and imaging-led treatment decisions for diabetic retinopathy.',
        availability: doctorAvailability.doc6,
        highlights: doctorHighlights.doc6,
        fees: 850,
        address: hospitalAddress
    },
    {
        _id: 'doc7',
        name: 'Dr. Rahul Bansal',
        email: 'rahul.bansal@medixpert.com',
        image: doc7,
        speciality: 'Ophthalmologist',
        age: 43,
        focus: 'Diabetes-related vision loss prevention',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Rahul Bansal guides patients through long-term monitoring and prevention strategies aimed at reducing diabetes-related vision loss.',
        availability: doctorAvailability.doc7,
        highlights: doctorHighlights.doc7,
        fees: 700,
        address: hospitalAddress
    },
    {
        _id: 'doc8',
        name: 'Dr. Rohit Kapoor',
        email: 'rohit.kapoor@medixpert.com',
        image: doc8,
        speciality: 'Ophthalmologist',
        age: 39,
        focus: 'Comprehensive retinal exams for diabetic adults',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Rohit Kapoor performs detailed retinal evaluations for adults with diabetes and supports imaging-based follow-up plans.',
        availability: doctorAvailability.doc8,
        highlights: doctorHighlights.doc8,
        fees: 950,
        address: hospitalAddress
    },
    {
        _id: 'doc9',
        name: 'Dr. Ishita Rao',
        email: 'ishita.rao@medixpert.com',
        image: doc9,
        speciality: 'Ophthalmologist',
        age: 32,
        focus: 'Non-proliferative diabetic retinopathy management',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Ishita Rao helps patients manage non-proliferative diabetic retinopathy with regular review, symptom tracking, and preventive monitoring.',
        availability: doctorAvailability.doc9,
        highlights: doctorHighlights.doc9,
        fees: 500,
        address: hospitalAddress
    },
    {
        _id: 'doc10',
        name: 'Dr. Aditya Khanna',
        email: 'aditya.khanna@medixpert.com',
        image: doc10,
        speciality: 'Ophthalmologist',
        age: 40,
        focus: 'Retinal laser therapy and follow-up care',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Dr. Aditya Khanna supports laser treatment pathways and structured follow-up care for diabetic retinopathy and retinal swelling.',
        availability: doctorAvailability.doc10,
        highlights: doctorHighlights.doc10,
        fees: 750,
        address: hospitalAddress
    },
    {
        _id: 'doc11',
        name: 'Dr. Pooja Reddy',
        email: 'pooja.reddy@medixpert.com',
        image: doc11,
        speciality: 'Ophthalmologist',
        featured: true,
        age: 46,
        focus: 'Vision rehabilitation for diabetic eye patients',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Pooja Reddy combines retinal disease management with rehabilitation-focused care for patients facing functional vision changes.',
        availability: doctorAvailability.doc11,
        highlights: doctorHighlights.doc11,
        fees: 820,
        address: hospitalAddress
    },
    {
        _id: 'doc12',
        name: 'Dr. Manish Gupta',
        email: 'manish.gupta@medixpert.com',
        image: doc12,
        speciality: 'Ophthalmologist',
        age: 49,
        focus: 'Surgical retina support for severe disease',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Manish Gupta handles high-risk retinal cases and supports escalation to advanced medical and surgical retina care when needed.',
        availability: doctorAvailability.doc12,
        highlights: doctorHighlights.doc12,
        fees: 880,
        address: hospitalAddress
    },
    {
        _id: 'doc13',
        name: 'Dr. Ritika Sethi',
        email: 'ritika.sethi@medixpert.com',
        image: doc13,
        speciality: 'Ophthalmologist',
        age: 37,
        focus: 'Routine diabetic eye screening and follow-up',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Ritika Sethi supports routine diabetic eye screening programs and ongoing follow-up for patients who need repeat retinal review.',
        availability: doctorAvailability.doc13,
        highlights: doctorHighlights.doc13,
        fees: 680,
        address: hospitalAddress
    },
    {
        _id: 'doc14',
        name: 'Dr. Arnav Vardhan',
        email: 'arnav.vardhan@medixpert.com',
        image: doc14,
        speciality: 'Ophthalmologist',
        featured: true,
        age: 42,
        focus: 'Proliferative diabetic retinopathy treatment',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Arnav Vardhan treats proliferative diabetic retinopathy with a focus on urgent retinal review, intervention, and long-term monitoring.',
        availability: doctorAvailability.doc14,
        highlights: doctorHighlights.doc14,
        fees: 990,
        address: hospitalAddress
    },
    {
        _id: 'doc15',
        name: 'Dr. Aditi Chawla',
        email: 'aditi.chawla@medixpert.com',
        image: doc15,
        speciality: 'Ophthalmologist',
        age: 35,
        focus: 'Retina consultation and diabetic macular edema care',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Aditi Chawla provides retina consultations and structured follow-up plans for diabetic macular edema and similar retinal changes.',
        availability: doctorAvailability.doc15,
        highlights: doctorHighlights.doc15,
        fees: 540,
        address: hospitalAddress
    },
]
