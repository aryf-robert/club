{
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- network picture ---------- */
const s = document.getElementById('net');
const layers = [
  {h:'You bring', short:'Bring', n:['Curiosity','A problem to solve','Any major']},
  {h:'Workshops', short:'Learn', n:[0,0,0,0]},
  {h:'Build nights', short:'Build', n:[0,0,0,0]},
  {h:'You leave with', short:'Leave with', n:['A shipped project','A team']}
];
const route = [1,2,1,0];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const draw = () => {
  const W = s.clientWidth, H = s.clientHeight;
  if (!W || !H) return;
  const narrow = W < 560;
  const ml = narrow ? 24 : 170, mr = narrow ? 24 : 170, top = 52, bot = 20;
  const L = layers.length;
  const pts = layers.map((l, i) => {
    const x = ml + i * (W - ml - mr) / (L - 1);
    return l.n.map((_, j) => [x, top + (j + .5) * (H - top - bot) / l.n.length]);
  });
  let g = '';
  for (let i = 0; i < L - 1; i++) for (const a of pts[i]) for (const b of pts[i + 1])
    g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#8fb4ff" stroke-opacity=".28" stroke-width="1.2"/>`;
  const rp = route.map((j, i) => pts[i][j]);
  const d = 'M' + rp.map(p => p.join(' ')).join(' L');
  g += `<path id="rt" d="${d}" fill="none" stroke="#e0115f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const r = narrow ? 9 : 13;
  pts.forEach((col, i) => col.forEach((p, j) => {
    const on = route[i] === j;
    g += `<circle cx="${p[0]+2}" cy="${p[1]+3}" r="${r}" fill="#050f2a" opacity=".6"/>`;
    g += `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${on ? '#e0115f' : '#14306e'}" stroke="${on ? '#ff8ab4' : '#8fb4ff'}" stroke-width="2"/>`;
    g += `<circle cx="${p[0]-r*.35}" cy="${p[1]-r*.35}" r="${r*.28}" fill="#fff" opacity=".55"/>`;
    const lab = layers[i].n[j];
    if (!narrow && typeof lab === 'string') {
      const left = i === 0;
      g += `<text x="${p[0] + (left ? -r - 12 : r + 12)}" y="${p[1] + 5}" text-anchor="${left ? 'end' : 'start'}" fill="#fff" font-size="15" font-weight="${on ? 700 : 400}">${esc(lab)}</text>`;
    }
  }));
  layers.forEach((l, i) => {
    const x = pts[i][0][0];
    const anchor = i === 0 ? 'start' : i === L - 1 ? 'end' : 'middle';
    const dx = i === 0 ? -r : i === L - 1 ? r : 0;
    g += `<text x="${x + dx}" y="22" text-anchor="${anchor}" fill="#a9b8e3" font-size="14" font-weight="700">${esc(W < 820 ? l.short : l.h)}</text>`;
  });
  if (!still) g += `<circle r="${r*.55}" fill="#fff"><animateMotion dur="3.2s" repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear"><mpath href="#rt"/></animateMotion></circle>`;
  s.innerHTML = g;
};
const netRO = new ResizeObserver(draw);
netRO.observe(s);

/* ---------- events ---------- */
const events = [
  {d:'2026-12-10', t:'6:00 pm', tag:'Showcase', title:'End-of-term showcase', where:'Innovation Lab, Room 204', text:'Fall teams demo what they built this term. Open to everyone, with snacks and a vote for the people’s choice award.'},
  {d:'2027-01-21', t:'6:00 pm', tag:'Social', title:'Spring kickoff and team matching', where:'Student Union, Hall B', text:'Meet the club, hear project pitches and find a team. New members especially welcome.'},
  {d:'2027-01-28', t:'6:00 pm', tag:'Workshop', title:'Prompting and evaluating language models', where:'Innovation Lab, Room 204', text:'Write prompts that hold up, then measure them with a small test set instead of guessing.'},
  {d:'2027-02-11', t:'6:00 pm', tag:'Workshop', title:'Build a retrieval app over your own notes', where:'Innovation Lab, Room 204', text:'Turn a folder of documents into a question-answering tool, and learn where it fails.'},
  {d:'2027-02-27', t:'10:00 am', tag:'Hackathon', title:'24-hour campus hackathon', where:'Engineering Atrium', text:'Theme announced at the opening. Teams of up to four; meals provided. Registration opens in January.'},
  {d:'2027-03-04', t:'6:00 pm', tag:'Talk', title:'Paper club: how image models learn', where:'Library, Seminar Room 3', text:'A gentle walk through one landmark paper, with diagrams instead of equations.'},
  {d:'2027-03-18', t:'6:00 pm', tag:'Talk', title:'Roundtable: AI, privacy and campus life', where:'Student Union, Hall B', text:'Students and faculty discuss where AI tools help and where they cross a line.'},
  {d:'2027-04-08', t:'6:00 pm', tag:'Workshop', title:'Ship it: deploying your project to the web', where:'Innovation Lab, Room 204', text:'Get your project online with a public link before Demo Day.'},
  {d:'2027-04-22', t:'5:30 pm', tag:'Showcase', title:'Spring Demo Day', where:'Engineering Atrium', text:'Every spring team presents. Guests from local companies and research labs attend.'}
];
const parse = str => { const [y, m, dd] = str.split('-').map(Number); return new Date(y, m - 1, dd); };
const now = new Date(); const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const upcoming = events.filter(e => parse(e.d) >= today);
const tags = ['All', ...new Set(upcoming.map(e => e.tag))];
let filter = 'All';
const chips = document.getElementById('chips');
const elist = document.getElementById('elist');
const renderEvents = () => {
  chips.innerHTML = tags.map(t => `<button class="chip" type="button" data-t="${esc(t)}" aria-pressed="${t === filter}">${esc(t)}</button>`).join('');
  const shown = upcoming.filter(e => filter === 'All' || e.tag === filter);
  const nextD = upcoming[0] && upcoming[0].d;
  elist.innerHTML = shown.length ? shown.map(e => {
    const dt = parse(e.d);
    const wd = dt.toLocaleDateString('en-US', {weekday:'short'});
    const mo = dt.toLocaleDateString('en-US', {month:'short', year:'numeric'});
    const isNext = e.d === nextD;
    return `<li class="ev${isNext ? ' next' : ''}"><div class="date"><b>${dt.getDate()}</b><span>${wd}, ${mo}</span></div>
      <div><span class="tag">${esc(e.tag)}</span>${isNext ? '<span class="nextflag">Next up</span>' : ''}<h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div>
      <div class="meta">${esc(e.t)}<br>${esc(e.where)}</div></li>`;
  }).join('') : '<li class="empty">No upcoming events of this kind yet. Check back soon.</li>';
};
chips.addEventListener('click', ev => { const b = ev.target.closest('.chip'); if (!b) return; filter = b.dataset.t; renderEvents(); });
renderEvents();

