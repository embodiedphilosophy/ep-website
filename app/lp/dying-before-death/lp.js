// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: dying_before_death_checkout).
// Until that row (or `checkout` below) holds the Circle paywall link, the page's buttons say "Registration opening soon: email us".
// The price shown comes from the sheet key dying_before_death_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Dying Before Death',
  teacher: ' An Open Session',
  startsAt: 'Jacob Kyle:2027-03-13',
  endsAt: 'Jacob Kyle:2027-03-13',
  checkoutKey: 'dyingBeforeDeathCheckout',
  checkout: '', // Circle paywall ($79) once it exists, e.g. https://ss.embodiedphilosophy.com/checkout/dying-before-death
  price: '$79',
  priceKey: 'dyingBeforeDeath',
  slug: 'dying-before-death',
};
export default lp;
