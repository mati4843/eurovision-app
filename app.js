let allSongs = [];
let navHistory = [];

// ── Country → Flag code map ───────────────────────────────
const FLAGS = {
  'Jugosławia': 'yu', 'Monako': 'mc', 'Andora': 'ad',
  'Serbia i Czarnogóra': null, 'Maroko': 'ma', 'Szwecja': 'se',
  'Włochy': 'it', 'Polska': 'pl', 'Niemcy': 'de', 'Belgia': 'be',
  'Azerbejdżan': 'az', 'Cypr': 'cy', 'Australia': 'au', 'Szwajcaria': 'ch',
  'Holandia': 'nl', 'Grecja': 'gr', 'Francja': 'fr', 'Austria': 'at',
  'Bułgaria': 'bg', 'Ukraina': 'ua', 'Czechy': 'cz', 'Izrael': 'il',
  'Węgry': 'hu', 'Rosja': 'ru', 'Luksemburg': 'lu', 'Hiszpania': 'es',
  'Norwegia': 'no', 'Wielka Brytania': 'gb', 'Irlandia': 'ie', 'Turcja': 'tr',
  'Słowacja': 'sk', 'Estonia': 'ee', 'Armenia': 'am', 'Islandia': 'is',
  'Dania': 'dk', 'Słowenia': 'si', 'Finlandia': 'fi',
  'Bośnia i Hercegowina': 'ba', 'Macedonia': 'mk', 'Białoruś': 'by',
  'Łotwa': 'lv', 'Chorwacja': 'hr', 'Gruzja': 'ge', 'Rumunia': 'ro',
  'Albania': 'al', 'Malta': 'mt', 'Serbia': 'rs', 'Mołdawia': 'md',
  'San Marino': 'sm', 'Portugalia': 'pt', 'Litwa': 'lt', 'Czarnogóra': 'me'
};

function getFlag(country) {
  const code = FLAGS[country];
  if (code === null) return '<span class="fi fi-rs song-flag"></span><span class="fi fi-me song-flag"></span>';
  if (!code) return '<span class="song-flag-placeholder">🏳️</span>';
  return `<span class="fi fi-${code} song-flag"></span>`;
}

function sortSongs(songs, sortBy) {
  switch (sortBy) {
    case 'rating-desc': return [...songs].sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
    case 'rating-asc':  return [...songs].sort((a, b) => (a.avgRating ?? 0) - (b.avgRating ?? 0));
    case 'year-desc':   return [...songs].sort((a, b) => b.year - a.year);
    case 'year-asc':    return [...songs].sort((a, b) => a.year - b.year);
    case 'alpha':       return [...songs].sort((a, b) => a.title.localeCompare(b.title));
    default:            return songs;
  }
}

function renderSortBar(defaultSort, onChangeFn) {
  return `
    <div class="sort-bar">
      <span style="color:var(--muted);font-size:0.85rem">Sort:</span>
      <select onchange="${onChangeFn}(this.value)">
        <option value="rating-desc" ${defaultSort === 'rating-desc' ? 'selected' : ''}>Rating ↓</option>
        <option value="rating-asc"  ${defaultSort === 'rating-asc'  ? 'selected' : ''}>Rating ↑</option>
        <option value="year-desc"   ${defaultSort === 'year-desc'   ? 'selected' : ''}>Year ↓</option>
        <option value="year-asc"    ${defaultSort === 'year-asc'    ? 'selected' : ''}>Year ↑</option>
        <option value="alpha"       ${defaultSort === 'alpha'       ? 'selected' : ''}>A–Z</option>
      </select>
    </div>
  `;
}

function sortYearPage(sortBy) {
  const year = parseInt(document.querySelector('#year-detail .page-title').textContent);
  const songs = sortSongs(allSongs.filter(s => s.year === year), sortBy);
  document.getElementById('year-song-list').innerHTML = songs.map((song, i) => `
    <div class="song-card" onclick="showSong(${song.rowIndex})">
      <span class="song-rank">${i + 1}.</span>
      ${getFlag(song.country)}
      <span class="song-country" onclick="event.stopPropagation(); showCountry('${song.country}')">${song.country}</span>
      <span class="song-title">${song.title}</span>
      <span class="song-artist">${song.artist}</span>
      <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
    </div>
  `).join('');
}

