// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row (key medres_checkout) that overrides `checkout`. Dates are New York days.
// The Kit product below still has to be created (pay what you want, minimum $0); until the sheet row exists,
// the buttons use this fallback.
const lp = {
  title: 'Meditation Resolution 2027: A New Year Symposium',
  teacher: 'Edwin Bryant, Reggie Hubbard, Dr. James Bae, Mary Reilly Nichols, Floss Harry, Nataraj Chaitanya, Dr. Joe Loizzo, Dr. Abha Rajbhandari, Tova Olsson',
  series: 'meditation-resolution-2027', // the Ops program: each day's meditation and lecture (title, description, teacher, time) come from its sessions
  startsAt: '2027-01-01',
  endsAt: '2027-01-05',
  checkoutKey: 'medresCheckout',
  checkout: 'https://embodied-philosophy-2.kit.com/products/meditation-resolution-2027',
  editable: true, // its words, pictures, prices and times are edited in Ops (Programs → the program → Landing page)
};
export default lp;
