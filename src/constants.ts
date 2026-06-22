import { Property, Estate } from './types';

export const ESTATES: Estate[] = [];

/*
export const ESTATES: Estate[] = [
  {
    id: 'ziy-estate',
    name: 'Ziy Estate',
    description: 'A gated community that blends cutting-edge architecture with lush, sustainable landscapes. So whether you are looking for a luxury urban living, or a sanctuary to raise a family, or a peaceful retirement horizon, this estate offers the perfect balance of privacy and community.',
    location: 'FCT, Abuja',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600607687940-4e2003e059df?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0bb2a6c3e?auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80'
    ],
    features: ['Structural Integrity Guarantee', 'Functional Luxury Design', 'Sustainable Infrastructure', 'Elite Security Protocols', 'Paved Internal Roads', 'Water Treatment Plant'],
    amenities: [
      '24/7 Monitored Security: Biometric access control & AI surveillance',
      'Smart Living: Fully integrated home automation systems',
      'Lofty Headroom: Accentuated living space height for comfort',
      'Reliable Power: PHCN, Solar Inverters, & CNG Gas Generators',
      'Wellness Focused: Dedicated Play Area and defined walkways',
      'Mini Mall: To serve residence essentials',
      'Masjid and Madrassah',
      'Digital Ready: 5G ICT Fiber and Satellite conduits',
      'Underground Cabling and Networks',
      'Independent Water works',
      'Advanced Waste management systems',
      'Fire Hydrants & Safety Systems',
      'Gas pipes for future connectivity'
    ],
    totalUnits: 45,
    status: 'Ongoing',
    locationDescription: 'Situated in Abuja\'s premier estate zone and rapid developing district: Kukwaba, Ziy Estate occupies a 3.5Ha size plot. It is perfectly positioned along Christopher Gwabin Musa Way and Amb. Valentine Okeke BLVD, directly opposite the iconic Games Village Abuja.',
    nearbyLandmarks: [
      'Central Business District',
      'Nnamdi Azikiwe International Airport',
      'Moshood Abiola Stadium',
      'GUDU District Market',
      'Abuja Metro Train Station',
      'Magic Land Amusement Park',
      'ECOWAS Headquarters',
      'USA Embassy',
      'American International School',
      'Shoprite Mall',
      'National Hospital',
      'Federal Medical Center',
      'National Open University of Nigeria'
    ],
    buildingIntro: 'The estate has three different types of Triplex Semidetached/ Terraced buildings, a Block of 3-Bedroom Luxury Apartment, BQs and laundry and a Mini Shopping Mall to serve the estate and its environs.',
    buildingTypes: [
      {
        name: 'LUXURY',
        size: '578 sqm',
        description: '4 bedroom Triplex with 3 living rooms, Study/Gym and 1 room BQ attached'
      },
      {
        name: 'PREMIUM',
        size: '409 sqm',
        description: '4 bedroom Triplex with 3 living rooms BQ attached'
      },
      {
        name: 'LEGENDRY',
        size: '341 sqm',
        description: '4 bedroom Triplex with 1room BQ attached'
      },
      {
        name: 'BLOCK OF APARTMENT',
        size: '274 sqm per Apartment',
        description: '3 Bedroom Flat with BQ attached'
      },
      {
        name: 'MINI SHOPPING MALL',
        description: 'Retail commercial outlets featuring 20 units of 33 sqm, 5 units of 28 sqm, and 5 units of 22 sqm lettable areas.'
      }
    ],
    brochureUrl: '#'
  },
  {
    id: 'amariya-estate',
    name: 'Amariya Estate',
    description: 'Amariya Estate represents the pinnacle of modern living, featuring premium finishes and state-of-the-art amenities. Designed for the discerning homeowner, the estate offers a sophisticated lifestyle within a secure and well-managed environment. From the architectural "monolithic" profiles to the high-end interior specifications, Amariya is built for those who appreciate architectural distinction and permanence. The estate is strategically positioned to provide easy access to the city center while maintaining a quiet, residential atmosphere.',
    location: 'FCT, Abuja',
    image: 'https://images.unsplash.com/photo-1600607687940-4e2003e059df?auto=format&fit=crop&q=80',
    features: ['Elite Security Protocols', 'Underground Drainage System', 'Recreational Center', 'Perimeter Fencing', 'Solar Street Lighting', 'Management Office'],
    totalUnits: 60,
    status: 'Selling'
  }
];
*/

export const INITIAL_PROPERTIES: Partial<Property>[] = [];

/*
export const INITIAL_PROPERTIES: Partial<Property>[] = [
  {
    id: 'ziy-tp-1',
    title: 'Luxury Plus - 4 Bedroom Terrace',
    estate: 'Ziy Estate',
    category: 'Semi-Detached Terrace (Luxury Plus)',
    bedrooms: 4,
    description: 'Exquisite 4-bedroom terrace with premium finishes, spacious rooms, and modern smart home features.',
    location: 'Ziy Estate, Abuja',
    price: 85000000,
    status: 'available',
    features: ['Smart Home', 'All ensuite', '24/7 Power', 'Gated Community'],
    images: ['https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&q=80']
  },
  {
    id: 'ziy-ap-1',
    title: '3 Bedroom Luxury Apartment',
    estate: 'Ziy Estate',
    category: 'Luxury Apartments',
    bedrooms: 3,
    description: 'Modern 3-bedroom apartment with panoramic views and world-class amenities.',
    location: 'Ziy Estate, Abuja',
    price: 65000000,
    status: 'available',
    features: ['Elevator', 'Swimming Pool', 'Gym', 'Parking'],
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80']
  },
  {
    id: 'am-tp-1',
    title: 'Premium Terrace - 4 Bedroom',
    estate: 'Amariya Estate',
    category: 'Semi-Detached Terrace (Premium)',
    bedrooms: 4,
    description: 'Spacious 4-bedroom terrace designed for modern family comfort.',
    location: 'Amariya Estate, Abuja',
    price: 75000000,
    status: 'available',
    features: ['Fitted Kitchen', 'Penthouse Master', 'Green Area'],
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80']
  },
  {
    id: 'am-sh-1',
    title: 'Corner Shop Unit',
    estate: 'Amariya Estate',
    category: 'Shops',
    bedrooms: 0,
    description: 'Prime commercial space in a high-traffic area of the estate.',
    location: 'Amariya Estate, Abuja',
    price: 25000000,
    status: 'available',
    features: ['High Visibility', 'Security', 'Flexible Layout'],
    images: ['https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&q=80']
  }
];
*/