function sortCountryPage(sortBy) {
  const country = document.querySelector('#country-detail .page-title').textContent;
  const songs = sortSongs(allSongs.filter(s => s.country === country), sortBy);
  document.getElementById('country-song-list').innerHTML = songs.map((song, i) => `
    <div class="song-card" onclick="showSong(${song.rowIndex})">
      <span class="song-year" onclick="event.stopPropagation(); showYear(${song.year})">${song.year}</span>
      ${getFlag(song.country)}
      <span class="song-title">${song.title}</span>
      <span class="song-artist">${song.artist}</span>
      <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
    </div>
  `).join('');
}


// ── Navigation ────────────────────────────────────────────
function showPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const page = document.getElementById('page-' + pageName);
  page.classList.remove('hidden');
  page.style.animation = 'none';
  page.offsetHeight;
  page.style.animation = '';
  window.scrollTo({ top: 0, behavior: 'smooth' });

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const navBtn = document.getElementById('nav-' + pageName);
  if (navBtn) navBtn.classList.add('active');

  if (pageName === 'stats') renderStats();
}

function navigateTo(pageName) {
  navHistory.push(pageName);
  showPage(pageName);
}

function goBack() {
  navHistory.pop();
  const previous = navHistory[navHistory.length - 1] || 'home';
  navHistory.pop();
  navigateTo(previous);
}

// ── Home Page ─────────────────────────────────────────────
function renderHome() {
  const total = allSongs.length;
  const rated = allSongs.filter(s => s.avgRating !== null);
  const unrated = allSongs.filter(s => s.avgRating === null);
  const playlist = allSongs.filter(s => s.onPlaylist);
  const years = [...new Set(allSongs.map(s => s.year))];
  const countries = [...new Set(allSongs.map(s => s.country))];

  document.getElementById('home-stats').innerHTML = `
    <div class="stat-box home-stat">🎵 Songs in list<strong>${total}</strong></div>
    <div class="stat-box home-stat">⭐ Songs rated<strong>${rated.length}</strong></div>
    <div class="stat-box home-stat">❓ Unrated<strong>${unrated.length}</strong></div>
    <div class="stat-box home-stat">✅ On playlist<strong>${playlist.length}</strong></div>
    <div class="stat-box home-stat">📅 Years covered<strong>${years.length}</strong></div>
    <div class="stat-box home-stat">🌍 Countries<strong>${countries.length}</strong></div>
  `;

  const recent = [...rated].slice(-5).reverse();
  document.getElementById('home-recent').innerHTML = `
    <div class="song-list">
      ${recent.map(song => `
        <div class="song-card" onclick="showSong(${song.rowIndex})">
          <span class="song-year" onclick="event.stopPropagation(); showYear(${song.year})">${song.year}</span>
          ${getFlag(song.country)}
          <span class="song-country" onclick="event.stopPropagation(); showCountry('${song.country}')">${song.country}</span>
          <span class="song-title">${song.title}</span>
          <span class="song-artist">${song.artist}</span>
          <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ── Browse Page ───────────────────────────────────────────
function populateFilters() {
  const years = [...new Set(allSongs.map(s => s.year))].sort((a, b) => b - a);
  const countries = [...new Set(allSongs.map(s => s.country))].sort();

  const yearSelect = document.getElementById('filterYear');
  years.forEach(y => {
    const opt = document.createElement('option');
    opt.value = y; opt.textContent = y;
    yearSelect.appendChild(opt);
  });

  const countrySelect = document.getElementById('filterCountry');
  countries.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c; opt.textContent = c;
    countrySelect.appendChild(opt);
  });
}

