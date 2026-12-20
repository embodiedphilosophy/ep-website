// The 2027–28 Sahṛdaya Upāya application: every question, in order, by step.
// Shared by the form (ApplyForm.jsx) and the API route, which saves one sheet column per question,
// so the column headers in the "SU Applications 2027–28" tab are the `label`s below.

export const COHORT = '2027–28';

export const PREREQS = [
  'I have at least five years of teaching experience (yoga, meditation, or an equivalent).',
  'I have at least one year of regular, daily meditation practice.',
];

export const PAYMENT = {
  full: 'Pay in full',
  plan: 'Pay over time',
  scholarship: 'I’d like to be considered for a scholarship',
  workStudy: 'I’m interested in a Work Study arrangement',
};

export const STEPS = [
  { id: 'you', title: 'About you', blurb: 'The basics, and where you are now with Sādhana School.' },
  { id: 'practice', title: 'Teaching & practice', blurb: 'Your teaching, your sitting practice, and your study so far.' },
  { id: 'statement', title: 'Statement', blurb: 'Why this formation, and why now.' },
  { id: 'sample', title: 'Teaching sample', blurb: 'Optional, but it helps us a great deal.' },
  { id: 'review', title: 'Commitments & review', blurb: 'The year’s commitments, tuition, and a last look.' },
];