/* ---------- projects ---------- */
const projects = [
  {title:'Study buddy for intro chemistry', text:'A tutor that quizzes students on lecture notes and explains wrong answers step by step.', stack:'Language model, retrieval, web app', shape:'flask'},
  {title:'Dining hall crowd forecast', text:'Predicts how busy each dining hall will be in the next hour from past swipe counts.', stack:'Time-series model, dashboard', shape:'chart'},
  {title:'Sign alphabet trainer', text:'Uses a laptop camera to give feedback while learners practise fingerspelling.', stack:'Hand-pose model, browser', shape:'hand'},
  {title:'Accessible lecture captions', text:'Live captions with course-specific vocabulary, plus a searchable transcript after class.', stack:'Speech recognition, custom vocabulary', shape:'wave'}
];
const art = {
  flask:'<path d="M26 8h20M30 8v18L14 58a6 6 0 0 0 5 8h34a6 6 0 0 0 5-8L42 26V8" fill="#14306e" stroke="#8fb4ff" stroke-width="3"/><path d="M19 52h34l4 8a3 3 0 0 1-3 4H18a3 3 0 0 1-3-4z" fill="#e0115f"/>',
  chart:'<rect x="8" y="40" width="12" height="24" rx="2" fill="#14306e" stroke="#8fb4ff" stroke-width="2"/><rect x="26" y="26" width="12" height="38" rx="2" fill="#14306e" stroke="#8fb4ff" stroke-width="2"/><rect x="44" y="12" width="12" height="52" rx="2" fill="#e0115f"/>',
  hand:'<path d="M22 64V30a5 5 0 0 1 10 0v-14a5 5 0 0 1 10 0v14a5 5 0 0 1 10 0v24c0 6-5 10-11 10z" fill="#14306e" stroke="#8fb4ff" stroke-width="3"/><circle cx="37" cy="14" r="5" fill="#e0115f"/>',
  wave:'<path d="M6 36h8l5-16 8 32 8-40 8 44 6-24 5 4h12" fill="none" stroke="#8fb4ff" stroke-width="3.5" stroke-linejoin="round"/><circle cx="35" cy="12" r="5" fill="#e0115f"/>'
};
document.getElementById('pgrid').innerHTML = projects.map(p => `<article class="pcard"><svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">${art[p.shape]}</svg><div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><small>Built with: ${esc(p.stack)}</small></div></article>`).join('');

/* ---------- officers ---------- */
const team = [
  ['Maya Okafor','President'],['Daniel Reyes','Vice president'],['Priya Natarajan','Workshops lead'],
  ['Sam Whitfield','Projects lead'],['Lena Kowalski','Outreach and partnerships'],['Jordan Lee','Treasurer']
];
const hues = ['#e0115f','#1f4fd1','#0b1f4b','#7a2bd1','#0f7c6e','#c2410c'];
document.getElementById('tgrid').innerHTML = team.map(([n, r], i) => `<div class="person"><div class="av" style="background:${hues[i % hues.length]}">${esc(n.split(' ').map(w => w[0]).join(''))}</div><div><h3>${esc(n)}</h3><span>${esc(r)}</span></div></div>`).join('');
const tnote = document.createElement('p'); tnote.className = 'note'; tnote.textContent = 'Officer names are sample content.';
document.getElementById('tgrid').after(tnote);

/* ---------- join form ---------- */
const interests = ['Language models','Computer vision','Data science','Robotics','AI ethics','Design and product'];
document.getElementById('checks').innerHTML = interests.map((t, i) => `<label for="int${i}"><input type="checkbox" id="int${i}" value="${esc(t)}">${esc(t)}</label>`).join('');
const form = document.getElementById('form'), err = document.getElementById('err'), done = document.getElementById('done');
form.addEventListener('submit', ev => {
  ev.preventDefault();
  const name = document.getElementById('fname').value.trim();
  const email = document.getElementById('femail').value.trim();
  if (!name) { err.textContent = 'Please add your name.'; document.getElementById('fname').focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; document.getElementById('femail').focus(); return; }
  err.textContent = '';
  const picked = [...form.querySelectorAll('#checks input:checked')].map(c => c.value);
  done.textContent = `Thanks, ${name.split(' ')[0]}! This page isn't connected to a sign-up list yet, so nothing was sent. Once it is, the welcome email will go to ${email}` + (picked.length ? ` and we'll point you to sessions on ${picked.join(', ').toLowerCase()}.` : '.');
  done.classList.add('show');
});
}