function applyFilters() {
  const year     = document.getElementById('filterYear').value;
  const country  = document.getElementById('filterCountry').value;
  const playlist = document.getElementById('filterPlaylist').value;
  const sortBy   = document.getElementById('sortBy').value;
  const query    = document.getElementById('searchBar').value.toLowerCase();

  let filtered = allSongs.filter(song => {
    if (year    && song.year !== parseInt(year)) return false;
    if (country && song.country !== country) return false;
    if (playlist === 'playlist' && !song.onPlaylist) return false;
    if (playlist === 'unrated'  && song.avgRating !== null) return false;
    if (query && !song.title.toLowerCase().includes(query) &&
                 !song.artist.toLowerCase().includes(query) &&
                 !song.country.toLowerCase().includes(query)) return false;
    return true;
  });

  if (sortBy === 'rating-desc') filtered.sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));
  if (sortBy === 'rating-asc')  filtered.sort((a, b) => (a.avgRating ?? 0) - (b.avgRating ?? 0));
  if (sortBy === 'year-desc')   filtered.sort((a, b) => b.year - a.year);
  if (sortBy === 'year-asc')    filtered.sort((a, b) => a.year - b.year);

  document.getElementById('browse-count').textContent = `${filtered.length} songs`;
  renderSongList(filtered);
}

function clearFilters() {
  document.getElementById('filterYear').value = '';
  document.getElementById('filterCountry').value = '';
  document.getElementById('filterPlaylist').value = '';
  document.getElementById('sortBy').value = 'default';
  document.getElementById('searchBar').value = '';
  applyFilters();
}

// ── Search ────────────────────────────────────────────────
document.getElementById('searchBar').addEventListener('input', () => {
  navigateTo('browse');
  applyFilters();
});

// ── Song List ─────────────────────────────────────────────
function renderSongList(songs) {
  const container = document.getElementById('song-list');

  if (songs.length === 0) {
    container.innerHTML = `<p style="color:var(--muted);padding:32px;text-align:center;">No songs found.</p>`;
    return;
  }

  container.innerHTML = `
    <div class="list-header">
      <span>Year</span>
      <span>Flag</span>
      <span>Country</span>
      <span>Title</span>
      <span>Artist</span>
      <span style="text-align:right">Avg</span>
    </div>
    ${songs.map((song, i) => `
      <div class="song-card" onclick="showSong(${song.rowIndex})" style="animation-delay:${Math.min(i * 0.02, 0.5)}s">
        <span class="song-year" onclick="event.stopPropagation(); showYear(${song.year})">${song.year}</span>
        ${getFlag(song.country)}
        <span class="song-country" onclick="event.stopPropagation(); showCountry('${song.country}')">${song.country}</span>
        <span class="song-title">${song.title}</span>
        <span class="song-artist">${song.artist}</span>
        <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
      </div>
    `).join('')}
  `;
}

