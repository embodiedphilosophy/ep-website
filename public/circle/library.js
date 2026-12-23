/* Embodied Philosophy · My Course Library for Circle (ss.embodiedphilosophy.com/c/library): My Courses at the top (the course
   spaces the member has joined; course spaces are kept out of Circle's sidebar), then Courses · Learning Pathways · Certificate
   Programs, with a topic menu; what the member's plan doesn't open shows locked and links to where they can join.
   Loaded by public/circle/today.js (no extra Circle snippet needed). Draws the Library into the space, the same way as "This week"
   (no frame). Each member sees the rows their membership opens (the server decides), and can star items; stars are theirs alone.
   Removes itself when the member goes to another page. Data: /api/member/library (lib/library/load.js), /api/member/library/star.
   The courses come from Circle itself (the spaces of type course the member can open), filed by topic from the "Library Topics" tab (topic, second topic, format badge, note); plus Ops → Course Library and Settings → Library items. See docs/library-departments.md. */
(function () {
  if (window.__epLibrary) return; window.__epLibrary = true;

  var API = 'https://www.embodiedphilosophy.com';
  var PAGE = /^\/c\/library(-[a-z0-9]{3,10})?\/?$/;
  var SKEY = 'ep_library_session';
  var HOST = '[data-testid="circle-ai-shell-workspace-body"]';
  // /c/library?dept=Yoga%20philosophy opens with that topic chosen (the Wisdom School hub links here); ?kind=pathway opens a shelf
  function urlDept() { var m = /[?&]dept=([^&]+)/.exec(location.search); try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; } catch (e) { return ''; } }
  var state = { session: null, data: null, error: '', dept: urlDept(), kind: '', topic: '', msg: '', joined: null };
  // "Your courses": the course spaces this member has joined in Circle. Course spaces are kept out of the sidebar (every purchase
  // used to add a row), so this is where a member finds what they bought: the Library opens on it whenever they have any.
  // /c/library?dept=yours opens it too (welcome emails and the banner can link straight here).
  var KKEY = 'ep_library_kind';
  state.kind = (/[?&]kind=([a-z]+)/.exec(location.search) || [])[1] || store(KKEY) || '';
  state.topic = /^(yours|mine|your courses)$/i.test(state.dept) ? '' : state.dept;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function safeUrl(u) { return /^https?:\/\//.test(String(u || '')) ? u : ''; }
  // Circle's own addresses open in the same window (members stay in Circle); anything else opens in a new tab
  function link(u, html, cls) { u = safeUrl(u); if (!u) return '<span class="' + cls + '">' + html + '</span>'; var own = /^https:\/\/ss\.embodiedphilosophy\.com/.test(u); return '<a class="' + cls + '" href="' + esc(u) + '"' + (own ? '' : ' target="_blank" rel="noopener"') + '>' + html + '</a>'; }

  // ---- sign-in: Circle's identity token → our bearer session (same as the Schedule page) ----
  function waitForUser(tries) {
    var u = window.circleUser;
    if (u && u.signedIn !== false && u.identityToken) return Promise.resolve(u);
    if (tries <= 0) return Promise.reject(new Error('not signed in'));
    return new Promise(function (res) { setTimeout(res, 400); }).then(function () { return waitForUser(tries - 1); });
  }
  function signIn() {
    var saved = store(SKEY);
    if (saved) { try { var s = JSON.parse(saved); if (s.until > Date.now()) { state.session = s.session; return Promise.resolve(); } } catch (e) {} }
    return waitForUser(25).then(function (u) {
      return fetch(API + '/api/member/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identityToken: u.identityToken }) }).then(function (r) { return r.json(); });
    }).then(function (r) {
      if (!r.session) throw new Error('not signed in');
      state.session = r.session;
      store(SKEY, JSON.stringify({ session: r.session, until: Date.now() + 11 * 3600 * 1000 }));
    });
  }
  function call(path, body, again) {
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + state.session }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 401 && !again) { store(SKEY, null); return signIn().then(function () { return call(path, body, true); }); }
          if (!r.ok) { var e = new Error(j.error || 'Something went wrong. Please try again.'); e.status = r.status; throw e; }
          return j;
        });
      });
  }
  var CKEY = function () { return 'ep_library_data_' + ((window.circleUser && window.circleUser.email) || ''); };
  function keep() { if (state.data) store(CKEY(), JSON.stringify({ d: state.data, j: state.joined, s: state.spaces, p: state.progress })); }
  function cached() { try { var c = JSON.parse(store(CKEY()) || 'null'); if (c && c.d) { state.joined = c.j || null; state.spaces = c.s || []; state.progress = c.p || {}; return c.d; } return null; } catch (e) { return null; } }
  function load() {
    return Promise.all([call('/api/member/library'), access()]).then(function (r) { state.data = r[0]; state.error = ''; keep(); render(); return progress(); })
      .catch(function (e) { if (!state.data) state.error = e.message; });
  }
  // Lessons done in each Circle course they're in (read as the member, by the website): a course they've started moves up
  // into My Courses. Fetched after the page is drawn, so the Library never waits on it; a failure leaves things as they were.
  function progress() {
    var ids = (state.spaces || []).filter(function (sp) { return sp.type === 'course'; }).map(function (sp) { return sp.id; });
    if (!ids.length) return;
    return call('/api/member/library/progress', { spaces: ids }).then(function (r) { state.progress = r.progress || {}; keep(); render(); }, function () {});
  }
  // Which Circle spaces this member has joined, straight from Circle (same browser session), so a space they can't open
  // shows locked and its card goes to the checkout instead of Circle's "This is a private space" page.
  function access() {
    var out = {}, mine = [];
    function page(n) {
      return fetch('/internal_api/spaces?per_page=100&page=' + n, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (!j || !j.records) return;
          j.records.forEach(function (sp) {
            if (!sp || !sp.slug) return;
            // Circle says true for a space they're in and leaves the flag out for one they aren't (seen 22 Dec 2026), so only true counts
            out[sp.slug] = sp.is_space_member === true;
            if (out[sp.slug]) mine.push({ id: sp.id, slug: sp.slug, name: sp.name || '', type: sp.post_type || '' });
          });
          if (j.has_next_page && n < 5) return page(n + 1);
        });
    }
    // Every member is in some space: none at all means Circle changed its answer, so fall back to their plan rather than lock everything
    return page(1).then(function () { state.joined = mine.length ? out : null; state.spaces = mine; }, function () { state.joined = null; state.spaces = []; });
  }
  function slugOf(u) { var m = /^https:\/\/[^\/]+\/c\/([^\/?#]+)/.exec(u || ''); return m ? m[1] : ''; }
  // One card per course: a course listed twice (its website page and its Circle space) keeps the Circle one
  function dedupe(items) {
    var by = {}, out = [];
    items.forEach(function (i) {
      var k = fold(i.title).trim(), had = by[k];
      if (!had) { by[k] = i; out.push(i); return; }
      var keepNew = !slugOf(had.url) && slugOf(i.url), win = keepNew ? i : had, lose = keepNew ? had : i;
      var merged = Object.assign({}, win, { feature: !!(win.feature || lose.feature), checkout: win.checkout || lose.checkout, teachers: win.teachers || lose.teachers });
      out[out.indexOf(had)] = merged; by[k] = merged;
    });
    return out;
  }
  // My Courses: every course this member has joined in Circle (what they bought, and what their plan opens). A course the
  // Library lists uses its card; a Circle course the Library doesn't list yet still shows, from Circle's own name for it, so
  // no purchase is ever missing. Live events, then pay-what-you-can courses, then the rest.
  var EVENT = /event|symposium/i;
  function myCourses(items) {
    var seen = {}, seenT = {}, out = [];
    items.forEach(function (i) {
      var sl = slugOf(i.url), mineNow = i.owned || (state.joined && sl && state.joined[sl] === true);
      if (!mineNow || (sl && seen[sl]) || seenT[fold(i.title)]) return;
      if (sl) seen[sl] = 1; seenT[fold(i.title)] = 1; out.push(i);
    });
    if (!state.joined && !out.length) return [];
    (state.spaces || []).forEach(function (sp) {
      if (seen[sp.slug] || sp.type !== 'course') return;
      seen[sp.slug] = 1;
      out.push({ id: 'circle-' + sp.id, title: sp.name, url: 'https://ss.embodiedphilosophy.com/c/' + sp.slug, label: 'Course', teachers: '', note: '', level: '', topics: [], kind: 'course', noStar: true });
    });
    var rank = function (i) { return i.event || EVENT.test(i.label || '') ? 0 : i.feature ? 1 : 2; };
    return out.map(function (i, n) { return [rank(i), n, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
  }
  // The top of the page, in two parts. "My Courses": what they enrolled in themselves (bought, registered for, or a course that
  // doesn't come with a membership) and anything they've started (a lesson or more done). "Included with your membership":
  // the other courses their plan opens, not started yet. Admins are in every space, so only what they've started is theirs.
  function spaceOf(i) { var sl = slugOf(i.url); return (state.spaces || []).filter(function (sp) { return sp.slug === sl; })[0] || null; }
  function progressOf(i) { var sp = spaceOf(i), p = sp && state.progress && state.progress[sp.id]; return p && p.total ? p : null; }
  function groups(items, admin) {
    var mine = [], included = [];
    myCourses(items).forEach(function (i) {
      var p = progressOf(i), started = !!(p && p.done > 0);
      var enrolled = !admin && (!i.plan || i.locked || i.bought || /^circle-/.test(i.id || ''));
      (started || enrolled ? mine : included).push(i);
    });
    var rank = function (i) { var p = progressOf(i); return i.event || EVENT.test(i.label || '') ? 0 : p && p.done > 0 && p.done < p.total ? 1 : i.feature ? 2 : 3; };
    mine = mine.map(function (i, n) { return [rank(i), n, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
    return { mine: mine, included: included };
  }
  // A card is the member's own when it points at a Circle space they have joined
  function joinedItem(i) {
    if (i.owned) return true; // the server found it among the member's own Circle spaces
    if (!state.joined) return false;
    var m = /^https:\/\/[^\/]+\/c\/([^\/?#]+)/.exec(i.url || '');
    return !!(m && state.joined[m[1]] === true);
  }
  // A card is locked when it points at a Circle space this member hasn't joined (admins see everything open)
  function lockedItem(i) {
    if (!state.joined || (state.data && state.data.admin)) return false;
    var m = /^https:\/\/[^\/]+\/c\/([^\/?#]+)/.exec(i.url || '');
    return !!(m && state.joined[m[1]] === false);
  }

  function css() {
    if (document.getElementById('elb-css')) return;
    if (!document.querySelector('link[href*="Cormorant+Garamond"]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Inter:wght@400;500;600&display=swap'; document.head.appendChild(l); }
    var s = document.createElement('style'); s.id = 'elb-css';
    s.textContent = [
      '.elb{font-family:Inter,system-ui,sans-serif;color:#1E1A14;max-width:1180px;margin:0 auto;padding:28px 28px 64px;line-height:1.5;font-size:15px}',
      '.elb *{box-sizing:border-box}.elb a{text-decoration:none;color:inherit}.elb :focus-visible{outline:2px solid #A5432A;outline-offset:2px}',
      '.elb-h1{margin:0 0 20px;font:600 52px/1.05 "Cormorant Garamond",Georgia,serif;color:#1E1A14}',
      '.elb-sec{margin:0 0 44px}',
      '.elb-h2{display:flex;align-items:baseline;gap:10px;margin:0 0 16px;padding-bottom:8px;border-bottom:2px solid #20302A;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase}',
      '.elb-h2 small{font-size:12px;letter-spacing:0;color:#5A5346}',
      '.elb-h3{margin:22px 0 12px;font:600 12px Inter,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#5A5346}',
      '.elb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px;align-items:stretch}',
      '.elb-bar{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;margin:0 0 20px}',
      '.elb-seg{display:inline-flex;flex-wrap:wrap;border:1px solid #D8C9AE;border-radius:99px;background:#FBF8F1;padding:3px;gap:2px}',
      '.elb-seg button{min-height:42px;padding:0 18px;border:0;border-radius:99px;background:none;color:#1E1A14;font:500 14px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}',
      '.elb-seg button small{font-size:12px;color:#5A5346}.elb-seg button:hover{background:#F1E9DA}',
      '.elb-seg button[aria-pressed=true]{background:#20302A;color:#fff}.elb-seg button[aria-pressed=true] small{color:#D8C9AE}',
      '.elb-topic{display:inline-flex;align-items:center;gap:8px;font-size:14px;color:#5A5346}',
      '.elb-topic select{min-height:44px;padding:0 12px;border:1px solid #D8C9AE;border-radius:10px;background:#FBF8F1;color:#1E1A14;font:500 14px Inter,system-ui,sans-serif;max-width:280px}',
      '.elb-card{position:relative;background:#FAF5EB;border:1px solid #E2D6BE;border-radius:12px;padding:18px 20px;min-height:128px;display:flex;flex-direction:column;gap:12px}',
      '.elb-card:hover{border-color:#A5432A}',
      // My Courses: each course the member has, on its own brand colour (--elb-bg), so they stand out from the library below
      '.elb-prog{height:4px;border-radius:2px;background:rgba(30,26,20,.12);overflow:hidden;margin-top:auto}.elb-prog span{display:block;height:100%;background:#A5432A}',
      '.elb-progt{font-size:12px;color:#6B5F4F;margin-top:-4px}',
      '.elb-card.is-mine .elb-prog{background:rgba(251,248,241,.22)}.elb-card.is-mine .elb-prog span{background:#C9A24B}.elb-card.is-mine .elb-progt{color:#F1E4CC}',
      '.elb-more{margin-top:14px;background:none;border:1px solid #CDBF9F;border-radius:999px;padding:8px 16px;font:inherit;font-size:14px;color:#3A3226;cursor:pointer}.elb-more:hover{border-color:#A5432A;color:#A5432A}',
      '.elb-sub{margin:-6px 0 16px;color:#6B5F4F;font-size:14px}',
      '.elb-card.is-mine{background:var(--elb-bg);border-color:var(--elb-bg);color:#FBF8F1;box-shadow:0 6px 18px rgba(30,26,20,.16)}',
      '.elb-card.is-mine:hover{border-color:#C9A24B}',
      '.elb-card.is-mine .elb-t{color:#FBF8F1}.elb-card.is-mine .elb-by,.elb-card.is-mine .elb-tops,.elb-card.is-mine .elb-note{color:#F1E4CC}',
      '.elb-card.is-mine .elb-fmt{background:#C9A24B;color:#1E1A14}',
      '.elb-card.is-mine .elb-star{background:transparent;border-color:rgba(251,248,241,.45)}.elb-card.is-mine .elb-star svg{stroke:#FBF8F1}',
      '.elb-card.is-mine .elb-star[aria-pressed=true]{background:#C9A24B;border-color:#C9A24B}.elb-card.is-mine .elb-star[aria-pressed=true] svg{fill:#1E1A14;stroke:#1E1A14}',
      '.elb-card.is-mine.no-star .elb-t,.elb-card.is-mine.no-star .elb-lab{padding-right:0}',
      '.elb-lab{padding-right:54px;min-height:24px}',
      '.elb-fmt{display:inline-block;padding:3px 10px;border-radius:99px;background:#F1E4CC;color:#7A3220;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}',
      '.elb-note{font-size:12px;color:#5A5346;letter-spacing:.02em}',
      '.elb-card.is-locked{background:#F4EDDF}.elb-card.is-locked .elb-t{color:#5A5346}',
      '.elb-lock{display:inline-flex;align-items:center;gap:6px;margin-left:8px;font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#5A5346}',
      '.elb-lock svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.8}',
      '.elb-get{font-size:13px;font-weight:600;color:#A5432A;text-decoration:underline;text-underline-offset:3px}',
      '.elb-t{margin:0;padding-right:48px;font:600 23px/1.2 "Cormorant Garamond",Georgia,serif;color:#1E1A14}',
      '.elb-t a::after{content:"";position:absolute;inset:0;border-radius:12px}',
      '.elb-by{font-size:13px;color:#5A5346;margin-top:auto}',
      '.elb-star{position:absolute;top:14px;right:14px;z-index:2;width:44px;height:44px;border-radius:50%;border:1px solid #D8C9AE;background:#fff;display:grid;place-items:center;cursor:pointer;padding:0}',
      '.elb-star svg{width:19px;height:19px;fill:none;stroke:#20302A;stroke-width:1.6}',
      '.elb-star[aria-pressed=true]{background:#20302A;border-color:#20302A}.elb-star[aria-pressed=true] svg{fill:#C9A24B;stroke:#C9A24B}',
      '.elb-search{display:flex;align-items:center;gap:10px;max-width:520px;margin:0 0 18px;padding:0 16px;min-height:46px;border:1px solid #D8C9AE;border-radius:99px;background:#FBF8F1}',
      '.elb-search:focus-within{border-color:#20302A}',
      '.elb-search svg{width:17px;height:17px;flex:none;fill:none;stroke:#5A5346;stroke-width:1.8}',
      '.elb-search input{flex:1;min-width:0;border:0;background:none;outline:none;font:400 15px Inter,system-ui,sans-serif;color:#1E1A14}',
      '.elb-search input::placeholder{color:#8A8170}',
      '.elb-clear{background:none;border:0;min-height:36px;padding:0 4px;color:#5A5346;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:3px}',
      '.elb-tops{font-size:12px;color:#5A5346}',
      '.elb-none{color:#5A5346;font-size:14px;margin:0}',
      '.elb-err{color:#9b2c16;font-size:14px;margin:0 0 12px}',
      '.elb-sk{height:128px;border-radius:12px;background:linear-gradient(90deg,#EADDC6 25%,#F3EADA 50%,#EADDC6 75%);background-size:200% 100%;animation:elbsh 1.4s ease-in-out infinite}',
      '@keyframes elbsh{to{background-position:-200% 0}}@media (prefers-reduced-motion:reduce){.elb-sk{animation:none}}',
      '@media (max-width:600px){.elb{padding:20px 16px 48px}.elb-h1{font-size:40px}.elb-seg{border-radius:14px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.7l6.1-.9z" stroke-linejoin="round"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  var GLASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5" stroke-linecap="round"/></svg>';
  // accents and case don't matter: "siva", "Śiva" and "SIVA" all find Śiva Sūtras
  function fold(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function matches(i, q) {
    var hay = fold([i.title, i.teachers, i.label, i.note, (i.topics || [i.department]).join(' ')].join(' '));
    return fold(q).split(/\s+/).filter(Boolean).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function searchBox() {
    return '<label class="elb-search">' + GLASS + '<input type="search" data-act="q" placeholder="Search the library by title, teacher or topic" aria-label="Search the library" value="' + esc(state.q || '') + '">' +
      (state.q ? '<button type="button" class="elb-clear" data-act="clear">Clear</button>' : '') + '</label>';
  }

  // ---- My Course Library: My Courses at the top, then the shelves (Courses · Learning Pathways · Certificate Programs) ----
  var KINDS = [{ key: 'course', label: 'Courses' }, { key: 'pathway', label: 'Learning Pathways' }, { key: 'certificate', label: 'Certificate Programs' }];
  // A space the member has joined in Circle is theirs, whatever their plan: a one-off buyer's course never shows locked
  function isLocked(i) { return !joinedItem(i) && (!!i.locked || lockedItem(i)); }
  // EP's brand colours, deep enough for cream text: green, terracotta, plum, oxblood, ochre, slate
  var COLOURS = ['#20302A', '#A5432A', '#7D3F52', '#83341F', '#8A6420', '#4A4438'];
  function card(i, stars, showTopics, mine, n) {
    var on = !!stars[i.id], locked = mine ? false : isLocked(i), href = locked ? (i.checkout || i.url) : i.url;
    var sub = [showTopics ? (i.topics || [i.department]).join(' · ') : '', i.level].filter(Boolean).join(' · ');
    return '<article class="elb-card' + (locked ? ' is-locked' : '') + (mine ? ' is-mine' : '') + (i.noStar ? ' no-star' : '') + '"' + (mine ? ' style="--elb-bg:' + COLOURS[n % COLOURS.length] + '"' : '') + '><div class="elb-lab">' + (i.label ? '<span class="elb-fmt">' + esc(i.label) + '</span>' : '') + (locked ? '<span class="elb-lock">' + LOCK + 'Locked</span>' : '') + '</div>' +
      (i.noStar ? '' : '<button type="button" class="elb-star" data-act="star" data-id="' + esc(i.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove star from ' : 'Star ') + esc(i.title) + '">' + STAR + '</button>') +
      '<h3 class="elb-t">' + link(href, esc(i.title), '') + '</h3>' + (sub ? '<div class="elb-tops">' + esc(sub) + '</div>' : '') + (i.note ? '<div class="elb-note">' + esc(i.note) + '</div>' : '') +
      (i.teachers ? '<div class="elb-by">' + esc(i.teachers) + '</div>' : '') + prog(i) + (locked && i.checkout ? '<span class="elb-get">See how to join</span>' : '') + '</article>';
  }
  function prog(i) {
    var p = progressOf(i); if (!p || !p.done) return '';
    return '<div class="elb-prog"><span style="width:' + Math.round(100 * p.done / p.total) + '%"></span></div><div class="elb-progt">' + (p.done >= p.total ? 'Finished' : p.done + ' of ' + p.total + ' lessons done') + '</div>';
  }
  function grid(list, stars, showTopics, mine) { return '<div class="elb-grid">' + list.map(function (i, n) { return card(i, stars, showTopics, mine, n); }).join('') + '</div>'; }

  function html() {
    function dbg(d) { return /epdebug=1/.test(location.search) ? '<p class="elb-none">Debug: ' + esc(JSON.stringify({ source: d.source, unavailable: d.unavailable })) + '</p>' : ''; }
    var head = '<h1 class="elb-h1">My Course Library</h1>';
    if (state.error && !state.data) return head + '<p class="elb-none">' + esc(state.error) + '</p>';
    var d = state.data;
    if (!d) return head + '<div class="elb-grid"><div class="elb-sk"></div><div class="elb-sk"></div><div class="elb-sk"></div></div>';
    if (!d.items.length) return head + '<p class="elb-none">The library is being filled in. Check back soon.</p>' + dbg(d);
    var stars = {}; d.stars.forEach(function (id) { stars[id] = 1; });
    d = Object.assign({}, d, { items: dedupe(d.items) });
    var q = String(state.q || '').trim();
    var msg = state.msg ? '<p class="elb-err" role="alert">' + esc(state.msg) + '</p>' : '';

    // Search: everything that matches, open ones first
    if (q) {
      var hits = d.items.filter(function (i) { return matches(i, q); }).sort(function (x, y) { return isLocked(x) - isLocked(y); });
      return head + searchBox() + msg + '<p class="elb-none" role="status" style="margin-bottom:22px">' + (hits.length ? hits.length + ' result' + (hits.length === 1 ? '' : 's') + ' for “' + esc(q) + '”' : 'Nothing in the library matches “' + esc(q) + '”. Try a shorter word, or browse below.') + '</p>' + (hits.length ? grid(hits, stars, true) : '');
    }

    // My Courses (theirs: enrolled or started), then Included with your membership, then the rest of the library
    var g = groups(d.items, d.admin), mine = g.mine, included = g.included;
    var starred = d.items.filter(function (i) { return stars[i.id]; });
    var top = '<section class="elb-sec" id="elb-mine" aria-labelledby="elb-mine-h"><h2 class="elb-h2" id="elb-mine-h">My Courses' + (mine.length ? ' <small>' + mine.length + '</small>' : '') + '</h2>' +
      (mine.length ? grid(mine, stars, false, true) : '<p class="elb-none">' + (d.admin ? 'Courses you start appear here.' : included.length ? 'Courses you enroll in or start appear here. Everything your membership includes is just below.' : 'When you join a course, it appears here. Browse the library below to find one.') + '</p>') +
      (starred.length ? '<h3 class="elb-h3">Starred</h3>' + grid(starred, stars, false) : '') + '</section>';
    var FEW = 6, many = included.length > FEW && !state.allIncluded;
    var inc = included.length ? '<section class="elb-sec" id="elb-inc" aria-labelledby="elb-inc-h"><h2 class="elb-h2" id="elb-inc-h">' + (d.admin ? 'Open to you as an admin' : 'Included with your membership') + ' <small>' + included.length + '</small></h2>' +
      '<p class="elb-sub">' + (d.admin ? 'Every course, open. Start one and it moves up into My Courses.' : 'Yours to open any time. Start one and it moves up into My Courses.') + '</p>' +
      grid(many ? included.slice(0, FEW) : included, stars, false) +
      (included.length > FEW ? '<button type="button" class="elb-more" data-act="more">' + (many ? 'Show all ' + included.length : 'Show fewer') + '</button>' : '') + '</section>' : '';
    var shown = {}; mine.concat(included).forEach(function (i) { shown[i.url] = 1; });

    // The shelves, toggled like the website's course library; a member's plan decides what is open, the rest shows locked
    // Below: what they don't have yet (locked ones link to where to join); what's already above isn't shown twice
    var rest = d.items.filter(function (i) { return !shown[i.url]; });
    var counts = {}; KINDS.forEach(function (k) { counts[k.key] = rest.filter(function (i) { return (i.kind || 'course') === k.key; }).length; });
    var kinds = KINDS.filter(function (k) { return counts[k.key]; });
    var kind = kinds.some(function (k) { return k.key === state.kind; }) ? state.kind : (kinds[0] || KINDS[0]).key;
    var shelf = rest.filter(function (i) { return (i.kind || 'course') === kind; });
    var topics = []; shelf.forEach(function (i) { (i.topics || [i.department]).forEach(function (t) { if (t && topics.indexOf(t) < 0) topics.push(t); }); });
    var order = (d.departments || []).map(function (x) { return x.name; });
    topics.sort(function (x, y) { return (order.indexOf(x) + 1 || 999) - (order.indexOf(y) + 1 || 999); });
    var topic = topics.filter(function (t) { return t.toLowerCase() === String(state.topic || '').toLowerCase(); })[0] || '';
    if (!topic && state.topic && !state.kindSet) { // a ?dept= topic: open the shelf that has it
      var k2 = KINDS.filter(function (k) { return rest.some(function (i) { return (i.kind || 'course') === k.key && (i.topics || [i.department]).some(function (t) { return t.toLowerCase() === state.topic.toLowerCase(); }); }); })[0];
      if (k2 && k2.key !== kind) { state.kind = k2.key; state.kindSet = true; return html(); }
    }
    if (topic) shelf = shelf.filter(function (i) { return (i.topics || [i.department]).indexOf(topic) >= 0; });
    var LV = { Foundations: 0, Deepening: 1, Advanced: 2 };
    shelf.sort(function (x, y) { return (isLocked(x) - isLocked(y)) || ((LV[x.level] || 0) - (LV[y.level] || 0)); });
    var seg = '<div class="elb-seg" role="group" aria-label="Show">' + kinds.map(function (k) {
      return '<button type="button" data-act="kind" data-kind="' + k.key + '" aria-pressed="' + (k.key === kind) + '">' + k.label + ' <small>' + counts[k.key] + '</small></button>'; }).join('') + '</div>';
    var pick = topics.length > 1 ? '<label class="elb-topic"><span>Topic</span><select data-act="topic"><option value="">All topics</option>' + topics.map(function (t) {
      return '<option value="' + esc(t) + '"' + (t === topic ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>' : '';
    var browse = !rest.length ? '' : '<section class="elb-sec" aria-labelledby="elb-all-h"><h2 class="elb-h2" id="elb-all-h">' + (mine.length || included.length ? 'More in the library' : 'Browse the library') + '</h2><div class="elb-bar">' + seg + pick + '</div>' +
      (shelf.length ? grid(shelf, stars, !topic) : '<p class="elb-none">Nothing here yet.</p>') + '</section>';
    return head + searchBox() + msg + top + inc + browse + dbg(d);
  }

  var root = null;
  function render() { if (root && document.body.contains(root)) root.innerHTML = html(); }
  function onClick(e) {
    var t = e.target.closest('[data-act]');
    if (!t || !root.contains(t)) return;
    var a = t.dataset.act;
    if (a === 'kind') { state.kind = t.dataset.kind; state.kindSet = true; state.topic = ''; store(KKEY, state.kind); render(); }
    else if (a === 'clear') { state.q = ''; render(); focusSearch(); }
    else if (a === 'more') { state.allIncluded = !state.allIncluded; render(); }
    else if (a === 'star') {
      var id = t.dataset.id, d = state.data, was = d.stars.indexOf(id) >= 0;
      // the star changes at once; if saving fails it goes back and says so
      d.stars = was ? d.stars.filter(function (x) { return x !== id; }) : d.stars.concat(id); state.msg = ''; keep(); render();
      call('/api/member/library/star', { id: id, on: !was }).catch(function (er) {
        d.stars = was ? d.stars.concat(id) : d.stars.filter(function (x) { return x !== id; }); state.msg = er.message; keep(); render();
      });
    }
  }

  // Typing re-draws the cards; the box is redrawn too, so put the cursor back where it was
  function focusSearch(pos) {
    var inp = root && root.querySelector('input[data-act="q"]'); if (!inp) return;
    inp.focus(); var n = pos == null ? inp.value.length : pos; try { inp.setSelectionRange(n, n); } catch (e) {}
  }
  function onInput(e) {
    var t = e.target; if (!t || t.dataset.act !== 'q') return; // the topic menu is handled on change
    var pos = t.selectionStart; state.q = t.value; render(); focusSearch(pos);
  }

  function mount() {
    if (!PAGE.test(location.pathname)) return;
    if (root && document.body.contains(root)) return;
    var box = document.querySelector(HOST);
    if (!box) return;
    for (var i = 0; i < box.children.length; i++) box.children[i].style.display = 'none';
    root = document.createElement('div'); root.__box = box;
    root.className = 'elb'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Library');
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.act === 'topic') { state.topic = e.target.value; render(); } });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.dataset && e.target.dataset.act === 'q' && state.q) { state.q = ''; render(); focusSearch(); } });
    box.insertBefore(root, box.firstChild);
    render();
  }
  // Leaving the page: take our page out and give Circle's back
  function unmount() {
    if (!root) return;
    var box = root.__box; root.remove(); root = null;
    if (box) for (var i = 0; i < box.children.length; i++) box.children[i].style.display = '';
  }

  var started = false;
  function start() {
    if (started || !PAGE.test(location.pathname)) return;
    started = true; css();
    state.data = cached(); mount(); render();
    signIn().then(function () { mount(); return load(); })
      .catch(function () { state.error = 'Please sign in to Circle to see the library.'; })
      .then(function () { mount(); render(); });
  }
  start();
  var t = null;
  new MutationObserver(function () {
    if (t) return;
    t = setTimeout(function () {
      t = null;
      if (!PAGE.test(location.pathname)) { unmount(); return; }
      start(); if (started) mount();
    }, 250);
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('popstate', function () { if (!PAGE.test(location.pathname)) unmount(); });
})();
