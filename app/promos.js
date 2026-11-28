/*
 * Islas Market event promos: check-in, prize wheel and market passport.
 * One entry per sponsored event. The check-in link is https://www.islasmarket.com/app/?ev=<id>
 * Booth kit with QR codes: https://www.islasmarket.com/app/kit.html?ev=<id>
 *
 * prizes: every slice is a win (instant giveaway, no "lose" slices). w = relative chance.
 *         Keep a slice's w low if you only have a few of that prize.
 * stamps: one QR per stall. Each needs a random token (letters/numbers), so stamps can't be guessed.
 * stampGoal: how many stamps fill the card. stampReward: what a full card gets.
 */
window.ISLAS_PROMOS = {
  ens: {
    name: 'Expand North Star',
    heard: 'Expand North Star',          // must match a "How did you hear" choice in the form, or it goes as Other
    city: 'Dubai',
    host: 'the Islas Market stand',
    where: 'Expo City Dubai · Canadian Pavilion, Hall 44, Stand H44-C15',
    start: '2026-12-08', end: '2026-12-10',
    prizes: [
      { label: 'Islas sticker pack', w: 40, color: '#0F6E6A' },
      { label: 'Thank-you treat', w: 30, color: '#F2A31B' },
      { label: 'Free menu pricing session', w: 15, color: '#0A4F4C' },
      { label: 'Islas tote bag', w: 15, color: '#D9573B' }
    ],
    stamps: [], stampGoal: 0, stampReward: ''
  },
  demo: {
    name: 'Islas demo market',
    heard: '',
    city: 'Dubai',
    host: 'the Islas Market stand',
    where: 'Demo only, for testing',
    start: '2026-11-28', end: '2027-12-31',
    demo: true,
    prizes: [
      { label: 'Sticker pack', w: 40, color: '#0F6E6A' },
      { label: 'Free drink', w: 30, color: '#F2A31B' },
      { label: 'Tote bag', w: 15, color: '#0A4F4C' },
      { label: 'Gift voucher', w: 15, color: '#D9573B' }
    ],
    stamps: [
      { id: '35a88b', name: 'Stall 1 · Bakery', vendor: 'lea' },
      { id: 'c45fba', name: 'Stall 2 · Coffee' },
      { id: 'b32046', name: 'Stall 3 · Street food' },
      { id: 'f08f8d', name: 'Stall 4 · Crafts' }
    ],
    stampGoal: 3,
    stampReward: 'a free treat'
  }
};
