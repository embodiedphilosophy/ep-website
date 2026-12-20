// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: two_tongues_checkout).
// The price shown comes from the sheet key two_tongues_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Two Tongues: An Open Session',
  teacher: 'Mary Reilly Nichols',
  startsAt: '2027-02-06',
  endsAt: '2027-02-06',
  checkoutKey: 'twoTonguesCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/two-tongues', // Circle paywall ($79); the sheet key two_tongues_checkout overrides it
  price: '$79',
  priceKey: 'twoTongues',
  slug: 'two-tongues',
};
export default lp;
