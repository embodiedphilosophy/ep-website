// Static markup for the Being With the Heart page (the Sādhana School summer retreat), above and below the live
// pricing section (Pricing.js). Classes are prefixed bh- (styles in being-with-the-heart.css, adapted from the
// Way of the Waves page). Artwork is the site's Kalighat paintings. The Hollyhock gallery loads Hollyhock's own photos
// from their site for now (as Way of the Waves does for Encanta); move them onto ep-media to self-host.
export const TOP = `
<section class="bh-hero">
  <div class="bh-wrap">
    <div class="bh-hero-grid">
      <div>
        <p class="bh-eyebrow">Sādhana School · Summer Retreat · July 10–16, 2027</p>
        <h1>Being With the <em>Heart</em></h1>
        <p class="bh-lede">The Sahṛdaya Summer Immersion. Seven days of meditation, chant and close study with Jacob Kyle and Nataraj Chaitanya at Hollyhock, on the shore of Cortes Island in British Columbia, or online from wherever you are. The year of Sādhana School gathers here, and newcomers are warmly welcome.</p>
        <div class="bh-cta">
          <a class="bh-btn" href="#pricing">Reserve your place</a>
          <p class="bh-from">In person from <strong>$1,597</strong>, all meals included · online $797</p>
        </div>
      </div>
      <div class="bh-ph bh-art" id="hero-photo"><img decoding="async" src="/yogi-shiva.webp" alt="Kalighat painting of Śiva seated in meditation, hand raised in blessing"></div>
    </div>
    <div class="bh-facts">
      <div><b>7 days</b><span>Sat July 10 – Fri July 16, 2027</span></div>
      <div><b>Hollyhock</b><span>Cortes Island, BC · forest, garden and sea</span></div>
      <div><b>In person or online</b><span>Live sessions, recordings to keep</span></div>
      <div><b>The heart of the year</b><span>Included online for full-year students</span></div>
    </div>
  </div>
</section>

<section class="bh-reunion" id="about">
  <div class="bh-wrap">
    <div class="bh-re-grid">
      <div class="bh-re-photo">
        <img decoding="async" class="bh-art" src="/yogi-padmasana.webp" alt="Kalighat painting of a yogi seated in meditation in lotus posture">
      </div>
      <div class="bh-re-copy">
        <p class="bh-eyebrow">The sahṛdaya</p>
        <h2>A heart like a <em>polished mirror</em></h2>
        <p>The heart is not a metaphor in the Śaiva traditions of Kashmir. It is the <i>hṛdaya</i>: the living center where consciousness knows itself, and the place every practice returns to.</p>
        <p>In Indian aesthetic theory, the <i>sahṛdaya</i>, the one “with heart,” is the reader whose heart is like a polished mirror. The feeling of a poem falls on it and is not only felt but tasted. Private emotion, contracted around “me” and “mine,” is released into <i>rasa</i>: distilled, shared, luminous. Abhinavagupta saw in this aesthetic rapture a close relative of the yogin’s absorption.</p>
        <p>This summer we treat that kinship as a practice: learning to let experience move us fully, while resting in the awareness that experiences it. It is the question the whole year of Sādhana School has been asking, and the retreat is where we live it together.</p>
      </div>
    </div>
  </div>
</section>

<section id="week">
  <div class="bh-wrap bh-split">
    <div>
      <p class="bh-eyebrow">The week</p>
      <h2>Mornings in practice, afternoons in <em>the text</em></h2>
      <div class="bh-pillars">
        <div><h3>Sahṛdaya Meditation &amp; Haṃsa</h3><p>The practice at the spine of the Sādhana School year. Its heart is <i>haṃsa</i>, the breath-mantra the tradition hears in every exhalation and inhalation, and the pause between two breaths where Śiva and Śakti meet.</p></div>
        <div><h3>Close Study</h3><p>Primary texts on the heart, read clearly and without flattening their depth: Kṣemarāja’s <i>Pratyabhijñāhṛdaya</i>, Utpaladeva’s hymns, Abhinavagupta on <i>rasa</i> and the <i>sahṛdaya</i>, and the <i>Vijñānabhairava</i> on breath.</p></div>
        <div><h3>Chant &amp; Contemplation</h3><p>Hymns from the Śaiva and Śākta traditions, guided contemplation, and evenings of kirtan with Nataraj and fireside conversation. Practice with rigor, not blind belief.</p></div>
      </div>
    </div>
    <div>
      <div class="bh-day">
        <h3>The daily rhythm at Hollyhock</h3>
        <p class="bh-sub">July 11–15, Pacific time. Online, the two sessions fall at 12:00–2:30 pm and 5:30–8:00 pm Eastern. Self-guided periods are part of the method, not gaps.</p>
        <ol>
          <li><time>6:30</time><div><b>Optional morning movement or silence</b><small>Hollyhock’s morning yoga, or facilitated silent sitting (in person)</small></div></li>
          <li><time>8:00</time><div><b>Breakfast</b></div></li>
          <li><time>9:00</time><div><b>Morning session · study &amp; discussion</b><small>9:00–11:30 · orientation and core practice instruction</small></div></li>
          <li><time>11:30</time><div><b>Self-guided practice, journaling or rest</b></div></li>
          <li><time>12:30</time><div><b>Lunch</b></div></li>
          <li><time>13:30</time><div><b>Self-guided practice, walking or rest</b><small>The trails, the beach, the hot tubs and sauna</small></div></li>
          <li><time>14:30</time><div><b>Afternoon session · deepening &amp; contemplation</b><small>14:30–17:00 · chant, the day’s practice cycle, the text</small></div></li>
          <li><time>17:15</time><div><b>Office hours with Jacob or Nataraj</b><small>Announced daily, or personal time</small></div></li>
          <li><time>18:30</time><div><b>Dinner</b></div></li>
          <li><time>20:00</time><div><b>Evening</b><small>Fireside chats on two nights, kirtan with Nataraj on one (in person)</small></div></li>
        </ol>
      </div>
      <div class="bh-arc">
        <div><b>Arrive</b>Saturday July 10: check-in from 3pm, Opening Session 4:00–6:30 pm PT (7:00–9:30 pm ET), then dinner.</div>
        <div><b>Settle in</b>Five full days, July 11–15, on the daily rhythm, with two periods of <i>mauna</i>, sacred silence.</div>
        <div><b>Return</b>Friday July 16: a closing session led with Sādhana School students, 9:00–11:30 am PT (12:00–2:30 pm ET), then lunch and departures.</div>
      </div>
    </div>
  </div>
</section>

<section class="bh-hosts" id="arc">
  <div class="bh-wrap">
    <p class="bh-eyebrow">The practice arc</p>
    <h2>Seven days, one <em>homecoming</em></h2>
    <ol class="bh-arclist">
      <li><span>July 10 · evening</span><b>Entering the Heart</b><p>Orientation to the week and to <i>rasa</i> as our framework: experience as the “playhouse of consciousness.” We survey the seven days and set our <i>saṅkalpa</i>.</p></li>
      <li><span>July 11</span><b>The Swan of Breath</b><p>Morning: Sahṛdaya Meditation and the map of the subtle body. Afternoon: <i>haṃsa</i> and the pause between two breaths.</p></li>
      <li><span>July 12</span><b>The Vibratory Heart</b><p>Morning: mantra as the body of Śakti, re-patterning the felt sense of “I.” Afternoon: chant and contemplation as creative acts.</p></li>
      <li><span>July 13</span><b>The Heart of Recognition</b><p>Morning: Kṣemarāja’s <i>Pratyabhijñāhṛdaya</i>, recognition as homecoming. Afternoon: the senses as the heart’s own instruments of tasting.</p></li>
      <li><span>July 14</span><b>The Fierce Heart</b><p>Morning: fierce compassion as a face of grace, with the goddess of our Winter season. Afternoon: meeting intensity without contraction; poison drunk as nectar.</p></li>
      <li><span>July 15</span><b>The Singing Heart</b><p>Morning: Utpaladeva’s hymns and becoming a <i>sahṛdaya</i>. Afternoon: the final full session and the culminating practice.</p></li>
      <li><span>July 16 · morning</span><b>Becoming Sahṛdaya</b><p>Collaborative teaching led by Sādhana School students: turning a recognition into transmission. Closing integration and Q&amp;A.</p></li>
    </ol>
  </div>
</section>

<section id="last-summer">
  <div class="bh-wrap">
    <p class="bh-eyebrow">Last summer in Taos</p>
    <h2>The year gathers <em>in person</em></h2>
    <p class="bh-lede" style="margin-top: 18px">Each summer the Sādhana School year comes together for its retreat. A few moments from our week in the high desert of northern New Mexico, at <i>Heart of the Yoginīs</i> in 2026.</p>
    <div class="bh-then" aria-label="Photos from the 2026 summer retreat in Taos">
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-01.jpg" alt="The 2026 Sādhana School sangha gathered before the altar in Taos"></div>
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-03.jpg" alt="Kīrtan with harmonium and drum in the practice hall"></div>
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-10.jpg" alt="Seated practice facing the altar"></div>
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-13.jpg" alt="An afternoon study session in the living room"></div>
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-08.jpg" alt="The altar, with a bronze dancing Śiva at its center"></div>
      <div class="bh-ph"><img decoding="async" loading="lazy" src="/img/retreat-taos-2026/taos-12.jpg" alt="Laughing in the grass after practice"></div>
    </div>
  </div>
</section>

<section id="held" style="background: var(--glass)">
  <div class="bh-wrap bh-split">
    <div>
      <p class="bh-eyebrow">How the week is held</p>
      <h2>One group, <em>two places</em></h2>
      <p class="bh-lede" style="margin-top: 18px">Those at Hollyhock and those joining from home keep the same rhythm, the same practices and the same evening reports. The teaching and the heart of the practice are identical: no one is a secondary participant, and the online room is as real as the hall on Cortes Island.</p>
      <p class="bh-lede" style="margin-top: 14px">The container is educational and contemplative: invitational, trauma-sensitive and non-initiatory throughout. Whatever intensity arises comes from disciplined attention, never from performance or force.</p>
    </div>
    <div class="bh-texts">
      <div><h3>A daily practice cycle</h3><p>Five movements carry attention from the gross to the subtle and back: movement (<i>āsana</i>), recitation (<i>japa</i>), breath (<i>prāṇāyāma</i>), installation and meditation (<i>nyāsa</i> and <i>dhyāna</i>), and rest. We practice it together and you repeat it on your own.</p></div>
      <div><h3>Three companion volumes</h3><p>A retreat guidebook, <i>The Sādhaka’s Sourcebook</i> and <i>Songs of Sādhana</i>, our chant book. In-person guests receive printed copies at orientation.</p></div>
      <div><h3>Practice reports &amp; buddies</h3><p>A short report each evening helps us support you. Online sādhakas are paired with a practice buddy, and offered online-only integration sessions.</p></div>
      <div><h3>Live transmission</h3><p>Some practices depend on a live container and aren’t recorded; esoteric mantras are given orally only. Wherever you can, join live.</p></div>
    </div>
  </div>
</section>

<section id="who">
  <div class="bh-wrap bh-split">
    <div>
      <p class="bh-eyebrow">Who it’s for</p>
      <h2>For serious practitioners, and the <em>newly curious</em></h2>
      <p class="bh-lede" style="margin-top: 18px">Prior familiarity with mantra or meditation helps, but no study of Sanskrit or the texts is required. We introduce Sahṛdaya Meditation and <i>haṃsa</i> from the ground up on the first evening.</p>
    </div>
    <div class="bh-texts">
      <div><h3>Sādhana School students</h3><p>The culmination of <i>The Path of Recognition</i>, gathering the year’s study of recognition, the fierce goddess and devotional poetry.</p></div>
      <div><h3>Practitioners of non-dual Tantra</h3><p>Those drawn to the Śaiva and Śākta traditions of Kashmir and their living practice.</p></div>
      <div><h3>Yoga and meditation teachers</h3><p>Anyone seeking a rigorous, lineage-grounded practice to teach from.</p></div>
      <div><h3>Scholar-practitioners</h3><p>Readers who want practice to inform theory, and theory to deepen practice.</p></div>
    </div>
  </div>
</section>

<section class="bh-hosts" id="teacher">
  <div class="bh-wrap">
    <p class="bh-eyebrow">Your teachers</p>
    <h2>Guided by Jacob Kyle &amp; <em>Nataraj Chaitanya</em></h2>
    <div class="bh-host-grid">
      <article class="bh-host">
        <img decoding="async" class="bh-face" src="/lp/way-of-the-waves/jacob-kyle.jpg" alt="Jacob Kyle" style="object-position: 50% 40%">
        <h3>Jacob Kyle</h3>
        <p class="bh-role">Founding Director, Embodied Philosophy</p>
        <p>Jacob is a scholar-practitioner of Kashmir Śaiva philosophy and a doctoral candidate at the University of Oxford, where he researches Abhinavagupta and the Pratyabhijñā tradition. Since 2015 he has built Embodied Philosophy, home to Sādhana School, Tarka Journal and the CHITHEADS podcast. He trained in the contemplative lineage of Paul Muller-Ortega, and his teaching brings the texts of the tradition into conversation with daily practice.</p>
      </article>
      <article class="bh-host">
        <img decoding="async" class="bh-face" src="https://nustrh8agxtgmkrb.public.blob.vercel-storage.com/teachers/nataraj-chaitanya.jpg" alt="Nataraj Chaitanya" style="object-position: 50% 30%">
        <h3>Nataraj Chaitanya</h3>
        <p class="bh-role">Faculty, Wisdom School &amp; Sādhana School</p>
        <p>Nataraj has led retreats, kīrtans and teacher trainings for more than twenty years. He is a formal initiate and custodian of the meditation tradition of Bhagavan Nityananda of Ganeshpuri, and is based in Melbourne. A teacher of the Sādhana School year, he brings the devotional heart of the tradition to the retreat, in meditation and in song.</p>
      </article>
    </div>
    <p style="margin-top: 32px; color: rgba(246,241,231,.75); max-width: 70ch">Part of the Sādhana School year: full-year students join the summer immersion online as part of their year, and can add the in-person retreat at Hollyhock. <a href="/sadhana-school" style="color: var(--sun)">More about Sādhana School</a></p>
  </div>
</section>

<section id="hollyhock">
  <div class="bh-wrap">
    <p class="bh-eyebrow">Where we’ll stay</p>
    <h2>Hollyhock, between <em>forest and sea</em></h2>
    <p class="bh-lede" style="margin-top: 18px">Our home for the week is Hollyhock, a retreat and learning centre founded in 1982 on Cortes Island, a remote island off Canada’s west coast. Its campus sits on 48 acres between seashore and forest, looking out over Desolation Sound, with gardens, trails and quiet corners connected by forest paths.</p>
    <div class="bh-gal" aria-label="Photos of Hollyhock">
      <div class="bh-ph"><img decoding="async" src="https://hollyhock.ca/wp-content/uploads/2026/11/Garden-Abundance.png" alt="Hollyhock’s shoreline and forest from the air" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://hollyhock.ca/wp-content/uploads/2022/09/30312535357_f60bdd74ae_k.jpg" alt="A group practicing in Raven, Hollyhock’s round cedar session hall" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://hollyhock.ca/wp-content/uploads/2023/08/ocean-shoreline-cortes.jpg" alt="The shoreline of Cortes Island with the Coast Mountains beyond" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://hollyhock.ca/wp-content/uploads/2022/12/36609766354_c665fdeb2e_o-scaled.jpg" alt="Hollyhock’s garden in bloom, with a bench among the flowers" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://hollyhock.ca/wp-content/uploads/2023/01/36631752314_0430dad464_k-1.jpg" alt="A swimmer in the sea at sunset off Hollyhock’s beach" loading="lazy"></div>
    </div>
    <p class="bh-lede" style="margin-top: 24px">Meals come from Hollyhock’s renowned kitchen: three organic, seasonal buffets a day, with vegetables, fruit, herbs and flowers from its one-acre garden. Gluten-free and vegan needs can be accommodated. <a href="https://hollyhock.ca/accommodations/" target="_blank" rel="noopener" style="color: var(--sea)">See Hollyhock’s rooms and campus</a>.</p>
    <ul class="bh-amen">
      <li>Round cedar session hall</li><li>Ocean-view hot tubs and sauna</li><li>Three organic meals a day</li>
      <li>One-acre heritage garden</li><li>Forest trails and shoreline</li><li>Bodywork studio</li>
      <li>Morning yoga and naturalist walks</li><li>Kayaking and paddleboards (extra)</li><li>The weekly beachside oyster BBQ</li>
    </ul>
    <p class="bh-ack">Hollyhock is located on the traditional and ancestral lands of the Klahoose, Tla’amin and Homalco Nations.</p>
  </div>
</section>

<section id="included" style="padding-top: 0">
  <div class="bh-wrap">
    <p class="bh-eyebrow">The details</p>
    <h2>What’s included</h2>
    <div class="bh-incl">
      <div class="bh-yes"><h3>In person</h3><ul>
        <li>6 nights at Hollyhock in the room type you choose</li>
        <li>All meals, from dinner on July 10 to lunch on July 16</li>
        <li>Hollyhock’s campus fee and taxes</li>
        <li>Two daily sessions with Jacob and Nataraj, plus the opening and closing sessions</li>
        <li>Optional evening fireside chats and kirtan</li>
        <li>Use of the hot tubs, sauna, trails and campus</li>
        <li>Hollyhock’s morning yoga, naturalist walks and garden tours</li>
        <li>Recordings of every session to keep</li>
        <li>Printed copies of the retreat guidebook, <i>The Sādhaka’s Sourcebook</i> and <i>Songs of Sādhana</i></li>
      </ul></div>
      <div class="bh-no"><h3>Not included</h3><ul>
        <li>Travel to and from Cortes Island, including ferries</li>
        <li>Bodywork and spa treatments</li>
        <li>Kayak and paddleboard rentals and excursions</li>
        <li>Gratuities</li>
        <li>Travel insurance (recommended)</li>
      </ul></div>
    </div>
  </div>
</section>
`;

