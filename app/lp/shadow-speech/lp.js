// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: shadow_speech_checkout).
// Until that row (or `checkout` below) holds the Circle paywall link, the page's buttons say "Registration opening soon: email us".
// The price shown comes from the sheet key shadow_speech_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Shadow Speech',
  teacher: ' An Open Session',
  startsAt: 'Jacob Kyle:2027-02-20',
  endsAt: 'Jacob Kyle:2027-02-20',
  checkoutKey: 'shadowSpeechCheckout',
  checkout: '', // Circle paywall ($79) once it exists, e.g. https://ss.embodiedphilosophy.com/checkout/shadow-speech
  price: '$79',
  priceKey: 'shadowSpeech',
  slug: 'shadow-speech',
};
export default lp;
