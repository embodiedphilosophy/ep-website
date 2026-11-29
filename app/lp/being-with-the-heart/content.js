// Static markup for the Being With the Heart page (the Sādhana School summer retreat), above and below the live
// pricing section (Pricing.js). Classes are prefixed bh- (styles in being-with-the-heart.css, adapted from the
// Way of the Waves page). Artwork is the site's Kalighat paintings; Hollyhock photos can go in once we have
// their media kit (add them to ep-media and a .bh-gal block in the Hollyhock section).
export const TOP = `
<section class="bh-hero">
  <div class="bh-wrap">
    <div class="bh-hero-grid">
      <div>
        <p class="bh-eyebrow">Sādhana School · Summer Retreat · July 10–16, 2027</p>
        <h1>Being With the <em>Heart</em></h1>
        <p class="bh-lede">The Sahṛdaya Summer Immersion. Seven days of meditation, chant and close study with Jacob Kyle at Hollyhock, on the shore of Cortes Island in British Columbia, or online from wherever you are. The year of Sādhana School gathers here, and newcomers are warmly welcome.</p>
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
        <img decoding="async" class="bh-art" src="/mirror.webp" alt="Kalighat painting of a woman at her mirror">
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
        <div><h3>Chant &amp; Contemplation</h3><p>Hymns from the Śaiva and Śākta traditions, guided contemplation, and evenings of kirtan and fireside conversation. Practice with rigor, not blind belief.</p></div>
      </div>
    </div>
    <div>
      <div class="bh-day">
        <h3>A day at Hollyhock</h3>
        <p class="bh-sub">Pacific time, with Eastern time for the live online sessions. Everything outside the two sessions is an invitation.</p>
        <ol>
          <li><time>6:30</time><div><b>Morning movement or silent sitting</b><small>Hollyhock’s morning yoga, or quiet practice on your own (in person)</small></div></li>
          <li><time>8:00</time><div><b>Breakfast</b></div></li>
          <li><time>9:00</time><div><b>Morning session</b><small>Meditation, haṃsa and textual teaching · 12pm ET online</small></div></li>
          <li><time>12:30</time><div><b>Lunch</b></div></li>
          <li><time>13:30</time><div><b>Free afternoon</b><small>Forest trails, the beach, kayaking, the hot tubs and sauna, bodywork, or rest</small></div></li>
          <li><time>15:30</time><div><b>Afternoon session</b><small>Deepening, chant and contemplation · 6:30pm ET online</small></div></li>
          <li><time>18:30</time><div><b>Dinner</b></div></li>
          <li><time>20:00</time><div><b>Evening (optional)</b><small>Fireside chats and kirtan on some nights (in person)</small></div></li>
        </ol>
      </div>
      <div class="bh-arc">
        <div><b>Arrive</b>Saturday July 10: check-in from 3pm, opening session at 5pm PT (8pm ET), welcome dinner.</div>
        <div><b>Settle in</b>Five full days, July 11–15, of practice, study and spacious free time.</div>
        <div><b>Return</b>Friday July 16: closing session at 9am PT (12pm ET), then a farewell lunch and departures.</div>
      </div>
    </div>
  </div>
</section>

<section class="bh-hosts" id="arc">
  <div class="bh-wrap">
    <p class="bh-eyebrow">The practice arc</p>
    <h2>Seven days, one <em>homecoming</em></h2>
    <ol class="bh-arclist">
      <li><span>Opening</span><b>Returning to the Heart</b><p>Arrival, orientation, and the first sitting together.</p></li>
      <li><span>Day 2</span><b>The Swan of Breath</b><p><i>Haṃsa</i> and the space between two breaths.</p></li>
      <li><span>Day 3</span><b>The Heart of Recognition</b><p>The <i>Pratyabhijñāhṛdaya</i>: recognition as homecoming.</p></li>
      <li><span>Day 4</span><b>The Fierce Heart</b><p>Meeting intensity without contraction, with the goddess of the Winter season.</p></li>
      <li><span>Day 5</span><b>The Singing Heart</b><p>Poetry, hymn and <i>rasa</i>, with the songs of Utpaladeva.</p></li>
      <li><span>Closing</span><b>Becoming Sahṛdaya</b><p>Integration, and carrying the practice home.</p></li>
    </ol>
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
    <p class="bh-eyebrow">Your teacher</p>
    <h2>Guided by <em>Jacob Kyle</em></h2>
    <div class="bh-host-grid">
      <article class="bh-host">
        <img decoding="async" class="bh-face" src="/lp/way-of-the-waves/jacob-kyle.jpg" alt="Jacob Kyle" style="object-position: 50% 40%">
        <h3>Jacob Kyle</h3>
        <p class="bh-role">Founding Director, Embodied Philosophy</p>
        <p>Jacob is a scholar-practitioner of Kashmir Śaiva philosophy and a doctoral candidate at the University of Oxford, where he researches Abhinavagupta and the Pratyabhijñā tradition. Since 2015 he has built Embodied Philosophy, home to Sādhana School, Tarka Journal and the CHITHEADS podcast. He trained in the contemplative lineage of Paul Muller-Ortega, and his teaching brings the texts of the tradition into conversation with daily practice.</p>
      </article>
      <article class="bh-host">
        <img decoding="async" class="bh-face" src="/woman-music.webp" alt="Kalighat painting of a woman playing a stringed instrument" style="object-position: 40% 50%">
        <h3>Sādhana School</h3>
        <p class="bh-role">A year of study and practice</p>
        <p>Three eight-week seasons and this summer immersion, in the non-dual Śākta-Śaiva tradition of Kashmir, with a community of practitioners walking the path together. Full-year students join the summer immersion online as part of their year, and can add the in-person retreat at Hollyhock. <a href="/sadhana-school" style="color: var(--sun)">More about Sādhana School</a></p>
      </article>
    </div>
  </div>
</section>

<section id="hollyhock">
  <div class="bh-wrap">
    <p class="bh-eyebrow">Where we’ll stay</p>
    <h2>Hollyhock, between <em>forest and sea</em></h2>
    <p class="bh-lede" style="margin-top: 18px">Our home for the week is Hollyhock, a retreat and learning centre founded in 1982 on Cortes Island, a remote island off Canada’s west coast. Its campus sits on 48 acres between seashore and forest, looking out over Desolation Sound, with gardens, trails and quiet corners connected by forest paths.</p>
    <p class="bh-lede" style="margin-top: 14px">Meals come from Hollyhock’s renowned kitchen: three organic, seasonal buffets a day, with vegetables, fruit, herbs and flowers from its one-acre garden. Gluten-free and vegan needs can be accommodated. <a href="https://hollyhock.ca/accommodations/" target="_blank" rel="noopener" style="color: var(--sea)">See Hollyhock’s rooms and campus</a>.</p>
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
        <li>Two daily sessions with Jacob, plus the opening and closing sessions</li>
        <li>Optional evening fireside chats and kirtan</li>
        <li>Use of the hot tubs, sauna, trails and campus</li>
        <li>Hollyhock’s morning yoga, naturalist walks and garden tours</li>
        <li>Recordings of every session to keep</li>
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
      <details><summary>How demanding is the schedule?</summary><p>Serious, but spacious. Each day has two formal sessions of about two and a half to three hours, balanced by generous free time. Practices are invitational: you always choose how deeply to engage.</p></details>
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