export const BOTTOM = `<section id="faq">
  <div class="bh-wrap bh-faq">
    <p class="bh-eyebrow">Questions</p>
    <h2>Good to know</h2>
    <div style="margin-top: 28px">
      <details><summary>Do I need to be enrolled in Sādhana School?</summary><p>No. The retreat is the culmination of the Sādhana School year, but it is a complete retreat in its own right, and newcomers are warmly welcome. Full-year students already have the online immersion as part of their year, and can add the in-person retreat.</p></details>
      <details><summary>What’s the difference between joining in person and online?</summary><p>Both include every teaching session live, with recordings to keep. In person you also share the field of practice: chanting in the same room, holding silence together, and letting the forest, garden and sea of Cortes Island slow everything down. Online, you bring the teachings straight into your own daily life, without travel.</p></details>
      <details><summary>How demanding is the schedule?</summary><p>Serious, but spacious. Each full day has two sessions of two and a half hours, alternating with self-guided practice, meals and rest. Practices are invitational: you always choose how deeply to engage.</p></details>
      <details><summary>Is everything recorded?</summary><p>Almost everything. A few practices depend on a live container, and any esoteric mantra is given orally only, with the recording paused. If you can’t attend a session live, watch the recording at the same time each day to keep the retreat rhythm, and let us know at <a href="mailto:sadhana@embodiedphilosophy.com">sadhana@embodiedphilosophy.com</a>.</p></details>
      <details><summary>Is this an initiation, or a wellness program?</summary><p>Neither. It is a careful, contemplative engagement with a historically grounded tradition, offered with respect for the limits of an open, hybrid program. Jacob and Nataraj guide the practice; they don’t confer lineage initiation, and nothing is forced or “opened” on a schedule.</p></details>
      <details><summary>How do I get to Cortes Island?</summary><p>Most guests travel to Campbell River on Vancouver Island (by air from Vancouver, or by road and ferry), then take two short BC Ferries crossings, to Quadra Island and on to Cortes. Ferry schedules are limited, so plan to reach Cortes by mid-afternoon on July 10. Hollyhock’s own <a href="https://hollyhock.ca/" target="_blank" rel="noopener">travel information</a> has the details.</p></details>
      <details><summary>Can I share a room with a friend or partner?</summary><p>Yes. Choose a shared room and tell us who you’re sharing with when we confirm your booking, or we’ll pair you with a roommate. Hollyhock assigns roommates by gender unless you request otherwise.</p></details>
      <details><summary>Can I come for only part of the week?</summary><p>The retreat is built as one seven-day arc, so we ask in-person guests to stay for the whole week. Online, you can join the sessions that fit your schedule and catch up on the recordings.</p></details>
    </div>
  </div>
</section>

<section class="bh-close" id="reserve">
  <div class="bh-wrap">
    <p class="bh-eyebrow" style="color: var(--sun)">July 10–16, 2027 · Hollyhock or online</p>
    <h2>Come home to <em>the heart</em></h2>
    <p>Rest in the pause between two breaths, let feeling ripen into <i>rasa</i>, and discover that the heart you have been studying all year is the very awareness reading these words.</p>
    <div class="bh-cta">
      <a class="bh-btn" href="#pricing">Reserve your place</a>
      <span class="bh-contact">Questions? <code>hello@embodiedphilosophy.com</code></span>
    </div>
  </div>
</section>
`;
