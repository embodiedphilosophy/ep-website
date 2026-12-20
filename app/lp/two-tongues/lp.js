// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: two_tongues_checkout).
// Until that row (or `checkout` below) holds the Circle paywall link, the page's buttons say "Registration opening soon: email us".
// The price shown comes from the sheet key two_tongues_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Two Tongues',
  teacher: ' An Open Session',
  startsAt: 'Mary Reilly Nichols:2027-02-06',
  endsAt: 'Mary Reilly Nichols:2027-02-06',
  checkoutKey: 'twoTonguesCheckout',
  checkout: '', // Circle paywall ($79) once it exists, e.g. https://ss.embodiedphilosophy.com/checkout/two-tongues
  price: '$79',
  priceKey: 'twoTongues',
  slug: 'two-tongues',
};
export default lp;
