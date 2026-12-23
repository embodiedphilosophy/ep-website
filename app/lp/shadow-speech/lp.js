// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout` (sheet key: shadow_speech_checkout).
// The price shown comes from the sheet key shadow_speech_price, falling back to `price` below.
// Dates are New York days.
const lp = {
  title: 'Shadow Speech: An Open Session',
  teacher: 'Nikki Vilella',
  startsAt: '2027-02-20',
  endsAt: '2027-02-20',
  checkoutKey: 'shadowSpeechCheckout',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/shadow-speech', // Circle paywall ($79); the sheet key shadow_speech_checkout overrides it
  price: '$79',
  priceKey: 'shadowSpeech',
  slug: 'shadow-speech',
};
export default lp;
