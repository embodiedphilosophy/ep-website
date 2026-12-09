// What the landing-page feed (/api/landing-pages) and the sitemap say about this page.
// checkoutKey: the Site Links & Prices row that overrides `checkout`. Dates are New York days.
const lp = {
  title: 'The Many Faces of Kālī: A Winter Sādhana',
  teacher: 'Tova Olsson, Nataraj Chaitanya, Jacob Kyle, Bihani Sarkar, Josseff',
  series: 'sadhana-winter-2027', // the Ops program (P-sadhana-winter-2027): the session list is read from it
  startsAt: '2027-01-27',
  endsAt: '2027-03-17',
  checkoutKey: 'sadhanaWinter',
  checkout: 'https://ss.embodiedphilosophy.com/checkout/sadhana-school-winter',
  editable: true, // its words, pictures and prices are edited in Ops (Programs → the program → Landing page)
};
export default lp;