// ── Song Detail ───────────────────────────────────────────
async function showSong(rowIndex) {
  const song = allSongs.find(s => s.rowIndex === parseInt(rowIndex));

  document.getElementById('song-detail').innerHTML = `
    <button class="back-btn" onclick="goBack()">← Back</button>
    <div class="song-detail-header">
      <div class="song-detail-flag">${getFlag(song.country)}</div>
      <div class="song-detail-info">
        <h1>${song.title}</h1>
        <h2>${song.artist}</h2>
        <div class="song-meta">
          <span class="meta-tag" onclick="showYear(${song.year})">📅 ${song.year}</span>
          <span class="meta-tag" onclick="showCountry('${song.country}')">🌍 ${song.country}</span>
          <span class="meta-tag no-click">🗣️ ${song.language || 'Unknown'}</span>
          ${song.difference !== null ? `<span class="meta-tag no-click">⚔️ ${song.difference} pts apart</span>` : ''}
        </div>
      </div>
    </div>
    <div class="ratings">
      <div class="rating-box">
        <span>Marcin</span>
        <strong>${song.marcinRating ?? '—'}</strong>
      </div>
      <div class="rating-box">
        <span>Mati</span>
        <strong>${song.matiRating ?? '—'}</strong>
      </div>
      <div class="rating-box ${song.avgRating >= 7 ? 'green' : ''}">
        <span>Average</span>
        <strong>${song.avgRating ?? '—'}</strong>
      </div>
    </div>
    ${song.onPlaylist ? '<div class="playlist-badge">✅ On your playlist</div>' : ''}
    <div class="yt-player" id="yt-player">
      <div style="color:var(--muted);font-size:0.9rem;padding:16px">Loading player...</div>
    </div>
  `;

  navigateTo('song');

  const videoId = await searchYouTube(song.artist, song.title, song.year);
  const playerDiv = document.getElementById('yt-player');

  if (videoId) {
    playerDiv.innerHTML = `
  <iframe
    src="https://www.youtube-nocookie.com/embed/${videoId}"
    width="100%"
    height="100%"
    frameborder="0"
    referrerpolicy="strict-origin"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowfullscreen>
  </iframe>
  <a class="yt-btn" href="https://www.youtube.com/watch?v=${videoId}" target="_blank">
    ▶ Watch on YouTube
  </a>
`;
  } else {
    playerDiv.innerHTML = `
      <p style="color:var(--muted);padding:16px">Video not found</p>
    `;
  }
}
  

// ── Year Page ─────────────────────────────────────────────
function showYear(year) {
  const songs = allSongs
    .filter(s => s.year === year)
    .sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0));

  const rated = songs.filter(s => s.avgRating !== null);
  const yearAvg = rated.length
    ? Math.round(rated.reduce((sum, s) => sum + s.avgRating, 0) / rated.length * 100) / 100
    : '—';
  const playlistCount = songs.filter(s => s.onPlaylist).length;
  const bestSong = rated[0];
  const biggestFight = [...rated].sort((a, b) => (b.difference ?? 0) - (a.difference ?? 0))[0];

  document.getElementById('year-detail').innerHTML = `
    <button class="back-btn" onclick="goBack()">← Back</button>
    <div class="page-title">${year}</div>
    <div class="page-subtitle">${songs.length} entries rated</div>
    <div class="stats-row">
      <div class="stat-box">⭐ Year avg<strong>${yearAvg}</strong></div>
      <div class="stat-box">✅ On playlist<strong>${playlistCount}</strong></div>
      <div class="stat-box">🏆 Best song<strong>${bestSong ? bestSong.title : '—'}</strong></div>
      <div class="stat-box">⚔️ Biggest fight<strong>${biggestFight ? biggestFight.title : '—'}</strong></div>
    </div>
    ${renderSortBar('rating-desc', 'sortYearPage')}
<div class="song-list" id="year-song-list">
  ${songs.map((song, i) => `
    <div class="song-card" onclick="showSong(${song.rowIndex})" style="animation-delay:${Math.min(i * 0.02, 0.5)}s">
      <span class="song-rank">${i + 1}.</span>
      ${getFlag(song.country)}
      <span class="song-country" onclick="event.stopPropagation(); showCountry('${song.country}')">${song.country}</span>
      <span class="song-title">${song.title}</span>
      <span class="song-artist">${song.artist}</span>
      <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
    </div>
  `).join('')}
</div>
  `;

  navigateTo('year');
}

