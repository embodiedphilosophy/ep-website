// Free lessons offered on course landing pages (components/FreeLesson.js): what a signup gets in Kit.
// tag: marks the lead (Kit "Lead: … free lesson"); sequence: the follow-up emails that send the lesson link and offer the course.
// dashboard: where a signup is taken next (the course dashboard, lib/learn/courses.js), when the course has one.
// Keyed by the landing page's folder name in app/lp/.
const FREE_LESSONS = {
  'shiva-sutras': { tag: 27328289, sequence: 3012598, title: 'Śiva Sūtras · Module 1', dashboard: '/learn/shiva-sutras' },
};
export default FREE_LESSONS;
