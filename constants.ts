import { Property } from './types';

export const PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Luxury Downtown Penthouse',
    description: 'Experience the pinnacle of city living in this expansive penthouse featuring floor-to-ceiling windows, a private wraparound terrace, and state-of-the-art smart home integration.',
    price: 4500000,
    location: 'New York, NY',
    address: '15 Central Park West, New York, NY 10023',
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 3200,
    type: 'penthouse',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Concierge', 'Gym', 'Pool', 'Private Terrace', 'Smart Home'],
    rating: 4.9,
    coordinates: { lat: 40.768, lng: -73.982 },
    agent: {
      name: 'Sarah Jenkins',
      phone: '(212) 555-0192',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-10-15T09:00:00Z'
  },
  {
    id: '2',
    title: 'Modern Arts District Loft',
    description: 'A beautifully converted industrial loft with exposed brick walls, high ceilings, and an open concept layout perfect for artists and entertainers.',
    price: 3500,
    location: 'Los Angeles, CA',
    address: '800 Traction Ave, Los Angeles, CA 90013',
    bedrooms: 1,
    bathrooms: 1.5,
    sqft: 1100,
    type: 'loft',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1505873242700-f289a29e1e0f?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1534349762913-9249d4d935b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Exposed Brick', 'Roof Deck', 'Parking', 'Pet Friendly'],
    rating: 4.7,
    coordinates: { lat: 34.045, lng: -118.236 },
    agent: {
      name: 'Marcus Chen',
      phone: '(213) 555-0841',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-20T14:30:00Z'
  },
  {
    id: '3',
    title: 'Cozy Family Home in Suburbs',
    description: 'Charming 3-bedroom house in a quiet neighborhood. Features a large backyard, renovated kitchen, and easy access to top-rated schools.',
    price: 850000,
    location: 'Austin, TX',
    address: '4502 Avenue B, Austin, TX 78751',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1800,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Backyard', 'Garage', 'Near Schools', 'Renovated Kitchen'],
    rating: 4.8,
    coordinates: { lat: 30.307, lng: -97.733 },
    agent: {
      name: 'Emily Davis',
      phone: '(512) 555-0329',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-01T10:15:00Z'
  },
  {
    id: '4',
    title: 'Sleek City Apartment',
    description: 'Minimalist design meets comfort in this centrally located apartment. Walking distance to metro and best city dining.',
    price: 2800,
    location: 'Chicago, IL',
    address: '200 N Dearborn St, Chicago, IL 60601',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 950,
    type: 'apartment',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Gym', 'Doorman', 'City View', 'In-unit Laundry'],
    rating: 4.6,
    coordinates: { lat: 41.885, lng: -87.629 },
    agent: {
      name: 'David Wilson',
      phone: '(312) 555-0912',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-05T16:45:00Z'
  },
  {
    id: '5',
    title: 'Seaside Villa with Pool',
    description: 'Breathtaking ocean views from every room. This luxury villa offers privacy, direct beach access, and a heated infinity pool.',
    price: 6200000,
    location: 'Miami, FL',
    address: '100 Ocean Dr, Miami Beach, FL 33139',
    bedrooms: 5,
    bathrooms: 6,
    sqft: 5500,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1613490493576-2f5033197093?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1572331165267-854da2b00ca1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Infinity Pool', 'Beach Access', 'Gated', 'Guest House'],
    rating: 5.0,
    coordinates: { lat: 25.774, lng: -80.133 },
    agent: {
      name: 'Sofia Vergara',
      phone: '(786) 555-0101',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-10T08:00:00Z'
  },
  {
    id: '6',
    title: 'Historic Brownstone',
    description: 'Immaculately restored brownstone featuring original woodwork, fireplaces, and a modern garden level apartment.',
    price: 4200,
    location: 'Boston, MA',
    address: '150 Beacon St, Boston, MA 02116',
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2200,
    type: 'house',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1505691938895-1cd58fb3b433?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Fireplace', 'Garden', 'Historic Detail', 'Storage'],
    rating: 4.8,
    coordinates: { lat: 42.355, lng: -71.076 },
    agent: {
      name: 'James O\'Connell',
      phone: '(617) 555-0777',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-10-25T11:20:00Z'
  },
  {
    id: '7',
    title: 'Golden Gate View Condo',
    description: 'Stunning modern condo with panoramic views of the bay and Golden Gate Bridge. Features hardwood floors and a chef\'s kitchen.',
    price: 1200000,
    location: 'San Francisco, CA',
    address: '250 King St, San Francisco, CA 94107',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1150,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556912173-3db9963ee790?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Bay View', 'Gym', 'Parking', 'Doorman'],
    rating: 4.7,
    coordinates: { lat: 37.7786, lng: -122.3942 },
    agent: {
      name: 'Michael Chang',
      phone: '(415) 555-0123',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-15T10:00:00Z'
  },
  {
    id: '8',
    title: 'Waterfront Craftsman',
    description: 'Beautifully maintained Craftsman home with private dock access. Lush gardens and original architectural details throughout.',
    price: 6500,
    location: 'Seattle, WA',
    address: '2200 Alaskan Way, Seattle, WA 98121',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2800,
    type: 'house',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1502175353174-a7a70e73b362?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513584685908-78720f82cd82?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Waterfront', 'Dock', 'Garden', 'Fireplace'],
    rating: 4.9,
    coordinates: { lat: 47.6101, lng: -122.3421 },
    agent: {
      name: 'Jennifer Wu',
      phone: '(206) 555-0987',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-10-30T14:15:00Z'
  },
  {
    id: '9',
    title: 'Downtown LoDo Loft',
    description: 'Industrial chic loft in the heart of Denver\'s Lower Downtown. High ceilings, exposed ductwork, and walking distance to Coors Field.',
    price: 875000,
    location: 'Denver, CO',
    address: '1600 Wynkoop St, Denver, CO 80202',
    bedrooms: 1,
    bathrooms: 2,
    sqft: 1400,
    type: 'loft',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1505691938895-1cd58fb3b433?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1534349762913-9249d4d935b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Exposed Brick', 'City View', 'Garage', 'Near Transit'],
    rating: 4.6,
    coordinates: { lat: 39.7531, lng: -105.0001 },
    agent: {
      name: 'Robert Miller',
      phone: '(303) 555-0456',
      image: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-05T09:30:00Z'
  },
  {
    id: '10',
    title: 'Music Row Modern Home',
    description: 'Contemporary living steps away from the heart of Nashville\'s music scene. Rooftop deck with skyline views and smart home features.',
    price: 4200,
    location: 'Nashville, TN',
    address: '1200 Music Row, Nashville, TN 37203',
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 2100,
    type: 'house',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Rooftop Deck', 'Smart Home', 'Garage', 'Pet Friendly'],
    rating: 4.8,
    coordinates: { lat: 36.1503, lng: -86.7915 },
    agent: {
      name: 'Amanda Bell',
      phone: '(615) 555-0789',
      image: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-28T11:00:00Z'
  },
  {
    id: '11',
    title: 'Buckhead Estate',
    description: 'Magnificent estate in the prestigious Buckhead neighborhood. Features expansive grounds, a pool, and elegant traditional architecture.',
    price: 2100000,
    location: 'Atlanta, GA',
    address: '3500 Peachtree Rd, Atlanta, GA 30326',
    bedrooms: 6,
    bathrooms: 5.5,
    sqft: 6500,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Pool', 'Large Yard', 'Gated', 'Home Theater'],
    rating: 5.0,
    coordinates: { lat: 33.8485, lng: -84.3733 },
    agent: {
      name: 'Charles Beauchamp',
      phone: '(404) 555-0321',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-15T08:45:00Z'
  },
  {
    id: '12',
    title: 'La Jolla Beach House',
    description: 'Modern luxury meets beachside living. Enjoy stunning sunsets from your living room and direct access to the sandy shores of La Jolla.',
    price: 3500000,
    location: 'San Diego, CA',
    address: '7000 La Jolla Blvd, San Diego, CA 92037',
    bedrooms: 4,
    bathrooms: 3.5,
    sqft: 2900,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523217582562-09d0def993a6?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Ocean View', 'Beach Access', 'Hot Tub', 'Modern Design'],
    rating: 4.9,
    coordinates: { lat: 32.8328, lng: -117.2713 },
    agent: {
      name: 'Jessica Torres',
      phone: '(619) 555-0654',
      image: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-10T15:30:00Z'
  },
  {
    id: '13',
    title: 'High-Rise Strip View',
    description: 'Experience the excitement of Las Vegas from this luxurious high-rise condo right on the Strip. Full service building with valet and spa.',
    price: 2900,
    location: 'Las Vegas, NV',
    address: '3700 Las Vegas Blvd S, Las Vegas, NV 89109',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1300,
    type: 'penthouse',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Strip View', 'Pool', 'Valet', 'Spa'],
    rating: 4.5,
    coordinates: { lat: 36.1097, lng: -115.1739 },
    agent: {
      name: 'Tony Romano',
      phone: '(702) 555-0999',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-08T13:00:00Z'
  },
  {
    id: '14',
    title: 'Pearl District Apartment',
    description: 'Stylish apartment in the trendy Pearl District. Walking distance to bookstores, breweries, and art galleries.',
    price: 550000,
    location: 'Portland, OR',
    address: '1000 NW Northrup St, Portland, OR 97209',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 850,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Bike Storage', 'Community Room', 'Roof Deck', 'Green Building'],
    rating: 4.7,
    coordinates: { lat: 45.5292, lng: -122.6836 },
    agent: {
      name: 'Willow Smith',
      phone: '(503) 555-0222',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-25T10:45:00Z'
  },
  {
    id: '15',
    title: 'Desert Oasis Retreat',
    description: 'Escape to this tranquil desert home featuring xeriscaped gardens, a refreshing pool, and stunning mountain views.',
    price: 925000,
    location: 'Phoenix, AZ',
    address: '4500 E Camelback Rd, Phoenix, AZ 85018',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 3100,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1599809275372-b4036411899a?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Pool', 'Mountain View', 'Outdoor Kitchen', 'Solar'],
    rating: 4.8,
    coordinates: { lat: 33.5092, lng: -111.9766 },
    agent: {
      name: 'Carlos Garcia',
      phone: '(602) 555-0888',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-03T16:20:00Z'
  },
  {
    id: '16',
    title: 'Georgetown Row House',
    description: 'Classic Federal-style row house in historic Georgetown. Updated interior with a private rear garden patio.',
    price: 5800,
    location: 'Washington, DC',
    address: '3000 M St NW, Washington, DC 20007',
    bedrooms: 3,
    bathrooms: 2.5,
    sqft: 1900,
    type: 'house',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1605146769289-440113cc3d00?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Patio', 'Fireplace', 'Historic', 'Walkable'],
    rating: 4.8,
    coordinates: { lat: 38.9051, lng: -77.0628 },
    agent: {
      name: 'Eleanor Roosevelt',
      phone: '(202) 555-0100',
      image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-18T12:00:00Z'
  },
  {
    id: '17',
    title: 'Luxury Highrise Uptown',
    description: 'Sophisticated living in Uptown Houston. Amenities include a rooftop pool, 24-hour concierge, and world-class fitness center.',
    price: 3100,
    location: 'Houston, TX',
    address: '1000 Post Oak Blvd, Houston, TX 77056',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1250,
    type: 'apartment',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1512918760539-994c5097f3b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Pool', 'Concierge', 'Gym', 'Valet'],
    rating: 4.6,
    coordinates: { lat: 29.7525, lng: -95.4619 },
    agent: {
      name: 'Matthew McConaughey',
      phone: '(713) 555-0555',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-12T14:00:00Z'
  },
  {
    id: '18',
    title: 'Rittenhouse Square Condo',
    description: 'Elegant condo overlooking Rittenhouse Square. Features high ceilings, hardwood floors, and original crown molding.',
    price: 750000,
    location: 'Philadelphia, PA',
    address: '1800 Walnut St, Philadelphia, PA 19103',
    bedrooms: 2,
    bathrooms: 1.5,
    sqft: 1100,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1505691938895-1cd58fb3b433?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556910103-1c02745a30bf?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Park View', 'Doorman', 'Historic', 'Pet Friendly'],
    rating: 4.7,
    coordinates: { lat: 39.9493, lng: -75.1720 },
    agent: {
      name: 'Grace Kelly',
      phone: '(215) 555-0909',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-22T09:15:00Z'
  },
  {
    id: '19',
    title: 'Kensington Garden Flat',
    description: 'Elegant Victorian conversion flat moments from Kensington Gardens. Features high ceilings, period fireplaces, and access to private resident gardens.',
    price: 4500,
    location: 'London, UK',
    address: '12 Hyde Park Gate, London SW7 5DG, UK',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1100,
    type: 'apartment',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Garden Access', 'Concierge', 'Period Features', 'Near Tube'],
    rating: 4.8,
    coordinates: { lat: 51.5014, lng: -0.1834 },
    agent: {
      name: 'Victoria Sterling',
      phone: '+44 20 7946 0123',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-28T10:00:00Z'
  },
  {
    id: '20',
    title: 'Eiffel Tower View Apartment',
    description: 'Quintessential Parisian apartment in the 7th arrondissement. Balcony offers stunning direct views of the Eiffel Tower. Parquet floors and marble fireplaces.',
    price: 1850000,
    location: 'Paris, France',
    address: '15 Avenue de la Bourdonnais, 75007 Paris, France',
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1400,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1499856871940-a09627c6dcf6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505693314120-0d443867891e?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Eiffel View', 'Balcony', 'Elevator', 'Historic'],
    rating: 4.9,
    coordinates: { lat: 48.8595, lng: 2.2989 },
    agent: {
      name: 'Jean-Luc Dubois',
      phone: '+33 1 23 45 67 89',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-14T09:30:00Z'
  },
  {
    id: '21',
    title: 'Shinjuku Skyline Condo',
    description: 'Ultra-modern high-rise apartment in the heart of Tokyo. Floor-to-ceiling windows offer mesmerizing night views of the city skyline.',
    price: 3200,
    location: 'Tokyo, Japan',
    address: '2-8-1 Nishishinjuku, Shinjuku City, Tokyo 163-0000',
    bedrooms: 1,
    bathrooms: 1,
    sqft: 750,
    type: 'apartment',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1552858725-2758b5fb1286?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['City View', '24h Security', 'Gym', 'Close to Station'],
    rating: 4.7,
    coordinates: { lat: 35.6915, lng: 139.6969 },
    agent: {
      name: 'Kenji Sato',
      phone: '+81 3-1234-5678',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-02T15:00:00Z'
  },
  {
    id: '22',
    title: 'Dubai Marina Penthouse',
    description: 'Opulent penthouse spanning two floors in Dubai Marina. Features private pool, smart home automation, and panoramic views of the Palm.',
    price: 4200000,
    location: 'Dubai, UAE',
    address: 'Marina Gate 2, Dubai Marina, Dubai, UAE',
    bedrooms: 5,
    bathrooms: 6,
    sqft: 6000,
    type: 'penthouse',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea932a23518?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Private Pool', 'Helipad Access', 'Maid Service', 'Smart Home'],
    rating: 5.0,
    coordinates: { lat: 25.0855, lng: 55.1512 },
    agent: {
      name: 'Amira Hassan',
      phone: '+971 4 123 4567',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-18T08:00:00Z'
  },
  {
    id: '23',
    title: 'Bondi Coastal Retreat',
    description: 'Architecturally designed home just steps from the world-famous Bondi Beach. Open plan living flows seamlessly to outdoor entertaining areas.',
    price: 2800000,
    location: 'Sydney, Australia',
    address: '150 Campbell Parade, Bondi Beach NSW 2026, Australia',
    bedrooms: 4,
    bathrooms: 3,
    sqft: 2400,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1574619420042-32a2307dfb9f?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Ocean Views', 'Outdoor Shower', 'BBQ Area', 'Garage'],
    rating: 4.8,
    coordinates: { lat: -33.8908, lng: 151.2743 },
    agent: {
      name: 'Liam Hemsworth',
      phone: '+61 2 9123 4567',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-15T13:45:00Z'
  },
  {
    id: '24',
    title: 'Kreuzberg Industrial Loft',
    description: 'Spacious loft in a converted factory building in trendy Kreuzberg. High ceilings, huge windows, and a vibrant neighborhood atmosphere.',
    price: 2400,
    location: 'Berlin, Germany',
    address: 'Oranienstraße 25, 10999 Berlin, Germany',
    bedrooms: 2,
    bathrooms: 1,
    sqft: 1300,
    type: 'loft',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1596277271372-b7e8006d6499?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1505691938895-1cd58fb3b433?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Exposed Brick', 'Cargo Lift', 'Balcony', 'Bike Storage'],
    rating: 4.6,
    coordinates: { lat: 52.5005, lng: 13.4195 },
    agent: {
      name: 'Hannah Müller',
      phone: '+49 30 12345678',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-10T11:20:00Z'
  },
  {
    id: '25',
    title: 'Gothic Quarter Historic Gem',
    description: 'Renovated apartment in a historic building in the Barri Gòtic. Features original mosaic tiles, wooden beams, and a charming street view.',
    price: 550000,
    location: 'Barcelona, Spain',
    address: 'Carrer del Bisbe, 08002 Barcelona, Spain',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 980,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1558661091-d82065842c72?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1533633354728-6d71e2164f58?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Historic Building', 'Balconies', 'Central AC', 'Walkable'],
    rating: 4.7,
    coordinates: { lat: 41.3833, lng: 2.1764 },
    agent: {
      name: 'Mateo Rodriguez',
      phone: '+34 93 123 45 67',
      image: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-10-30T16:00:00Z'
  },
  {
    id: '26',
    title: 'Orchard Road Luxury Condo',
    description: 'Prime location on Singapore\'s famous shopping belt. Exclusive development with lush tropical landscaping and resort-style pool.',
    price: 3500000,
    location: 'Singapore',
    address: '2 Orchard Turn, Singapore 238801',
    bedrooms: 3,
    bathrooms: 3,
    sqft: 1800,
    type: 'apartment',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484154218962-a1c002085d2f?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Infinity Pool', 'Concierge', 'Sky Garden', 'Tennis Court'],
    rating: 4.9,
    coordinates: { lat: 1.3040, lng: 103.8320 },
    agent: {
      name: 'Wei Ling',
      phone: '+65 6789 0123',
      image: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-05T14:15:00Z'
  },
  {
    id: '27',
    title: 'Clifton Beach Villa',
    description: 'Stunning multi-level villa overlooking the Atlantic Ocean. Direct access to Clifton 4th Beach and spectacular sunset views.',
    price: 2500000,
    location: 'Cape Town, South Africa',
    address: '52 Victoria Rd, Clifton, Cape Town, 8005, South Africa',
    bedrooms: 4,
    bathrooms: 4.5,
    sqft: 3500,
    type: 'house',
    listingType: 'buy',
    imageUrl: 'https://images.unsplash.com/photo-1549488344-c705c343b9fa?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1512918760539-994c5097f3b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Ocean View', 'Pool', 'Staff Quarters', 'Security'],
    rating: 4.9,
    coordinates: { lat: -33.9380, lng: 18.3750 },
    agent: {
      name: 'Thabo Mbeki',
      phone: '+27 21 123 4567',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-11-20T09:00:00Z'
  },
  {
    id: '28',
    title: 'Rome Historic Center Penthouse',
    description: 'Charming penthouse with a large terrace overlooking the rooftops of Rome. Walking distance to the Pantheon and Piazza Navona.',
    price: 2800,
    location: 'Rome, Italy',
    address: 'Via dei Coronari, 00186 Roma RM, Italy',
    bedrooms: 2,
    bathrooms: 1,
    sqft: 1100,
    type: 'penthouse',
    listingType: 'rent',
    imageUrl: 'https://images.unsplash.com/photo-1533158307587-828f0a76ef93?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1534349762913-9249d4d935b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=800&q=80'
    ],
    amenities: ['Terrace', 'Air Conditioning', 'Historic', 'City View'],
    rating: 4.8,
    coordinates: { lat: 41.9004, lng: 12.4716 },
    agent: {
      name: 'Giulia Conti',
      phone: '+39 06 1234 5678',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    postedAt: '2023-12-10T11:45:00Z'
  }
];