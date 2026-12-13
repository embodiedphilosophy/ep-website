// Static markup for the Being With the Heart page (the Sādhana School summer retreat), above and below the live
// pricing section (Pricing.js). Classes are prefixed bh- (styles in being-with-the-heart.css, adapted from the
// Way of the Waves page). Like Way of the Waves, the page uses photos of the retreat center rather than artwork: Akera's
// own photos, loaded from akera.us for now (as Way of the Waves does for Encanta); move them onto ep-media to self-host.
export const TOP = `
<section class="bh-hero">
  <div class="bh-wrap">
    <div class="bh-hero-grid">
      <div>
        <p class="bh-eyebrow">Sādhana School · Summer Retreat · August 20–26, 2027</p>
        <h1>Being With the <em>Heart</em></h1>
        <p class="bh-lede">The Sahṛdaya Summer Immersion. Seven days of meditation, chant and close study with Jacob Kyle and Nataraj Chaitanya at Akera, a 123-acre retreat sanctuary in the Catskill Mountains of New York, or online from wherever you are. The year of Sādhana School gathers here, and newcomers are warmly welcome.</p>
        <div class="bh-cta">
          <a class="bh-btn" href="#pricing">Reserve your place</a>
          <p class="bh-from">In person from <strong>$1,597</strong>, all meals included · online $797</p>
        </div>
      </div>
      <div class="bh-ph" id="hero-photo"><img decoding="async" src="https://akera.us/the-land/2026/02/the-dome-5.jpg" alt="The Mothership, Akera’s great geodesic dome, and its deck on a summer day in the Catskills" style="object-position: 50% 60%"></div>
    </div>
    <div class="bh-facts">
      <div><b>7 days</b><span>Fri August 20 – Thu August 26, 2027</span></div>
      <div><b>Akera</b><span>The Catskills, New York · forest, meadow and pond</span></div>
      <div><b>In person or online</b><span>Live sessions, recordings to keep</span></div>
      <div><b>The heart of the year</b><span>Included online for full-year students</span></div>
    </div>
  </div>
</section>

<section class="bh-reunion" id="about">
  <div class="bh-wrap">
    <div class="bh-re-grid">
      <div class="bh-re-photo">
        <img decoding="async" src="https://akera.us/the-land/2026/02/sanctuary-salon-1.jpg" alt="The Sanctuary Salon at Akera, candlelit, with cushions laid out for practice">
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
        <h3>The daily rhythm at Akera</h3>
        <p class="bh-sub">August 21–25, Eastern time, so online sādhakas in the Americas keep the same clock as the room. Self-guided periods are part of the method, not gaps.</p>
        <ol>
          <li><time>6:30</time><div><b>Optional morning movement or silence</b><small>Movement in the Studio, or facilitated silent sitting in the dome (in person)</small></div></li>
          <li><time>8:00</time><div><b>Breakfast</b></div></li>
          <li><time>9:00</time><div><b>Morning session · study &amp; discussion</b><small>9:00–11:30 · orientation and core practice instruction</small></div></li>
          <li><time>11:30</time><div><b>Self-guided practice, journaling or rest</b></div></li>
          <li><time>12:30</time><div><b>Lunch</b></div></li>
          <li><time>13:30</time><div><b>Self-guided practice, walking or rest</b><small>The forest trails, the beaver pond, the sauna, hot tub and cold plunge</small></div></li>
          <li><time>14:30</time><div><b>Afternoon session · deepening &amp; contemplation</b><small>14:30–17:00 · chant, the day’s practice cycle, the text</small></div></li>
          <li><time>17:15</time><div><b>Office hours with Jacob or Nataraj</b><small>Announced daily, or personal time</small></div></li>
          <li><time>18:30</time><div><b>Dinner</b></div></li>
          <li><time>20:00</time><div><b>Evening</b><small>Fireside chats on two nights, kirtan with Nataraj in the dome on one (in person)</small></div></li>
        </ol>
      </div>
      <div class="bh-arc">
        <div><b>Arrive</b>Friday August 20: check-in from 3pm, Opening Session 4:00–6:30 pm ET, then dinner.</div>
        <div><b>Settle in</b>Five full days, August 21–25, on the daily rhythm, with two periods of <i>mauna</i>, sacred silence.</div>
        <div><b>Return</b>Thursday August 26: a closing session led with Sādhana School students, 9:00–11:30 am ET, then lunch and departures.</div>
      </div>
    </div>
  </div>
</section>

<section class="bh-hosts" id="arc">
  <div class="bh-wrap">
    <p class="bh-eyebrow">The practice arc</p>
    <h2>Seven days, one <em>homecoming</em></h2>
    <ol class="bh-arclist">
      <li><span>August 20 · evening</span><b>Entering the Heart</b><p>Orientation to the week and to <i>rasa</i> as our framework: experience as the “playhouse of consciousness.” We survey the seven days and set our <i>saṅkalpa</i>.</p></li>
      <li><span>August 21</span><b>The Swan of Breath</b><p>Morning: Sahṛdaya Meditation and the map of the subtle body. Afternoon: <i>haṃsa</i> and the pause between two breaths.</p></li>
      <li><span>August 22</span><b>The Vibratory Heart</b><p>Morning: mantra as the body of Śakti, re-patterning the felt sense of “I.” Afternoon: chant and contemplation as creative acts.</p></li>
      <li><span>August 23</span><b>The Heart of Recognition</b><p>Morning: Kṣemarāja’s <i>Pratyabhijñāhṛdaya</i>, recognition as homecoming. Afternoon: the senses as the heart’s own instruments of tasting.</p></li>
      <li><span>August 24</span><b>The Fierce Heart</b><p>Morning: fierce compassion as a face of grace, with the goddess of our Winter season. Afternoon: meeting intensity without contraction; poison drunk as nectar.</p></li>
      <li><span>August 25</span><b>The Singing Heart</b><p>Morning: Utpaladeva’s hymns and becoming a <i>sahṛdaya</i>. Afternoon: the final full session and the culminating practice.</p></li>
      <li><span>August 26 · morning</span><b>Becoming Sahṛdaya</b><p>Collaborative teaching led by Sādhana School students: turning a recognition into transmission. Closing integration and Q&amp;A.</p></li>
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
      <p class="bh-lede" style="margin-top: 18px">Those at Akera and those joining from home keep the same rhythm, the same practices and the same evening reports. The teaching and the heart of the practice are identical: no one is a secondary participant, and the online room is as real as the dome in the Catskills.</p>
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
    <p style="margin-top: 32px; color: rgba(246,241,231,.75); max-width: 70ch">Part of the Sādhana School year: full-year students join the summer immersion online as part of their year, and can add the in-person retreat at Akera. <a href="/sadhana-school" style="color: var(--sun)">More about Sādhana School</a></p>
  </div>
</section>

<section id="akera">
  <div class="bh-wrap">
    <p class="bh-eyebrow">Where we’ll stay</p>
    <h2>Akera, between <em>forest and meadow</em></h2>
    <p class="bh-lede" style="margin-top: 18px">Our home for the week is Akera, a 123-acre retreat sanctuary in the Catskill Mountains of New York, about two hours from New York City. It sits above the Rondout Valley between the Catskills and the Shawangunk Ridge: forest and rolling meadow, three miles of trails, a four-acre beaver pond, a spring-fed cave carved by an ancient glacier, horses in the pasture, and views of both sunrise and sunset.</p>
    <p class="bh-lede" style="margin-top: 14px">Our group will have the land to ourselves for the week. We practice in the Mothership, a 3,600 sq ft geodesic dome at the top of the property, and in the Studio, a post-and-beam barn with a sprung floor, and gather by the fire in the Grand Chalet and in the candlelit Sanctuary Salon.</p>
    <div class="bh-gal" aria-label="Photos of Akera">
      <div class="bh-ph"><img decoding="async" src="https://akera.us/__l5e/assets-v1/6a17678f-455d-412a-a811-4cad92174c64/the-land-hero-sunrise.jpg" alt="Sunrise over Akera’s meadow and the Catskill Mountains, with a sculpture in the foreground" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2026/02/the-dome-2.jpg" alt="Inside the Mothership, Akera’s geodesic dome, with its wall of gongs" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2026/01/lodge-wide.jpg" alt="The Studio, a wood-panelled practice barn laid out with mats and cushions" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2026/02/forest-trail-3.jpg" alt="The beaver pond at Akera, framed by forest" loading="lazy"></div>
      <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2026/02/scenic-spa-1.jpg" alt="Looking out from Akera’s barrel sauna to the sky" loading="lazy"></div>
    </div>
    <p class="bh-lede" style="margin-top: 24px">Meals are farm-to-table, cooked by Akera’s in-house chef from what the land and nearby farms have that week. Vegan, gluten-free and allergy needs can be accommodated. <a href="https://akera.us/the-land" target="_blank" rel="noopener" style="color: var(--sea)">Explore the land at Akera</a>.</p>
    <ul class="bh-amen">
      <li>The Mothership geodesic dome</li><li>Post-and-beam yoga studio</li><li>Farm-to-table meals</li>
      <li>Barrel sauna and cedar hot tub</li><li>Cold plunge and fire pits</li><li>Three miles of forest trails</li>
      <li>Four-acre beaver pond</li><li>Horses and a glacial cave</li><li>A guided walk of the land</li>
    </ul>
    <div class="bh-wings-wrap" id="rooms">
      <h3>Where you’ll sleep: four houses and the open land</h3>
      <p class="bh-lede" style="margin-top: 12px">Everyone stays on the land, so the week’s container holds from first sitting to last. Akera has ten bedrooms across four houses, built of wood, stone and hand-sculpted plaster, and glamping tents out on the land. Choose a tent of your own, a shared room with two separate beds (with a friend, or matched with a fellow retreatant), or a private room, a few of which have their own bathroom.</p>
      <div class="bh-wings">
        <div>
          <p class="bh-wing-name">The houses</p>
          <ol class="bh-rlist">
            <li><span class="bh-rnum">1</span><div><b>The Grand Chalet</b><small>A Swiss-style chalet at the centre of the land, with views from every window: four bedrooms, three bathrooms, a great room with a fireplace and a soaking tub</small><span class="bh-rtags"><span>Shared &amp; private rooms</span><span>Own bath (one room)</span></span></div></li>
            <li><span class="bh-rnum">2</span><div><b>Le Petite Chalet</b><small>Joined to the Grand Chalet by a footbridge: a loft bedroom looking out on sunrise and sunset over the Shawangunks, with a kitchenette and a deck facing the forest</small><span class="bh-rtags"><span>Private room</span></span></div></li>
            <li><span class="bh-rnum">3</span><div><b>The Sanctuary</b><small>A house of hand-sculpted Tadelakt plaster, with arches flowing room to room and heated floors: three bedrooms and a bonus room above the Sanctuary Salon</small><span class="bh-rtags"><span>Shared &amp; private rooms</span></span></div></li>
            <li><span class="bh-rnum">4</span><div><b>The Carriage House</b><small>The most secluded of the houses: a country cottage with a king bed (or two twins), its own bathroom and a private upstairs deck over the forest</small><span class="bh-rtags"><span>Private, own bath</span><span>Most secluded</span></span></div></li>
          </ol>
        </div>
        <div>
          <p class="bh-wing-name">On the land</p>
          <ol class="bh-rlist">
            <li><span class="bh-rnum">5</span><div><b>Glamping tents</b><small>A furnished tent of your own out on the land, close to the meadow, the fire pits and the stars, with shared bathrooms</small><span class="bh-rtags"><span>Private tent</span><span>Shared bath</span></span></div></li>
          </ol>
          <p class="bh-wing-note">Rooms are assigned once bookings close; tell us when you reserve if you have a preference or need step-free access. Jacob and Nataraj stay on the land with the group.</p>
        </div>
      </div>
      <div class="bh-gal" aria-label="Photos of Akera’s houses and rooms" style="margin-top: 28px">
        <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2023/07/The-Grand-Chalet-Room-3-1.jpg" alt="A Grand Chalet bedroom with two beds under a vaulted wooden ceiling and a wall of windows" loading="lazy"></div>
        <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2023/07/The-Grand-Chalet-Room-1-2.jpg" alt="A Grand Chalet bedroom with a carved wooden bed and a woven rug" loading="lazy"></div>
        <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2023/07/The-Grand-Chalet-Room-4-1.jpg" alt="A Grand Chalet bedroom beneath a painted sky mural" loading="lazy"></div>
        <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2023/07/Le-Petite-Chalet-Loft-1.jpg" alt="The loft bedroom of Le Petite Chalet, with large windows" loading="lazy"></div>
        <div class="bh-ph"><img decoding="async" src="https://akera.us/the-land/2026/01/carriage-house-wide.jpg" alt="The Carriage House, a wooden cottage among the trees" loading="lazy"></div>
      </div>
    </div>
    <p class="bh-ack">Akera sits above the Rondout Valley, the ancestral homeland of the Lenape-Munsee people.</p>
  </div>
</section>

<section id="included" style="padding-top: 0">
  <div class="bh-wrap">
    <p class="bh-eyebrow">The details</p>
    <h2>What’s included</h2>
    <div class="bh-incl">
      <div class="bh-yes"><h3>In person</h3><ul>
        <li>6 nights at Akera in the room type you choose</li>
        <li>All meals, from dinner on August 20 to lunch on August 26</li>
                <li>Two daily sessions with Jacob and Nataraj, plus the opening and closing sessions</li>
        <li>Optional evening fireside chats and kirtan</li>
        <li>Use of the sauna, cedar hot tub, cold plunge, fire pits and trails</li>
        <li>A guided walk of the land with Akera’s stewards</li>
        <li>Recordings of every session to keep</li>
        <li>Printed copies of the retreat guidebook, <i>The Sādhaka’s Sourcebook</i> and <i>Songs of Sādhana</i></li>
      </ul></div>
      <div class="bh-no"><h3>Not included</h3><ul>
        <li>Travel to and from Akera</li>
        <li>Bodywork and massage</li>
        <li>Sessions with Akera’s horses and other add-on experiences</li>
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
      <details><summary>What’s the difference between joining in person and online?</summary><p>Both include every teaching session live, with recordings to keep. In person you also share the field of practice: chanting in the same room, holding silence together, and letting the forest and meadows of the Catskills slow everything down. Online, you bring the teachings straight into your own daily life, without travel.</p></details>
      <details><summary>How demanding is the schedule?</summary><p>Serious, but spacious. Each full day has two sessions of two and a half hours, alternating with self-guided practice, meals and rest. Practices are invitational: you always choose how deeply to engage.</p></details>
      <details><summary>Is everything recorded?</summary><p>Almost everything. A few practices depend on a live container, and any esoteric mantra is given orally only, with the recording paused. If you can’t attend a session live, watch the recording at the same time each day to keep the retreat rhythm, and let us know at <a href="mailto:sadhana@embodiedphilosophy.com">sadhana@embodiedphilosophy.com</a>.</p></details>
      <details><summary>Is this an initiation, or a wellness program?</summary><p>Neither. It is a careful, contemplative engagement with a historically grounded tradition, offered with respect for the limits of an open, hybrid program. Jacob and Nataraj guide the practice; they don’t confer lineage initiation, and nothing is forced or “opened” on a schedule.</p></details>
      <details><summary>How do I get to Akera?</summary><p>Akera is in Woodbourne, New York, about two hours’ drive from New York City, with parking on site. The nearest airport is New York Stewart (SWF), about an hour away; JFK, LaGuardia and Newark are about two to two and a half hours. Without a car, take the Short Line bus from Port Authority to Monticello, then a short taxi or Uber. Plan to arrive by mid-afternoon on August 20. We’ll share an arrival guide, and help connect guests who want to share rides.</p></details>
      <details><summary>Can I share a room with a friend or partner?</summary><p>Yes. Choose a shared room and reserve the whole room for the two of you (each pays per person), or come on your own and we’ll match you with a fellow retreatant. Shared rooms have two separate beds.</p></details>
      <details><summary>What is glamping like?</summary><p>A furnished tent of your own, out on the land near the meadow and the fire pits, with shared bathrooms. It’s the simplest and closest-to-nature way to stay, and August nights in the Catskills are usually mild. If you’d rather have walls and a door, choose a room in one of the houses.</p></details>
      <details><summary>Can I come for only part of the week?</summary><p>The retreat is built as one seven-day arc, so we ask in-person guests to stay for the whole week. Online, you can join the sessions that fit your schedule and catch up on the recordings.</p></details>
    </div>
  </div>
</section>

<section class="bh-close" id="reserve">
  <div class="bh-wrap">
    <p class="bh-eyebrow" style="color: var(--sun)">August 20–26, 2027 · Akera or online</p>
    <h2>Come home to <em>the heart</em></h2>
    <p>Rest in the pause between two breaths, let feeling ripen into <i>rasa</i>, and discover that the heart you have been studying all year is the very awareness reading these words.</p>
    <div class="bh-cta">
      <a class="bh-btn" href="#pricing">Reserve your place</a>
      <span class="bh-contact">Questions? <code>hello@embodiedphilosophy.com</code></span>
    </div>
  </div>
</section>
`;
