// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: spectre_of_authenticity_checkout).
// The price shown comes from the sheet key spectre_of_authenticity_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'The Practice (& Spectre) of Authenticity: An Open Session',
  teacher: 'Jacob Kyle',
  startsAt: '2027-05-29',
  endsAt: '2027-05-29',
  checkoutKey: 'spectreOfAuthenticityCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/spectre-of-authenticity', // Circle paywall ($79); the sheet key spectre_of_authenticity_checkout overrides it
  price: '$79',
  priceKey: 'spectreOfAuthenticity',
  slug: 'spectre-of-authenticity',
};
export default lp;
