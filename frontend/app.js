import { drawCourt, renderShots, clearChart } from './court.js';

const API = 'http://127.0.0.1:8080';

// ── State ────────────────────────────────────────────────────────────────────
let allPlayers   = [];
let sortAsc      = false;
let currentZone  = '';

// ── DOM ──────────────────────────────────────────────────────────────────────
const svgEl        = document.getElementById('court');
const searchInput  = document.getElementById('player-search');
const acList       = document.getElementById('autocomplete-list');
const statsBox     = document.getElementById('player-stats');
const statName     = document.getElementById('stat-name');
const statFGM      = document.getElementById('stat-fgm');
const statFGA      = document.getElementById('stat-fga');
const statFG       = document.getElementById('stat-fg');
const statXFG      = document.getElementById('stat-xfg');
const statPOE      = document.getElementById('stat-poe');
const heroDiv      = document.getElementById('player-hero');
const heroName     = document.getElementById('hero-name');
const courtHint    = document.getElementById('court-hint');
const lbList       = document.getElementById('leaderboard-list');
const sortDescBtn  = document.getElementById('sort-desc');
const sortAscBtn   = document.getElementById('sort-asc');
const zoneFilter   = document.getElementById('zone-filter');
const zoneBars     = document.getElementById('zone-bars');
const zoneSection  = document.getElementById('zone-breakdown');
const loadingEl    = document.getElementById('loading');

// ── Init ─────────────────────────────────────────────────────────────────────
drawCourt(svgEl);

async function init() {
  try {
    const [lbRes, zonesRes] = await Promise.all([
      fetch(`${API}/leaderboard?limit=500`),
      fetch(`${API}/zones`),
    ]);
    allPlayers = await lbRes.json();
    const zones = await zonesRes.json();

    for (const z of zones) {
      const opt = document.createElement('option');
      opt.value = z;
      opt.textContent = z;
      zoneFilter.appendChild(opt);
    }

    renderLeaderboard();
  } catch (e) {
    console.warn('API indisponible:', e.message);
  }
}

// ── Leaderboard ──────────────────────────────────────────────────────────────
function renderLeaderboard() {
  const sorted = sortAsc ? [...allPlayers].reverse() : allPlayers;
  const list = sorted.slice(0, 30);
  lbList.innerHTML = '';

  list.forEach((p, i) => {
    const sign = p.DIFF >= 0 ? '+' : '';
    const cls  = p.DIFF >= 0 ? 'lb-poe-pos' : 'lb-poe-neg';
    const row  = document.createElement('div');
    row.className = 'lb-row';
    row.innerHTML = `
      <span class="lb-rank">${i + 1}</span>
      <span class="lb-name">${p.PLAYER_NAME}</span>
      <span class="lb-poe ${cls}">${sign}${p.DIFF}%</span>`;
    row.addEventListener('click', () => selectPlayer(p));
    lbList.appendChild(row);
  });
}

sortDescBtn.addEventListener('click', () => {
  sortAsc = false;
  sortDescBtn.classList.add('active');
  sortAscBtn.classList.remove('active');
  renderLeaderboard();
});
sortAscBtn.addEventListener('click', () => {
  sortAsc = true;
  sortAscBtn.classList.add('active');
  sortDescBtn.classList.remove('active');
  renderLeaderboard();
});

// ── Zone filter ──────────────────────────────────────────────────────────────
zoneFilter.addEventListener('change', async () => {
  currentZone = zoneFilter.value;
  try {
    const url = currentZone
      ? `${API}/leaderboard?limit=500&zone=${encodeURIComponent(currentZone)}`
      : `${API}/leaderboard?limit=500`;
    const res = await fetch(url);
    allPlayers = await res.json();
    renderLeaderboard();
  } catch (e) {
    console.warn('Erreur filtre zone:', e.message);
  }
});

// ── Zone breakdown ───────────────────────────────────────────────────────────
const ZONE_SHORT = {
  'Restricted Area':       'Restricted',
  'In The Paint (Non-RA)': 'Paint',
  'Mid-Range':             'Mid-Range',
  'Left Corner 3':         'L Corner 3',
  'Right Corner 3':        'R Corner 3',
  'Above the Break 3':     'Above Break 3',
  'Backcourt':             'Backcourt',
};

