// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: tasting_the_real_checkout).
// The price shown comes from the sheet key tasting_the_real_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Tasting the Real: An Open Session',
  teacher: 'Jacob Kyle',
  startsAt: '2026-12-05',
  endsAt: '2026-12-05',
  checkoutKey: 'tastingTheRealCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/tasting-the-real', // Circle paywall ($79); the sheet key tasting_the_real_checkout overrides it
  price: '$79',
  priceKey: 'tastingTheReal', // site.prices key (sheet: tasting_the_real_price)
  slug: 'tasting-the-real',
};
export default lp;
