import {
  getNodeImagePlate,
  KEEPSAKES,
  NODE_SOUND_MOOD,
  SOUND_MOODS,
  STORY_NODES,
} from '../data/storyData';

async function compressImageToDataUrl(src: string, maxWidth = 880, quality = 0.78): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = src;
  });
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/<\//g, '<\\/');
}

export async function exportSelfContainedHtml(
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  const nodesList = Object.values(STORY_NODES);
  const urlToNodes = new Map<string, string[]>();

  for (const node of nodesList) {
    const plate = getNodeImagePlate(node);
    const arr = urlToNodes.get(plate.src) ?? [];
    arr.push(node.id);
    urlToNodes.set(plate.src, arr);
  }

  const uniqueUrls = Array.from(urlToNodes.keys());
  const imageDataMap: Record<string, string> = {};

  let completed = 0;
  for (const url of uniqueUrls) {
    const dataUrl = await compressImageToDataUrl(url);
    if (dataUrl) {
      imageDataMap[url] = dataUrl;
    }
    completed += 1;
    onProgress?.(completed, uniqueUrls.length);
  }

  const compactNodes = Object.fromEntries(
    nodesList.map((n) => {
      const plate = getNodeImagePlate(n);
      return [
        n.id,
        {
          id: n.id,
          act: n.act,
          chapterNumber: n.chapterNumber,
          title: n.title,
          location: n.location,
          timeOfDay: n.timeOfDay,
          paragraphs: n.paragraphs,
          pullQuote: n.pullQuote,
          plate,
          keepsakeId: n.keepsakeId,
          choices: n.choices,
          isEnding: Boolean(n.isEnding),
          endingTitle: n.endingTitle,
          endingNumber: n.endingNumber,
          endingSummary: n.endingSummary,
          mood: NODE_SOUND_MOOD[n.id] ?? 'cozy_mall',
        },
      ];
    })
  );

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>The Magical Ride to the Christmas Market — Interactive Story</title>
<style>
  :root {
    --bg: #fbf9f5;
    --surface: #ffffff;
    --surface-soft: #f4f0e8;
    --text: #1c1917;
    --muted: #57534e;
    --border: #e7e5e4;
    --accent: #991b1b;
    --accent-hover: #7f1d1d;
  }
  html.dark {
    --bg: #0e141b;
    --surface: #141c25;
    --surface-soft: #111922;
    --text: #ede9e2;
    --muted: #a8a29e;
    --border: #1e293b;
    --accent: #dc2626;
    --accent-hover: #ef4444;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: Georgia, "Times New Roman", serif;
    line-height: 1.75;
    transition: background 0.2s ease, color 0.2s ease;
  }
  .ui { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  header {
    position: sticky;
    top: 0;
    z-index: 30;
    background: var(--bg);
    border-bottom: 1px solid var(--border);
  }
  .header-inner, .toolbar-inner, .container {
    max-width: 1120px;
    margin: 0 auto;
    padding: 0 20px;
  }
  .header-inner {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .brand {
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--text);
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    white-space: nowrap;
  }
  nav { display: flex; gap: 18px; align-items: center; }
  nav button {
    background: none;
    border: none;
    color: var(--muted);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    padding: 4px 0;
    border-bottom: 2px solid transparent;
    white-space: nowrap;
  }
  nav button.active {
    color: var(--accent);
    border-bottom-color: var(--accent);
    font-weight: 600;
  }
  .btn-primary {
    background: var(--accent);
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 9px 16px;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-primary:hover { background: var(--accent-hover); }
  .btn-outline {
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
  }
  .toolbar {
    background: var(--surface-soft);
    border-bottom: 1px solid var(--border);
  }
  .toolbar-inner {
    padding-top: 8px;
    padding-bottom: 8px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    font-size: 0.78rem;
  }
  .toolbar-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 36px;
    padding: 36px 0 56px;
  }
  @media (min-width: 960px) {
    .grid.cover { grid-template-columns: 1fr 1fr; align-items: stretch; }
    .grid.reader { grid-template-columns: 2fr 1fr; align-items: start; }
  }
  h1 {
    font-size: clamp(2rem, 4vw, 3rem);
    line-height: 1.1;
    margin: 10px 0 16px;
    font-weight: 700;
  }
  .kicker {
    font-size: 0.75rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--accent);
    font-weight: 600;
  }
  .plate {
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--border);
    background: #111;
    margin: 22px 0;
  }
  .plate img {
    display: block;
    width: 100%;
    max-height: 460px;
    object-fit: cover;
  }
  figcaption {
    font-size: 0.8rem;
    font-style: italic;
    color: var(--muted);
    margin-top: 8px;
  }
  .dropcap::first-letter {
    font-size: 3.1rem;
    font-weight: 700;
    line-height: 0.85;
    float: left;
    margin-right: 10px;
    margin-top: 4px;
    color: var(--accent);
  }
  blockquote.pull {
    margin: 28px 0;
    padding: 18px 0;
    border-top: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    text-align: center;
    font-size: 1.3rem;
    font-style: italic;
  }
  .choices { margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border); display: grid; gap: 12px; }
  .choice-card {
    width: 100%;
    text-align: left;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px 20px;
    cursor: pointer;
    color: var(--text);
    transition: border-color 0.15s ease;
  }
  .choice-card:hover { border-color: var(--accent); }
  .choice-card h3 { margin: 4px 0 6px; font-size: 1.1rem; }
  .choice-card p { margin: 0; font-size: 0.88rem; color: var(--muted); }
  .panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 18px 20px;
    margin-bottom: 18px;
  }
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
    padding: 28px 0 48px;
  }
  #snow { position: fixed; inset: 0; pointer-events: none; z-index: 20; }
  footer {
    border-top: 1px solid var(--border);
    padding: 20px;
    text-align: center;
    font-size: 0.78rem;
    color: var(--muted);
  }