function renderZoneBreakdown(zones) {
  zoneBars.innerHTML = '';
  if (!zones || !zones.length) { zoneSection.classList.add('hidden'); return; }

  zones.sort((a, b) => b.FGA - a.FGA);

  for (const z of zones) {
    if (z.BASIC_ZONE === 'Backcourt') continue;

    const name = ZONE_SHORT[z.BASIC_ZONE] || z.BASIC_ZONE;
    const sign = z.DIFF >= 0 ? '+' : '';
    const diffCls = z.DIFF >= 0 ? 'pos' : 'neg';
    const barColor = z.DIFF >= 0 ? 'var(--made)' : 'var(--missed)';
    const fgW = Math.min(z.FG_PCT, 100);
    const xfgW = Math.min(z.xFG_PCT, 100);

    const row = document.createElement('div');
    row.className = 'zone-row';
    row.innerHTML = `
      <div class="zone-row-header">
        <span class="zone-name">${name}</span>
        <span class="zone-diff ${diffCls}">${sign}${z.DIFF}%</span>
      </div>
      <div class="zone-bar-track">
        <div class="zone-bar-fg" style="width:${fgW}%;background:${barColor}"></div>
        <div class="zone-bar-xfg" style="left:${xfgW}%"></div>
      </div>
      <div class="zone-meta">
        <span>FG ${z.FG_PCT}% vs xFG ${z.xFG_PCT}%</span>
        <span>${z.FGM}/${z.FGA}</span>
      </div>`;
    zoneBars.appendChild(row);
  }
  zoneSection.classList.remove('hidden');
}

// ── Selection joueur ─────────────────────────────────────────────────────────
async function selectPlayer(player) {
  // Sidebar stats
  statName.textContent = player.PLAYER_NAME;
  statFGM.textContent  = player.FGM;
  statFGA.textContent  = player.FGA;
  statFG.textContent   = `${player.FG_PCT}%`;
  statXFG.textContent  = `${player.xFG_PCT}%`;
  const sign = player.DIFF >= 0 ? '+' : '';
  statPOE.textContent  = `${sign}${player.DIFF}%`;
  statPOE.className    = 'stat-value poe-value ' + (player.DIFF >= 0 ? 'poe-positive' : 'poe-negative');
  statsBox.classList.remove('hidden');

  // Hero
  heroName.textContent = player.PLAYER_NAME;
  heroDiv.classList.remove('hidden');
  courtHint.classList.add('hidden');

  // Leaderboard highlight
  lbList.querySelectorAll('.lb-row').forEach(r => r.classList.remove('selected'));
  [...lbList.querySelectorAll('.lb-name')]
    .find(n => n.textContent === player.PLAYER_NAME)
    ?.closest('.lb-row')?.classList.add('selected');

  // Loading
  loadingEl.classList.remove('hidden');
  clearChart(svgEl);

  // Fetch shots → render directement en Shot Chart
  try {
    const res  = await fetch(`${API}/player/${encodeURIComponent(player.PLAYER_NAME)}/shots`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    renderZoneBreakdown(data.zones);

    // Filtrer les tirs si une zone est sélectionnée dans le leaderboard
    const shotsToRender = currentZone
      ? data.shots.filter(s => s.BASIC_ZONE === currentZone)
      : data.shots;
    renderShots(svgEl, shotsToRender);
  } catch (err) {
    console.warn('Shot chart indisponible:', err.message);
    zoneSection.classList.add('hidden');
  } finally {
    loadingEl.classList.add('hidden');
  }
}

// ── Autocomplete ─────────────────────────────────────────────────────────────
let acIndex = -1;

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  acIndex = -1;
  if (q.length < 1) { acList.classList.add('hidden'); return; }

  const matches = allPlayers.filter(p => p.PLAYER_NAME.toLowerCase().includes(q)).slice(0, 8);
  if (!matches.length) { acList.classList.add('hidden'); return; }

  acList.innerHTML = '';
  for (const p of matches) {
    const li   = document.createElement('li');
    const s    = p.DIFF >= 0 ? '+' : '';
    li.textContent = `${p.PLAYER_NAME} (${s}${p.DIFF}%)`;
    li.addEventListener('mousedown', e => {
      e.preventDefault();
      searchInput.value = p.PLAYER_NAME;
      acList.classList.add('hidden');
      selectPlayer(p);
    });
    acList.appendChild(li);
  }
  acList.classList.remove('hidden');
});

searchInput.addEventListener('keydown', e => {
  const items = [...acList.querySelectorAll('li')];
  if (!items.length) return;
  if (e.key === 'ArrowDown')       { e.preventDefault(); acIndex = Math.min(acIndex + 1, items.length - 1); }
  else if (e.key === 'ArrowUp')    { e.preventDefault(); acIndex = Math.max(acIndex - 1, -1); }
  else if (e.key === 'Enter')      { e.preventDefault(); if (acIndex >= 0) items[acIndex].dispatchEvent(new MouseEvent('mousedown')); return; }
  else if (e.key === 'Escape')     { acList.classList.add('hidden'); return; }
  items.forEach((li, i) => li.classList.toggle('active', i === acIndex));
  if (acIndex >= 0) items[acIndex].scrollIntoView({ block: 'nearest' });
});

document.addEventListener('click', e => {
  if (!e.target.closest('#search-container')) acList.classList.add('hidden');
});

init();
