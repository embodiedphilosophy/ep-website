// Free lessons offered on course landing pages (components/FreeLesson.js): what a signup gets in Kit.
// tag (or tagName): marks the lead (Kit "Lead: … free lesson"); sequence (optional): the follow-up emails that send the lesson link and offer the course.
// dashboard: where a signup is taken next (the course dashboard, lib/learn/courses.js), when the course has one.
// Keyed by the landing page's folder name in app/lp/.
const FREE_LESSONS = {
  'shiva-sutras': { tag: 27328289, sequence: 3012598, title: 'Śiva Sūtras · Module 1', dashboard: '/learn/shiva-sutras' },
  // The Subtle Alignment free teaching (components/opensessions/FreeTeaching.js), on the SLBT Workshop pages. tagName: the Kit tag is
  // found or made by its name. No sequence yet (Dec 2026): the follow-up letters are drafted but not in Kit, so a signup is tagged only.
  // Add `sequence: <id>` here once they are. Where the form was used (e.g. beneath-the-pose-slide) goes on the subscriber as lead_source.
  'subtle-alignment': { tagName: 'Lead: Subtle Alignment free teaching', title: 'Subtle Alignment · free teaching', watch: '/lp/subtle-alignment/watch' },
};
export default FREE_LESSONS;
