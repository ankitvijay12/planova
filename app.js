/* ==========================================================================
   PLANOVA — Intelligent Event Planning Platform (India Edition)
   Bengaluru & Pan-India Destinations · GST & Advance Tracker · Conflict Guard · SQLite Sync
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'planova_india_v4';
  const GST_RATE = 0.18;
  const ADVANCE_RATE = 0.25;

  const CATEGORY_DEFAULT_IMAGES = {
    venue: 'assets/images/cat-venues.jpg',
    catering: 'assets/images/cat-catering.jpg',
    decor: 'assets/images/cat-decor.jpg',
    photography: 'assets/images/cat-photography.jpg',
  };

  const CATEGORY_WEIGHTS = {
    venue: 0.36,
    catering: 0.32,
    decor: 0.17,
    photography: 0.09,
    contingency: 0.06,
  };

  const CATEGORY_LABELS = {
    venue: 'Venue',
    catering: 'Catering',
    decor: 'Decor',
    photography: 'Photography',
  };

  const CATEGORY_INCLUSIONS = {
    venue: [
      'Full-day slot + 4-hr prior load-in',
      '100% DG power backup & AC',
      '2 furnished greenrooms / VIP suite',
      'On-site valet & security marshals',
    ],
    catering: [
      'Pure Veg, Jain & Non-Veg live menus',
      'Brushed brass chafing & porcelain ware',
      'Uniformed stewards & hospitality lead',
      'FSSAI certified kitchen & tasting session',
    ],
    decor: [
      'Custom 3D stage & entrance moodboard',
      'Fresh seasonal florals & warm lighting',
      'Dedicated on-site setup & strike crew',
      'Photo-op backdrop & table centerpieces',
    ],
    photography: [
      'Candid + traditional editorial coverage',
      '4K highlight film & same-day reel',
      'Color-graded cloud gallery in 48 hrs',
      'Drone / multi-cam rig (venue permitted)',
    ],
  };

  const DESTINATION_PROFILES = {
    Bengaluru: {
      subtitle: 'Garden City & India’s Tech Campus Hub — pleasant year-round evenings & outdoor lawns',
      season: 'Sep – Mar (Ideal) · Year-round',
      budgetBand: '₹1.5L – ₹25L',
      avgPlate: '₹550 – ₹1,450/plate',
    },
    Udaipur: {
      subtitle: 'City of Lakes — Lake Pichola heritage palaces, royal courtyards & twilight boat arrivals',
      season: 'Oct – Mar (Peak)',
      budgetBand: '₹12L – ₹45L',
      avgPlate: '₹1,600 – ₹3,200/plate',
    },
    Jaipur: {
      subtitle: 'The Pink City — royal durbar halls, Amer fort views & marigold heritage gardens',
      season: 'Oct – Mar (Peak)',
      budgetBand: '₹10L – ₹38L',
      avgPlate: '₹1,350 – ₹2,800/plate',
    },
    Goa: {
      subtitle: 'South & North Goa — sunset sea-view lawns, Portuguese villas & open-air coastal resorts',
      season: 'Nov – Feb (Peak)',
      budgetBand: '₹8L – ₹28L',
      avgPlate: '₹1,250 – ₹2,400/plate',
    },
    Mumbai: {
      subtitle: 'Financial & Media Capital — BKC convention towers, Worli sea-face & Bandra lawns',
      season: 'Nov – Mar (Ideal)',
      budgetBand: '₹6L – ₹40L',
      avgPlate: '₹1,200 – ₹2,900/plate',
    },
    'Delhi NCR': {
      subtitle: 'Capital Circuit — Lodhi Road auditoriums, Lutyens lawns & Chattarpur farmhouses',
      season: 'Oct – Mar (Peak)',
      budgetBand: '₹3.5L – ₹30L',
      avgPlate: '₹850 – ₹2,400/plate',
    },
    Hyderabad: {
      subtitle: 'Cyberabad & Royal Deccan — HITEC convention centers & Nizam palace courtyards',
      season: 'Oct – Feb (Ideal)',
      budgetBand: '₹4L – ₹28L',
      avgPlate: '₹750 – ₹2,100/plate',
    },
    Kochi: {
      subtitle: 'Queen of the Arabian Sea — Bolgatty waterfront lawns & backwater convention islands',
      season: 'Oct – Mar (Peak)',
      budgetBand: '₹5.5L – ₹22L',
      avgPlate: '₹950 – ₹1,950/plate',
    },
    Rishikesh: {
      subtitle: 'Himalayan Foothills — Ganga riverside lawns, wellness retreats & mountain-view offsites',
      season: 'Sep – Nov & Feb – Apr',
      budgetBand: '₹6.5L – ₹20L',
      avgPlate: '₹1,100 – ₹2,100/plate',
    },
  };

  const BENGALURU_DESTINATIONS = [
    {
      id: 'blr-palace',
      city: 'Bengaluru',
      locality: 'Sadashivanagar, Bengaluru',
      name: 'Palace Grounds — Tripura Vasini',
      image: 'assets/images/cat-venues.jpg',
      desc: 'Iconic open-air heritage lawns and grand exhibition pavilion in central Bengaluru for large college fests, concerts & receptions.',
      capacity: '400 – 1,500 Guests',
      budgetRange: '₹3.5L – ₹12L',
      season: 'Oct – Mar · Best Evenings',
      presetEventType: 'College Fest',
      presetGuests: 600,
      presetBudget: 650000,
      presetTitle: 'Bengaluru Cultural & Tech Mega Fest',
    },
    {
      id: 'blr-nimhans',
      city: 'Bengaluru',
      locality: 'Dairy Circle, Bengaluru',
      name: 'NIMHANS Convention Centre',
      image: 'assets/images/vendor-auditorium.jpg',
      desc: 'Premier tiered auditorium and multi-hall academic complex equipped with acoustic rigging, greenrooms & breakout seminar rooms.',
      capacity: '250 – 900 Seats',
      budgetRange: '₹1.8L – ₹5.5L',
      season: 'Year-Round Indoor AC',
      presetEventType: 'Conference',
      presetGuests: 400,
      presetBudget: 350000,
      presetTitle: 'Bengaluru AI & Engineering Summit',
    },
    {
      id: 'blr-taj-westend',
      city: 'Bengaluru',
      locality: 'Race Course Road, Bengaluru',
      name: 'Taj West End — Heritage Lawns',
      image: 'assets/images/vendor-garden.jpg',
      desc: '20 acres of century-old rain trees, colonial verandas, and candlelit garden lawns in the heart of Bengaluru.',
      capacity: '120 – 450 Guests',
      budgetRange: '₹9L – ₹26L',
      season: 'Sep – Mar · Garden Galas',
      presetEventType: 'Wedding Gala',
      presetGuests: 250,
      presetBudget: 1400000,
      presetTitle: 'Taj West End Twilight Reception',
    },
    {
      id: 'blr-golfshire',
      city: 'Bengaluru',
      locality: 'Nandi Hills Rd, Devanahalli',
      name: 'JW Marriott Prestige Golfshire',
      image: 'assets/images/hero-event.jpg',
      desc: 'Scenic lakeside resort backdrop against Nandi Hills—ideal for leadership offsites, milestone galas, and destination celebrations.',
      capacity: '150 – 600 Guests',
      budgetRange: '₹10L – ₹32L',
      season: 'Sep – Feb · Misty Mornings',
      presetEventType: 'Corporate Gala',
      presetGuests: 300,
      presetBudget: 1600000,
      presetTitle: 'Nandi Hills Leadership & Gala Retreat',
    },
    {
      id: 'blr-royal-orchid',
      city: 'Bengaluru',
      locality: 'Yelahanka, North Bengaluru',
      name: 'Royal Orchid Resort & Convention',
      image: 'assets/images/vendor-studio.jpg',
      desc: 'Lush North Bengaluru campus corridor venue near REVA & Hebbal—popular for college fests, workshops, and birthday dinners.',
      capacity: '100 – 500 Guests',
      budgetRange: '₹1.5L – ₹4.8L',
      season: 'Year-Round · Lawn & Hall',
      presetEventType: 'College Fest',
      presetGuests: 250,
      presetBudget: 325000,
      presetTitle: 'REVA North Bengaluru Fest & Showcase',
    },
    {
      id: 'blr-tamarind',
      city: 'Bengaluru',
      locality: 'JP Nagar, South Bengaluru',
      name: 'The Tamarind Tree Courtyard',
      image: 'assets/images/cat-decor.jpg',
      desc: 'Artisanal heritage courtyard dotted with antique pillars, stone mandapam, and bamboo groves for intimate cultural gatherings.',
      capacity: '80 – 350 Guests',
      budgetRange: '₹3.5L – ₹9.5L',
      season: 'Oct – Mar · Courtyard Evenings',
      presetEventType: 'Birthday Party',
      presetGuests: 160,
      presetBudget: 550000,
      presetTitle: 'The Tamarind Tree Milestone Evening',
    },
  ];

  const INDIA_DESTINATIONS = [
    {
      id: 'ind-udaipur',
      city: 'Udaipur',
      locality: 'Udaipur, Rajasthan',
      name: 'Chunda Palace & Pichola Precinct',
      image: 'assets/images/cat-decor.jpg',
      desc: 'Mewari hand-painted terraces overlooking Lake Pichola and the Aravalli hills—India’s premier royal destination setting.',
      capacity: '100 – 400 Guests',
      budgetRange: '₹12L – ₹45L',
      season: 'Oct – Mar · Lakefront',
      presetEventType: 'Wedding Gala',
      presetGuests: 220,
      presetBudget: 2400000,
      presetTitle: 'Udaipur Royal Lakefront Celebration',
    },
    {
      id: 'ind-jaipur',
      city: 'Jaipur',
      locality: 'Kukas, Jaipur, Rajasthan',
      name: 'Fairmont Jaipur Royal Courtyard',
      image: 'assets/images/dest-jaipur.jpg',
      desc: 'Mughal-Rajput architectural grandeur with pink sandstone arches, marigold garlands, brass mashals & grand courtyard lawns.',
      capacity: '150 – 650 Guests',
      budgetRange: '₹10L – ₹38L',
      season: 'Oct – Mar · Heritage',
      presetEventType: 'Wedding Gala',
      presetGuests: 300,
      presetBudget: 2000000,
      presetTitle: 'Jaipur Heritage Durbar Gala',
    },
    {
      id: 'ind-goa',
      city: 'Goa',
      locality: 'Majorda, South Goa',
      name: 'Alila Diwa Coastal Lawns',
      image: 'assets/images/dest-goa.jpg',
      desc: 'Palm-fringed sunset resort lawns and twilight decks minutes from Majorda Beach—made for relaxed coastal celebrations.',
      capacity: '80 – 380 Guests',
      budgetRange: '₹8L – ₹28L',
      season: 'Nov – Feb · Coastal Sunset',
      presetEventType: 'Birthday Party',
      presetGuests: 180,
      presetBudget: 1200000,
      presetTitle: 'South Goa Sunset Lawn Soirée',
    },
    {
      id: 'ind-mumbai',
      city: 'Mumbai',
      locality: 'Bandra-Kurla Complex, Mumbai',
      name: 'Jio World & Bandra Sea-View Circuit',
      image: 'assets/images/dest-mumbai.jpg',
      desc: 'Flagship BKC convention ballrooms and chandeliers hosting India’s premier industry summits, award nights & luxury galas.',
      capacity: '200 – 1,200 Guests',
      budgetRange: '₹8L – ₹40L',
      season: 'Nov – Mar · Summit & Gala',
      presetEventType: 'Conference',
      presetGuests: 450,
      presetBudget: 1500000,
      presetTitle: 'Mumbai BKC Innovation & Awards Night',
    },
    {
      id: 'ind-delhi',
      city: 'Delhi NCR',
      locality: 'Lodhi Road, New Delhi',
      name: 'India Habitat Centre & Lutyens Lawns',
      image: 'assets/images/cat-venues.jpg',
      desc: 'Iconic brick-and-courtyard auditoriums paired with stately Lutyens gardens for policy seminars, workshops & winter galas.',
      capacity: '100 – 700 Guests',
      budgetRange: '₹3.5L – ₹24L',
      season: 'Oct – Mar · Winter Circuit',
      presetEventType: 'Seminar',
      presetGuests: 280,
      presetBudget: 600000,
      presetTitle: 'New Delhi Leadership & Policy Forum',
    },
    {
      id: 'ind-hyderabad',
      city: 'Hyderabad',
      locality: 'HITEC City & Falaknuma',
      name: 'HICC & Deccan Heritage Circuit',
      image: 'assets/images/vendor-auditorium.jpg',
      desc: 'High-capacity international tech convention arenas alongside opulent Nizam palace courtyards for gala banquets.',
      capacity: '150 – 1,500 Guests',
      budgetRange: '₹4L – ₹28L',
      season: 'Oct – Feb · Tech & Heritage',
      presetEventType: 'Conference',
      presetGuests: 500,
      presetBudget: 950000,
      presetTitle: 'Hyderabad Tech & Deccan Conclave',
    },
    {
      id: 'ind-kochi',
      city: 'Kochi',
      locality: 'Bolgatty Island, Kochi, Kerala',
      name: 'Grand Hyatt Bolgatty Waterfront',
      image: 'assets/images/vendor-garden.jpg',
      desc: 'Panoramic Vembanad Lake waterfront lawns and marina promenade for serene destination conferences and coastal receptions.',
      capacity: '120 – 800 Guests',
      budgetRange: '₹5.5L – ₹22L',
      season: 'Oct – Mar · Backwaters',
      presetEventType: 'Corporate Gala',
      presetGuests: 260,
      presetBudget: 1100000,
      presetTitle: 'Kochi Backwater Executive Summit',
    },
    {
      id: 'ind-rishikesh',
      city: 'Rishikesh',
      locality: 'Byasi, Rishikesh, Uttarakhand',
      name: 'Taj Rishikesh Himalayan Retreat',
      image: 'assets/images/split-feature.jpg',
      desc: 'Terraced river-stone decks overlooking the Ganga valley—tailored for mindful executive offsites and intimate celebrations.',
      capacity: '60 – 220 Guests',
      budgetRange: '₹6.5L – ₹20L',
      season: 'Sep – Nov & Feb – Apr',
      presetEventType: 'Workshop',
      presetGuests: 110,
      presetBudget: 900000,
      presetTitle: 'Himalayan Riverside Strategy Offsite',
    },
  ];

  const VENDORS = [
    // ---------- VENUES: BENGALURU ----------
    {
      id: 'v-blr-palace',
      name: 'Palace Grounds — Tripura Vasini',
      category: 'venue',
      city: 'Bengaluru',
      locality: 'Sadashivanagar, Bengaluru',
      image: 'assets/images/cat-venues.jpg',
      pricingType: 'flat',
      basePrice: 280000,
      capacityMax: 1500,
      rating: 4.9,
      reviews: 214,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '14 days',
      eventTypes: ['College Fest', 'Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['1,500 Capacity', 'Heritage Lawn', 'Central Bengaluru'],
      highlight: 'Sadashivanagar heritage pavilion & open lawns',
    },
    {
      id: 'v-blr-nimhans',
      name: 'NIMHANS Convention Centre',
      category: 'venue',
      city: 'Bengaluru',
      locality: 'Dairy Circle, Bengaluru',
      image: 'assets/images/vendor-auditorium.jpg',
      pricingType: 'flat',
      basePrice: 110000,
      capacityMax: 900,
      rating: 4.8,
      reviews: 168,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '10 days',
      eventTypes: ['College Fest', 'Conference', 'Seminar', 'Workshop'],
      tags: ['900 Seats', 'Pro AV & Acoustics', 'Breakout Halls'],
      highlight: 'Full-day auditorium + 2 seminar rooms in South-Central Bengaluru',
    },
    {
      id: 'v-blr-orchid',
      name: 'Royal Orchid Resort & Convention',
      category: 'venue',
      city: 'Bengaluru',
      locality: 'Yelahanka, North Bengaluru',
      image: 'assets/images/vendor-studio.jpg',
      pricingType: 'flat',
      basePrice: 85000,
      capacityMax: 500,
      rating: 4.7,
      reviews: 132,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '7 days',
      eventTypes: ['College Fest', 'Workshop', 'Birthday Party', 'Seminar'],
      tags: ['Near REVA / Hebbal', '500 Guests', 'Lawn + Banquet'],
      highlight: 'Yelahanka garden lawn & indoor hall ideal for campus fests',
    },
    {
      id: 'v-blr-taj',
      name: 'Taj West End — Heritage Lawns',
      category: 'venue',
      city: 'Bengaluru',
      locality: 'Race Course Road, Bengaluru',
      image: 'assets/images/vendor-garden.jpg',
      pricingType: 'flat',
      basePrice: 450000,
      capacityMax: 450,
      rating: 4.9,
      reviews: 189,
      availability: 'limited',
      availLabel: 'Limited Slots',
      leadTime: '21 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['20-Acre Garden', '5-Star Hospitality', 'Valet Included'],
      highlight: 'Iconic colonial lawns & ballroom on Race Course Road',
    },
    // ---------- VENUES: PAN-INDIA ----------
    {
      id: 'v-udaipur-chunda',
      name: 'Chunda Palace Heritage Courtyard',
      category: 'venue',
      city: 'Udaipur',
      locality: 'Haridasji Ki Magri, Udaipur',
      image: 'assets/images/cat-decor.jpg',
      pricingType: 'flat',
      basePrice: 420000,
      capacityMax: 400,
      rating: 4.9,
      reviews: 146,
      availability: 'limited',
      availLabel: 'Limited Slots',
      leadTime: '25 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['Lake Pichola View', 'Mewari Architecture', 'Rooftop Terrace'],
      highlight: 'Royal courtyard & terrace overlooking City Palace, Udaipur',
    },
    {
      id: 'v-jaipur-fairmont',
      name: 'Fairmont Jaipur Royal Courtyard',
      category: 'venue',
      city: 'Jaipur',
      locality: 'Kukas, Jaipur, Rajasthan',
      image: 'assets/images/dest-jaipur.jpg',
      pricingType: 'flat',
      basePrice: 480000,
      capacityMax: 650,
      rating: 4.9,
      reviews: 174,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '21 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Conference'],
      tags: ['650 Guests', 'Aravalli Backdrop', 'Grand Ballroom'],
      highlight: 'Mughal-Rajput heritage palace courtyard in Kukas, Jaipur',
    },
    {
      id: 'v-goa-alila',
      name: 'Alila Diwa Coastal Lawns',
      category: 'venue',
      city: 'Goa',
      locality: 'Majorda, South Goa',
      image: 'assets/images/dest-goa.jpg',
      pricingType: 'flat',
      basePrice: 360000,
      capacityMax: 380,
      rating: 4.8,
      reviews: 151,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '18 days',
      eventTypes: ['Wedding Gala', 'Birthday Party', 'Corporate Gala', 'Workshop'],
      tags: ['South Goa', 'Twilight Lawn', 'Beach Access'],
      highlight: 'Palm-fringed sunset lawn & indoor ballroom near Majorda Beach',
    },
    {
      id: 'v-mumbai-jio',
      name: 'Jio World Studio & Pavilion',
      category: 'venue',
      city: 'Mumbai',
      locality: 'Bandra-Kurla Complex, Mumbai',
      image: 'assets/images/dest-mumbai.jpg',
      pricingType: 'flat',
      basePrice: 390000,
      capacityMax: 1200,
      rating: 4.9,
      reviews: 198,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '15 days',
      eventTypes: ['Conference', 'Corporate Gala', 'Seminar', 'College Fest'],
      tags: ['BKC Mumbai', '1,200 Capacity', '5G & Broadcast AV'],
      highlight: 'World-class BKC convention hall for summits & award nights',
    },
    {
      id: 'v-delhi-ihc',
      name: 'India Habitat Centre — Stein Hall',
      category: 'venue',
      city: 'Delhi NCR',
      locality: 'Lodhi Road, New Delhi',
      image: 'assets/images/cat-venues.jpg',
      pricingType: 'flat',
      basePrice: 95000,
      capacityMax: 450,
      rating: 4.8,
      reviews: 162,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '12 days',
      eventTypes: ['Conference', 'Seminar', 'Workshop', 'College Fest'],
      tags: ['Lodhi Road', '450 Seats', 'Courtyard Dining'],
      highlight: 'Renowned New Delhi cultural & seminar hub on Lodhi Road',
    },
    {
      id: 'v-hyd-hicc',
      name: 'HICC — Hitex Convention Hall',
      category: 'venue',
      city: 'Hyderabad',
      locality: 'HITEC City, Madhapur, Hyderabad',
      image: 'assets/images/vendor-auditorium.jpg',
      pricingType: 'flat',
      basePrice: 240000,
      capacityMax: 1500,
      rating: 4.8,
      reviews: 141,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '14 days',
      eventTypes: ['Conference', 'College Fest', 'Seminar', 'Corporate Gala'],
      tags: ['HITEC City', '1,500 Delegates', 'Metro Connected'],
      highlight: 'Premier South Indian convention center in Madhapur, Hyderabad',
    },
    {
      id: 'v-kochi-hyatt',
      name: 'Grand Hyatt Bolgatty Waterfront',
      category: 'venue',
      city: 'Kochi',
      locality: 'Bolgatty Island, Kochi',
      image: 'assets/images/vendor-garden.jpg',
      pricingType: 'flat',
      basePrice: 290000,
      capacityMax: 800,
      rating: 4.9,
      reviews: 127,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '14 days',
      eventTypes: ['Corporate Gala', 'Conference', 'Wedding Gala'],
      tags: ['Lakefront Lawn', '800 Guests', 'Helipad & Marina'],
      highlight: 'Vembanad Lake island convention & waterfront lawn in Kochi',
    },
    {
      id: 'v-rishikesh-taj',
      name: 'Taj Rishikesh Himalayan Deck',
      category: 'venue',
      city: 'Rishikesh',
      locality: 'Byasi, Rishikesh, Uttarakhand',
      image: 'assets/images/split-feature.jpg',
      pricingType: 'flat',
      basePrice: 310000,
      capacityMax: 220,
      rating: 4.9,
      reviews: 94,
      availability: 'limited',
      availLabel: 'Limited Slots',
      leadTime: '20 days',
      eventTypes: ['Workshop', 'Corporate Gala', 'Wedding Gala', 'Birthday Party'],
      tags: ['Ganga Valley View', '220 Guests', 'Wellness Offsite'],
      highlight: 'Riverside terraced lawn nestled in the Garhwal Himalayas',
    },

    // ---------- CATERING ----------
    {
      id: 'v-cat-dakshin',
      name: 'Dakshin Heritage & Filter Kaapi Co.',
      category: 'catering',
      city: 'Bengaluru',
      locality: 'Indiranagar, Bengaluru (Serves South India)',
      image: 'assets/images/vendor-feast.jpg',
      pricingType: 'perGuest',
      basePrice: 650,
      capacityMax: 1800,
      rating: 4.9,
      reviews: 248,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '5 days',
      eventTypes: ['College Fest', 'Conference', 'Seminar', 'Workshop', 'Birthday Party'],
      tags: ['₹650/Plate Veg', '₹820/Plate Non-Veg', 'Live Dosa & Chaat'],
      highlight: 'South Indian royal banana-leaf, North-South fusion & filter coffee bar',
    },
    {
      id: 'v-cat-royal-thali',
      name: 'Rajwada Saffron & Tandoor Kitchens',
      category: 'catering',
      city: 'Jaipur',
      locality: 'Jaipur, Udaipur & Delhi NCR',
      image: 'assets/images/cat-catering.jpg',
      pricingType: 'perGuest',
      basePrice: 1350,
      capacityMax: 1200,
      rating: 4.9,
      reviews: 192,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '7 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['₹1,350/Plate', 'Rajasthani & Mughlai', 'Live Jalebi & Chaat'],
      highlight: 'Silver-platter heritage spreads with brass chafing & live stations',
    },
    {
      id: 'v-cat-campus-feast',
      name: 'Utsav Express — Fest & Summit Meals',
      category: 'catering',
      city: 'Bengaluru',
      locality: 'Bengaluru, Hyderabad & Delhi NCR',
      image: 'assets/images/vendor-feast.jpg',
      pricingType: 'perGuest',
      basePrice: 480,
      capacityMax: 3000,
      rating: 4.7,
      reviews: 310,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '3 days',
      eventTypes: ['College Fest', 'Workshop', 'Seminar', 'Conference'],
      tags: ['₹480/Plate', 'High-Volume Buffet', 'FSSAI Certified'],
      highlight: 'Fast-service college fest & delegate lunch buffets up to 3,000 pax',
    },
    {
      id: 'v-cat-coastal',
      name: 'Malabar & Konkan Coastal Table',
      category: 'catering',
      city: 'Goa',
      locality: 'Goa, Mumbai & Kochi',
      image: 'assets/images/cat-catering.jpg',
      pricingType: 'perGuest',
      basePrice: 1180,
      capacityMax: 900,
      rating: 4.8,
      reviews: 157,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '6 days',
      eventTypes: ['Wedding Gala', 'Birthday Party', 'Corporate Gala'],
      tags: ['₹1,180/Plate', 'Coastal Grill', 'Artisanal Mocktails'],
      highlight: 'Goan, Malabari & Mediterranean live counters with botanical bar',
    },

    // ---------- DECOR ----------
    {
      id: 'v-dec-marigold',
      name: 'Varmala & Marigold Heritage Studio',
      category: 'decor',
      city: 'Udaipur',
      locality: 'Jaipur, Udaipur & Delhi NCR',
      image: 'assets/images/hero-event.jpg',
      pricingType: 'flat',
      basePrice: 125000,
      capacityMax: 1200,
      rating: 4.9,
      reviews: 164,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '10 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['Mogra & Marigold', 'Brass Diya Wall', 'Silk Draping'],
      highlight: 'Royal heritage floral arches, brass urlis & chandelier rigging',
    },
    {
      id: 'v-dec-kora',
      name: 'Kora & Canopy Stage Design',
      category: 'decor',
      city: 'Bengaluru',
      locality: 'Koramangala, Bengaluru (Pan-India)',
      image: 'assets/images/vendor-studio.jpg',
      pricingType: 'flat',
      basePrice: 68000,
      capacityMax: 1500,
      rating: 4.8,
      reviews: 138,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '6 days',
      eventTypes: ['College Fest', 'Conference', 'Seminar', 'Workshop', 'Birthday Party'],
      tags: ['Stage Branding', 'Velvet Lounges', 'Festoon Lighting'],
      highlight: 'Modern Bengaluru fest stages, photo installations & warm cane lighting',
    },
    {
      id: 'v-dec-coastal',
      name: 'Driftwood & Ivory Botanical Decor',
      category: 'decor',
      city: 'Goa',
      locality: 'Goa, Mumbai & Kochi',
      image: 'assets/images/split-feature.jpg',
      pricingType: 'flat',
      basePrice: 92000,
      capacityMax: 800,
      rating: 4.8,
      reviews: 119,
      availability: 'limited',
      availLabel: 'Limited Slots',
      leadTime: '9 days',
      eventTypes: ['Wedding Gala', 'Birthday Party', 'Corporate Gala'],
      tags: ['Tropical Florals', 'Fairy Canopy', 'Candle Tablescapes'],
      highlight: 'Breezy coastal ivory florals, glass hurricanes & twilight pergolas',
    },

    // ---------- PHOTOGRAPHY ----------
    {
      id: 'v-pho-katha',
      name: 'Katha Frames & Cinema Collective',
      category: 'photography',
      city: 'Bengaluru',
      locality: 'Indiranagar, Bengaluru (Travels Pan-India)',
      image: 'assets/images/cat-photography.jpg',
      pricingType: 'flat',
      basePrice: 38000,
      capacityMax: 1500,
      rating: 4.9,
      reviews: 211,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '4 days',
      eventTypes: ['College Fest', 'Wedding Gala', 'Birthday Party', 'Corporate Gala'],
      tags: ['2 Photographers + Drone', 'Same-Day Reels', '4K Aftermovie'],
      highlight: 'Editorial candid coverage + rapid Instagram reels for Indian events',
    },
    {
      id: 'v-pho-udaipur',
      name: 'Rangmahal Destination Films',
      category: 'photography',
      city: 'Udaipur',
      locality: 'Udaipur, Jaipur, Goa & Mumbai',
      image: 'assets/images/split-feature.jpg',
      pricingType: 'flat',
      basePrice: 85000,
      capacityMax: 1200,
      rating: 4.9,
      reviews: 147,
      availability: 'limited',
      availLabel: 'Limited Slots',
      leadTime: '10 days',
      eventTypes: ['Wedding Gala', 'Corporate Gala', 'Birthday Party'],
      tags: ['3-Cam Cinema Crew', 'Aerial Drone', 'Fine-Art Album'],
      highlight: 'Luxury destination film crew covering palaces & coastal lawns',
    },
    {
      id: 'v-pho-summit',
      name: 'Drishti Summit & Campus Media',
      category: 'photography',
      city: 'Delhi NCR',
      locality: 'Delhi NCR, Bengaluru, Mumbai & Hyderabad',
      image: 'assets/images/vendor-auditorium.jpg',
      pricingType: 'flat',
      basePrice: 24000,
      capacityMax: 2000,
      rating: 4.7,
      reviews: 175,
      availability: 'available',
      availLabel: 'Available',
      leadTime: '2 days',
      eventTypes: ['Conference', 'Seminar', 'Workshop', 'College Fest'],
      tags: ['Keynote Stills', '24-Hr Press Kit', 'Speaker Portraits'],
      highlight: 'Fast-turnaround conference, seminar & hackathon documentation',
    },
  ];

  function defaultDatePlusDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  }

  function buildStarterTasks(eventType, city) {
    return [
      { id: 't1', title: `Confirm ${city} venue layout, stage AV & power backup`, category: 'Venue', done: true },
      { id: 't2', title: `Finalize veg / Jain / non-veg plate split for ${eventType}`, category: 'Catering', done: false },
      { id: 't3', title: 'Approve floral & stage moodboard + vendor load-in pass', category: 'Decor', done: false },
      { id: 't4', title: 'Share VIP guest & keynote shot list with media crew', category: 'Media', done: false },
      { id: 't5', title: 'Coordinate parking, registration desk & GST invoice checklist', category: 'Logistics', done: false },
    ];
  }

  function buildStarterSchedule(eventType) {
    return [
      { id: 's1', time: '08:30 AM', title: 'Vendor load-in, floral setup & sound check', owner: 'Ops & Decor' },
      { id: 's2', time: '10:30 AM', title: `Guest welcome, badge desk & ${eventType} opening`, owner: 'Hospitality Desk' },
      { id: 's3', time: '01:15 PM', title: 'Curated Indian luncheon & live food counters', owner: 'Catering Lead' },
      { id: 's4', time: '06:00 PM', title: 'Twilight cultural showcase, spotlight awards & gala dinner', owner: 'Program Director' },
    ];
  }

  const DEFAULT_EVENT_ID = 'evt-reva-fest';
  const DEFAULT_EVENT_OBJ = {
    name: 'REVA Bengaluru Tech & Cultural Fest',
    type: 'College Fest',
    location: 'Bengaluru',
    date: defaultDatePlusDays(28),
    guests: 250,
    budget: 450000,
  };

  const DEFAULT_STATE = {
    currency: 'INR',
    user: null,
    destRegion: 'all',
    activeEventId: DEFAULT_EVENT_ID,
    event: { ...DEFAULT_EVENT_OBJ },
    activeCategory: 'all',
    destinationFilter: 'all',
    searchQuery: '',
    sortBy: 'match',
    compareIds: ['v-blr-orchid', 'v-blr-nimhans'],
    bookedIds: ['v-blr-orchid', 'v-cat-dakshin'],
    advancePaidIds: ['v-blr-orchid'],
    paymentRefs: { 'v-blr-orchid': 'PLNV-UPI-88412' },
    paymentDetails: {
      'v-blr-orchid': {
        amountInr: 25075,
        tierLabel: '25% Advance Deposit',
        ref: 'pay_PLNV_88412',
        method: 'UPI',
        payerEmail: '',
        emailStatus: 'Receipt ready',
      },
    },
    gmailConfig: {
      defaultEmail: 'ankitvijay978@gmail.com',
      serviceId: '',
      templateId: '',
      publicKey: '',
    },
    tasks: buildStarterTasks('College Fest', 'Bengaluru'),
    schedule: buildStarterSchedule('College Fest'),
    customVendors: [],
    savedEvents: [
      {
        id: DEFAULT_EVENT_ID,
        event: { ...DEFAULT_EVENT_OBJ },
        bookedIds: ['v-blr-orchid', 'v-cat-dakshin'],
        advancePaidIds: ['v-blr-orchid'],
        paymentRefs: { 'v-blr-orchid': 'PLNV-UPI-88412' },
        paymentDetails: {
          'v-blr-orchid': {
            amountInr: 25075,
            tierLabel: '25% Advance Deposit',
            ref: 'pay_PLNV_88412',
            method: 'UPI',
            payerEmail: '',
            emailStatus: 'Receipt ready',
          },
        },
        tasks: buildStarterTasks('College Fest', 'Bengaluru'),
        schedule: buildStarterSchedule('College Fest'),
      },
      {
        id: 'evt-goa-retreat',
        event: {
          name: 'South Goa Sunset Milestone Gala',
          type: 'Birthday Party',
          location: 'Goa',
          date: defaultDatePlusDays(55),
          guests: 180,
          budget: 1200000,
        },
        bookedIds: ['v-goa-alila', 'v-cat-coastal'],
        advancePaidIds: [],
        paymentRefs: {},
        paymentDetails: {},
        tasks: buildStarterTasks('Birthday Party', 'Goa'),
        schedule: buildStarterSchedule('Birthday Party'),
      },
    ],
  };

  function getAllVendors() {
    const custom = Array.isArray(state?.customVendors) ? state.customVendors : [];
    const seen = new Set();
    return [...custom, ...VENDORS].filter((v) => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  }

  function findVendor(id) {
    return getAllVendors().find((v) => v.id === id);
  }

  function syncActiveEventToSaved() {
    if (!Array.isArray(state.savedEvents)) state.savedEvents = [];
    const idx = state.savedEvents.findIndex((e) => e.id === state.activeEventId);
    const snapshot = {
      id: state.activeEventId,
      event: structuredClone(state.event),
      bookedIds: [...state.bookedIds],
      advancePaidIds: [...state.advancePaidIds],
      paymentRefs: { ...(state.paymentRefs || {}) },
      paymentDetails: structuredClone(state.paymentDetails || {}),
      tasks: structuredClone(state.tasks),
      schedule: structuredClone(state.schedule),
    };
    if (idx >= 0) {
      state.savedEvents[idx] = snapshot;
    } else {
      state.savedEvents.unshift(snapshot);
    }
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        event: { ...DEFAULT_STATE.event, ...(parsed.event || {}) },
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadLocalState();
  let serverAvailable = false;
  let syncTimer = null;
  let pendingConflict = null;
  let pendingUpiVendorId = null;
  let pendingAfterAuth = null;
  let pendingOtpContext = null;
  let selectedFeeTier = '25pct';
  let selectedPayMethod = 'UPI';
  let currentAuthMode = 'gmail-otp';

  function openAuthModal(mode = 'gmail-otp', afterAuth = null) {
    if (afterAuth) pendingAfterAuth = afterAuth;
    currentAuthMode = mode;
    const authModal = document.getElementById('authModal');
    const authForm = document.getElementById('authForm');
    const otpVerifyForm = document.getElementById('otpVerifyForm');
    const tabGmailOtp = document.getElementById('tabGmailOtp');
    const tabPhoneOtp = document.getElementById('tabPhoneOtp');
    const tabLogin = document.getElementById('tabLogin');
    const authNameField = document.getElementById('authNameField');
    const authPhoneField = document.getElementById('authPhoneField');
    const authPasswordField = document.getElementById('authPasswordField');
    const authNameInput = document.getElementById('authName');
    const authPhoneInput = document.getElementById('authPhone');
    const authPasswordInput = document.getElementById('authPassword');
    const step1Btn = document.getElementById('authStep1Btn');
    const authError = document.getElementById('authError');

    if (authForm) authForm.style.display = 'grid';
    if (otpVerifyForm) otpVerifyForm.style.display = 'none';

    const isLogin = mode === 'login';
    const isPhone = mode === 'phone-otp';
    tabGmailOtp?.classList.toggle('active', mode === 'gmail-otp');
    tabPhoneOtp?.classList.toggle('active', isPhone);
    tabLogin?.classList.toggle('active', isLogin);

    if (authNameField) authNameField.style.display = isLogin ? 'none' : 'flex';
    if (authNameInput) authNameInput.required = !isLogin;
    if (authPhoneField) authPhoneField.style.display = isPhone ? 'flex' : 'none';
    if (authPhoneInput) authPhoneInput.required = isPhone;
    if (authPasswordField) authPasswordField.style.display = isLogin ? 'flex' : 'none';
    if (authPasswordInput) authPasswordInput.required = isLogin;
    if (step1Btn) step1Btn.innerHTML = isLogin ? 'Sign In &rarr;' : 'Send 6-Digit OTP &rarr;';
    if (authError) authError.style.display = 'none';

    if (authModal) {
      authModal.classList.add('open');
      authModal.setAttribute('aria-hidden', 'false');
    }
  }

  function requireAuth(deferredAction) {
    if (state.user && state.user.email && state.user.is_verified !== false) {
      return true;
    }
    showToast('Complete one-time Gmail or Phone OTP verification first.');
    openAuthModal('gmail-otp', deferredAction || null);
    return false;
  }

  function workspaceKey() {
    return state.user?.email ? state.user.email.toLowerCase() : 'default';
  }

  function setSyncBadge(text, ok = true) {
    const badge = document.getElementById('syncStatusBadge');
    if (!badge) return;
    badge.textContent = text;
    badge.style.color = ok ? 'var(--success)' : 'var(--ink-muted)';
  }

  function saveState() {
    syncActiveEventToSaved();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (!serverAvailable) return;
    clearTimeout(syncTimer);
    setSyncBadge('Saving to SQLite...', true);
    syncTimer = setTimeout(async () => {
      try {
        const res = await fetch('/api/workspace', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: workspaceKey(), workspace: state }),
        });
        if (res.ok) {
          setSyncBadge('Synced to SQLite ✓', true);
        }
      } catch {
        setSyncBadge('Saved Locally', false);
      }
    }, 300);
  }

  async function initServerSync() {
    if (
      window.location.protocol === 'file:' ||
      window.location.hostname.endsWith('github.io')
    ) {
      setSyncBadge('Local Browser Storage', false);
      return;
    }
    try {
      const health = await fetch('/api/health');
      if (!health.ok) {
        setSyncBadge('Local Browser Storage', false);
        return;
      }
      serverAvailable = true;

      const [wsRes, vendRes] = await Promise.all([
        fetch(`/api/workspace?key=${encodeURIComponent(workspaceKey())}`),
        fetch('/api/vendors'),
      ]);

      let customFromDb = [];
      if (vendRes.ok) {
        const vendData = await vendRes.json();
        customFromDb = Array.isArray(vendData.vendors) ? vendData.vendors : [];
      }

      if (wsRes.ok && state.user) {
        const data = await wsRes.json();
        if (data.workspace) {
          state = {
            ...structuredClone(DEFAULT_STATE),
            ...data.workspace,
            user: state.user,
            event: { ...DEFAULT_STATE.event, ...(data.workspace.event || {}) },
          };
        }
      } else if (state.user) {
        saveState();
      }

      if (customFromDb.length > 0) {
        const merged = [...customFromDb, ...(state.customVendors || [])];
        const seen = new Set();
        state.customVendors = merged.filter((v) => {
          if (seen.has(v.id)) return false;
          seen.add(v.id);
          return true;
        });
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      renderAll();
      setSyncBadge('Synced to SQLite ✓', true);
    } catch {
      serverAvailable = false;
      setSyncBadge('Local Browser Storage', false);
    }
  }

  // ==================== Formatting & Pricing Helpers ====================

  function formatMoney(amountInr) {
    if (state.currency === 'USD') {
      const usd = Math.round(amountInr / 84);
      return '$' + usd.toLocaleString('en-US');
    }
    return '₹' + Math.round(amountInr).toLocaleString('en-IN');
  }

  function formatLakhs(amountInr) {
    if (state.currency === 'USD') return formatMoney(amountInr);
    if (amountInr >= 100000) {
      const lakhs = (amountInr / 100000).toFixed(amountInr % 100000 === 0 ? 0 : 2);
      return `${formatMoney(amountInr)} (${lakhs}L)`;
    }
    return formatMoney(amountInr);
  }

  function estimateVendorCost(vendor, guests = state.event.guests) {
    if (vendor.pricingType === 'perGuest') {
      return vendor.basePrice * Math.max(20, guests);
    }
    return vendor.basePrice;
  }

  function vendorServesCity(vendor, targetCity) {
    if (!targetCity || targetCity === 'all') return true;
    const t = targetCity.toLowerCase();
    if (vendor.city.toLowerCase() === t) return true;
    const loc = (vendor.locality || '').toLowerCase();
    return loc.includes(t) || loc.includes('pan-india') || (t === 'hyderabad' && loc.includes('south india'));
  }

  function computeMatchScore(vendor) {
    const { type, guests, budget, location } = state.event;
    let score = 56;

    if (vendor.eventTypes.includes(type)) score += 15;
    if (vendor.city.toLowerCase() === location.toLowerCase()) {
      score += 14;
    } else if (vendorServesCity(vendor, location)) {
      score += 9;
    } else {
      score -= 6;
    }

    if (vendor.capacityMax >= guests) {
      score += 6;
    } else {
      score -= 16;
    }

    const targetCatBudget = budget * (CATEGORY_WEIGHTS[vendor.category] || 0.25);
    const estCost = estimateVendorCost(vendor, guests);
    if (estCost <= targetCatBudget * 1.05) {
      score += 7;
    } else if (estCost <= targetCatBudget * 1.35) {
      score += 2;
    } else {
      score -= 8;
    }

    score += Math.round((vendor.rating - 4.5) * 6);
    if (vendor.availability === 'available') score += 2;

    return Math.max(54, Math.min(99, score));
  }

  // ==================== Toast & UI Feedback ====================

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
  }

  // ==================== Render: Bengaluru & Across India Sections ====================

  function renderDestinationCard(d) {
    return `
      <article class="dest-card">
        <div class="dest-card-media">
          <img src="${d.image}" alt="${d.name}" />
          <span class="dest-locality-pill">${d.locality}</span>
        </div>
        <div class="dest-card-body">
          <h4 class="dest-card-title">${d.name}</h4>
          <p class="dest-card-desc">${d.desc}</p>
          <div class="dest-meta-grid">
            <div>
              <div class="dest-meta-label">Capacity</div>
              <div class="dest-meta-val">${d.capacity}</div>
            </div>
            <div>
              <div class="dest-meta-label">Typical Budget</div>
              <div class="dest-meta-val">${d.budgetRange}</div>
            </div>
          </div>
          <div class="dest-card-foot">
            <span class="dest-season">${d.season}</span>
            <button
              type="button"
              class="btn btn-sm btn-emerald"
              data-plan-dest="${d.id}"
            >
              Plan Here &rarr;
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderDestinations() {
    const blrGrid = document.getElementById('bengaluruGrid');
    const indGrid = document.getElementById('indiaGrid');
    const groupBlr = document.getElementById('destGroupBengaluru');
    const groupInd = document.getElementById('destGroupIndia');

    if (blrGrid) blrGrid.innerHTML = BENGALURU_DESTINATIONS.map(renderDestinationCard).join('');
    if (indGrid) indGrid.innerHTML = INDIA_DESTINATIONS.map(renderDestinationCard).join('');

    if (groupBlr && groupInd) {
      groupBlr.style.display = state.destRegion === 'india' ? 'none' : 'block';
      groupInd.style.display = state.destRegion === 'bengaluru' ? 'none' : 'block';
      groupInd.style.marginTop = state.destRegion === 'india' ? '0' : '4rem';
    }

    document.querySelectorAll('#destRegionTabs .filter-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.region === state.destRegion);
    });
  }

  // ==================== Render: Event Form, Destination Brief & Budget ====================

  function renderDestinationBrief() {
    const brief = document.getElementById('destinationBrief');
    if (!brief) return;
    const city = state.event.location;
    const info = DESTINATION_PROFILES[city] || DESTINATION_PROFILES.Bengaluru;

    brief.innerHTML = `
      <div>
        <div class="destination-brief-title">${city} Event Profile</div>
        <div class="destination-brief-sub">${info.subtitle}</div>
      </div>
      <div class="destination-stats">
        <span class="destination-stat-pill">Typical Budget: ${info.budgetBand}</span>
        <span class="destination-stat-pill">Catering: ${info.avgPlate}</span>
        <span class="destination-stat-pill">${info.season}</span>
      </div>
    `;
  }

  function renderAllocationPreview() {
    const wrap = document.getElementById('aiAllocationPreview');
    const readout = document.getElementById('budgetReadout');
    if (!wrap || !readout) return;

    const b = state.event.budget;
    readout.textContent = formatLakhs(b);

    const splits = [
      ['Venue 36%', b * CATEGORY_WEIGHTS.venue],
      ['Catering 32%', b * CATEGORY_WEIGHTS.catering],
      ['Decor 17%', b * CATEGORY_WEIGHTS.decor],
      ['Photo 9%', b * CATEGORY_WEIGHTS.photography],
    ];

    wrap.innerHTML = splits
      .map(([label, amt]) => `<span class="ai-chip">${label}: ${formatMoney(amt)}</span>`)
      .join('');
  }

  function syncFormInputs() {
    document.getElementById('eventName').value = state.event.name;
    document.getElementById('eventLocation').value = state.event.location;
    document.getElementById('eventDate').value = state.event.date;
    document.getElementById('guestCount').value = state.event.guests;
    document.getElementById('budgetRange').value = state.event.budget;
    document.getElementById('destinationFilter').value = state.destinationFilter;

    document.querySelectorAll('#eventTypePills .type-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.type === state.event.type);
    });

    document.getElementById('currencyToggle').textContent =
      state.currency === 'INR' ? '₹ INR' : '$ USD';

    const authLabel = document.getElementById('authBtnLabel');
    const headerUserInfo = document.getElementById('headerUserInfo');
    if (state.user) {
      if (headerUserInfo) {
        headerUserInfo.textContent = `${state.user.name} · ${state.user.email}`;
        headerUserInfo.style.display = 'inline-block';
      }
      authLabel.textContent = 'Logout';
    } else {
      if (headerUserInfo) headerUserInfo.style.display = 'none';
      authLabel.textContent = 'Sign In / Sign Up';
    }

    renderDestinationBrief();
    renderAllocationPreview();
  }

  // ==================== Render: Vendor Recommendations ====================

  function renderVendors() {
    const grid = document.getElementById('vendorGrid');
    const subtitle = document.getElementById('recommendSubtitle');
    if (!grid) return;

    const filterCityLabel =
      state.destinationFilter === 'all' ? 'All India' : state.destinationFilter;
    subtitle.textContent = `Ranked for "${state.event.name}" in ${state.event.location} (${state.event.guests} guests, ${formatLakhs(state.event.budget)} budget) · Showing: ${filterCityLabel}.`;

    const query = state.searchQuery.trim().toLowerCase();

    let list = getAllVendors().map((v) => ({
      ...v,
      match: computeMatchScore(v),
      estCost: estimateVendorCost(v),
    })).filter((v) => {
      const catOk = state.activeCategory === 'all' || v.category === state.activeCategory;
      const cityOk =
        state.destinationFilter === 'all' || vendorServesCity(v, state.destinationFilter);
      const searchOk =
        !query ||
        v.name.toLowerCase().includes(query) ||
        v.city.toLowerCase().includes(query) ||
        v.locality.toLowerCase().includes(query) ||
        v.highlight.toLowerCase().includes(query) ||
        v.tags.some((t) => t.toLowerCase().includes(query));
      return catOk && cityOk && searchOk;
    });

    list.sort((a, b) => {
      if (state.sortBy === 'rating') return b.rating - a.rating;
      if (state.sortBy === 'price-asc') return a.estCost - b.estCost;
      if (state.sortBy === 'price-desc') return b.estCost - a.estCost;
      return b.match - a.match;
    });

    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--ivory-50); border: 1px solid var(--border-light);">
          <p class="display-title" style="font-size: 1.6rem;">No vendors matched this exact filter</p>
          <p style="color: var(--ink-muted); margin-top: 0.4rem;">Try switching the city filter to <strong>All India</strong> or clearing your search.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list
      .map((v) => {
        const isBooked = state.bookedIds.includes(v.id);
        const isCompared = state.compareIds.includes(v.id);
        const gst = Math.round(v.estCost * GST_RATE);
        const unitText =
          v.pricingType === 'perGuest'
            ? `${formatMoney(v.basePrice)}/plate · +${formatMoney(gst)} GST`
            : `Package · +${formatMoney(gst)} (18% GST)`;

        return `
          <article class="vendor-card ${isBooked ? 'booked' : ''}">
            <div class="vendor-media" style="cursor: pointer" data-action="details" data-id="${v.id}">
              <img src="${v.image}" alt="${v.name}" />
              <span class="match-pill">${v.match}% AI Match</span>
              <span class="avail-pill ${v.availability}">${v.availLabel}</span>
            </div>
            <div class="vendor-body">
              <div class="vendor-meta-top">
                <span>${CATEGORY_LABELS[v.category]} &middot; ${v.city}</span>
                <span class="vendor-rating">★ ${v.rating} (${v.reviews})</span>
              </div>
              <h3 class="vendor-name" style="cursor: pointer" data-action="details" data-id="${v.id}">${v.name}</h3>
              <p class="vendor-location">${v.locality} &mdash; ${v.highlight}</p>
              <div class="vendor-tags">
                ${v.tags.map((tag) => `<span class="vendor-tag">${tag}</span>`).join('')}
              </div>
              <div class="vendor-price-row">
                <div>
                  <div class="vendor-price">${formatMoney(v.estCost)}</div>
                  <div class="vendor-unit">${unitText}</div>
                </div>
              </div>
              <div class="vendor-card-actions vendor-card-actions--three">
                <button
                  type="button"
                  class="btn btn-sm btn-outline-dark"
                  data-action="details"
                  data-id="${v.id}"
                  title="View GST, Inclusions & WhatsApp Brief"
                >
                  Details
                </button>
                <button
                  type="button"
                  class="btn btn-sm ${isCompared ? 'btn-gold' : 'btn-outline-dark'}"
                  data-action="compare"
                  data-id="${v.id}"
                >
                  ${isCompared ? 'Comparing ✓' : 'Compare'}
                </button>
                <button
                  type="button"
                  class="btn btn-sm ${isBooked ? 'btn-emerald' : 'btn-outline-dark'}"
                  data-action="book"
                  data-id="${v.id}"
                >
                  ${isBooked ? 'Booked ✓' : 'Book'}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // ==================== Render: Side-by-Side Comparison ====================

  function renderComparison() {
    const container = document.getElementById('compareContainer');
    if (!container) return;

    const items = state.compareIds
      .map((id) => findVendor(id))
      .filter(Boolean)
      .map((v) => ({
        ...v,
        match: computeMatchScore(v),
        estCost: estimateVendorCost(v),
      }));

    if (items.length === 0) {
      container.innerHTML = `
        <div class="compare-empty">
          <p class="display-title" style="font-size: 1.6rem; color: var(--gold-300);">No Vendors Selected for Comparison</p>
          <p style="margin-top: 0.4rem;">Click <strong>Compare</strong> on any vendor card above to inspect INR pricing, GST, ratings, and capacity side-by-side.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Attribute</th>
            ${items
              .map(
                (v) => `
              <th>
                ${v.name}
                <div style="margin-top: 0.35rem;">
                  <button type="button" class="btn btn-sm btn-outline-light" data-action="compare" data-id="${v.id}" style="padding: 0.25rem 0.55rem; font-size: 0.62rem;">Remove</button>
                </div>
              </th>
            `
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Category &amp; City</th>
            ${items.map((v) => `<td>${CATEGORY_LABELS[v.category]} &middot; ${v.city}</td>`).join('')}
          </tr>
          <tr>
            <th>Locality</th>
            ${items.map((v) => `<td>${v.locality}</td>`).join('')}
          </tr>
          <tr>
            <th>AI Event Fit</th>
            ${items.map((v) => `<td><strong style="color: var(--gold-300);">${v.match}% Match</strong></td>`).join('')}
          </tr>
          <tr>
            <th>Base Cost (+18% GST)</th>
            ${items
              .map((v) => {
                const withGst = Math.round(v.estCost * (1 + GST_RATE));
                return `<td><strong style="font-size: 1.05rem;">${formatMoney(v.estCost)}</strong><div style="font-size: 0.74rem; color: var(--ink-light-muted);">Incl. GST: ${formatMoney(withGst)}</div></td>`;
              })
              .join('')}
          </tr>
          <tr>
            <th>25% Booking Token</th>
            ${items.map((v) => `<td>${formatMoney(Math.round(v.estCost * (1 + GST_RATE) * ADVANCE_RATE))}</td>`).join('')}
          </tr>
          <tr>
            <th>Rating &amp; Availability</th>
            ${items.map((v) => `<td>★ ${v.rating} (${v.reviews}) &middot; ${v.availLabel}</td>`).join('')}
          </tr>
          <tr>
            <th>Max Capacity</th>
            ${items.map((v) => `<td>Up to ${v.capacityMax.toLocaleString('en-IN')} guests</td>`).join('')}
          </tr>
          <tr>
            <th>Action</th>
            ${items
              .map((v) => {
                const booked = state.bookedIds.includes(v.id);
                return `
                  <td>
                    <button type="button" class="btn btn-sm ${booked ? 'btn-gold' : 'btn-blush'}" data-action="book" data-id="${v.id}">
                      ${booked ? 'Booked ✓' : 'Confirm Booking'}
                    </button>
                  </td>
                `;
              })
              .join('')}
          </tr>
        </tbody>
      </table>
    `;
  }

  // ==================== Render: Unified Organizer Dashboard ====================

  function renderEventSwitcher() {
    const bar = document.getElementById('eventSwitcherBar');
    if (!bar) return;
    syncActiveEventToSaved();

    bar.innerHTML = `
      <span style="font-size: 0.7rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--emerald-900); margin-right: 0.25rem;">
        Saved Events:
      </span>
      ${state.savedEvents
        .map((ev) => {
          const active = ev.id === state.activeEventId;
          return `
            <span class="event-chip ${active ? 'active' : ''}" data-switch-event="${ev.id}">
              <span>${ev.event.name} (${ev.event.location})</span>
              ${
                state.savedEvents.length > 1
                  ? `<button type="button" class="event-chip-del" data-del-event="${ev.id}" title="Delete event">&times;</button>`
                  : ''
              }
            </span>
          `;
        })
        .join('')}
      <button type="button" class="btn btn-sm btn-outline-dark" id="newSavedEventBtn" style="margin-left: auto;">
        + Save as New Event
      </button>
    `;
  }

  function renderDashboard() {
    const gateEl = document.getElementById('dashboardAuthGate');
    const contentEl = document.getElementById('dashboardContent');
    if (gateEl && contentEl) {
      const authed = Boolean(state.user && state.user.email);
      gateEl.style.display = authed ? 'none' : 'block';
      contentEl.style.display = authed ? 'block' : 'none';
      if (!authed) return;
    }

    renderEventSwitcher();
    const bookedVendors = state.bookedIds
      .map((id) => findVendor(id))
      .filter(Boolean)
      .map((v) => {
        const estCost = estimateVendorCost(v);
        const gst = Math.round(estCost * GST_RATE);
        const totalWithGst = estCost + gst;
        const pDetail = state.paymentDetails && state.paymentDetails[v.id];
        const advancePaid = state.advancePaidIds.includes(v.id);
        const defaultAdvance = Math.round(totalWithGst * ADVANCE_RATE);
        const paidAmt = advancePaid ? (pDetail?.amountInr || defaultAdvance) : 0;
        const receiptRef = pDetail?.ref || (state.paymentRefs && state.paymentRefs[v.id]) || '';
        const tierLabel = pDetail?.tierLabel || '25% Advance';
        const payerEmail = pDetail?.payerEmail || '';
        return { ...v, estCost, gst, totalWithGst, advanceAmt: defaultAdvance, paidAmt, advancePaid, receiptRef, tierLabel, payerEmail };
      });

    const totalBase = bookedVendors.reduce((sum, v) => sum + v.estCost, 0);
    const totalWithGst = bookedVendors.reduce((sum, v) => sum + v.totalWithGst, 0);
    const totalAdvancePaid = bookedVendors.reduce((sum, v) => sum + v.paidAmt, 0);

    const totalBudget = state.event.budget;
    const remaining = totalBudget - totalBase;
    const pct = Math.min(100, Math.round((totalBase / Math.max(1, totalBudget)) * 100));

    document.getElementById('dashEventTitle').textContent = state.event.name;
    document.getElementById('dashEventMeta').textContent =
      `${state.event.type} in ${state.event.location}, India · ${state.event.guests} Guests · Target Budget ${formatLakhs(totalBudget)}`;

    const printMeta = document.getElementById('printProposalMeta');
    if (printMeta) {
      printMeta.innerHTML = `
        <strong>${state.event.name}</strong><br />
        ${state.event.type} &middot; ${state.event.location}, India &middot; ${state.event.date}<br />
        ${state.event.guests} Guests &middot; Organiser: ${state.user ? state.user.name : 'REVA Event Team'}
      `;
    }

    document.getElementById('kpiSpent').textContent = formatMoney(totalBase);
    document.getElementById('kpiRemaining').textContent =
      remaining >= 0
        ? `${formatMoney(remaining)} left (${pct}% used) · Incl. GST: ${formatMoney(totalWithGst)}`
        : `${formatMoney(Math.abs(remaining))} over budget! · Incl. GST: ${formatMoney(totalWithGst)}`;

    const bar = document.getElementById('kpiBudgetBar');
    bar.style.width = `${pct}%`;
    bar.classList.toggle('over', remaining < 0);

    document.getElementById('kpiBookings').textContent = bookedVendors.length;
    document.getElementById('kpiBookingsSub').textContent =
      bookedVendors.length > 0
        ? `Advance Paid: ${formatMoney(totalAdvancePaid)} · Balance: ${formatMoney(totalWithGst - totalAdvancePaid)}`
        : 'Select services above to book';

    const doneCount = state.tasks.filter((t) => t.done).length;
    const totalTasks = state.tasks.length;
    const taskPct = totalTasks ? Math.round((doneCount / totalTasks) * 100) : 0;
    document.getElementById('kpiTasks').textContent = `${doneCount} / ${totalTasks}`;
    document.getElementById('kpiTasksSub').textContent = `${taskPct}% checklist progress`;

    const eventDateObj = new Date(state.event.date + 'T00:00:00');
    const today = new Date();
    const diffDays = Math.max(0, Math.ceil((eventDateObj - today) / (1000 * 60 * 60 * 24)));
    document.getElementById('kpiCountdown').textContent = `${diffDays} Days`;
    document.getElementById('kpiGuestBadge').textContent =
      `${state.event.guests} Guests · ${state.event.location}`;

    const bookingList = document.getElementById('bookingList');
    if (bookedVendors.length === 0) {
      bookingList.innerHTML = `<p style="color: var(--ink-muted);">No vendor bookings confirmed yet. Browse Indian venues and vendors above to lock in your plan.</p>`;
    } else {
      bookingList.innerHTML = bookedVendors
        .map(
          (v) => `
          <div class="dash-row">
            <div class="dash-row-left">
              <img class="dash-thumb" src="${v.image}" alt="${v.name}" />
              <div>
                <div style="font-weight: 600; color: var(--emerald-950);">${v.name}</div>
                <div style="font-size: 0.78rem; color: var(--ink-muted);">
                  ${CATEGORY_LABELS[v.category]} &middot; ${v.locality} &middot; Incl. 18% GST: ${formatMoney(v.totalWithGst)}
                </div>
              </div>
            </div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.65rem;">
              <button
                type="button"
                class="advance-pill ${v.advancePaid ? 'paid' : ''}"
                data-action="toggle-advance"
                data-id="${v.id}"
              >
                ${
                  v.advancePaid
                    ? `Fee Paid (${formatMoney(v.paidAmt)})${v.receiptRef ? ' · ' + v.receiptRef : ''} ✓`
                    : `Pay Initial Fee`
                }
              </button>
              ${
                v.advancePaid
                  ? `<button type="button" class="btn btn-sm btn-outline-dark" data-action="gmail-receipt" data-id="${v.id}">Gmail Receipt</button>`
                  : ''
              }
              <button type="button" class="btn btn-sm btn-outline-dark" data-action="details" data-id="${v.id}">
                Brief
              </button>
              <strong style="font-family: var(--font-display); font-size: 1.25rem; color: var(--emerald-900);">${formatMoney(v.estCost)}</strong>
              <button type="button" class="btn btn-sm btn-outline-dark" data-action="book" data-id="${v.id}">Cancel</button>
            </div>
          </div>
        `
        )
        .join('');
    }

    const taskList = document.getElementById('taskList');
    taskList.innerHTML = state.tasks
      .map(
        (t) => `
        <div class="dash-row">
          <div class="dash-row-left">
            <input type="checkbox" class="task-check" data-task-toggle="${t.id}" ${t.done ? 'checked' : ''} />
            <span class="task-title ${t.done ? 'done' : ''}">${t.title}</span>
          </div>
          <div style="display: flex; align-items: center; gap: 0.7rem;">
            <span class="badge-cat">${t.category}</span>
            <button type="button" class="btn btn-sm btn-outline-dark" data-task-del="${t.id}" style="padding: 0.3rem 0.6rem;">&times;</button>
          </div>
        </div>
      `
      )
      .join('');

    const scheduleList = document.getElementById('scheduleList');
    scheduleList.innerHTML = state.schedule
      .map(
        (s) => `
        <div class="dash-row">
          <div class="dash-row-left">
            <span class="schedule-time">${s.time}</span>
            <div>
              <div style="font-weight: 600; color: var(--emerald-950);">${s.title}</div>
              <div style="font-size: 0.78rem; color: var(--ink-muted);">Lead: ${s.owner || 'Organizer Team'}</div>
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-dark" data-sched-del="${s.id}" style="padding: 0.3rem 0.6rem;">&times;</button>
        </div>
      `
      )
      .join('');

    const budgetGrid = document.getElementById('budgetBreakdownGrid');
    const categories = ['venue', 'catering', 'decor', 'photography'];
    budgetGrid.innerHTML = categories
      .map((cat) => {
        const allocated = totalBudget * CATEGORY_WEIGHTS[cat];
        const actual = bookedVendors
          .filter((v) => v.category === cat)
          .reduce((sum, v) => sum + v.estCost, 0);
        const catPct = Math.min(100, Math.round((actual / Math.max(1, allocated)) * 100));
        const over = actual > allocated;

        return `
          <div class="budget-cat-card">
            <div class="budget-cat-head">
              <span>${CATEGORY_LABELS[cat]} (${Math.round(CATEGORY_WEIGHTS[cat] * 100)}% Target)</span>
              <span>${formatMoney(actual)} / ${formatMoney(allocated)}</span>
            </div>
            <div class="budget-meter">
              <div class="budget-meter-fill ${over ? 'over' : ''}" style="width: ${catPct}%"></div>
            </div>
            <p style="font-size: 0.76rem; color: var(--ink-muted); margin-top: 0.45rem;">
              ${over ? 'Exceeds suggested category allocation — compare options above.' : 'Within intelligent Indian budget allocation.'}
            </p>
          </div>
        `;
      })
      .join('');
  }

  // ==================== Modals: Vendor Details & Conflict Guard ====================

  function openVendorModal(id) {
    const v = findVendor(id);
    if (!v) return;
    const modal = document.getElementById('vendorModal');
    const body = document.getElementById('vendorModalBody');

    const estCost = estimateVendorCost(v);
    const gst = Math.round(estCost * GST_RATE);
    const total = estCost + gst;
    const advance = Math.round(total * ADVANCE_RATE);
    const balance = total - advance;
    const match = computeMatchScore(v);
    const isBooked = state.bookedIds.includes(v.id);
    const inclusions = CATEGORY_INCLUSIONS[v.category] || [];

    body.innerHTML = `
      <div class="vendor-modal-grid">
        <div>
          <img class="vendor-modal-img" src="${v.image}" alt="${v.name}" />
          <div style="margin-top: 0.85rem; display: flex; flex-wrap: wrap; gap: 0.4rem;">
            ${v.tags.map((t) => `<span class="vendor-tag">${t}</span>`).join('')}
          </div>
        </div>
        <div>
          <p class="eyebrow eyebrow--dark">${CATEGORY_LABELS[v.category]} &middot; ${v.city} &middot; ${match}% AI Match</p>
          <h3 class="display-title" style="font-size: 1.85rem; color: var(--emerald-950); margin-top: 0.25rem; line-height: 1.1;">
            ${v.name}
          </h3>
          <p style="font-size: 0.84rem; color: var(--ink-muted); margin-top: 0.35rem;">
            ${v.locality} &middot; ★ ${v.rating} (${v.reviews} reviews) &middot; Lead time ${v.leadTime}
          </p>
          <p style="font-size: 0.86rem; color: var(--ink-dark); margin-top: 0.6rem;">
            ${v.highlight}
          </p>

          <div class="gst-box">
            <div class="gst-row">
              <span>Base Estimate (${v.pricingType === 'perGuest' ? `${state.event.guests} guests` : 'Full event'})</span>
              <strong>${formatMoney(estCost)}</strong>
            </div>
            <div class="gst-row">
              <span>Estimated GST (18%)</span>
              <span>${formatMoney(gst)}</span>
            </div>
            <div class="gst-row total">
              <span>Total Payable (Incl. GST)</span>
              <span>${formatMoney(total)}</span>
            </div>
            <div class="gst-row" style="margin-top: 0.35rem; font-size: 0.78rem;">
              <span>25% Token Advance to Lock Date</span>
              <strong style="color: var(--emerald-900);">${formatMoney(advance)} (Bal: ${formatMoney(balance)})</strong>
            </div>
          </div>

          <ul class="inclusions-list">
            ${inclusions.map((inc) => `<li>${inc}</li>`).join('')}
          </ul>

          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
            <button type="button" class="btn btn-sm ${isBooked ? 'btn-gold' : 'btn-emerald'}" data-action="book" data-id="${v.id}">
              ${isBooked ? 'Booked ✓ (Click to Cancel)' : 'Confirm Booking'}
            </button>
            <button type="button" class="btn btn-sm btn-outline-dark" data-action="whatsapp" data-id="${v.id}">
              Copy WhatsApp Inquiry
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
  }

  function computeFeeDetails(totalWithGst, tier) {
    if (tier === 'lock5k') {
      return { amount: Math.min(totalWithGst, 5000), label: '₹5,000 Slot Lock Fee' };
    }
    if (tier === '10pct') {
      return { amount: Math.round(totalWithGst * 0.1), label: '10% Initial Booking Fee' };
    }
    return { amount: Math.round(totalWithGst * ADVANCE_RATE), label: '25% Advance Deposit' };
  }

  function buildBookingConfirmationEmail(vendor, pInfo) {
    const estCost = estimateVendorCost(vendor);
    const totalWithGst = Math.round(estCost * (1 + GST_RATE));
    const balance = Math.max(0, totalWithGst - pInfo.amountInr);
    const subject = `PLANOVA Booking Confirmed: ${vendor.name} (${state.event.name})`;
    const body = [
      `Namaste ${state.user ? state.user.name : 'Organiser'},`,
      ``,
      `Your booking and initial fee on PLANOVA are confirmed!`,
      ``,
      `BOOKING SUMMARY`,
      `• Vendor: ${vendor.name} (${CATEGORY_LABELS[vendor.category]})`,
      `• Location: ${vendor.locality}`,
      `• Event: ${state.event.name} (${state.event.type})`,
      `• Event City & Date: ${state.event.location}, India · ${state.event.date}`,
      `• Guest Count: ${state.event.guests}`,
      ``,
      `PAYMENT RECEIPT`,
      `• Payment ID: ${pInfo.ref}`,
      `• Fee Tier: ${pInfo.tierLabel}`,
      `• Initial Fee Paid: ${formatMoney(pInfo.amountInr)} via ${pInfo.method}`,
      `• Total Package (Incl. 18% GST): ${formatMoney(totalWithGst)}`,
      `• Remaining Balance: ${formatMoney(balance)}`,
      ``,
      `Warm regards,`,
      `PLANOVA — Plan Smarter. Celebrate Better.`,
    ].join('\n');

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      pInfo.payerEmail || ''
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    return { subject, body, gmailUrl };
  }

  async function dispatchAutomaticGmail({
    recipientEmail,
    subject,
    body,
    vendorName,
    eventName,
    amountPaid,
    paymentId,
  }) {
    if (!recipientEmail) {
      return {
        ok: false,
        text: 'No Gmail address entered — click "Open Confirmation in Gmail" below.',
      };
    }

    // 1. Custom EmailJS override if user configured keys
    if (
      state.gmailConfig?.serviceId &&
      state.gmailConfig?.templateId &&
      state.gmailConfig?.publicKey
    ) {
      try {
        const ejsRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: state.gmailConfig.serviceId,
            template_id: state.gmailConfig.templateId,
            user_id: state.gmailConfig.publicKey,
            template_params: {
              to_email: recipientEmail,
              subject,
              message: body,
              vendor_name: vendorName,
              event_name: eventName,
              amount_paid: amountPaid,
              payment_id: paymentId,
            },
          }),
        });
        if (ejsRes.ok) {
          return {
            ok: true,
            text: `Sent automatically to ${recipientEmail} via EmailJS ✓`,
          };
        }
      } catch {
        // Fall through to zero-config FormSubmit relay
      }
    }

    // 2. Zero-config automatic FormSubmit AJAX relay (works directly on GitHub Pages)
    try {
      const fsRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: subject,
            _template: 'table',
            Platform: 'PLANOVA — Intelligent Event Planning',
            Event: eventName,
            Vendor: vendorName,
            Payment_Reference: paymentId,
            Initial_Fee_Paid: amountPaid,
            Organiser_Gmail: recipientEmail,
            Booking_Confirmation: body,
          }),
        }
      );
      const fsData = await fsRes.json().catch(() => ({}));
      if (fsRes.ok && (fsData.success === 'true' || fsData.success === true)) {
        return {
          ok: true,
          text: `Dispatched automatically to ${recipientEmail} ✓ (Check inbox — click Activate once if first email).`,
        };
      }
      if (fsData.message) {
        return {
          ok: false,
          text: `${fsData.message} — you can also click "Open Confirmation in Gmail" below.`,
        };
      }
    } catch {
      // Offline / blocked fallback
    }

    return {
      ok: false,
      text: 'Receipt prepared — click "Open Confirmation in Gmail" below to send immediately.',
    };
  }

  function updateGatewayFeePreview() {
    if (!pendingUpiVendorId) return;
    const v = findVendor(pendingUpiVendorId);
    if (!v) return;
    const total = Math.round(estimateVendorCost(v) * (1 + GST_RATE));
    const fee = computeFeeDetails(total, selectedFeeTier);
    const balance = Math.max(0, total - fee.amount);

    document.getElementById('tier10Amt').textContent = formatMoney(Math.round(total * 0.1));
    document.getElementById('tier25Amt').textContent = formatMoney(Math.round(total * 0.25));
    document.getElementById('payDueToday').textContent = formatMoney(fee.amount);
    document.getElementById('payBalanceAfter').textContent = formatMoney(balance);
    document.getElementById('upiAmountLine').textContent =
      `Total Incl. 18% GST: ${formatMoney(total)} · ${fee.label}`;

    document.querySelectorAll('#feeTierGrid .fee-tier-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.feeTier === selectedFeeTier);
    });
  }

  function showPaymentSuccessView(vendor, pInfo, deliveryText) {
    const estCost = estimateVendorCost(vendor);
    const total = Math.round(estCost * (1 + GST_RATE));
    const balance = Math.max(0, total - pInfo.amountInr);
    const emailData = buildBookingConfirmationEmail(vendor, pInfo);

    document.getElementById('payCheckoutView').style.display = 'none';
    document.getElementById('paySuccessView').style.display = 'block';
    document.getElementById('paySuccessSummary').textContent =
      `${vendor.name} is locked for ${state.event.name}.`;

    document.getElementById('payReceiptBox').innerHTML = `
      <div class="gst-row"><span>Payment Reference</span><strong>${pInfo.ref}</strong></div>
      <div class="gst-row"><span>Fee Tier</span><span>${pInfo.tierLabel} (${pInfo.method})</span></div>
      <div class="gst-row"><span>Initial Fee Paid</span><strong>${formatMoney(pInfo.amountInr)}</strong></div>
      <div class="gst-row total"><span>Balance Due Pre-Event</span><span>${formatMoney(balance)}</span></div>
    `;

    document.getElementById('gmailDeliveryStatus').innerHTML = `
      <strong>Gmail Notification (${pInfo.payerEmail || 'Organiser'}):</strong> ${deliveryText}
    `;
    document.getElementById('openGmailComposeBtn').href = emailData.gmailUrl;
  }

  function openUpiModal(id, showReceiptOnly = false) {
    if (!requireAuth(() => openUpiModal(id, showReceiptOnly))) return;
    const v = findVendor(id);
    if (!v) return;
    pendingUpiVendorId = id;

    const um = document.getElementById('upiModal');
    if (showReceiptOnly && state.paymentDetails && state.paymentDetails[id]) {
      const pInfo = state.paymentDetails[id];
      showPaymentSuccessView(v, pInfo, pInfo.emailStatus || 'Ready to open or resend in Gmail.');
      um.classList.add('open');
      um.setAttribute('aria-hidden', 'false');
      return;
    }

    document.getElementById('payCheckoutView').style.display = 'block';
    document.getElementById('paySuccessView').style.display = 'none';
    document.getElementById('upiVendorName').textContent = v.name;
    const payGmailInput = document.getElementById('payGmailInput');
    payGmailInput.value = state.user.email;
    payGmailInput.readOnly = true;

    updateGatewayFeePreview();
    um.classList.add('open');
    um.setAttribute('aria-hidden', 'false');
  }

  function handleBookingToggle(id) {
    if (!requireAuth(() => handleBookingToggle(id))) return;
    const vendor = findVendor(id);
    if (!vendor) return;

    if (state.bookedIds.includes(id)) {
      state.bookedIds = state.bookedIds.filter((bid) => bid !== id);
      state.advancePaidIds = state.advancePaidIds.filter((aid) => aid !== id);
      if (state.paymentRefs) delete state.paymentRefs[id];
      if (state.paymentDetails) delete state.paymentDetails[id];
      saveState();
      renderVendors();
      renderComparison();
      renderDashboard();
      if (document.getElementById('vendorModal').classList.contains('open')) {
        openVendorModal(id);
      }
      showToast(`Cancelled booking for ${vendor.name}`);
      return;
    }

    // Smart Double-Booking Conflict Guard
    const existingSameCat = state.bookedIds
      .map((bid) => findVendor(bid))
      .find((v) => v && v.category === vendor.category);

    if (existingSameCat) {
      pendingConflict = { newVendor: vendor, existingVendor: existingSameCat };
      document.getElementById('conflictMessage').innerHTML =
        `You already have <strong>${existingSameCat.name}</strong> booked under <strong>${CATEGORY_LABELS[vendor.category]}</strong>. Would you like to replace it with <strong>${vendor.name}</strong> or keep both?`;
      const cm = document.getElementById('conflictModal');
      cm.classList.add('open');
      cm.setAttribute('aria-hidden', 'false');
      return;
    }

    state.bookedIds.push(id);
    saveState();
    renderVendors();
    renderComparison();
    renderDashboard();
    if (document.getElementById('vendorModal').classList.contains('open')) {
      closeModal('vendorModal');
    }
    showToast(`Booked ${vendor.name} — pay initial booking fee to lock date`);
    openUpiModal(id);
  }

  function copyWhatsAppBrief(id) {
    const v = findVendor(id);
    if (!v) return;
    const estCost = estimateVendorCost(v);
    const brief = [
      `Namaste ${v.name} team,`,
      `We discovered you on PLANOVA and would like availability & a quote:`,
      `• Event: ${state.event.name} (${state.event.type})`,
      `• City: ${state.event.location}, India`,
      `• Date: ${state.event.date}`,
      `• Guests: ${state.event.guests}`,
      `• PLANOVA Est. Reference: ${formatMoney(estCost)} (+GST)`,
      `Please share package inclusions & tasting/visit slots.`,
    ].join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(brief).then(
        () => showToast(`Copied WhatsApp inquiry brief for ${v.name}`),
        () => showToast(`Brief ready for ${v.name}`)
      );
    } else {
      showToast(`WhatsApp brief prepared for ${v.name}`);
    }
  }

  function renderAll() {
    renderDestinations();
    syncFormInputs();
    renderVendors();
    renderComparison();
    renderDashboard();
  }

  // ==================== Event Handlers ====================

  function bindEvents() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });

    document.getElementById('currencyToggle').addEventListener('click', () => {
      state.currency = state.currency === 'INR' ? 'USD' : 'INR';
      saveState();
      renderAll();
      showToast(`Switched currency display to ${state.currency}`);
    });

    // Region filter tabs in #destinations
    document.getElementById('destRegionTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-region]');
      if (!btn) return;
      state.destRegion = btn.dataset.region;
      saveState();
      renderDestinations();
    });

    // Signature category card quick-jump
    document.querySelectorAll('[data-category-jump]').forEach((card) => {
      card.addEventListener('click', () => {
        const cat = card.dataset.categoryJump;
        state.activeCategory = cat;
        document.querySelectorAll('#categoryTabs .filter-tab').forEach((tab) => {
          tab.classList.toggle('active', tab.dataset.cat === cat);
        });
        saveState();
        renderVendors();
        document.getElementById('vendors').scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Plan Here click from Bengaluru & Across India cards
    document.addEventListener('click', (e) => {
      const destBtn = e.target.closest('[data-plan-dest]');
      if (!destBtn) return;
      const destId = destBtn.dataset.planDest;
      const dest = [...BENGALURU_DESTINATIONS, ...INDIA_DESTINATIONS].find(
        (d) => d.id === destId
      );
      if (!dest) return;

      state.event.location = dest.city;
      state.event.type = dest.presetEventType;
      state.event.guests = dest.presetGuests;
      state.event.budget = dest.presetBudget;
      state.event.name = dest.presetTitle;
      state.destinationFilter = dest.city;
      state.tasks = buildStarterTasks(dest.presetEventType, dest.city);

      saveState();
      syncFormInputs();
      renderVendors();
      renderComparison();
      renderDashboard();
      showToast(`Loaded ${dest.name} (${dest.city}) blueprint`);
      document.getElementById('planner').scrollIntoView({ behavior: 'smooth' });
    });

    // Event type pills
    document.getElementById('eventTypePills').addEventListener('click', (e) => {
      const btn = e.target.closest('.type-pill');
      if (!btn) return;
      state.event.type = btn.dataset.type;
      document.querySelectorAll('#eventTypePills .type-pill').forEach((p) => {
        p.classList.toggle('active', p === btn);
      });
      renderAllocationPreview();
    });

    document.getElementById('eventLocation').addEventListener('change', (e) => {
      state.event.location = e.target.value;
      renderDestinationBrief();
    });

    document.getElementById('budgetRange').addEventListener('input', (e) => {
      state.event.budget = Number(e.target.value);
      renderAllocationPreview();
    });

    document.getElementById('eventForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.event.name = document.getElementById('eventName').value.trim() || 'Untitled Event';
      state.event.location = document.getElementById('eventLocation').value || 'Bengaluru';
      state.event.date = document.getElementById('eventDate').value || defaultDatePlusDays(28);
      state.event.guests = Math.max(20, Number(document.getElementById('guestCount').value) || 200);
      state.event.budget = Number(document.getElementById('budgetRange').value);
      state.destinationFilter = state.event.location;

      saveState();
      syncFormInputs();
      renderVendors();
      renderComparison();
      renderDashboard();
      showToast(`Updated Indian recommendations for ${state.event.location}`);
      document.getElementById('vendors').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('categoryTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-tab');
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      document.querySelectorAll('#categoryTabs .filter-tab').forEach((t) => {
        t.classList.toggle('active', t === btn);
      });
      saveState();
      renderVendors();
    });

    document.getElementById('destinationFilter').addEventListener('change', (e) => {
      state.destinationFilter = e.target.value;
      saveState();
      renderVendors();
    });

    document.getElementById('vendorSearch').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderVendors();
    });

    document.getElementById('vendorSort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderVendors();
    });

    // Delegated Vendor / Booking / Details / WhatsApp / Advance actions
    document.addEventListener('click', (e) => {
      const actionBtn = e.target.closest('[data-action]');
      if (!actionBtn) return;

      const action = actionBtn.dataset.action;
      const id = actionBtn.dataset.id;
      const vendor = findVendor(id);
      if (!vendor) return;

      if (action === 'details') {
        openVendorModal(id);
      } else if (action === 'whatsapp') {
        copyWhatsAppBrief(id);
      } else if (action === 'gmail-receipt') {
        openUpiModal(id, true);
      } else if (action === 'toggle-advance') {
        if (state.advancePaidIds.includes(id)) {
          openUpiModal(id, true);
        } else {
          openUpiModal(id);
        }
      } else if (action === 'compare') {
        if (state.compareIds.includes(id)) {
          state.compareIds = state.compareIds.filter((cid) => cid !== id);
          showToast(`Removed ${vendor.name} from comparison`);
        } else {
          if (state.compareIds.length >= 4) {
            state.compareIds.shift();
          }
          state.compareIds.push(id);
          showToast(`Added ${vendor.name} to comparison`);
        }
        saveState();
        renderVendors();
        renderComparison();
      } else if (action === 'book') {
        handleBookingToggle(id);
      }
    });

    // Conflict Guard buttons
    document.getElementById('conflictReplaceBtn').addEventListener('click', () => {
      if (!pendingConflict) return;
      const { newVendor, existingVendor } = pendingConflict;
      state.bookedIds = state.bookedIds.filter((id) => id !== existingVendor.id);
      state.advancePaidIds = state.advancePaidIds.filter((id) => id !== existingVendor.id);
      if (state.paymentDetails) delete state.paymentDetails[existingVendor.id];
      state.bookedIds.push(newVendor.id);
      pendingConflict = null;
      closeModal('conflictModal');
      saveState();
      renderVendors();
      renderComparison();
      renderDashboard();
      if (document.getElementById('vendorModal').classList.contains('open')) {
        closeModal('vendorModal');
      }
      showToast(`Replaced ${existingVendor.name} with ${newVendor.name}`);
      openUpiModal(newVendor.id);
    });

    document.getElementById('conflictKeepBothBtn').addEventListener('click', () => {
      if (!pendingConflict) return;
      const { newVendor } = pendingConflict;
      state.bookedIds.push(newVendor.id);
      pendingConflict = null;
      closeModal('conflictModal');
      saveState();
      renderVendors();
      renderComparison();
      renderDashboard();
      if (document.getElementById('vendorModal').classList.contains('open')) {
        closeModal('vendorModal');
      }
      showToast(`Added ${newVendor.name} alongside existing booking`);
      openUpiModal(newVendor.id);
    });

    document.getElementById('conflictCancelBtn').addEventListener('click', () => {
      pendingConflict = null;
      closeModal('conflictModal');
    });

    document.getElementById('closeConflictModal').addEventListener('click', () => {
      pendingConflict = null;
      closeModal('conflictModal');
    });

    document.getElementById('closeVendorModal').addEventListener('click', () => {
      closeModal('vendorModal');
    });

    document.getElementById('vendorModal').addEventListener('click', (e) => {
      if (e.target.id === 'vendorModal') closeModal('vendorModal');
    });

    document.getElementById('conflictModal').addEventListener('click', (e) => {
      if (e.target.id === 'conflictModal') {
        pendingConflict = null;
        closeModal('conflictModal');
      }
    });

    // Dashboard tabs & Export / Reset
    document.getElementById('dashTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.dash-tab');
      if (!tab) return;
      const paneId = tab.dataset.pane;
      document.querySelectorAll('#dashTabs .dash-tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
      });
      document.querySelectorAll('.dash-pane').forEach((p) => {
        p.classList.toggle('active', p.id === paneId);
      });
    });

    document.getElementById('exportPlanBtn').addEventListener('click', () => {
      showToast('Opening print / Save as PDF preview...');
      window.print();
    });

    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      const currentUser = state.user;
      state = structuredClone(DEFAULT_STATE);
      state.user = currentUser;
      saveState();
      renderAll();
      showToast('Workspace reset to default Bengaluru Fest blueprint');
    });

    // Tasks add / toggle / delete
    document.getElementById('addTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('newTaskTitle');
      const catInput = document.getElementById('newTaskCat');
      const title = titleInput.value.trim();
      if (!title) return;
      state.tasks.unshift({
        id: 't-' + Date.now(),
        title,
        category: catInput.value,
        done: false,
      });
      titleInput.value = '';
      saveState();
      renderDashboard();
      showToast('Task added to checklist');
    });

    document.getElementById('taskList').addEventListener('change', (e) => {
      const toggleId = e.target.dataset.taskToggle;
      if (!toggleId) return;
      const task = state.tasks.find((t) => t.id === toggleId);
      if (task) {
        task.done = e.target.checked;
        saveState();
        renderDashboard();
      }
    });

    document.getElementById('taskList').addEventListener('click', (e) => {
      const delId = e.target.dataset.taskDel;
      if (!delId) return;
      state.tasks = state.tasks.filter((t) => t.id !== delId);
      saveState();
      renderDashboard();
    });

    // Schedule add / delete
    document.getElementById('addScheduleForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const time = document.getElementById('newSchedTime').value.trim();
      const title = document.getElementById('newSchedTitle').value.trim();
      const owner = document.getElementById('newSchedOwner').value.trim() || 'Organizer Team';
      if (!time || !title) return;
      state.schedule.push({
        id: 's-' + Date.now(),
        time,
        title,
        owner,
      });
      document.getElementById('newSchedTime').value = '';
      document.getElementById('newSchedTitle').value = '';
      document.getElementById('newSchedOwner').value = '';
      saveState();
      renderDashboard();
      showToast('Added time slot to Event Schedule');
    });

    document.getElementById('scheduleList').addEventListener('click', (e) => {
      const delId = e.target.dataset.schedDel;
      if (!delId) return;
      state.schedule = state.schedule.filter((s) => s.id !== delId);
      saveState();
      renderDashboard();
    });

    // One-Time Upfront OTP Verification & Auth Gate
    const authModal = document.getElementById('authModal');
    const authBtn = document.getElementById('authBtn');
    const closeAuth = document.getElementById('closeAuthModal');
    const tabGmailOtp = document.getElementById('tabGmailOtp');
    const tabPhoneOtp = document.getElementById('tabPhoneOtp');
    const tabLogin = document.getElementById('tabLogin');
    const authForm = document.getElementById('authForm');
    const otpVerifyForm = document.getElementById('otpVerifyForm');
    const authError = document.getElementById('authError');
    const otpError = document.getElementById('otpError');

    document.getElementById('gateCreateAccountBtn')?.addEventListener('click', () => {
      openAuthModal('gmail-otp');
    });
    document.getElementById('gateLoginBtn')?.addEventListener('click', () => {
      openAuthModal('login');
    });

    authBtn.addEventListener('click', () => {
      if (state.user) {
        state.user = null;
        pendingAfterAuth = null;
        pendingOtpContext = null;
        saveState();
        renderAll();
        showToast('Logged out of PLANOVA session');
        return;
      }
      openAuthModal('gmail-otp');
    });

    closeAuth.addEventListener('click', () => {
      pendingAfterAuth = null;
      closeModal('authModal');
    });

    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) {
        pendingAfterAuth = null;
        closeModal('authModal');
      }
    });

    tabGmailOtp.addEventListener('click', () => openAuthModal('gmail-otp'));
    tabPhoneOtp.addEventListener('click', () => openAuthModal('phone-otp'));
    tabLogin.addEventListener('click', () => openAuthModal('login'));

    document.getElementById('otpBackBtn').addEventListener('click', () => {
      otpVerifyForm.style.display = 'none';
      authForm.style.display = 'grid';
      otpError.style.display = 'none';
    });

    async function completeVerifiedAuth(userObj) {
      state.user = { ...userObj, is_verified: true };
      if (!state.gmailConfig) state.gmailConfig = {};
      state.gmailConfig.defaultEmail = state.user.email;

      if (serverAvailable) {
        try {
          const wsRes = await fetch(`/api/workspace?key=${encodeURIComponent(workspaceKey())}`);
          if (wsRes.ok) {
            const wsData = await wsRes.json();
            if (wsData.workspace) {
              state = {
                ...structuredClone(DEFAULT_STATE),
                ...wsData.workspace,
                user: state.user,
                event: { ...DEFAULT_STATE.event, ...(wsData.workspace.event || {}) },
              };
            }
          }
        } catch {
          // Keep local workspace
        }
      }

      saveState();
      renderAll();
      closeModal('authModal');
      showToast(`Verified ✓ Welcome, ${state.user.name} (${state.user.email})`);
      if (pendingAfterAuth) {
        const cb = pendingAfterAuth;
        pendingAfterAuth = null;
        cb();
      }
    }

    authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      authError.style.display = 'none';
      const email = document.getElementById('authEmail').value.trim().toLowerCase();
      const nameInput = document.getElementById('authName').value.trim();
      const phoneInput = document.getElementById('authPhone').value.trim();
      const password = document.getElementById('authPassword').value;

      if (!email.endsWith('@gmail.com')) {
        authError.textContent = 'Please enter a valid @gmail.com address.';
        authError.style.display = 'block';
        return;
      }

      // Password Sign In mode
      if (currentAuthMode === 'login') {
        if (password.length < 4) {
          authError.textContent = 'Password must be at least 4 characters.';
          authError.style.display = 'block';
          return;
        }
        if (serverAvailable) {
          try {
            const res = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (!res.ok) {
              authError.textContent = data.error || 'Invalid credentials.';
              authError.style.display = 'block';
              return;
            }
            await completeVerifiedAuth(data.user);
            return;
          } catch {
            // Fall through to local fallback
          }
        }
        const displayName = email.split('@')[0].replace(/[._]/g, ' ');
        await completeVerifiedAuth({
          name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
          email,
          phone: '',
        });
        return;
      }

      // Upfront Gmail OTP or Phone OTP mode
      if (!nameInput) {
        authError.textContent = 'Please enter your Full Name.';
        authError.style.display = 'block';
        return;
      }
      const channel = currentAuthMode === 'phone-otp' ? 'phone' : 'gmail';
      if (channel === 'phone') {
        const digits = phoneInput.replace(/\D/g, '');
        if (digits.length < 10) {
          authError.textContent = 'Please enter a valid 10-digit mobile number.';
          authError.style.display = 'block';
          return;
        }
      }

      const contactTarget = channel === 'phone' ? phoneInput : email;
      let devOtpCode = null;
      let smtpSent = false;

      if (serverAvailable) {
        try {
          const res = await fetch('/api/auth/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              channel,
              name: nameInput,
              email,
              phone: phoneInput,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            authError.textContent = data.error || 'Could not send OTP.';
            authError.style.display = 'block';
            return;
          }
          devOtpCode = data.dev_otp;
          smtpSent = Boolean(data.smtp_sent);
        } catch {
          devOtpCode = String(Math.floor(100000 + Math.random() * 899999));
        }
      } else {
        // Static GitHub Pages fallback: generate 6-digit OTP with 5-minute expiry
        devOtpCode = String(Math.floor(100000 + Math.random() * 899999));
        if (channel === 'gmail') {
          dispatchAutomaticGmail({
            recipientEmail: email,
            subject: `PLANOVA Verification OTP: ${devOtpCode}`,
            body: `Namaste ${nameInput},\n\nYour 6-digit PLANOVA verification code is ${devOtpCode} (valid for 5 minutes).`,
            vendorName: 'PLANOVA Verification',
            eventName: state.event.name,
            amountPaid: 'OTP Verification',
            paymentId: 'OTP',
          });
        }
      }

      pendingOtpContext = {
        channel,
        contact: contactTarget,
        name: nameInput,
        email,
        phone: phoneInput,
        code: devOtpCode,
        expiresAt: Date.now() + 300000,
      };

      authForm.style.display = 'none';
      otpVerifyForm.style.display = 'grid';
      otpError.style.display = 'none';
      document.getElementById('otpCodeInput').value = '';
      document.getElementById('otpSentHint').innerHTML = smtpSent
        ? `Sent 6-digit OTP to <strong>${email}</strong> via Gmail SMTP. Valid for 5 minutes.`
        : `6-digit OTP generated for <strong>${contactTarget}</strong> (${channel === 'phone' ? 'Phone OTP' : 'Gmail OTP'}) &middot; Expires in 5 minutes.`;

      const devBanner = document.getElementById('devOtpBanner');
      if (devOtpCode) {
        devBanner.style.display = 'block';
        devBanner.textContent = `Dev / Demo OTP Code: ${devOtpCode}`;
      } else {
        devBanner.style.display = 'none';
      }
      showToast(`6-digit OTP sent via ${channel === 'phone' ? 'Phone' : 'Gmail'}`);
    });

    otpVerifyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      otpError.style.display = 'none';
      const codeInput = document.getElementById('otpCodeInput').value.trim();
      if (!pendingOtpContext) return;

      if (serverAvailable) {
        try {
          const res = await fetch('/api/auth/verify-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contact: pendingOtpContext.contact,
              email: pendingOtpContext.email,
              otp: codeInput,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            otpError.textContent = data.error || 'Invalid OTP.';
            otpError.style.display = 'block';
            return;
          }
          pendingOtpContext = null;
          await completeVerifiedAuth(data.user);
          return;
        } catch {
          // Fall through to local OTP check
        }
      }

      if (Date.now() > pendingOtpContext.expiresAt) {
        otpError.textContent = 'OTP expired (5-minute limit). Please request a new code.';
        otpError.style.display = 'block';
        return;
      }
      if (codeInput !== pendingOtpContext.code) {
        otpError.textContent = 'Incorrect 6-digit OTP. Please try again.';
        otpError.style.display = 'block';
        return;
      }

      const verifiedUser = {
        name: pendingOtpContext.name,
        email: pendingOtpContext.email,
        phone: pendingOtpContext.phone,
      };
      pendingOtpContext = null;
      await completeVerifiedAuth(verifiedUser);
    });

    // Multi-Event Switcher bar
    document.getElementById('eventSwitcherBar').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-del-event]');
      if (delBtn) {
        const delId = delBtn.dataset.delEvent;
        if (state.savedEvents.length <= 1) return;
        state.savedEvents = state.savedEvents.filter((ev) => ev.id !== delId);
        if (state.activeEventId === delId) {
          const next = state.savedEvents[0];
          state.activeEventId = next.id;
          state.event = structuredClone(next.event);
          state.bookedIds = [...next.bookedIds];
          state.advancePaidIds = [...next.advancePaidIds];
          state.paymentRefs = { ...(next.paymentRefs || {}) };
          state.tasks = structuredClone(next.tasks);
          state.schedule = structuredClone(next.schedule);
        }
        saveState();
        renderAll();
        showToast('Removed saved event');
        return;
      }

      if (e.target.id === 'newSavedEventBtn') {
        const newId = 'evt-' + Date.now();
        const copyName = `${state.event.name} (Copy)`;
        state.activeEventId = newId;
        state.event = { ...structuredClone(state.event), name: copyName };
        saveState();
        renderAll();
        showToast(`Saved "${copyName}" as a new switchable event`);
        return;
      }

      const chip = e.target.closest('[data-switch-event]');
      if (!chip) return;
      const targetId = chip.dataset.switchEvent;
      if (targetId === state.activeEventId) return;
      syncActiveEventToSaved();
      const target = state.savedEvents.find((ev) => ev.id === targetId);
      if (!target) return;
      state.activeEventId = target.id;
      state.event = structuredClone(target.event);
      state.bookedIds = [...target.bookedIds];
      state.advancePaidIds = [...target.advancePaidIds];
      state.paymentRefs = { ...(target.paymentRefs || {}) };
      state.tasks = structuredClone(target.tasks);
      state.schedule = structuredClone(target.schedule);
      state.destinationFilter = target.event.location;
      saveState();
      renderAll();
      showToast(`Switched workspace to "${target.event.name}"`);
    });

    // Partner / Vendor Onboarding Modal
    const partnerModal = document.getElementById('partnerModal');
    document.getElementById('openPartnerModalBtn').addEventListener('click', () => {
      partnerModal.classList.add('open');
      partnerModal.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('closePartnerModal').addEventListener('click', () => closeModal('partnerModal'));
    partnerModal.addEventListener('click', (e) => {
      if (e.target.id === 'partnerModal') closeModal('partnerModal');
    });

    document.getElementById('partnerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('pName').value.trim();
      const category = document.getElementById('pCategory').value;
      const city = document.getElementById('pCity').value;
      const locality = document.getElementById('pLocality').value.trim();
      const pricingType = document.getElementById('pPricingType').value;
      const basePrice = Math.max(300, Number(document.getElementById('pPrice').value) || 50000);
      const capacityMax = Math.max(30, Number(document.getElementById('pCapacity').value) || 300);
      const highlight = document.getElementById('pHighlight').value.trim();

      const newVendor = {
        id: 'v-custom-' + Date.now(),
        name,
        category,
        city,
        locality,
        image: CATEGORY_DEFAULT_IMAGES[category] || 'assets/images/cat-venues.jpg',
        pricingType,
        basePrice,
        capacityMax,
        rating: 4.9,
        reviews: 1,
        availability: 'available',
        availLabel: 'New Partner',
        leadTime: '5 days',
        eventTypes: [state.event.type, 'College Fest', 'Wedding Gala', 'Conference', 'Birthday Party'],
        tags: [
          pricingType === 'perGuest' ? `${formatMoney(basePrice)}/Plate` : `${capacityMax} Guests`,
          city,
          'Partner Listing',
        ],
        highlight,
      };

      if (!Array.isArray(state.customVendors)) state.customVendors = [];
      state.customVendors.unshift(newVendor);
      state.activeCategory = 'all';
      state.destinationFilter = 'all';

      if (serverAvailable) {
        try {
          await fetch('/api/vendors', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ vendor: newVendor }),
          });
        } catch {
          // Persisted in workspace state fallback
        }
      }

      document.getElementById('partnerForm').reset();
      closeModal('partnerModal');
      saveState();
      renderAll();
      showToast(`Published "${name}" to PLANOVA directory!`);
    });

    // PLANOVA Pay: Initial Booking Fee Gateway & Gmail Notify Modal
    const upiModal = document.getElementById('upiModal');
    document.getElementById('closeUpiModal').addEventListener('click', () => {
      pendingUpiVendorId = null;
      closeModal('upiModal');
    });
    document.getElementById('payDoneBtn').addEventListener('click', () => {
      pendingUpiVendorId = null;
      closeModal('upiModal');
      document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
    });
    upiModal.addEventListener('click', (e) => {
      if (e.target.id === 'upiModal') {
        pendingUpiVendorId = null;
        closeModal('upiModal');
      }
    });

    document.getElementById('feeTierGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fee-tier]');
      if (!btn) return;
      selectedFeeTier = btn.dataset.feeTier;
      updateGatewayFeePreview();
    });

    document.getElementById('upiMethodTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pay-method]');
      if (!btn) return;
      selectedPayMethod = btn.dataset.payMethod;
      document.querySelectorAll('#upiMethodTabs .filter-tab').forEach((t) => {
        t.classList.toggle('active', t === btn);
      });
      document.getElementById('upiQrBox').style.display = selectedPayMethod === 'UPI' ? 'flex' : 'none';
      document.getElementById('upiFieldLabel').textContent =
        selectedPayMethod === 'UPI'
          ? 'Enter UPI ID (Optional)'
          : selectedPayMethod === 'Card'
          ? 'Card Number (Demo Simulation)'
          : 'Indian Bank Name (Demo)';
      document.getElementById('upiIdInput').value =
        selectedPayMethod === 'UPI'
          ? 'organiser@okaxis'
          : selectedPayMethod === 'Card'
          ? '4242 4242 4242 4242'
          : 'HDFC Bank / ICICI NetBanking';
    });

    document.getElementById('upiForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!pendingUpiVendorId) return;
      const vendor = findVendor(pendingUpiVendorId);
      if (!vendor) return;

      const payerEmail = document.getElementById('payGmailInput').value.trim();
      const total = Math.round(estimateVendorCost(vendor) * (1 + GST_RATE));
      const fee = computeFeeDetails(total, selectedFeeTier);
      const ref = 'pay_PLNV_' + Math.floor(10000 + Math.random() * 89999);

      if (!state.advancePaidIds.includes(pendingUpiVendorId)) {
        state.advancePaidIds.push(pendingUpiVendorId);
      }
      if (!state.paymentRefs) state.paymentRefs = {};
      if (!state.paymentDetails) state.paymentDetails = {};
      if (!state.gmailConfig) state.gmailConfig = {};
      if (payerEmail && !state.gmailConfig.defaultEmail) {
        state.gmailConfig.defaultEmail = payerEmail;
      }

      state.paymentRefs[pendingUpiVendorId] = ref;
      const pInfo = {
        amountInr: fee.amount,
        tierLabel: fee.label,
        ref,
        method: selectedPayMethod,
        payerEmail,
        emailStatus: 'Confirmation prepared',
      };

      const emailPayload = buildBookingConfirmationEmail(vendor, pInfo);
      let deliveryText =
        'Booking receipt prepared — click "Open Confirmation in Gmail" below to send immediately.';
      let sentViaSmtp = false;

      // 1. Try local Python SQLite + Gmail SMTP backend when running server.py
      if (serverAvailable) {
        try {
          const res = await fetch('/api/payments/confirm', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              payment_id: ref,
              vendor_id: vendor.id,
              vendor_name: vendor.name,
              event_name: state.event.name,
              event_date: state.event.date,
              time_slot: state.schedule[0]?.time || 'Full-Day Slot',
              fee_tier: fee.label,
              amount_inr: fee.amount,
              method: selectedPayMethod,
              payer_email: payerEmail,
              payer_name: state.user?.name || 'Organiser',
              email_subject: emailPayload.subject,
              email_body: emailPayload.body,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.email?.sent) {
              sentViaSmtp = true;
              deliveryText = `Sent automatically to ${payerEmail} via Gmail SMTP ✓`;
            }
          }
        } catch {
          // Fall through to browser auto-relay
        }
      }

      // 2. Automatic zero-config FormSubmit AJAX / EmailJS delivery
      if (!sentViaSmtp) {
        const autoRes = await dispatchAutomaticGmail({
          recipientEmail: payerEmail,
          subject: emailPayload.subject,
          body: emailPayload.body,
          vendorName: vendor.name,
          eventName: state.event.name,
          amountPaid: formatMoney(fee.amount),
          paymentId: ref,
        });
        deliveryText = autoRes.text;
      }

      pInfo.emailStatus = deliveryText;
      state.paymentDetails[pendingUpiVendorId] = pInfo;
      saveState();
      renderDashboard();
      showPaymentSuccessView(vendor, pInfo, deliveryText);
      showToast(`Initial fee (${formatMoney(fee.amount)}) paid · ${ref}`);
    });

    // Gmail & EmailJS Notification Settings Modal
    const gmailModal = document.getElementById('gmailSettingsModal');
    document.getElementById('openGmailSettingsBtn').addEventListener('click', () => {
      const cfg = state.gmailConfig || {};
      document.getElementById('defaultGmailInput').value =
        cfg.defaultEmail || state.user?.email || 'ankitvijay978@gmail.com';
      document.getElementById('ejsServiceId').value = cfg.serviceId || '';
      document.getElementById('ejsTemplateId').value = cfg.templateId || '';
      document.getElementById('ejsPublicKey').value = cfg.publicKey || '';
      gmailModal.classList.add('open');
      gmailModal.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('closeGmailSettingsModal').addEventListener('click', () => closeModal('gmailSettingsModal'));
    gmailModal.addEventListener('click', (e) => {
      if (e.target.id === 'gmailSettingsModal') closeModal('gmailSettingsModal');
    });
    document.getElementById('gmailSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      state.gmailConfig = {
        defaultEmail: document.getElementById('defaultGmailInput').value.trim(),
        serviceId: document.getElementById('ejsServiceId').value.trim(),
        templateId: document.getElementById('ejsTemplateId').value.trim(),
        publicKey: document.getElementById('ejsPublicKey').value.trim(),
      };
      saveState();
      closeModal('gmailSettingsModal');
      showToast('Saved Gmail notification settings');
    });

    document.getElementById('sendTestGmailBtn').addEventListener('click', async () => {
      const targetEmail = document.getElementById('defaultGmailInput').value.trim();
      if (!targetEmail) {
        showToast('Enter a Gmail address first');
        return;
      }
      state.gmailConfig = {
        ...state.gmailConfig,
        defaultEmail: targetEmail,
        serviceId: document.getElementById('ejsServiceId').value.trim(),
        templateId: document.getElementById('ejsTemplateId').value.trim(),
        publicKey: document.getElementById('ejsPublicKey').value.trim(),
      };
      saveState();
      showToast(`Sending test notification to ${targetEmail}...`);
      const res = await dispatchAutomaticGmail({
        recipientEmail: targetEmail,
        subject: `PLANOVA Test Notification — ${state.event.name}`,
        body: `Your PLANOVA Gmail booking notification pipeline is connected for ${state.event.name} (${state.event.location}).`,
        vendorName: 'PLANOVA Notification Test',
        eventName: state.event.name,
        amountPaid: formatMoney(5000),
        paymentId: 'pay_PLNV_TEST',
      });
      showToast(res.text);
    });
  }

  // Initialize
  bindEvents();
  renderAll();
  initServerSync();
  if (!state.user || state.user.is_verified === false) {
    openAuthModal('gmail-otp');
  }
})();
