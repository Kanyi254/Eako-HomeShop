// Eako Homes brand + catalogue configuration.
// Central place for contact details, navigation and imagery so the whole
// storefront stays consistent.

export const BRAND = {
  name: 'Eako Homes',
  legalName: 'Eako Holdings Ltd',
  tagline: 'The Way to Smart Living',
  shortDescription:
    'Premium home furniture, plus hotel, restaurant, office and outdoor furniture across Kenya.',
  longDescription:
    'Eako Homes designs and supplies furniture that makes every space smarter — from living rooms ' +
    'and bedrooms to hotel suites, restaurants, offices and outdoor lounges. Home furniture is our ' +
    'passion, but our workshops deliver complete furnishing for hospitality, business and outdoor spaces too.',
  phone: '+254725647647',
  phoneDisplay: '+254 725 647 647',
  whatsapp: '254725647647',
  email: 'hello@eakohomes.co.ke',
  address: 'Nairobi, Kenya'
}

// WhatsApp number without punctuation (used by wa.me links).
export const WHATSAPP_NUMBER = BRAND.whatsapp

// The furniture collections Eako focuses on. `slug` matches backend category
// slugs so /category?slug=<slug> links keep working once products are added.
export const COLLECTIONS = [
  {
    name: 'Home Furniture',
    slug: 'home',
    blurb: 'Sofas, beds, dining sets & storage for smart living.',
    image:
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80&fm=webp'
  },
  {
    name: 'Hotel Furniture',
    slug: 'hotel',
    blurb: 'Suites, lobbies and rooms built for hospitality.',
    image:
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80&fm=webp'
  },
  {
    name: 'Restaurant Furniture',
    slug: 'restaurant',
    blurb: 'Dining chairs, tables and bar fit-outs.',
    image:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80&fm=webp'
  },
  {
    name: 'Office Furniture',
    slug: 'office',
    blurb: 'Desks, workstations and boardroom pieces.',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80&fm=webp'
  },
  {
    name: 'Outdoor Furniture',
    slug: 'outdoor',
    blurb: 'Weather-ready lounges, patios and terraces.',
    image:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80&fm=webp'
  }
]

// Fallback imagery for category cards / sub-categories when the API has no
// uploaded image yet. Keyed by category slug. All delivered as WebP.
export const CATEGORY_IMAGE_FALLBACKS = {
  home: COLLECTIONS[0].image,
  hotel: COLLECTIONS[1].image,
  restaurant: COLLECTIONS[2].image,
  office: COLLECTIONS[3].image,
  outdoor: COLLECTIONS[4].image,
  sofas:
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80&fm=webp',
  bedroom:
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80&fm=webp',
  dining:
    'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1000&q=80&fm=webp',
  'living-room':
    'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1000&q=80&fm=webp',
  default:
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80&fm=webp'
}

export const HERO_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=80&fm=webp'

export const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80&fm=webp'

export const PRODUCT_AVAILABILITY = {
  IN_STOCK: 'in_stock',
  PRE_ORDER: 'pre_order',
  OUT_OF_STOCK: 'out_of_stock'
}