// ── Country Page ──────────────────────────────────────────
function showCountry(country) {
  const songs = allSongs
    .filter(s => s.country === country)
    .sort((a, b) => b.year - a.year);

  const rated = songs.filter(s => s.avgRating !== null);
  const avgRating = rated.length
    ? Math.round(rated.reduce((sum, s) => sum + s.avgRating, 0) / rated.length * 100) / 100
    : '—';
  const bestSong  = [...rated].sort((a, b) => b.avgRating - a.avgRating)[0];
  const worstSong = [...rated].sort((a, b) => a.avgRating - b.avgRating)[0];
  const playlistCount = songs.filter(s => s.onPlaylist).length;

  document.getElementById('country-detail').innerHTML = `
    <button class="back-btn" onclick="goBack()">← Back</button>
    <div class="song-detail-header">
      <div class="song-detail-flag">${getFlag(country)}</div>
      <div class="song-detail-info">
        <div class="page-title">${country}</div>
        <div class="page-subtitle">${rated.length} entries rated</div>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-box">⭐ Avg rating<strong>${avgRating}</strong></div>
      <div class="stat-box">✅ On playlist<strong>${playlistCount}</strong></div>
      <div class="stat-box">🏆 Best song<strong>${bestSong ? bestSong.title : '—'}</strong></div>
      <div class="stat-box">💔 Worst song<strong>${worstSong ? worstSong.title : '—'}</strong></div>
    </div>
    ${renderSortBar('year-desc', 'sortCountryPage')}
<div class="song-list" id="country-song-list">
  ${songs.map((song, i) => `
    <div class="song-card" onclick="showSong(${song.rowIndex})" style="animation-delay:${Math.min(i * 0.02, 0.5)}s">
      <span class="song-year" onclick="event.stopPropagation(); showYear(${song.year})">${song.year}</span>
      ${getFlag(song.country)}
      <span class="song-title">${song.title}</span>
      <span class="song-artist">${song.artist}</span>
      <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating ?? '—'}</span>
    </div>
  `).join('')}
</div>
  `;

  navigateTo('country');
}

