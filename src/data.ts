/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Service, Barber, Appointment, RetailSale, CustomerProfile, SmsLog } from './types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 's1',
    name: 'Executive Haircut',
    price: 45,
    duration: 30,
    category: 'hair',
    description: 'Precision scissor/clipper cut with hot towel finish, invigorating shampoo, and professional styling.',
  },
  {
    id: 's2',
    name: 'Classic Buzz Cut',
    price: 25,
    duration: 20,
    category: 'hair',
    description: 'Single-guard clipper cut all over, including a warm neck shave, edges cleanup, and cooling tonic.',
  },
  {
    id: 's3',
    name: 'Beard Sculpting & Hydro-Care',
    price: 35,
    duration: 30,
    category: 'beard',
    description: 'Detailed beard trim and shaping with line razor, finished with premium cooling oils and hydrating steam.',
  },
  {
    id: 's4',
    name: 'Traditional Hot Towel Shave',
    price: 40,
    duration: 40,
    category: 'beard',
    description: 'Deep pre-shave oil massage, dual warm steaming towels, rich lather, double-pass straight razor, and cold compress.',
  },
  {
    id: 's5',
    name: 'The Royal Treatment (Combo)',
    price: 95,
    duration: 75,
    category: 'combo',
    description: 'Our signature package. Combining our Executive Haircut, Beard Sculpting, Steam Facial, and a complimentary cold beverage.',
  },
  {
    id: 's6',
    name: 'Charcoal Cleansing Facial',
    price: 30,
    duration: 25,
    category: 'treatment',
    description: 'Peel-off charcoal black mask to deeply extract pores, supplemented with facial massage and high-frequency moisturizers.',
  },
  {
    id: 's7',
    name: 'Hair Repair & Scalp Therapy',
    price: 35,
    duration: 30,
    category: 'treatment',
    description: 'Exfoliating tea tree scalp treatment, steam conditioning, and a soothing neck and shoulder acoustic pressure massage.',
  }
];

export const INITIAL_BARBERS: Barber[] = [
  {
    id: 'b1',
    name: 'Marcus Vance',
    role: 'Master Barber',
    avatarColor: 'bg-amber-600 text-stone-950',
    rating: 4.9,
    reviewsCount: 182,
    specialties: ['Scissor Shag', 'Hot Towel Razor Lineups', 'Textured Fades'],
    workingDays: [1, 2, 3, 4, 5, 6], // Mon-Sat
    shiftStart: '09:00',
    shiftEnd: '19:00',
    status: 'available'
  },
  {
    id: 'b2',
    name: 'Sloan Pierce',
    role: 'Senior Barber',
    avatarColor: 'bg-stone-700 text-amber-100',
    rating: 4.8,
    reviewsCount: 124,
    specialties: ['High Skin Fades', 'Modern Pompadours', 'Buzz Artistry'],
    workingDays: [0, 2, 3, 4, 5, 6], // Tue-Sun
    shiftStart: '10:00',
    shiftEnd: '20:00',
    status: 'available'
  },
  {
    id: 'b3',
    name: 'Kai Aris',
    role: 'Senior Barber',
    avatarColor: 'bg-amber-800 text-stone-100',
    rating: 4.7,
    reviewsCount: 95,
    specialties: ['Beard Sculpting', 'Traditional Wet Shaves', 'Mustache Art'],
    workingDays: [1, 2, 4, 5, 6], // Mon, Tue, Thu, Fri, Sat
    shiftStart: '09:00',
    shiftEnd: '18:00',
    status: 'available'
  },
  {
    id: 'b4',
    name: 'Leo Brooks',
    role: 'Junior Barber',
    avatarColor: 'bg-stone-500 text-stone-50',
    rating: 4.5,
    reviewsCount: 41,
    specialties: ['Classic Tapers', 'Kids Cuts', 'Lineups'],
    workingDays: [1, 3, 4, 5, 6], // Mon, Wed, Thu, Fri, Sat
    shiftStart: '10:00',
    shiftEnd: '19:00',
    status: 'available'
  }
];