// type: text | email | tel | long | radio | prereqs | check
// req: required. words: a soft word guide shown under a long answer.
export const QUESTIONS = [
  // 1 · About you
  { step: 'you', key: 'name', label: 'Full name', req: true, auto: 'name' },
  { step: 'you', key: 'email', label: 'Email', type: 'email', req: true, auto: 'email' },
  { step: 'you', key: 'phone', label: 'Phone', type: 'tel', auto: 'tel' },
  { step: 'you', key: 'pronouns', label: 'Pronouns (optional)' },
  { step: 'you', key: 'location', label: 'City & country', req: true },
  { step: 'you', key: 'timezone', label: 'Time zone', hint: 'For scheduling your one-to-ones.', req: true },
  { step: 'you', key: 'ssStatus', label: 'Where are you with Sādhana School?', type: 'radio', req: true,
    hint: 'Sahṛdaya Upāya is held alongside the Sādhana School year, so every apprentice is also enrolled in Sādhana School 2027–28. You don’t need to enroll yet: if you’re accepted, we’ll send you a combined enrollment link.',
    options: [
      'I’m in the Sādhana School 2026–27 year now',
      'I’ve taken Sādhana School before, in an earlier year or season',
      'I’m new to Sādhana School',
    ] },
  { step: 'you', key: 'heard', label: 'How did you hear about Sahṛdaya Upāya?', req: true },

  // 2 · Teaching & practice
  { step: 'practice', key: 'prereqs', label: 'Prerequisites', type: 'prereqs', req: true,
    hint: 'Please confirm both. If your experience is in therapy, coaching, facilitation or another kind of teaching, describe it in the box instead.' },
  { step: 'practice', key: 'teachYears', label: 'How many years have you been teaching?', type: 'radio', req: true,
    options: ['Under 2 years', '2–4 years', '5–9 years', '10+ years'] },
  { step: 'practice', key: 'credentials', label: 'Which teaching credentials do you hold?', hint: 'RYT-200, RYT-500, E-RYT, a lineage authorisation, a clinical or coaching qualification, none, etc.', type: 'long', rows: 2, req: true },
  { step: 'practice', key: 'schools', label: 'Training school(s), teacher(s) or lineage(s)', req: true },
  { step: 'practice', key: 'teaching', label: 'Briefly describe your teaching now: what you teach, where, to whom, and how often', type: 'long', req: true },
  { step: 'practice', key: 'medPractice', label: 'Describe your meditation practice: tradition(s), technique(s), and how often you sit now', type: 'long', req: true },
  { step: 'practice', key: 'medYears', label: 'For how long have you kept a daily or near-daily practice?', req: true },
  { step: 'practice', key: 'tantra', label: 'Have you studied non-dual Tantra, Kashmir Śaivism or Pratyabhijñā? Please describe', type: 'long', rows: 3, req: true },
  { step: 'practice', key: 'sanskrit', label: 'Sanskrit exposure', hint: 'No Sanskrit is required.', type: 'radio', req: true,
    options: ['None', 'A little', 'Through chanting', 'I can read some', 'Reading fluency'] },
  { step: 'practice', key: 'priorCourses', label: 'Which Embodied Philosophy courses or seasons have you taken, if any?', type: 'long', rows: 3 },

  // 3 · Statement
  { step: 'statement', key: 'why', label: 'Why do you want to undertake this formation, and why now?', type: 'long', rows: 6, req: true, words: '150–300 words' },
  { step: 'statement', key: 'gap', label: 'What is the gap in your teaching you most want to close?', type: 'long', rows: 4, req: true, words: '150 words or fewer' },
  { step: 'statement', key: 'landed', label: 'Describe a moment when a teaching truly landed, in your own practice or in a class you taught. What made it land?', type: 'long', rows: 6, req: true, words: '150–300 words' },
  { step: 'statement', key: 'communities', label: 'Which communities do you serve now, and how do you see yourself serving as a teacher in the years ahead?', type: 'long', rows: 4, req: true },
  { step: 'statement', key: 'positionality', label: 'Is there anything about your positionality, lineage, or relationship to these traditions you’d like us to know?', type: 'long', rows: 4 },

  // 4 · Teaching sample
  { step: 'sample', key: 'sampleLink', label: 'Link to 10–15 minutes of you teaching', type: 'url',
    hint: 'Unedited and unlisted is fine: a YouTube, Vimeo, Google Drive or Dropbox link anyone with the link can open. Phone footage is fine; we’re watching you teach, not the camerawork.' },
  { step: 'sample', key: 'sampleNote', label: 'Anything we should know about the sample?', hint: 'Who the class was for, what you were teaching, what you’d do differently.', type: 'long', rows: 3 },

  // 5 · Commitments & review
  { step: 'review', key: 'commitments', label: 'Are you able to meet all of the commitments above?', type: 'radio', req: true,
    options: ['Yes', 'Yes, with some scheduling conflicts', 'Not sure yet'] },
  { step: 'review', key: 'conflicts', label: 'If you expect conflicts, tell us about them', type: 'long', rows: 2 },
  { step: 'review', key: 'retreat', label: 'The retreat practicum is offered in person at the summer retreat, or online. How do you expect to take part?', type: 'radio', req: true,
    options: ['In person', 'Online', 'Not sure yet'] },
  { step: 'review', key: 'payment', label: 'How would you prefer to arrange tuition?', type: 'radio', req: true,
    options: [PAYMENT.full, PAYMENT.plan, PAYMENT.scholarship, PAYMENT.workStudy] },
  { step: 'review', key: 'support', label: 'Tell us briefly why you’re asking for support, and what you could offer in return', hint: 'You don’t need to share sensitive information.', type: 'long', rows: 3, showIf: f => f.payment === PAYMENT.scholarship || f.payment === PAYMENT.workStudy },
  { step: 'review', key: 'wsAck', label: 'Work Study', type: 'check', showIf: f => f.payment === PAYMENT.workStudy, req: true,
    text: 'I understand that Work Study places are few, that taking one means carrying out agreed tasks with little oversight across the year, and that asking for one may lower my chances of a place in a cohort capped at twelve.' },
  { step: 'review', key: 'anythingElse', label: 'Is there anything else you’d like us to know?', type: 'long', rows: 3 },
];

export const visible = (q, form) => !q.showIf || q.showIf(form);

// Which required questions in a step are still unanswered
export function missingIn(step, form) {
  return QUESTIONS.filter(q => q.step === step && q.req && visible(q, form)).filter(q => {
    if (q.type === 'prereqs') return (form.prereqs || []).length < PREREQS.length && !String(form.prereqsOther || '').trim();
    if (q.type === 'check') return form[q.key] !== 'Yes';
    return !String(form[q.key] || '').trim();
  }).map(q => q.key);
}

export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

// The answer as one line of text (for the review step, the sheet and the notice email)
export function answerText(q, form) {
  if (q.type === 'prereqs') {
    const ticked = (form.prereqs || []).filter(v => PREREQS.includes(v));
    const other = String(form.prereqsOther || '').trim();
    return [...ticked, other && `Other: ${other}`].filter(Boolean).join(' | ');
  }
  return String(form[q.key] ?? '').trim();
}
