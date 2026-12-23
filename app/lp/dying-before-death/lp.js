// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: dying_before_death_checkout).
// The price shown comes from the sheet key dying_before_death_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Dying Before Death: An Open Session',
  teacher: 'Tias Little',
  startsAt: '2027-03-13',
  endsAt: '2027-03-13',
  checkoutKey: 'dyingBeforeDeathCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/dying-before-death', // Circle paywall ($79); the sheet key dying_before_death_checkout overrides it
  price: '$79',
  priceKey: 'dyingBeforeDeath',
  slug: 'dying-before-death',
};
export default lp;