// Pre-seeded appointments for 2026-05-26 (Today) and nearby dates
export const INITIAL_APPOINTMENTS: Appointment[] = [
  // TODAY 2026-05-26 SEEDED APPOINTMENTS (Completed, Checked-in, Pending)
  {
    id: 'apt-1',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[0]], // Executive Haircut $45
    customerName: 'Ethan Wright',
    customerPhone: '917-555-0143',
    customerEmail: 'ethan.w@gmail.com',
    date: '2026-05-26',
    timeSlot: '09:00',
    status: 'completed',
    notes: 'Likes high skin taper, scissor trim on top.',
    pricePaid: 45,
    tip: 10
  },
  {
    id: 'apt-2',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[1], INITIAL_SERVICES[5]], // Buzz cut $25 + Facial $30 = $55
    customerName: 'Oliver Vance',
    customerPhone: '646-555-9210',
    customerEmail: 'oliver.vance@yahoo.com',
    date: '2026-05-26',
    timeSlot: '10:00',
    status: 'completed',
    notes: 'No razor on neck please.',
    pricePaid: 55,
    tip: 12
  },
  {
    id: 'apt-3',
    barberId: 'b3',
    barberName: 'Kai Aris',
    services: [INITIAL_SERVICES[2]], // Beard Sculpting $35
    customerName: 'Julian Black',
    customerPhone: '312-555-8833',
    customerEmail: 'j.black@outlook.com',
    date: '2026-05-26',
    timeSlot: '09:30',
    status: 'completed',
    notes: 'Keep the beard length, style with sandalwood oil.',
    pricePaid: 35,
    tip: 8
  },
  {
    id: 'apt-4',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[4]], // The Royal Treatment $95
    customerName: 'Harrison Ford',
    customerPhone: '213-555-0199',
    customerEmail: 'harrison@domain.com',
    date: '2026-05-26',
    timeSlot: '11:00',
    status: 'checked-in',
    notes: 'VIP customer. Prefers coffee over water.',
    pricePaid: 95,
    tip: 0 // Settled at completion
  },
  {
    id: 'apt-5',
    barberId: 'b4',
    barberName: 'Leo Brooks',
    services: [INITIAL_SERVICES[0]], // Executive Haircut $45
    customerName: 'Mason Cooper',
    customerPhone: '503-555-6611',
    customerEmail: 'mcooper@gmail.com',
    date: '2026-05-26',
    timeSlot: '11:30',
    status: 'checked-in',
    notes: 'Wants hair parted left.',
    pricePaid: 45,
    tip: 0
  },
  {
    id: 'apt-6',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[2], INITIAL_SERVICES[6]], // Beard $35 + Scalp $35 = $70
    customerName: 'Christian Bale',
    customerPhone: '310-555-7722',
    customerEmail: 'darkknight@gotham.net',
    date: '2026-05-26',
    timeSlot: '12:30',
    status: 'pending',
    notes: 'Shaping beard for upcoming profile shoot.',
    pricePaid: 70,
    tip: 0
  },
  {
    id: 'apt-7',
    barberId: 'b3',
    barberName: 'Kai Aris',
    services: [INITIAL_SERVICES[3]], // Hot Towel Shave $40
    customerName: 'Liam Neeson',
    customerPhone: '617-555-9003',
    customerEmail: 'liam.n@taken.org',
    date: '2026-05-26',
    timeSlot: '14:00',
    status: 'pending',
    notes: 'Very sensitive skin, use extra lubrication pre-shave.',
    pricePaid: 40,
    tip: 0
  },
  {
    id: 'apt-8',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[0], INITIAL_SERVICES[2]], // Haircut $45 + Beard $35 = $80
    customerName: 'Robert Downey',
    customerPhone: '415-555-3000',
    customerEmail: 'stark@starkindustries.com',
    date: '2026-05-26',
    timeSlot: '15:30',
    status: 'pending',
    notes: 'Tony Stark goatee trim and razor fade hair.',
    pricePaid: 80,
    tip: 0
  },

  // PREVIOUS DAYS SEEDED DATA (For beautiful dashboard chart graphs)
  // Yesterday (2026-05-25)
  {
    id: 'apt-y1',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[4]], // $95
    customerName: 'Arthur Dent',
    customerPhone: '555-4242',
    customerEmail: 'tea@galaxy.com',
    date: '2026-05-25',
    timeSlot: '10:00',
    status: 'completed',
    pricePaid: 95,
    tip: 20
  },
  {
    id: 'apt-y2',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[0]], // $45
    customerName: 'Miles Morales',
    customerPhone: '555-0909',
    customerEmail: 'spiderg@mub.com',
    date: '2026-05-25',
    timeSlot: '11:00',
    status: 'completed',
    pricePaid: 45,
    tip: 10
  },
  {
    id: 'apt-y3',
    barberId: 'b3',
    barberName: 'Kai Aris',
    services: [INITIAL_SERVICES[0], INITIAL_SERVICES[2]], // $80
    customerName: 'Wade Wilson',
    customerPhone: '555-1212',
    customerEmail: 'pool.w@merc.com',
    date: '2026-05-25',
    timeSlot: '13:00',
    status: 'completed',
    pricePaid: 80,
    tip: 15
  },
  {
    id: 'apt-y4',
    barberId: 'b4',
    barberName: 'Leo Brooks',
    services: [INITIAL_SERVICES[1]], // $25
    customerName: 'Bruce Banner',
    customerPhone: '555-5555',
    customerEmail: 'greenr@avengers.org',
    date: '2026-05-25',
    timeSlot: '14:30',
    status: 'completed',
    pricePaid: 25,
    tip: 5
  },
  {
    id: 'apt-y5',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[0], INITIAL_SERVICES[5]], // $45 + $30 = $75
    customerName: 'Clark Kent',
    customerPhone: '555-7890',
    customerEmail: 'supes@dailyplanet.com',
    date: '2026-05-25',
    timeSlot: '16:00',
    status: 'completed',
    pricePaid: 75,
    tip: 15
  },
  {
    id: 'apt-y6',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[4]], // $95
    customerName: 'Bruce Wayne',
    customerPhone: '555-1939',
    customerEmail: 'wayne@waynecorp.com',
    date: '2026-05-25',
    timeSlot: '17:30',
    status: 'completed',
    pricePaid: 95,
    tip: 30
  },

  // 2 days ago (2026-05-24)
  {
    id: 'apt-2d1',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[0]], // $45
    customerName: 'Sam Wilson',
    customerPhone: '555-1122',
    customerEmail: 'falcon@hq.gov',
    date: '2026-05-24',
    timeSlot: '11:00',
    status: 'completed',
    pricePaid: 45,
    tip: 10
  },
  {
    id: 'apt-2d2',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[0], INITIAL_SERVICES[2]], // $80
    customerName: 'Steve Rogers',
    customerPhone: '191-1941-41',
    customerEmail: 'cap@brooklyn.com',
    date: '2026-05-24',
    timeSlot: '12:00',
    status: 'completed',
    pricePaid: 80,
    tip: 20
  },
  {
    id: 'apt-2d3',
    barberId: 'b3',
    barberName: 'Kai Aris',
    services: [INITIAL_SERVICES[3]], // $40
    customerName: 'Bucky Barnes',
    customerPhone: '555-2342',
    customerEmail: 'soldier@winter.com',
    date: '2026-05-24',
    timeSlot: '14:00',
    status: 'completed',
    pricePaid: 40,
    tip: 10
  },
  {
    id: 'apt-2d4',
    barberId: 'b4',
    barberName: 'Leo Brooks',
    services: [INITIAL_SERVICES[1], INITIAL_SERVICES[6]], // $25 + $35 = $60
    customerName: 'Peter Parker',
    customerPhone: '555-4309',
    customerEmail: 'webhead@dailybugle.com',
    date: '2026-05-24',
    timeSlot: '15:30',
    status: 'completed',
    pricePaid: 60,
    tip: 12
  },
  {
    id: 'apt-2d5',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[4]], // $95
    customerName: 'Loki Laufeyson',
    customerPhone: '555-6666',
    customerEmail: 'gofmischief@asgard.org',
    date: '2026-05-24',
    timeSlot: '17:00',
    status: 'no-show',
    pricePaid: 0,
    tip: 0
  },

  // 3 days ago (2026-05-23)
  {
    id: 'apt-3d1',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[4]], // $95
    customerName: 'Thor Odinson',
    customerPhone: '555-1234',
    customerEmail: 'godofthunder@asgard.org',
    date: '2026-05-23',
    timeSlot: '10:00',
    status: 'completed',
    pricePaid: 95,
    tip: 25
  },
  {
    id: 'apt-3d2',
    barberId: 'b2',
    barberName: 'Sloan Pierce',
    services: [INITIAL_SERVICES[0]], // $45
    customerName: 'Natasha Romanoff',
    customerPhone: '555-0007',
    customerEmail: 'widow@shield.gov',
    date: '2026-05-23',
    timeSlot: '11:00',
    status: 'completed',
    pricePaid: 45,
    tip: 10
  },
  {
    id: 'apt-3d3',
    barberId: 'b3',
    barberName: 'Kai Aris',
    services: [INITIAL_SERVICES[2]], // $35
    customerName: 'Clint Barton',
    customerPhone: '555-9080',
    customerEmail: 'hawkeye@shield.gov',
    date: '2026-05-23',
    timeSlot: '12:30',
    status: 'completed',
    pricePaid: 35,
    tip: 7
  },
  {
    id: 'apt-3d4',
    barberId: 'b4',
    barberName: 'Leo Brooks',
    services: [INITIAL_SERVICES[0], INITIAL_SERVICES[5]], // $45 + $30 = $75
    customerName: 'Scott Lang',
    customerPhone: '555-2847',
    customerEmail: 'ant@prym.com',
    date: '2026-05-23',
    timeSlot: '14:00',
    status: 'completed',
    pricePaid: 75,
    tip: 15
  },
  {
    id: 'apt-3d5',
    barberId: 'b1',
    barberName: 'Marcus Vance',
    services: [INITIAL_SERVICES[0]], // $45
    customerName: 'Nick Fury',
    customerPhone: '555-1111',
    customerEmail: 'dir@shield.gov',
    date: '2026-05-23',
    timeSlot: '16:00',
    status: 'completed',
    pricePaid: 45,
    tip: 15
  }
];

