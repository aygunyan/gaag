/* ===========================================================
   GAAG — main page scatter engine
   Projects come from the PROJECTS array below. To add a project,
   append an object — it is auto-placed into the chaotic scatter.
   (Later this array is fed from the upload form / CMS.)
   =========================================================== */

const PROJECTS = [
  {title:'Villa Solstice',   author:'GAAG',  location:'Yerevan',  status:'Completed 2024', tone:0},
  {title:'Linen House',      author:'GAAG',  location:'Tbilisi',  status:'In progress',    tone:1},
  {title:'Arch Hall',        author:'GAAG',  location:'Moscow',   status:'Completed 2023', tone:2},
  {title:'Kitchen No.7',     author:'GAAG',  location:'Yerevan',  status:'Concept',        tone:3},
  {title:'Blue Hour Dining', author:'GAAG',  location:'Dubai',    status:'Completed 2024', tone:4},
  {title:'Terracotta Bar',   author:'GAAG',  location:'Batumi',   status:'In progress',    tone:5},
  {title:'Garden Pavilion',  author:'GAAG',  location:'Yerevan',  status:'Concept',        tone:6},
  {title:'Stone Corridor',   author:'GAAG',  location:'Almaty',   status:'Completed 2022', tone:7},
  {title:'Warm Restaurant',  author:'GAAG',  location:'Tbilisi',  status:'Completed 2023', tone:8},
  {title:'Curved Ceiling',   author:'GAAG',  location:'Yerevan',  status:'In progress',    tone:0},
  {title:'Quiet Bedroom',    author:'GAAG',  location:'Moscow',   status:'Completed 2024', tone:2},
  {title:'Studio Office',    author:'GAAG',  location:'Yerevan',  status:'Concept',        tone:4},
  {title:'Terrace Light',    author:'GAAG',  location:'Dubai',    status:'Completed 2023', tone:6},
  {title:'Atrium Stair',     author:'GAAG',  location:'Batumi',   status:'In progress',    tone:1},
];

const TONES = [
  'linear-gradient(150deg,#cdbfae,#9c8a73 70%,#6a5a44)',
  'linear-gradient(160deg,#b8c2c6,#7d8a90 70%,#4f595e)',
  'linear-gradient(135deg,#d6d2cb,#a7a299 65%,#736d63)',
  'linear-gradient(140deg,#cfc9c0,#9a948c 60%,#6f6a63)',
  'linear-gradient(120deg,#cdb9a6,#9c7f63 70%,#6a4e36)',
  'linear-gradient(135deg,#caa090,#9a5740 65%,#6a2f1d)',
  'linear-gradient(150deg,#c7c0b6,#928a7c 65%,#5f574a)',
  'linear-gradient(145deg,#d8cfc4,#b3a596 65%,#7c6f5f)',
  'linear-gradient(155deg,#d3c3ad,#a98e6e 70%,#7a5f40)',
];

/* deterministic pseudo-random so the scatter is stable between loads */
function rng(seed){ let s = seed*9301 + 49297; return function(){ s = (s*9301 + 49297) % 233280; return s/233280; }; }

const REF = 1440;          // design width the coordinates are authored at
const TOP_SAFE = 150;      // images dissolve above this line (under the header)
const GAP = 340;           // vertical spacing between successive projects

/* auto-place every project into a chaotic but balanced field */
function autoLayout(list){
  const r = rng(7);
  const cols = [0.07, 0.34, 0.55, 0.20, 0.46];
  return list.map((p, i) => {
    const col = cols[(i + Math.floor(r()*2)) % cols.length];
    const jitter = (r()-0.5)*0.10;
    const w = 200 + Math.round(r()*150);          // 200..350
    const h = Math.round(w * (0.62 + r()*0.55));  // varied aspect
    const x = Math.min(0.66, Math.max(0.04, col + jitter));
    const y = 700 + i*GAP + Math.round((r()-0.5)*150);
    const speed = 0.22 + r()*0.34;                // 0.22..0.56 rise speed
    return {...p, x, y, w, h, speed};
  });
}

const layout = autoLayout(PROJECTS);
const stage = document.getElementById('stage');
const nodes = [];

layout.forEach((p, i) => {
  const card = document.createElement('div');
  card.className = 'photo';
  card.style.zIndex = 10 + i;
  card.style.background = TONES[p.tone % TONES.length];
  const meta = document.createElement('div');
  meta.className = 'photo-meta';
  meta.innerHTML = `<span class="t">${p.title}</span><span class="s">${p.location} · ${p.status}</span>`;
  card.appendChild(meta);
  stage.appendChild(card);
  nodes.push(card);
});

let f = 1, maxScroll = 0;
function layoutSizes(){
  f = Math.min(window.innerWidth / REF, 1.15);
  let lowest = 0;
  layout.forEach((p, i) => {
    const d = nodes[i];
    d.style.width  = (p.w * f) + 'px';
    d.style.height = (p.h * f) + 'px';
    d.style.left   = (p.x * window.innerWidth) + 'px';
    lowest = Math.max(lowest, p.y * f);
  });
  maxScroll = lowest + window.innerHeight * 0.2;
  document.getElementById('spacer').style.height = (maxScroll + window.innerHeight) + 'px';
}

let target = window.scrollY, cur = window.scrollY;
window.addEventListener('scroll', () => { target = window.scrollY; }, {passive:true});

function render(){
  const vh = window.innerHeight;
  layout.forEach((p, i) => {
    const d = nodes[i];
    const top = p.y * f - cur * (0.6 + p.speed); // rise as you scroll
    d.style.transform = `translate3d(0,${top}px,0)`;
    // dissolve into the white top zone, and fade in from the very bottom
    let o = 1;
    if (top < TOP_SAFE) o = Math.max(0, (top + p.h * f) / (TOP_SAFE + p.h * f));
    if (top > vh) o = Math.max(0, 1 - (top - vh) / 240);
    d.style.opacity = o.toFixed(3);
  });
}

function frame(){
  cur += (target - cur) * 0.2;
  if (Math.abs(target - cur) < 0.1) cur = target;
  render();
  requestAnimationFrame(frame);
}

layoutSizes();
window.addEventListener('resize', layoutSizes);
requestAnimationFrame(frame);
