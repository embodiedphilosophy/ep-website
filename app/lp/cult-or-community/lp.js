// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: cult_or_community_checkout).
// The price shown comes from the sheet key cult_or_community_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Cult or Community? An Open Session',
  teacher: 'Jacob Kyle',
  startsAt: '2027-05-08',
  endsAt: '2027-05-08',
  checkoutKey: 'cultOrCommunityCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/cult-or-community', // Circle paywall ($79); the sheet key cult_or_community_checkout overrides it
  price: '$79',
  priceKey: 'cultOrCommunity',
  slug: 'cult-or-community',
};
export default lp;