export const INITIAL_RETAIL_SALES: RetailSale[] = [
  {
    id: 'r-1',
    productName: 'Clay Pomade - High Hold (100ml)',
    category: 'styling',
    qty: 2,
    price: 24.00,
    barberId: 'b1',
    date: '2026-05-26'
  },
  {
    id: 'r-2',
    productName: 'Premium Sandalwood Beard Oil (30ml)',
    category: 'beard',
    qty: 1,
    price: 28.00,
    barberId: 'b3',
    date: '2026-05-26'
  },
  {
    id: 'r-3',
    productName: 'Precision Shave Gel (150ml)',
    category: 'shave',
    qty: 3,
    price: 18.00,
    barberId: 'b2',
    date: '2026-05-25'
  },
  {
    id: 'r-4',
    productName: 'Styling Texturizing Sea Salt Spray',
    category: 'styling',
    qty: 1,
    price: 22.00,
    barberId: 'b4',
    date: '2026-05-24'
  },
  {
    id: 'r-5',
    productName: 'Amberwood Scented Pomade',
    category: 'styling',
    qty: 2,
    price: 26.00,
    barberId: 'b1',
    date: '2026-05-23'
  }
];

export const INITIAL_CUSTOMERS: CustomerProfile[] = [
  {
    id: "c-1",
    name: "Ethan Wright",
    phone: "917-555-0143",
    email: "ethan.w@gmail.com",
    preferredBarberId: "b1",
    preferredStyle: "Executive Haircut",
    notes: "Likes high skin taper, scissor trim on top."
  },
  {
    id: "c-2",
    name: "Oliver Vance",
    phone: "646-555-9210",
    email: "oliver.vance@yahoo.com",
    preferredBarberId: "b2",
    preferredStyle: "Classic Buzz Cut",
    notes: "No razor on neck please."
  },
  {
    id: "c-3",
    name: "Julian Black",
    phone: "312-555-8833",
    email: "j.black@outlook.com",
    preferredBarberId: "b3",
    preferredStyle: "Beard Sculpting & Hydro-Care",
    notes: "Keep the beard length, style with sandalwood oil."
  },
  {
    id: "c-4",
    name: "Harrison Ford",
    phone: "213-555-0199",
    email: "harrison@domain.com",
    preferredBarberId: "b1",
    preferredStyle: "The Royal Treatment (Combo)",
    notes: "VIP customer. Prefers coffee over water."
  },
  {
    id: "c-5",
    name: "Mason Cooper",
    phone: "503-555-6611",
    email: "mcooper@gmail.com",
    preferredBarberId: "b4",
    preferredStyle: "Executive Haircut",
    notes: "Wants hair parted left."
  },
  {
    id: "c-6",
    name: "Christian Bale",
    phone: "310-555-7722",
    email: "darkknight@gotham.net",
    preferredBarberId: "b2",
    preferredStyle: "Beard Sculpting & Hydro-Care"
  }
];

export const INITIAL_SMS_LOGS: SmsLog[] = [
  {
    id: "sms-1",
    recipient: "917-555-0143",
    recipientName: "Ethan Wright",
    role: "customer",
    message: "Hi Ethan Wright, your appointment reminder for 2026-05-26 at 09:00 with Marcus Vance. See you soon!",
    type: "reminder",
    status: "delivered",
    sentAt: "2026-05-25 09:00",
    appointmentId: "apt-1"
  },
  {
    id: "sms-2",
    recipient: "Marcus Vance",
    recipientName: "Marcus Vance",
    role: "barber",
    message: "New booking alert: Ethan Wright scheduled Executive Haircut on 2026-05-26 at 09:00.",
    type: "booking",
    status: "delivered",
    sentAt: "2026-05-25 09:05",
    appointmentId: "apt-1"
  },
  {
    id: "sms-3",
    recipient: "646-555-9210",
    recipientName: "Oliver Vance",
    role: "customer",
    message: "Hi Oliver Vance, your appointment reminder for 2026-05-26 at 10:00 with Sloan Pierce. See you soon!",
    type: "reminder",
    status: "delivered",
    sentAt: "2026-05-25 10:00",
    appointmentId: "apt-2"
  }
];
