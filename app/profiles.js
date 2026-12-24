/*
 * Islas Market profiles (vendors and organizers), published after review.
 * Add a profile here once a vendor or organizer has sent their details and you have checked them.
 *   kind: 'vendor' | 'organizer' | 'supplier'
 *   suppliers also take: category (Packaging, Ingredients, Equipment, Tents & displays, Printing & signage, Other), area (service area), offers (list)
 *   events: ids from the app's event list or promos.js (e.g. 'ens'); the profile shows on those events.
 *   links: instagram/tiktok are handles without @; whatsapp is digits with country code; facebook, linkedin and website are full https links.
 *   gallery: image URLs (put files in /app/img/ and use '/app/img/name.jpg').
 *   sample: true shows a "Sample profile" label. Keep only one sample of each kind.
 */
window.ISLAS_PROFILES = [
  {
    id: 'islas-market', kind: 'organizer', name: 'Islas Market', city: 'Toronto',
    logo: '/icons/icon-192.png',
    tagline: 'One place for food and artisan creators to find markets, organizers, sponsors and suppliers.',
    about: 'We sponsor, co-organize and exhibit at events for food and artisan creators. Starting in Toronto.',
    links: { instagram: 'islasmarket', website: 'https://www.islasmarket.com' },
    events: [], role: 'Exhibiting'
  },
  {
    id: 'sample-organizer', kind: 'organizer', sample: true, name: 'Lagoon Night Market', city: 'Dubai',
    tagline: 'Sample organizer page. This is what your market\'s page could look like.',
    about: 'A monthly night market for home cooks, bakers and makers. 40 stalls, live music and a family corner.',
    links: {}, events: ['demo'], role: 'Organizing'
  },
  {
    id: 'lea', kind: 'vendor', sample: true, name: 'Lea\'s Ube Kitchen', city: 'Toronto',
    tagline: 'Home baker · Ube cakes and Filipino treats',
    about: 'Ube cakes and Filipino treats, baked to order. I sell at weekend markets and take party orders by DM.',
    links: {}, events: ['demo'], role: 'Selling',
    menu: [['Ube cheese pandesal (6)', 'CA$14'], ['Ube crinkle cookies (box)', 'CA$12'], ['Ube leche flan cake', 'CA$48']]
  },
  {
    id: 'sample-supplier', kind: 'supplier', sample: true, name: 'Palm Leaf Packaging', city: 'Dubai', area: 'Dubai, Sharjah, Abu Dhabi',
    category: 'Packaging',
    tagline: 'Sample supplier page. Compostable boxes, cups and bags for market stalls.',
    about: 'Food-safe compostable packaging in small batches, so new vendors don\'t have to buy thousands at once.',
    offers: ['Compostable food boxes, from 100 pieces', 'Paper cups and lids', 'Custom sticker labels for your brand'],
    links: {}, events: ['demo'], role: 'Supplying'
  }
];
