// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: grace_and_initiation_checkout).
// The price shown comes from the sheet key grace_and_initiation_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Grace & Initiation: An Open Session',
  teacher: 'Nataraj Chaitanya',
  startsAt: '2027-04-10',
  endsAt: '2027-04-10',
  checkoutKey: 'graceAndInitiationCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/grace-and-initiation', // Circle paywall ($79); the sheet key grace_and_initiation_checkout overrides it
  price: '$79',
  priceKey: 'graceAndInitiation',
  slug: 'grace-and-initiation',
};
export default lp;