</style>
</head>
<body>
<canvas id="snow" aria-hidden="true"></canvas>
<header class="ui">
  <div class="header-inner">
    <button class="brand" id="btn-cover">The Magical Ride</button>
    <nav>
      <button id="nav-story" class="active">Story</button>
      <button id="nav-map">Story Map</button>
      <button id="nav-keepsakes">Keepsakes</button>
    </nav>
    <button class="btn-primary" id="btn-restart">Restart Story</button>
  </div>
</header>
<div class="toolbar ui">
  <div class="toolbar-inner">
    <span id="mood-label">Todd E. Jones · Conway, AR → Nuremberg</span>
    <div class="toolbar-actions">
      <button class="btn-outline" id="btn-back" style="display:none">Previous Choice</button>
      <button class="btn-outline" id="btn-sound">Soundscape Off</button>
      <button class="btn-outline" id="btn-snow">Snow On</button>
      <button class="btn-outline" id="btn-theme">Midnight Mode</button>
    </div>
  </div>
</div>
<main class="container" id="app"></main>
<footer class="ui">
  Self-contained interactive edition of “The Magical Ride to the Christmas Market” by Todd E. Jones
</footer>
<script>
const NODES = ${safeJsonForScript(compactNodes)};
const KEEPSAKES = ${safeJsonForScript(KEEPSAKES)};
const IMAGES = ${safeJsonForScript(imageDataMap)};
const MOODS = ${safeJsonForScript(SOUND_MOODS)};

const state = {
  view: 'story',
  showCover: true,
  nodeId: 'mall_collision',
  history: ['mall_collision'],
  visited: ['mall_collision'],
  endings: [],
  keepsakes: [],
  dark: false,
  snow: true,
  sound: false
};

// Web Audio Holiday Chimes
let ctx = null, master = null, timer = null, step = 0, chordIdx = 0;
const CHORDS = {
  cozy_mall: [[174.61,220,261.63,329.63],[146.83,220,261.63,329.63],[116.54,174.61,220,293.66]],
  midnight_mystery: [[164.81,246.94,293.66,369.99],[130.81,196,246.94,329.63],[110,164.81,246.94,293.66]],
  soaring_flight: [[196,246.94,293.66,369.99],[185,220,293.66,369.99],[164.81,246.94,293.66,392]],
  bavarian_market: [[130.81,196,261.63,329.63],[123.47,196,246.94,293.66],[110,164.81,261.63,329.63]],
  quiet_wonder: [[146.83,220,277.18,329.63],[138.59,220,277.18,329.63],[123.47,185,220,293.66]]
};
function playBell(freq) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);
  o.connect(g); g.connect(master); o.start(); o.stop(ctx.currentTime + 2.2);
}
function tickAudio() {
  if (!state.sound || !ctx) return;
  const m = state.showCover ? 'cozy_mall' : (NODES[state.nodeId]?.mood || 'cozy_mall');
  const set = CHORDS[m] || CHORDS.cozy_mall;
  const ch = set[chordIdx % set.length];
  if (step % 4 === 0) chordIdx++;
  step++;
  playBell(ch[Math.floor(Math.random() * ch.length)] * 2);
  timer = setTimeout(tickAudio, m === 'soaring_flight' ? 680 : 950);
}
function toggleSound() {
  state.sound = !state.sound;
  if (state.sound) {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    tickAudio();
  } else {
    if (timer) clearTimeout(timer);
  }
  render();
}