// ── Stats Page ────────────────────────────────────────────
function renderStats() {
  const rated = allSongs.filter(s => s.avgRating !== null);
  const marcinRated = allSongs.filter(s => s.marcinRating !== null);
  const matiRated   = allSongs.filter(s => s.matiRating !== null);

  const overallAvg = rated.length
    ? Math.round(rated.reduce((sum, s) => sum + s.avgRating, 0) / rated.length * 100) / 100 : '—';
  const marcinAvg = marcinRated.length
    ? Math.round(marcinRated.reduce((sum, s) => sum + s.marcinRating, 0) / marcinRated.length * 100) / 100 : '—';
  const matiAvg = matiRated.length
    ? Math.round(matiRated.reduce((sum, s) => sum + s.matiRating, 0) / matiRated.length * 100) / 100 : '—';

  const top10 = [...rated].sort((a, b) => b.avgRating - a.avgRating).slice(0, 10);

  const countryMap = {};
  rated.forEach(s => {
    if (!countryMap[s.country]) countryMap[s.country] = [];
    countryMap[s.country].push(s.avgRating);
  });
  const top5countries = Object.entries(countryMap)
    .filter(([, ratings]) => ratings.length >= 3)
    .map(([country, ratings]) => ({
      country,
      avg: Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length * 100) / 100,
      count: ratings.length
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  const yearMap = {};
  rated.forEach(s => {
    if (!yearMap[s.year]) yearMap[s.year] = [];
    yearMap[s.year].push(s.avgRating);
  });
  const top5years = Object.entries(yearMap)
    .map(([year, ratings]) => ({
      year,
      avg: Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length * 100) / 100,
      count: ratings.length
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  const top5fights = [...rated]
    .filter(s => s.difference !== null)
    .sort((a, b) => b.difference - a.difference)
    .slice(0, 5);

  document.getElementById('stats-content').innerHTML = `
    <div class="page-title">Stats</div>
    <div class="page-subtitle">Your complete Eurovision picture</div>

    <div class="section-title">🎯 Overall Ratings</div>
    <div class="stats-row">
      <div class="stat-box">👥 Combined avg<strong>${overallAvg}</strong></div>
      <div class="stat-box">🧔 Marcin's avg<strong>${marcinAvg}</strong></div>
      <div class="stat-box">👱 Mati's avg<strong>${matiAvg}</strong></div>
    </div>

    <div class="section-title">🏆 Top 10 Songs of All Time</div>
    <div class="song-list">
      ${top10.map((song, i) => `
        <div class="song-card" onclick="showSong(${song.rowIndex})">
          <span class="song-rank">${i + 1}.</span>
          ${getFlag(song.country)}
          <span class="song-country" onclick="event.stopPropagation(); showCountry('${song.country}')">${song.country}</span>
          <span class="song-title">${song.title}</span>
          <span class="song-artist">${song.artist}</span>
          <span class="song-rating green">${song.avgRating}</span>
        </div>
      `).join('')}
    </div>

    <div class="section-title">🌍 Top 5 Countries</div>
    <div class="stats-row">
      ${top5countries.map((c, i) => `
        <div class="stat-box" style="cursor:pointer" onclick="showCountry('${c.country}')">
          ${i + 1}. ${getFlag(c.country)} ${c.country}
          <strong>${c.avg} avg</strong>
          <small style="color:var(--muted)">${c.count} entries</small>
        </div>
      `).join('')}
    </div>

    <div class="section-title">📅 Top 5 Years</div>
    <div class="stats-row">
      ${top5years.map((y, i) => `
        <div class="stat-box" style="cursor:pointer" onclick="showYear(${y.year})">
          ${i + 1}. ${y.year}
          <strong>${y.avg} avg</strong>
          <small style="color:var(--muted)">${y.count} entries</small>
        </div>
      `).join('')}
    </div>

    <div class="section-title">⚔️ Biggest Disagreements</div>
    <div class="song-list">
      ${top5fights.map((song, i) => `
        <div class="song-card" onclick="showSong(${song.rowIndex})">
          <span class="song-rank">${i + 1}.</span>
          ${getFlag(song.country)}
          <span class="song-country">${song.country}</span>
          <span class="song-title">${song.title}</span>
          <span class="song-artist">${song.artist}</span>
          <span class="song-rating" style="color:var(--accent)">±${song.difference}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ── Rating parser ─────────────────────────────────────────
const parseRating = val => {
  if (!val) return null;
  return parseFloat(val.toString().replace(',', '.'));
};

// ── Init ──────────────────────────────────────────────────
async function init() {
  const raw = await loadSheetsData();
  const rows = raw.values;

  allSongs = rows.slice(1).map((row, index) => {
    const marcin = parseRating(row[4]);
    const mati   = parseRating(row[5]);
    return {
      rowIndex:     index + 2,
      year:         parseInt(row[0]),
      country:      row[1],
      artist:       row[2],
      title:        row[3],
      marcinRating: marcin,
      matiRating:   mati,
      avgRating:    (marcin !== null && mati !== null)
                      ? Math.round((marcin + mati) / 2 * 100) / 100
                      : parseFloat(row[7]) || null,
      difference:   parseFloat(row[8]) || null,
      language:     row[9] || '',
      onPlaylist:   false
    };
  });

  allSongs.forEach(s => s.onPlaylist = s.avgRating >= 7);

  populateFilters();
  renderHome();
  applyFilters();
  navigateTo('home');
}

init();


// ── Session Mode ──────────────────────────────────────────
let session = {
  songs: [],
  currentIndex: 0,
  user: null,
  pollInterval: null
};

const RATING_COLUMNS = {
  'Marcin': 'E',
  'Mati': 'F'
};

function startSessionSetup() {
  const years = [...new Set(allSongs.map(s => s.year))].sort((a, b) => b - a);

  document.getElementById('session-content').innerHTML = `
    <div class="session-setup">
      <div class="page-title">Session Mode</div>
      <div class="page-subtitle">Pick a year and a rater to start</div>

      <div class="setup-group">
        <label>Who are you?</label>
        <div class="user-btns">
          <button class="user-btn" onclick="selectUser('Marcin', this)">🧔 Marcin</button>
          <button class="user-btn" onclick="selectUser('Mati', this)">👱 Mati</button>
        </div>
      </div>

      <div class="setup-group">
        <label>Pick a year</label>
        <select id="sessionYear">
          <option value="">— Select year —</option>
          ${years.map(y => `<option value="${y}">${y}</option>`).join('')}
        </select>
      </div>

      <button class="start-btn" onclick="startSession()">Start Session →</button>
    </div>
  `;

  navigateTo('session');
}

function selectUser(name, btn) {
  document.querySelectorAll('.user-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  session.user = name;
}

function startSession() {
  const year = parseInt(document.getElementById('sessionYear').value);
  if (!year) return alert('Please select a year!');
  if (!session.user) return alert('Please select who you are!');

  session.songs = allSongs.filter(s => s.year === year);
  session.currentIndex = 0;

  renderSessionSong();
}

function renderSessionSong() {
  if (session.currentIndex >= session.songs.length) {
    renderSessionSummary();
    return;
  }

  const song = session.songs[session.currentIndex];
  const total = session.songs.length;
  const current = session.currentIndex + 1;
  const progress = (current / total) * 100;

  document.getElementById('session-content').innerHTML = `
    <div class="session-wrap">

      <div class="session-progress-bar">
        <div class="session-progress-fill" style="width:${progress}%"></div>
      </div>
      <div class="session-counter">${current} / ${total}</div>

      <div class="session-card">
        <div class="session-flag">${getFlag(song.country)}</div>
        <div class="session-song-info">
          <div class="session-country">${song.country} · ${song.year}</div>
          <div class="session-title">${song.title}</div>
          <div class="session-artist">${song.artist}</div>
        </div>
      </div>

      <div class="session-rating-section" id="session-rating-section">
        <div class="session-label">Your rating, ${session.user}:</div>
        <div class="rating-grid">
          ${generateRatingButtons()}
        </div>
        <button class="confirm-btn" id="confirm-btn" onclick="confirmRating()" disabled>Confirm</button>
      </div>

      <div class="session-reveal hidden" id="session-reveal"></div>

    </div>
  `;
}

function generateRatingButtons() {
  const values = [];
  for (let i = 1; i <= 10; i += 0.5) values.push(i);
  return `
    <select id="ratingSelect" onchange="selectRating(this.value)">
      <option value="">— Pick a rating —</option>
      ${values.map(v => `<option value="${v}">${v % 1 === 0 ? v + '.0' : v.toFixed(1)}</option>`).join('')}
    </select>
  `;
}

function selectRating(value) {
  selectedRating = value ? parseFloat(value) : null;
  document.getElementById('confirm-btn').disabled = selectedRating === null;
}

async function confirmRating() {
  if (selectedRating === null) return;

  const song = session.songs[session.currentIndex];
  const column = RATING_COLUMNS[session.user];

  // Disable UI while writing
  document.getElementById('confirm-btn').disabled = true;
  document.getElementById('confirm-btn').textContent = 'Saving...';
  document.querySelectorAll('.rating-btn').forEach(b => b.disabled = true);

  try {
    await writeRating(song.rowIndex, column, selectedRating);
  } catch (e) {
    alert('Could not save rating. Make sure you are signed in.');
    document.getElementById('confirm-btn').disabled = false;
    document.getElementById('confirm-btn').textContent = 'Confirm';
    document.querySelectorAll('.rating-btn').forEach(b => b.disabled = false);
    return;
  }

  // Update local song object
  if (session.user === 'Marcin') song.marcinRating = selectedRating;
  else song.matiRating = selectedRating;

  document.getElementById('confirm-btn').textContent = '⏳ Waiting for the other rating...';

  // Start polling
  startPolling(song);
}

function startPolling(song) {
  if (session.pollInterval) clearInterval(session.pollInterval);

  session.pollInterval = setInterval(async () => {
    const row = await fetchRow(song.rowIndex);
    if (!row) return;

    const marcin = parseRating(row[4]);
    const mati   = parseRating(row[5]);

    if (marcin !== null && mati !== null) {
      clearInterval(session.pollInterval);
      song.marcinRating = marcin;
      song.matiRating   = mati;
      song.avgRating    = Math.round((marcin + mati) / 2 * 100) / 100;
      song.onPlaylist   = song.avgRating >= 7;
      showReveal(song);
    }
  }, 3000);
}

function showReveal(song) {
  const diff = Math.abs(song.marcinRating - song.matiRating).toFixed(1);
  const diffNum = parseFloat(diff);

  let fightMsg = '';
  if (diffNum >= 4)   fightMsg = `<div class="fight-msg">⚔️ Major disagreement!</div>`;
  else if (diffNum >= 2) fightMsg = `<div class="fight-msg mild">🤔 You don't quite agree...</div>`;
  else if (diffNum === 0) fightMsg = `<div class="fight-msg agree">🤝 Perfect agreement!</div>`;

  const reveal = document.getElementById('session-reveal');
  reveal.classList.remove('hidden');
  reveal.innerHTML = `
    <div class="reveal-scores">
      <div class="reveal-box" id="reveal-marcin">
        <span>Marcin</span>
        <strong>${song.marcinRating}</strong>
      </div>
      <div class="reveal-box" id="reveal-mati">
        <span>Mati</span>
        <strong>${song.matiRating}</strong>
      </div>
      <div class="reveal-box avg ${song.avgRating >= 7 ? 'green' : ''}" id="reveal-avg">
        <span>Average</span>
        <strong>${song.avgRating}</strong>
      </div>
    </div>
    ${fightMsg}
    ${song.onPlaylist ? '<div class="playlist-badge">✅ On your playlist!</div>' : ''}
    <button class="next-btn" onclick="nextSong()">
      ${session.currentIndex + 1 < session.songs.length ? 'Next song →' : 'See summary →'}
    </button>
  `;

  // Staggered animation
  setTimeout(() => document.getElementById('reveal-marcin')?.classList.add('revealed'), 300);
  setTimeout(() => document.getElementById('reveal-mati')?.classList.add('revealed'), 700);
  setTimeout(() => document.getElementById('reveal-avg')?.classList.add('revealed'), 1100);
}

function nextSong() {
  selectedRating = null;
  session.currentIndex++;
  renderSessionSong();
}

function renderSessionSummary() {
  const songs = session.songs.filter(s => s.avgRating !== null);
  const avg = songs.length
    ? Math.round(songs.reduce((sum, s) => sum + s.avgRating, 0) / songs.length * 100) / 100
    : '—';
  const best = [...songs].sort((a, b) => b.avgRating - a.avgRating)[0];
  const worst = [...songs].sort((a, b) => a.avgRating - b.avgRating)[0];
  const playlistCount = songs.filter(s => s.onPlaylist).length;
  const biggestFight = [...songs].filter(s => s.difference !== null)
    .sort((a, b) => b.difference - a.difference)[0];

  document.getElementById('session-content').innerHTML = `
    <div class="session-summary">
      <div class="summary-title">🎉 Session Complete!</div>
      <div class="summary-year">${session.songs[0]?.year}</div>

      <div class="stats-row">
        <div class="stat-box">⭐ Year avg<strong>${avg}</strong></div>
        <div class="stat-box">✅ Playlist<strong>${playlistCount}</strong></div>
        <div class="stat-box">🏆 Best song<strong>${best ? best.title : '—'}</strong></div>
        <div class="stat-box">💔 Worst song<strong>${worst ? worst.title : '—'}</strong></div>
        <div class="stat-box">⚔️ Biggest fight<strong>${biggestFight ? biggestFight.title : '—'}</strong></div>
      </div>

      <div class="section-title">All songs ranked</div>
      <div class="song-list">
        ${[...songs].sort((a, b) => b.avgRating - a.avgRating).map((song, i) => `
          <div class="song-card" onclick="showSong(${song.rowIndex})">
            <span class="song-rank">${i + 1}.</span>
            ${getFlag(song.country)}
            <span class="song-country">${song.country}</span>
            <span class="song-title">${song.title}</span>
            <span class="song-artist">${song.artist}</span>
            <span class="song-rating ${song.avgRating >= 7 ? 'green' : ''}">${song.avgRating}</span>
          </div>
        `).join('')}
      </div>

      <button class="start-btn" onclick="startSessionSetup()" style="margin-top:32px">Start new session →</button>
    </div>
  `;
}
  