// Snow canvas
const canvas = document.getElementById('snow');
const sctx = canvas.getContext('2d');
let flakes = [];
function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  flakes = Array.from({ length: 42 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1 + Math.random() * 2,
    vy: 0.4 + Math.random() * 0.7
  }));
}
resizeSnow();
window.addEventListener('resize', resizeSnow);
function drawSnow() {
  sctx.clearRect(0, 0, canvas.width, canvas.height);
  if (state.snow) {
    sctx.fillStyle = state.dark ? 'rgba(241,245,249,0.35)' : 'rgba(148,137,121,0.22)';
    for (const f of flakes) {
      f.y += f.vy;
      if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
      sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); sctx.fill();
    }
  }
  requestAnimationFrame(drawSnow);
}
drawSnow();

function visit(id, push) {
  const n = NODES[id];
  if (!n) return;
  state.nodeId = id;
  if (push) state.history.push(id); else state.history = [id];
  if (!state.visited.includes(id)) state.visited.push(id);
  if (n.isEnding && !state.endings.includes(id)) state.endings.push(id);
  if (n.keepsakeId && !state.keepsakes.includes(n.keepsakeId)) state.keepsakes.push(n.keepsakeId);
  state.showCover = false;
  state.view = 'story';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function render() {
  document.documentElement.classList.toggle('dark', state.dark);
  document.getElementById('btn-theme').textContent = state.dark ? 'Paper Mode' : 'Midnight Mode';
  document.getElementById('btn-snow').textContent = state.snow ? 'Snow On' : 'Snow Off';
  document.getElementById('btn-sound').textContent = state.sound ? 'Soundscape On' : 'Soundscape Off';
  document.getElementById('btn-back').style.display = (!state.showCover && state.view === 'story' && state.history.length > 1) ? 'inline-block' : 'none';
  ['story','map','keepsakes'].forEach(v => document.getElementById('nav-' + v).classList.toggle('active', state.view === v));

  const node = NODES[state.nodeId];
  const moodObj = MOODS[state.showCover ? 'cozy_mall' : (node.mood || 'cozy_mall')];
  document.getElementById('mood-label').textContent = state.sound ? ('Soundscape: ' + moodObj.label) : 'Todd E. Jones · 23 Illustrated Scenes · 5 Endings';

  const app = document.getElementById('app');
  if (state.view === 'map') {
    app.innerHTML = '<h1 style="margin-top:28px">Story Map</h1><p class="ui" style="color:var(--muted)">Visited: ' + state.visited.length + ' / ' + Object.keys(NODES).length + ' · Endings: ' + state.endings.length + ' / 5</p><div class="card-grid">' +
      Object.values(NODES).map(n => {
        const vis = state.visited.includes(n.id);
        return '<div class="panel ui"><div class="kicker">' + esc(n.chapterNumber) + '</div><h3 style="margin:6px 0">' + esc(vis || !n.isEnding ? n.title : 'Undiscovered Ending') + '</h3><p style="font-size:0.82rem;color:var(--muted)">' + esc(n.location) + '</p>' +
          (vis ? '<button class="btn-outline" onclick="visit(\\'' + n.id + '\\', false)">Jump to Scene</button>' : '<span style="font-size:0.78rem;color:var(--muted)">Unexplored branch</span>') +
          '</div>';
      }).join('') + '</div>';
    return;
  }

  if (state.view === 'keepsakes') {
    app.innerHTML = '<h1 style="margin-top:28px">Collected Keepsakes</h1><p class="ui" style="color:var(--muted)">Catalogued: ' + state.keepsakes.length + ' / ' + KEEPSAKES.length + '</p><div class="card-grid">' +
      KEEPSAKES.map((k, i) => {
        const got = state.keepsakes.includes(k.id);
        return '<div class="panel ui"><div class="kicker">Artifact ' + String(i+1).padStart(2,'0') + '</div><h3 style="margin:6px 0">' + esc(got ? k.name : 'Uncollected Artifact') + '</h3><p style="font-size:0.84rem;color:var(--muted)">' + esc(got ? k.description : 'Found near: ' + k.origin) + '</p></div>';
      }).join('') + '</div>';
    return;
  }

  if (state.showCover) {
    const coverImg = IMAGES['/assets/story/sleigh_ride.jpg'] || '';
    app.innerHTML = '<div class="grid cover">' +
      '<div><div class="kicker ui">Self-Contained Interactive Edition</div>' +
      '<h1>The Magical Ride to the Christmas Market</h1>' +
      '<p style="font-size:1.1rem;color:var(--muted)">An ordinary Saturday afternoon in Conway, Arkansas. A mall Santa who already knows your name. And a midnight ride thirty thousand feet above Philadelphia toward Nuremberg.</p>' +
      '<p class="ui" style="font-size:0.85rem;color:var(--muted)">Written by Todd E. Jones · 23 Scenes · 5 Endings · 7 Keepsakes</p>' +
      '<div style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap"><button class="btn-primary ui" onclick="visit(\\'mall_collision\\', false)">Begin the Story</button><button class="btn-outline ui" onclick="state.view=\\'map\\';render()">Explore Story Map</button></div></div>' +
      '<div class="plate" style="margin:0">' + (coverImg ? '<img src="' + coverImg + '" alt="Santa sleigh ride" />' : '') + '</div>' +
      '</div>';
    return;
  }

  const imgSrc = IMAGES[node.plate.src] || '';
  app.innerHTML = '<div class="grid reader"><article>' +
    '<div class="kicker ui">' + esc(node.chapterNumber) + ' · ' + esc(node.location) + ' · ' + esc(node.timeOfDay) + '</div>' +
    '<h1>' + esc(node.title) + '</h1>' +
    (imgSrc ? '<figure><div class="plate"><img src="' + imgSrc + '" alt="' + esc(node.plate.alt) + '" /></div><figcaption>' + esc(node.plate.caption) + '</figcaption></figure>' : '') +
    node.paragraphs.map((p, idx) => '<p class="' + (idx===0?'dropcap':'') + '">' + esc(p) + '</p>').join('') +
    (node.pullQuote ? '<blockquote class="pull">' + esc(node.pullQuote) + '</blockquote>' : '') +
    (!node.isEnding ? '<div class="choices ui"><div class="kicker">Choose What Todd Does Next</div>' +
      node.choices.map((c, i) => '<button class="choice-card" onclick="visit(\\'' + c.nextNodeId + '\\', true)"><div style="font-size:0.75rem;color:var(--muted)">Option ' + String.fromCharCode(65+i) + '</div><h3>' + esc(c.label) + '</h3><p>' + esc(c.hint) + '</p></button>').join('') +
      '</div>' : '<div class="panel ui" style="margin-top:28px"><div class="kicker">' + esc(node.endingNumber) + '</div><h2 style="margin:6px 0">' + esc(node.endingTitle) + '</h2><p style="color:var(--muted)">' + esc(node.endingSummary) + '</p><button class="btn-primary" onclick="visit(\\'mall_collision\\', false)">Play Again</button></div>') +
    '</article><aside class="ui"><div class="panel"><div class="kicker">Your Route</div><ol style="padding-left:18px;font-size:0.88rem">' +
    state.history.map(hid => '<li style="margin:6px 0">' + esc(NODES[hid]?.title || hid) + '</li>').join('') +
    '</ol></div><div class="panel"><div class="kicker">Progress</div><p style="font-size:0.86rem;margin:8px 0 0">Endings: ' + state.endings.length + ' / 5<br/>Keepsakes: ' + state.keepsakes.length + ' / ' + KEEPSAKES.length + '</p></div></aside></div>';
}

document.getElementById('btn-cover').onclick = () => { state.view = 'story'; state.showCover = true; render(); };
document.getElementById('btn-restart').onclick = () => visit('mall_collision', false);
document.getElementById('btn-back').onclick = () => { if (state.history.length > 1) { state.history.pop(); state.nodeId = state.history[state.history.length - 1]; render(); } };
document.getElementById('btn-theme').onclick = () => { state.dark = !state.dark; render(); };
document.getElementById('btn-snow').onclick = () => { state.snow = !state.snow; render(); };
document.getElementById('btn-sound').onclick = toggleSound;
document.getElementById('nav-story').onclick = () => { state.view = 'story'; render(); };
document.getElementById('nav-map').onclick = () => { state.view = 'map'; render(); };
document.getElementById('nav-keepsakes').onclick = () => { state.view = 'keepsakes'; render(); };

render();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = 'the-magical-ride-to-the-christmas-market.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}
