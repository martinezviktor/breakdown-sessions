// Los episodios se leen del feed de Captivate, así que el sitio se actualiza solo al publicar.
const FEED = 'https://feeds.captivate.fm/breakdown-sessions/';
const ITUNES = 'http://www.itunes.com/dtds/podcast-1.0.dtd';
// El botón de play es un vinilo con surcos y etiqueta, igual en todos los tamaños.
const RINGS = '<circle cx="32" cy="32" r="31" stroke-width="1.5"/><circle cx="32" cy="32" r="25" stroke-width=".6"/><circle cx="32" cy="32" r="20" stroke-width=".6"/><circle cx="32" cy="32" r="14" stroke-width="1.5"/>';
const vinyl = (playing) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true">${RINGS}<path class="glyph" d="${playing ? 'M27 26h3.5v12H27zM33.5 26H37v12h-3.5z' : 'M29 26v12l10-6Z'}"/></svg>`;
// En la lista de episodios el play es solo el triángulo; el vinilo queda para el último episodio.
const glyph = (playing) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="glyph" d="${playing ? 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z' : 'M6 3v18l15-9z'}"/></svg>`;

const $ = (id) => document.getElementById(id);
const audio = $('audio');
let episodes = [];
let current = null;

// Textos del sitio en los dos idiomas. Los títulos y descripciones de los episodios vienen del
// feed tal como se publicaron; eso no se traduce.
const I18N = {
  es: {
    navEpisodes: "Episodios",
    navAbout: "Acerca",
    navListen: "Escuchar",
    contact: "Contacto",
    latest: "Último episodio",
    season: "Temporada",
    archive: "Archivo",
    sessions: "sesiones",
    seeSessions: "Ver las sesiones",
    hideSessions: "Ocultar",
    sessionNo: "Session n.º",
    session: "Sesión",
    spotify: "Escuchar en Spotify",
    listenOn: "Escúchanos en",
    volume: "Volumen",
    volumeS: "Volumen",
    prevEp: "Episodio anterior",
    prevEpS: "Anterior",
    nextEp: "Episodio siguiente",
    nextEpS: "Siguiente",
    back15S: "−15 s",
    fwd15S: "+15 s",
    playS: "Play",
    sections: "Secciones",
    catTop: "Top 5",
    catLey: "Leyendas",
    catBsi: "B-Sides",
    catEsp: "Especiales",
    trailer: "Tráiler",
    loading: "Cargando episodios…",
    loadError: "No se pudieron cargar los episodios. Escúchalos en Spotify o Apple Podcasts.",
    released: "Publicado el",
    length: "Duración:",
    description: "Descripción de",
    play: "Reproducir",
    pause: "Pausar",
    theLatest: "el último episodio",
    position: "Posición",
    back15: "Retroceder 15 segundos",
    fwd15: "Adelantar 15 segundos",
    fold: "Bajar reproductor",
    unfold: "Subir reproductor",
    about1: "Breakdown Sessions es un podcast en español dedicado al análisis y la conversación sobre rock y metal.",
    about2: "En cada episodio exploramos canciones, álbumes y bandas desde distintos ángulos: composición, producción, letras, contexto y actualidad de la escena. También compartimos opiniones personales, experiencias como músicos y reflexiones sobre lo que está pasando en el género hoy.",
    about3: "Un espacio para hablar de música con criterio, sin exageraciones. Solo conversaciones honestas sobre las bandas y los sonidos que están marcando a esta generación.",
    legal: "Breakdown Sessions™ es una marca de Hollow House Studios LLC.",
    byline: "Conduce Victor Martinez · Nuevos episodios cada semana",
  },
  en: {
    navEpisodes: "Episodes",
    navAbout: "About",
    navListen: "Listen",
    contact: "Contact",
    latest: "Latest episode",
    season: "Season",
    archive: "Archive",
    sessions: "sessions",
    seeSessions: "See the sessions",
    hideSessions: "Hide",
    sessionNo: "Session no.",
    session: "Session",
    spotify: "Listen on Spotify",
    listenOn: "Listen on",
    volume: "Volume",
    volumeS: "Volume",
    prevEp: "Previous episode",
    prevEpS: "Previous",
    nextEp: "Next episode",
    nextEpS: "Next",
    back15S: "−15 s",
    fwd15S: "+15 s",
    playS: "Play",
    sections: "Sections",
    catTop: "Top 5",
    catLey: "Legends",
    catBsi: "B-Sides",
    catEsp: "Specials",
    trailer: "Trailer",
    loading: "Loading episodes…",
    loadError: "Couldn't load the episodes. Listen on Spotify or Apple Podcasts.",
    released: "Released",
    length: "Length:",
    description: "Description of",
    play: "Play",
    pause: "Pause",
    theLatest: "the latest episode",
    position: "Position",
    back15: "Back 15 seconds",
    fwd15: "Forward 15 seconds",
    fold: "Hide player",
    unfold: "Show player",
    about1: "Breakdown Sessions is a Spanish-language podcast devoted to analysis and conversation about rock and metal.",
    about2: "In each episode we explore songs, albums, and bands from different angles: songwriting, production, lyrics, context, and what's happening in the scene. We also share personal opinions, our experience as musicians, and thoughts on where the genre is today.",
    about3: "A place to talk about music with judgment and without hype. Just honest conversations about the bands and sounds shaping this generation.",
    legal: "Breakdown Sessions™ is a trademark of Hollow House Studios LLC.",
    byline: "Hosted by Victor Martinez · New episodes every week",
  },
};
let lang = 'es';
try {
  if (I18N[localStorage.getItem('lang')]) lang = localStorage.getItem('lang');
} catch {}
const t = (key) => I18N[lang][key];

const fmtDate = (d) => d.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '');

const fmtLong = (d) => d.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' });

function fmtTime(s) {
  if (!isFinite(s)) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0');
}

// El feed trae HTML en la descripción: se conserva solo el texto, párrafo por párrafo.
function paragraphs(html) {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  // TikTok ya no se usa (Vic, 18 dic): se quita de las descripciones aunque venga en el feed.
  const sinTikTok = (s) => s.replace(/\s*TikTok\s*:?\s*@?[\w.]*/gi, '').trim();
  const blocks = [...doc.body.querySelectorAll('p, li')].map((n) => sinTikTok(n.textContent)).filter(Boolean);
  return blocks.length ? blocks : [sinTikTok(doc.body.textContent)].filter(Boolean);
}

function parse(xml) {
  return [...xml.querySelectorAll('item')].map((item) => {
    const text = (tag) => item.querySelector(tag)?.textContent.trim() || '';
    const itunes = (tag) => item.getElementsByTagNameNS(ITUNES, tag)[0]?.textContent.trim() || '';
    const full = text('title');
    const num = itunes('episode') || (full.match(/#(\d+)/) || [])[1] || '';
    const title = full.replace(/^T\d+\s*·\s*Sesi[oó]n\s*#\d+\s*/i, '').replace(/^Session\s*#\d+\s*/i, '').replace(/^Breakdown Sessions\s*·\s*/i, '').trim() || full;
    // Los tráileres no llevan número: en la lista se marcan con la temporada (T2).
    const trailer = itunes('episodeType') === 'trailer';
    return {
      num: trailer ? '' : num,
      trailer,
      season: itunes('season') || '1',
      tag: trailer ? 'T' + (itunes('season') || '') : num,
      title,
      date: new Date(text('pubDate')),
      duration: itunes('duration'),
      src: item.querySelector('enclosure')?.getAttribute('url') || '',
      slug: text('link').split('/').filter(Boolean).pop() || '',
      body: paragraphs(text('description')),
    };
  });
}

// Nombre corto de un episodio para lectores de pantalla y la pantalla de bloqueo.
const epName = (ep) => (ep.trailer ? t('trailer') : `Session ${ep.num}`);

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// Cada renglón de la lista, en el mismo orden que `episodes` (los separadores de temporada no cuentan).
let items = [];

// La temporada nueva va abierta; cada temporada anterior queda guardada en un recuadro de "Archivo"
// con marco doble (como el de la página) que se abre y se cierra al tocarlo.
function seasonBox(season, eps, list) {
  const li = el('li', 'season-box');
  li.dataset.box = season;
  const btn = el('button', 'season-btn');
  btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  const years = [...new Set(eps.map((e) => e.date.getFullYear()).filter(Boolean))].sort();
  const when = years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : String(years[0] || '');
  const open = el('span', 'season-open');
  open.append(el('span', 'season-open-txt', t('seeSessions')), el('span', 'season-chev'));
  btn.append(
    el('span', 'season-kicker', t('archive')),
    el('span', 'season-name', `${t('season')} ${season}`),
    el('span', 'season-count', [`${eps.length} ${t('sessions')}`, when].filter(Boolean).join(' · ')),
    open
  );
  btn.addEventListener('click', () => showSeason(season, btn.getAttribute('aria-expanded') !== 'true'));
  li.append(btn);
  list.append(li);
}

function showSeason(season, show) {
  items.forEach((li, j) => {
    if (episodes[j].season === season) li.hidden = !show;
  });
  const btn = document.querySelector(`[data-box="${season}"] .season-btn`);
  if (!btn) return;
  btn.setAttribute('aria-expanded', String(show));
  btn.querySelector('.season-open-txt').textContent = show ? t('hideSessions') : t('seeSessions');
}

function render() {
  const list = $('episodes');
  list.textContent = '';
  items = [];
  const newest = episodes[0]?.season;
  const seasons = [...new Set(episodes.map((ep) => ep.season))];
  let last = null;
  episodes.forEach((ep, i) => {
    if (ep.season !== last) {
      last = ep.season;
      if (ep.season !== newest) seasonBox(ep.season, episodes.filter((e) => e.season === ep.season), list);
    }
    const li = el('li');
    items.push(li);
    const head = el('div', 'ep-row');
    const play = el('button', 'play');
    play.type = 'button';
    play.addEventListener('click', () => toggleEpisode(i));

    // Tocar el título reproduce el episodio; el "+" de al lado abre su descripción.
    const row = el('button', 'ep');
    row.type = 'button';
    row.addEventListener('click', () => toggleEpisode(i));
    row.append(el('span', 'ep-num', ep.tag), el('span', 'ep-title', ep.title), el('span', 'ep-date', fmtDate(ep.date)));

    const body = el('div', 'ep-body');
    body.hidden = true;
    // En celular la fecha no cabe en el renglón, así que abre la descripción.
    body.append(el('p', 'ep-when', `${t('released')} ${fmtDate(ep.date)}`));
    ep.body.forEach((p) => body.append(el('p', null, p)));
    if (ep.duration) body.append(el('p', null, `${t('length')} ${ep.duration}`));

    const more = el('button', 'more');
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-label', `${t('description')} ${epName(ep)}`);
    more.addEventListener('click', () => {
      body.hidden = !body.hidden;
      more.setAttribute('aria-expanded', String(!body.hidden));
    });
    const mini = el('canvas', 'ep-onda');
    mini.dataset.i = i;
    mini.setAttribute('aria-hidden', 'true');
    head.append(play, row, mini, more);
    li.append(head, body);
    list.append(li);
  });
  seasons.filter((s) => s !== newest).forEach((s) => showSeason(s, false));

  heroShow(current ?? 0);
  drawMinis();
  renderCats();
  autoStart();
}

// ---- Secciones (18 dic) ----
// Cuadros con un emblema dibujado a mano para cada tipo de sesión; al tocar uno, abajo salen sus
// episodios. La sección de cada episodio sale de su título; los especiales se reconocen por tema.
// Para sumar Escenas o Covers: agregar su emblema a EMB y su regla a CATS.
const STAR = (cx, cy, R, r) => {
  let d = '';
  for (let k = 0; k < 10; k++) {
    const rad = k % 2 ? r : R, a = (k * Math.PI) / 5 - Math.PI / 2;
    d += (k ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
};
const EMB = {
  top: `<path class="l" d="M42 128 L30 64 L60 102 L68 50 L88 100 L100 32 L112 100 L132 50 L140 102 L170 64 L158 128"/>
<path class="f" d="M36 128 Q100 117 164 128 L166 158 Q100 146 34 158 Z"/>
<path class="k" d="M100 133 l8 7 -8 7 -8 -7z M66 136 l6 5 -6 5 -6 -5z M134 136 l6 5 -6 5 -6 -5z"/>
<circle class="f" cx="30" cy="60" r="7"/><circle class="f" cx="68" cy="46" r="7"/><circle class="a" cx="100" cy="25" r="9"/><circle class="f" cx="132" cy="46" r="7"/><circle class="f" cx="170" cy="60" r="7"/>
<path class="l th" d="M100 58 V90"/>
<path class="brillo b1" d="M100 -5 Q102 6 113 8 Q102 10 100 21 Q98 10 87 8 Q98 6 100 -5Z"/><path class="brillo b2" d="M160 26 Q162 34 170 36 Q162 38 160 46 Q158 38 150 36 Q158 34 160 26Z"/><path class="brillo b3" d="M46 95 Q48 102 55 104 Q48 106 46 113 Q44 106 37 104 Q44 102 46 95Z"/><path class="brillo b4" d="M150 142 Q152 148 158 150 Q152 152 150 158 Q148 152 142 150 Q148 148 150 142Z"/>`,
  ley: `<path class="l" d="M20 80 V158 C52 150 82 152 100 164 C118 152 148 150 180 158 V80"/>
<path class="l" d="M100 152 C80 138 54 136 30 144 V66 C54 58 80 60 100 74 C120 60 146 58 170 66 V144 C146 136 120 138 100 152 Z"/>
<path class="l" d="M100 74 V152"/>
<path class="l th" d="M42 88 C56 84 70 85 84 90 M42 104 C56 100 70 101 84 106 M42 120 C56 116 70 117 82 121 M158 88 C144 84 130 85 116 90 M158 104 C144 100 130 101 120 104"/>
<path class="l th linea" pathLength="100" d="M116 122 C130 117 144 116 158 120"/>
<g class="pluma"><g transform="translate(108 132) rotate(-72) scale(1.18)"><path class="a" d="M38.7 1.5 L40.9 -0.5 L43.0 -1.7 L45.1 -2.7 L47.3 -3.6 L49.3 -4.3 L51.4 -5.0 L53.5 -5.5 L55.6 -6.0 L57.7 -6.4 L59.8 -6.8 L61.8 -7.1 L63.9 -7.3 L65.2 -1.9 L67.5 -4.2 L69.9 -6.7 L72.0 -7.7 L74.1 -7.7 L76.1 -7.6 L78.1 -7.4 L80.1 -7.3 L82.1 -7.1 L84.0 -6.8 L86.0 -6.5 L88.0 -6.1 L88.6 1.0 L91.1 -1.6 L93.6 -4.1 L95.7 -4.3 L97.6 -3.8 L99.4 -3.2 L101.3 -2.6 L103.2 -2.0 L105.0 -1.3 L106.9 -0.6 L108.7 0.2 L110.5 0.9 L111.2 6.0 L113.5 4.7 L115.8 3.5 L117.6 4.3 L119.4 5.2 L121.1 6.1 L122.8 7.0 L124.5 8.0 L126.2 9.0 L127.9 10.0 L129.6 11.0 L130.5 14.4 L132.5 14.2 L134.5 14.3 L136.1 15.3 L137.7 16.4 L139.3 17.5 L140.9 18.7 L142.5 19.8 L144.0 21.0 L145.5 22.2 L147.1 23.4 L148.5 24.7 L150.0 26.0 L151.5 24.5 L150.0 26.0 L147.8 26.7 L145.6 27.3 L143.5 27.8 L141.4 28.3 L139.3 28.8 L137.2 29.3 L135.1 29.7 L133.1 30.2 L131.0 30.7 L129.0 31.1 L126.9 31.5 L124.9 32.0 L122.9 32.4 L121.8 30.1 L120.7 27.4 L117.0 33.6 L115.1 34.0 L113.1 34.3 L111.2 34.6 L109.3 35.0 L107.4 35.2 L105.5 35.5 L103.6 35.7 L101.7 35.9 L100.9 31.7 L100.3 26.9 L96.2 36.4 L94.3 36.4 L92.5 36.4 L90.7 36.4 L88.9 36.4 L87.1 36.3 L85.3 36.1 L83.6 35.9 L81.8 35.7 L80.1 35.4 L78.3 35.0 L76.6 34.6 L75.6 29.8 L74.8 23.4 L74.0 17.1 L69.7 32.2 L67.9 31.5 L66.2 30.7 L64.5 29.8 L62.8 28.8 L61.1 27.7 L59.4 26.6 L57.7 25.4 L55.9 24.0 L54.2 22.6 L52.5 21.1 L50.8 19.5 L49.0 17.7 L47.3 15.8 L45.6 13.8 L43.8 11.5 L42.1 9.0 L40.4 6.0 L38.7 1.5 Z" style="stroke:var(--bg)" stroke-width="5" stroke-linejoin="round"/>
<path d="M16.4 0.3 L24.4 0.6 L32.4 1.0 L40.3 1.6 L48.1 2.3 L55.9 3.2 L63.6 4.2 L71.2 5.3 L78.8 6.5 L86.2 7.9 L93.6 9.4 L100.9 11.0 L108.1 12.7 L115.3 14.6 L122.4 16.6 L129.4 18.8 L136.4 21.1 L143.2 23.5" fill="none" style="stroke:var(--bg)" stroke-width="2.8" stroke-linecap="round"/>
<path d="M60 4 Q70 14 78 21 M86 8 Q97 19 106 27 M112 14 Q122 24 130 31 M74 -1 Q84 -7 92 -9 M102 4 Q112 -1 120 -2" fill="none" style="stroke:var(--bg)" stroke-width="1.8" stroke-linecap="round"/>
<path class="f" d="M0 0 L10 -2.4 L37 -2.8 Q40 0 37 2.8 L10 2.8 Z" style="stroke:var(--bg)" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M1.5 0 L9 0" fill="none" style="stroke:var(--bg)" stroke-width="1.4" stroke-linecap="round"/></g></g>`,
  bsi: `<g transform="rotate(-8 100 100)">
<path class="al cinta" pathLength="100" d="M122 152 C128 176 160 188 176 170 C192 152 170 132 156 146 C144 160 162 184 190 180"/>
<rect class="l" x="24" y="54" width="152" height="98" rx="9"/>
<rect class="f" x="38" y="66" width="124" height="56" rx="4"/>
<path class="k" d="M48 74 H152" style="stroke:var(--bg)" stroke-width="3"/>
<rect class="k" x="58" y="82" width="84" height="28" rx="14"/>
<g class="carrete"><circle class="l th" cx="78" cy="96" r="9"/><path class="l th" d="M78 88 v16 M70 96 h16"/></g><g class="carrete"><circle class="l th" cx="122" cy="96" r="9"/><path class="l th" d="M122 88 v16 M114 96 h16"/></g>
<path class="l" d="M58 152 L68 130 H132 L142 152"/>
<circle class="f" cx="35" cy="64" r="3.5"/><circle class="f" cx="165" cy="64" r="3.5"/><circle class="f" cx="35" cy="142" r="3.5"/><circle class="f" cx="165" cy="142" r="3.5"/>
<circle class="f" cx="86" cy="142" r="4"/><circle class="f" cx="114" cy="142" r="4"/></g>`,
  esp: `<g class="disco"><circle class="l" cx="100" cy="100" r="78"/>
<path class="l th" d="M100 36 A64 64 0 0 1 164 100 M100 164 A64 64 0 0 1 36 100 M58 62 A54 54 0 0 1 82 49 M142 138 A54 54 0 0 1 118 151 M48 118 A54 54 0 0 1 46 92"/>
<path class="l th" d="M128 40 A66 66 0 0 1 158 66" stroke-width="7"/>
<circle class="a" cx="100" cy="100" r="30"/>
<circle cx="100" cy="100" r="24" fill="none" style="stroke:var(--bg)" stroke-width="2"/>
<path class="k" d="${STAR(100, 100, 17, 7)}"/></g>`,
};
// Panel de amplificador en el inicio (Vic, 18 dic): controla lo que suena. Perilla de volumen
// (se gira arrastrando, con la rueda del mouse o con las flechas), episodio anterior y siguiente,
// 15 segundos atrás y adelante, y play. El bombillo malva se prende mientras suena.
const TICKS = `M23.2 96.8 L19.0 101.0 M10.5 76.1 L4.8 77.9 M8.6 51.9 L2.7 50.9 M17.9 29.4 L13.1 25.9 M36.4 13.7 L33.7 8.3 M60.0 8.0 L60.0 2.0 M83.6 13.7 L86.3 8.3 M102.1 29.4 L106.9 25.9 M111.4 51.9 L117.3 50.9 M109.5 76.1 L115.2 77.9 M96.8 96.8 L101.0 101.0`;
const RIDGE = `M96.0 50.0 L91.8 54.4 L95.0 59.6 L89.9 63.0 L92.0 68.7 L86.4 71.0 L87.2 77.0 L81.2 78.1 L80.8 84.2 L74.7 84.0 L73.0 89.8 L67.1 88.4 L64.2 93.7 L58.7 91.1 L54.8 95.7 L50.0 92.0 L45.2 95.7 L41.3 91.1 L35.8 93.7 L32.9 88.4 L27.0 89.8 L25.3 84.0 L19.2 84.2 L18.8 78.1 L12.8 77.0 L13.6 71.0 L8.0 68.7 L10.1 63.0 L5.0 59.6 L8.2 54.4 L4.0 50.0 L8.2 45.6 L5.0 40.4 L10.1 37.0 L8.0 31.3 L13.6 29.0 L12.8 23.0 L18.8 21.9 L19.2 15.8 L25.3 16.0 L27.0 10.2 L32.9 11.6 L35.8 6.3 L41.3 8.9 L45.2 4.3 L50.0 8.0 L54.8 4.3 L58.7 8.9 L64.2 6.3 L67.1 11.6 L73.0 10.2 L74.7 16.0 L80.8 15.8 L81.2 21.9 L87.2 23.0 L86.4 29.0 L92.0 31.3 L89.9 37.0 L95.0 40.4 L91.8 45.6Z`;
const PB = {
  prev: '<path d="M5 5h2.6v14H5zM19 5v14L8.5 12z"/>',
  back: '<path d="M12 6v12L3 12zM21 6v12l-9-6z"/>',
  fwd: '<path d="M3 6v12l9-6zM12 6v12l9-6z"/>',
  next: '<path d="M16.4 5H19v14h-2.6zM5 5v14l10.5-7z"/>',
};
let vol = 1;
try {
  const v = parseFloat(localStorage.getItem('vol'));
  if (v >= 0 && v <= 1) vol = v;
} catch {}
audio.volume = vol;
// La lista de plataformas del inicio arranca a la altura de la línea de temporada y se esconde si llegara a tocar la onda.
function placePf() {
  const pf = document.querySelector('.hero-pf');
  if (!pf || getComputedStyle(pf).display === 'none') return;
  pf.style.top = $('latest-num').offsetTop + 'px';
  pf.style.visibility = pf.offsetTop + pf.offsetHeight + 24 > $('onda').offsetTop ? 'hidden' : '';
}
function heroArt() {
  const box = $('hero-art');
  if (!box || box.firstChild) return;
  const btn = (id, key, svg) =>
    `<span class="amp-b"><button type="button" class="amp-btn" id="${id}" data-i18n-label="${key}" aria-label="${t(key)}">${svg}</button><span class="amp-lbl" data-i18n="${key}S">${t(key + 'S')}</span></span>`;
  box.setAttribute('role', 'group');
  box.dataset.st = '3';
  box.innerHTML = `<svg class="amp-frame" viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden="true"><g filter="url(#tinta)"><rect x="4" y="4" width="592" height="102" rx="12"/></g></svg>
<div class="amp-bar">
  <span class="amp-l"><span class="amp-k"><span class="knob" id="knob" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" data-i18n-label="volume" aria-label="${t('volume')}">
    <svg viewBox="0 0 120 120" aria-hidden="true"><path class="amp-ticks" d="${TICKS}"/><g class="knob-rot" id="knob-rot"><path class="knob-ridge" d="${RIDGE}" transform="translate(10 10)"/><circle cx="60" cy="60" r="31" class="knob-cap"/><path class="knob-ptr" d="M60 60 V36"/></g></svg>
  </span><span class="amp-lbl" data-i18n="volumeS">${t('volumeS')}</span></span></span>
  <span class="amp-row">${btn('amp-prev', 'prevEp', `<svg viewBox="0 0 24 24" aria-hidden="true">${PB.prev}</svg>`)}${btn('amp-back', 'back15', `<svg viewBox="0 0 24 24" aria-hidden="true">${PB.back}</svg>`)}<span class="amp-b"><span id="amp-skull-slot"></span><span class="amp-lbl" data-i18n="playS">${t('playS')}</span></span>${btn('amp-fwd', 'fwd15', `<svg viewBox="0 0 24 24" aria-hidden="true">${PB.fwd}</svg>`)}${btn('amp-next', 'nextEp', `<svg viewBox="0 0 24 24" aria-hidden="true">${PB.next}</svg>`)}</span>
  </div>`;
  const base = () => (current ?? heroIdx);
  // Anterior y siguiente siguen el orden de la lista y se saltan los tráileres.
  const go = (d) => {
    let j = base() + d;
    while (episodes[j] && episodes[j].trailer) j += d;
    if (episodes[j] && j !== current) toggleEpisode(j);
  };
  const ensure = (f) => {
    if (current == null) toggleEpisode(heroIdx);
    else f();
  };
  $('amp-prev').addEventListener('click', () => go(-1));
  $('amp-next').addEventListener('click', () => go(1));
  $('amp-back').addEventListener('click', () => ensure(() => skip(-15)));
  $('amp-fwd').addEventListener('click', () => ensure(() => skip(15)));
  // La calavera en llamas del reproductor de antes es ahora el play de la barra (Vic, 18 dic).
  const sk = $('toggle');
  sk.classList.add('amp-btn', 'amp-skull');
  $('amp-skull-slot').replaceWith(sk);
  const knob = $('knob');
  const setVol = (v) => {
    vol = Math.max(0, Math.min(1, Math.round(v * 100) / 100));
    audio.volume = vol;
    $('knob-rot').style.transform = `rotate(${-135 + vol * 270}deg)`;
    knob.setAttribute('aria-valuenow', String(Math.round(vol * 100)));
    try {
      localStorage.setItem('vol', String(vol));
    } catch {}
  };
  setVol(vol);
  let y0 = null, v0 = 0;
  knob.addEventListener('pointerdown', (e) => {
    y0 = e.clientY;
    v0 = vol;
    knob.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  knob.addEventListener('pointermove', (e) => {
    if (y0 != null) setVol(v0 + (y0 - e.clientY) / 160);
  });
  const end = () => (y0 = null);
  knob.addEventListener('pointerup', end);
  knob.addEventListener('pointercancel', end);
  knob.addEventListener('wheel', (e) => {
    e.preventDefault();
    setVol(vol - Math.sign(e.deltaY) * 0.05);
  }, { passive: false });
  knob.addEventListener('keydown', (e) => {
    const k = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05 }[e.key];
    if (k) {
      e.preventDefault();
      setVol(vol + k);
    }
  });
}
const CATS = [
  ['top', 'catTop', (ep) => /\btop\s*(5|10)\b/i.test(ep.title)],
  ['ley', 'catLey', (ep) => /leyendas|legends/i.test(ep.title)],
  ['bsi', 'catBsi', (ep) => /b-?sides/i.test(ep.title)],
  ['esp', 'catEsp', (ep) => /grunge|mujeres|navidad|christmas|especial|muerto el rock/i.test(ep.title)],
];
let catSel = 'top';
function renderCats() {
  const box = $('cats');
  box.textContent = '';
  const groups = CATS.map(([id, key, test]) => [id, key, episodes.map((ep, i) => i).filter((i) => !episodes[i].trailer && test(episodes[i]))]).filter((g) => g[2].length);
  $('secciones').hidden = !groups.length;
  if (!groups.some((g) => g[0] === catSel) && groups.length) catSel = groups[0][0];
  groups.forEach(([id, key, idx]) => {
    const b = el('button', 'cat');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(id === catSel));
    const ic = el('span', 'cat-ic');
    ic.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#tinta)">${EMB[id]}</g></svg>`;
    b.append(ic, el('span', 'cat-nm', t(key)), el('span', 'cat-ct', `${idx.length} ${t('sessions')}`));
    b.addEventListener('click', () => {
      catSel = id;
      // En el celular no hay cursor: al tocar, la animación corre una vez.
      b.classList.remove('go');
      void b.offsetWidth;
      b.classList.add('go');
      setTimeout(() => b.classList.remove('go'), 2200);
      box.querySelectorAll('.cat').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      showCat(idx);
    });
    box.append(b);
    if (id === catSel) showCat(idx);
  });
}
function showCat(idx) {
  const list = $('cat-list');
  list.textContent = '';
  idx.forEach((i) => {
    const ep = episodes[i];
    const li = el('li');
    li.dataset.i = i;
    li.classList.toggle('playing', current === i);
    const head = el('div', 'ep-row');
    const play = el('button', 'play');
    play.type = 'button';
    play.addEventListener('click', () => toggleEpisode(i));
    const row = el('button', 'ep');
    row.type = 'button';
    row.addEventListener('click', () => toggleEpisode(i));
    row.append(el('span', 'ep-num', ep.tag), el('span', 'ep-title', ep.title.replace(/^(leyendas|legends|b-?sides)\s*:\s*/i, '')), el('span', 'ep-date', ep.duration || ''));
    head.append(play, row);
    li.append(head);
    list.append(li);
  });
  syncButtons();
}

// ---- La onda (diseño del 18 dic) ----
// La portada muestra el episodio que está sonando (al entrar, el último). Su onda cruza la
// pantalla: lo escuchado va en malva y se toca en cualquier punto para ir ahí. Las formas salen
// del audio de cada episodio (assets/ondas.json, se arma con .herramientas/ondas.py); si un
// episodio nuevo todavía no está en el archivo, se dibuja una forma de muestra.
const MALVA = '#7C5C78';
let ONDAS = {};
let heroIdx = 0;
let pendingSeek = null;

function waveOf(ep, n) {
  let src = ONDAS[ep.slug];
  if (!src) {
    let x = [...ep.slug].reduce((a, c) => a + c.charCodeAt(0), 7);
    const r = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
    src = Array.from({ length: 200 }, (_, k) => 25 + 55 * Math.abs(Math.sin(k / 9 + x)) * (0.6 + 0.4 * r()));
  }
  // La voz de un podcast deja la onda casi pareja; se estira el contraste para que se lean los
  // cambios (silencios, risas, música) en vez de un bloque.
  const sorted = [...src].sort((x, y) => x - y);
  const lo = sorted[Math.floor(sorted.length * 0.05)], hi = sorted[sorted.length - 1] || 100;
  const out = [];
  for (let k = 0; k < n; k++) {
    const a = Math.floor((k * src.length) / n), b = Math.max(a + 1, Math.floor(((k + 1) * src.length) / n));
    const v = (Math.max(...src.slice(a, b)) - lo) / Math.max(1, hi - lo);
    out.push(0.1 + 0.9 * Math.pow(Math.max(0, Math.min(1, v)), 1.8));
  }
  return out;
}

function paintWave(cv, bars, progress, on, off) {
  const dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  c.scale(dpr, dpr);
  const bw = w / bars.length;
  bars.forEach((v, k) => {
    const bh = Math.max(2, v * h);
    c.fillStyle = (k + 0.5) / bars.length <= progress ? on : off;
    c.fillRect(k * bw + bw * 0.18, (h - bh) / 2, Math.max(1, bw * 0.64), bh);
  });
}

function heroProgress() {
  return current === heroIdx && isFinite(audio.duration) && audio.duration ? audio.currentTime / audio.duration : 0;
}

function drawHero() {
  const ep = episodes[heroIdx];
  if (!ep) return;
  const cv = $('onda-cv');
  const n = cv.clientWidth < 600 ? 70 : 170;
  const p = heroProgress();
  paintWave(cv, waveOf(ep, n), p, MALVA, 'rgba(237, 233, 225, .85)');
  $('cabezal').style.left = p * 100 + '%';
  $('onda').setAttribute('aria-valuenow', String(Math.round(p * 100)));
  const total = current === heroIdx && isFinite(audio.duration) ? fmtTime(audio.duration) : ep.duration;
  $('latest-meta').textContent = current === heroIdx ? `${fmtTime(audio.currentTime)} / ${total}` : total;
}

function heroShow(i) {
  const ep = episodes[i];
  if (!ep) return;
  heroIdx = i;
  const which = ep.trailer ? t('trailer') : `${t('session').toLowerCase()} ${ep.num}`;
  // En partes para poder ordenarla (Vic, 19 dic): temporada, sesión y fecha.
  const hm = $('latest-num');
  hm.replaceChildren(el('span', 'hm-s', `${t('season')} ${ep.season}`), el('span', 'hm-e', ep.trailer ? t('trailer') : `${t('session')} ${ep.num}`), el('span', 'hm-d', fmtLong(ep.date)));
  hm.setAttribute('aria-label', `${t('season')} ${ep.season}, ${which}. ${fmtLong(ep.date)}`);
  $('latest-title').textContent = ep.title;
  heroArt();
  placePf();
  drawHero();
}

function drawMinis() {
  document.querySelectorAll('.ep-onda').forEach((cv) => {
    const i = +cv.dataset.i;
    const on = current === i;
    paintWave(cv, waveOf(episodes[i], 60), on ? 1 : 0, MALVA, 'rgba(237, 233, 225, .32)');
  });
}

function heroSeek(ratio) {
  ratio = Math.max(0, Math.min(1, ratio));
  if (current !== heroIdx) {
    pendingSeek = ratio;
    toggleEpisode(heroIdx);
  } else if (isFinite(audio.duration)) {
    seek(ratio);
    if (!playing()) toggle();
  } else pendingSeek = ratio;
  drawHero();
}
$('onda').addEventListener('click', (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  heroSeek((e.clientX - r.left) / r.width);
});
$('onda').addEventListener('keydown', (e) => {
  if (current !== heroIdx) return;
  if (e.key === 'ArrowRight') skip(15);
  if (e.key === 'ArrowLeft') skip(-15);
});
audio.addEventListener('loadedmetadata', () => {
  if (pendingSeek != null) {
    seek(pendingSeek);
    pendingSeek = null;
  }
  drawHero();
});
let resizeT;
window.addEventListener('resize', () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    placePf();
    drawHero();
    drawMinis();
  }, 120);
});
fetch('assets/ondas.json')
  .then((r) => (r.ok ? r.json() : {}))
  .then((d) => {
    ONDAS = d || {};
    drawHero();
    drawMinis();
  })
  .catch(() => {});

function open(i, scroll) {
  const li = items[i];
  if (!li) return;
  if (li.hidden) showSeason(episodes[i].season, true);
  li.querySelector('.ep-body').hidden = false;
  li.querySelector('.more').setAttribute('aria-expanded', 'true');
  if (scroll) li.scrollIntoView({ block: 'center' });
}

function load(i) {
  const ep = episodes[i];
  current = i;
  audio.src = ep.src;
  $('fill').style.width = '0';
  $('player-title').textContent = `${ep.tag} · ${ep.title}`;
  $('mini-title').textContent = `${ep.tag} · ${ep.title}`;
  $('player-time').textContent = ep.duration;
  items.forEach((li, j) => li.classList.toggle('playing', j === i));
  heroShow(i);
  drawMinis();
  syncButtons();
  // Pantalla de bloqueo y controles del sistema: muestran el episodio en vez de un audio sin nombre.
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: ep.title,
      artist: 'Breakdown Sessions',
      album: epName(ep),
      artwork: [{ src: new URL('assets/icono-512.png', location.href).href, sizes: '512x512', type: 'image/png' }],
    });
  }
}

// Al terminar un episodio el navegador no lo marca como pausado, así que se mira también `ended`.
const playing = () => !audio.paused && !audio.ended;
// play() se rechaza si llega otra orden antes de que arranque; no es un error que mostrar.
const toggle = () => (playing() ? audio.pause() : audio.play().catch(() => {}));

// El reproductor aparece al dar play a un episodio. La flecha lo baja a una tira delgada con
// el título (el audio sigue sonando) y desde la tira se vuelve a subir.
function toggleEpisode(i) {
  if (current !== i) load(i);
  toggle();
}
// Al abrir la página suena solo el último episodio (Vic, 18 dic). Los navegadores no dejan sonar audio
// antes de que la persona toque la página: si lo bloquean, arranca con el primer clic, toque o tecla
// en cualquier parte que no sea un control (si toca un botón o un enlace, manda lo que escogió).
// No arranca si llega con el enlace de un episodio (?e=) ni si ya escogió algo.
// 19 dic (Vic): no suena de inmediato; espera a que termine la entrada y unos segundos más.
let autoDone = false;
function autoStart() {
  if (autoDone) return;
  autoDone = true;
  const espera = () => (document.getElementById('bsx') ? setTimeout(espera, 300) : setTimeout(autoGo, 2500));
  espera();
}
function autoGo() {
  if (/[?&]e=/.test(location.search) || current != null || !episodes[heroIdx]) return;
  const i = heroIdx;
  const show = () => syncButtons();
  load(i);
  audio.play().then(show).catch(() => {
    const evs = ['pointerdown', 'pointerup', 'touchend', 'keydown'];
    const stop = () => evs.forEach((t) => removeEventListener(t, first, true));
    function first(e) {
      if (current !== i || !audio.paused || audio.currentTime > 0) return stop();
      if (e.target.closest && e.target.closest('button, a, input, select, [role="slider"]')) return stop();
      audio.play().then(() => { stop(); show(); }).catch(() => {});
    }
    evs.forEach((t) => addEventListener(t, first, true));
  });
}

const fold = (folded) => document.documentElement.classList.toggle('player-min', folded);
$('fold').addEventListener('click', () => fold(true));
$('mini-open').addEventListener('click', () => fold(false));
$('mini-play').addEventListener('click', () => toggle());

// Cada botón muestra pausa solo si su episodio es el que está sonando.
function syncButtons() {
  const on = playing();
  if ($('amp-play')) {
    $('amp-play').innerHTML = glyph(on);
    $('amp-play').setAttribute('aria-label', on ? t('pause') : t('play'));
  }
  const set = (btn, playing, name) => {
    btn.innerHTML = btn.classList.contains('play-lg') ? vinyl(playing) : glyph(playing);
    btn.setAttribute('aria-label', `${playing ? t('pause') : t('play')} ${name}`.trim());
  };
  $('toggle').setAttribute('aria-label', on ? t('pause') : t('play'));
  $('mini-play').innerHTML = glyph(on);
  $('mini-play').setAttribute('aria-label', on ? t('pause') : t('play'));
  items.forEach((li, j) => set(li.querySelector('.play'), on && current === j, epName(episodes[j])));
  document.querySelectorAll('#cat-list li').forEach((li) => {
    const j = +li.dataset.i;
    li.classList.toggle('playing', current === j);
    set(li.querySelector('.play'), on && current === j, epName(episodes[j]));
  });
}

function seek(ratio) {
  if (isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(1, ratio)) * audio.duration;
}

$('toggle').addEventListener('click', () => (current == null ? toggleEpisode(heroIdx) : toggle()));

// Saltos de 15 segundos (botones y controles del sistema).
function skip(seconds) {
  const end = isFinite(audio.duration) ? audio.duration : Infinity;
  audio.currentTime = Math.max(0, Math.min(end, audio.currentTime + seconds));
}
$('back15').addEventListener('click', () => skip(-15));
$('fwd15').addEventListener('click', () => skip(15));
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('seekbackward', () => skip(-15));
  navigator.mediaSession.setActionHandler('seekforward', () => skip(15));
}
// La calavera es el botón de play del reproductor: al tocarla se prende en llamas y suena; al
// tocarla otra vez se apaga.
// El video (un bucle que ya empata solo) no se muestra: cada cuadro se pinta en un lienzo
// volviendo transparente el negro, para que la llama pueda asomarse sobre la página.
const skull = $('toggle');
const clip = skull.querySelector('video');
const flame = $('skull-flame');
const pen = flame.getContext('2d', { willReadFrequently: true });
let painting = false;

// Los ojos y la nariz que quedan en pausa. La calavera se mueve un poco dentro del video, así
// que al pausar se copian del cuadro en curso para que no brinquen; antes del primer play
// salen de una imagen fija.
const eyes = $('skull-eyes').getContext('2d');
const firstEyes = new Image();
firstEyes.onload = () => eyes.drawImage(firstEyes, 0, 0);
firstEyes.src = 'assets/calavera-ojos.png';
let painted = false;
function snapEyes() {
  if (!painted) return;
  eyes.clearRect(0, 0, flame.width, flame.height);
  eyes.drawImage(flame, 0, 0);
}

function paintFlame() {
  if (clip.readyState < 2) return;
  const { width: w, height: h } = flame;
  pen.drawImage(clip, 0, 0, w, h);
  const frame = pen.getImageData(0, 0, w, h);
  const px = frame.data;
  for (let i = 0; i < px.length; i += 4) {
    // El negro del video nunca es negro puro: por debajo del umbral se descarta del todo,
    // si no queda un recuadro apenas visible alrededor de la calavera.
    const light = px[i];
    px[i + 3] = light <= 36 ? 0 : Math.min(255, (light - 36) * 1.3);
    px[i] = 237;
    px[i + 1] = 233;
    px[i + 2] = 225;
  }
  pen.putImageData(frame, 0, 0);
  painted = true;
}

// Se pinta en cada refresco de pantalla. (requestVideoFrameCallback no sirve aquí: como el
// video está invisible, el navegador no avisa de sus cuadros.)
function loopFlame() {
  if (!playing()) return (painting = false);
  paintFlame();
  requestAnimationFrame(loopFlame);
}


audio.addEventListener('play', () => {
  syncButtons();
  skull.classList.add('lit');
  clip.play().catch(() => {});
  if (!painting) {
    painting = true;
    requestAnimationFrame(loopFlame);
  }
});
const onStop = () => {
  syncButtons();
  clip.pause();
  snapEyes();
  skull.classList.remove('lit');
};
audio.addEventListener('pause', onStop);
audio.addEventListener('ended', onStop);
// Si el audio falla al cargar, los botones vuelven a play en vez de quedarse en pausa.
audio.addEventListener('error', onStop);
audio.addEventListener('timeupdate', () => {
  const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
  drawHero();
  $('fill').style.width = ratio * 100 + '%';
  $('bar').setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
  // Mientras el audio aún no informa su duración, se muestra la del feed.
  const total = isFinite(audio.duration) ? fmtTime(audio.duration) : episodes[current].duration;
  $('player-time').textContent = `${fmtTime(audio.currentTime)} / ${total}`;
});
$('bar').addEventListener('click', (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  seek((e.clientX - r.left) / r.width);
});
$('bar').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') skip(15);
  if (e.key === 'ArrowLeft') skip(-15);
});

$('year').textContent = new Date().getFullYear();

// Cambio de idioma: traduce los textos fijos y vuelve a pintar la lista (fechas y rótulos).
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((node) => (node.textContent = t(node.dataset.i18n)));
  document.querySelectorAll('[data-i18n-label]').forEach((node) => node.setAttribute('aria-label', t(node.dataset.i18nLabel)));
  document.querySelectorAll('.lang button').forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
  if (!episodes.length) return;
  render();
  [...$('episodes').children].forEach((li, j) => li.classList.toggle('playing', j === current));
  syncButtons();
}
document.querySelectorAll('.lang button').forEach((btn) =>
  btn.addEventListener('click', () => {
    lang = btn.dataset.lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {}
    applyLang();
  })
);
applyLang();

fetch(FEED)
  .then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  })
  .then((t) => {
    episodes = parse(new DOMParser().parseFromString(t, 'text/xml'));
    if (!episodes.length) throw new Error('feed vacío');
    $('status').hidden = true;
    render();
    // El reproductor no se muestra ni carga nada hasta que se le da play a un episodio.
    syncButtons();
    // Los enlaces viejos /episode/<slug> llegan aquí como ?e=<slug> (ver 404.html).
    const slug = new URLSearchParams(location.search).get('e');
    const i = episodes.findIndex((ep) => ep.slug === slug);
    if (i >= 0) open(i, true);
  })
  .catch(() => {
    $('status').dataset.i18n = 'loadError';
    $('status').textContent = t('loadError');
  });

// ---- Grano de película (Vic, 18 dic): textura muy suave sobre el negro, la misma de la entrada,
// para que el fondo no se vea plano. Se mueve a 12 cuadros por segundo; quieto si la persona
// pidió menos movimiento.
(function grain() {
  const cv = document.createElement('canvas');
  cv.className = 'grano';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const c = cv.getContext('2d');
  let img;
  // Grano fino: un punto de ruido por cada 2 píxeles de pantalla (si es más grueso parece estática de tele).
  const size = () => {
    cv.width = Math.ceil(innerWidth / 2);
    cv.height = Math.ceil(innerHeight / 2);
    img = c.createImageData(cv.width, cv.height);
  };
  size();
  window.addEventListener('resize', () => {
    size();
    paint();
  });
  const paint = () => {
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  };
  paint();
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let last = 0;
  const loop = (now) => {
    if (now - last > 83 && !document.hidden) {
      last = now;
      paint();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

// ---- Onda chica que se pinta (Vic, 18 dic): al pasar el mouse por un episodio, su onda se
// llena de malva de izquierda a derecha; al salir se vacía. El que suena queda lleno.
const miniFill = new Map();
function sweepMini(cv, to) {
  const i = +cv.dataset.i;
  const from = miniFill.get(cv) ?? 0;
  const start = performance.now(), dur = 520;
  cv._sweep = start;
  const step = (now) => {
    if (cv._sweep !== start) return;
    const k = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - k, 3);
    const p = from + (to - from) * e;
    miniFill.set(cv, p);
    paintWave(cv, waveOf(episodes[i], 60), current === i ? 1 : p, MALVA, 'rgba(237, 233, 225, .32)');
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
document.getElementById('episodes').addEventListener('mouseover', (e) => {
  const row = e.target.closest('.ep-row');
  const cv = row && row.querySelector('.ep-onda');
  if (cv && !row.contains(e.relatedTarget)) sweepMini(cv, 1);
});
document.getElementById('episodes').addEventListener('mouseout', (e) => {
  const row = e.target.closest('.ep-row');
  const cv = row && row.querySelector('.ep-onda');
  if (cv && !row.contains(e.relatedTarget)) sweepMini(cv, 0);
});

/* Rebote del final en el iPhone: Safari muestra lo que hay detrás de la página (negro).
   Una capa malva fija va detrás del contenido, desde donde empieza el pie hasta abajo,
   así al jalar hacia arriba se ve malva (Vic, 18 dic). */
(() => {
  const pg = document.getElementById('page'), pie = document.querySelector('.footer');
  if (!pg || !pie) return;
  const capa = document.createElement('div');
  capa.className = 'pie-fondo';
  pg.before(capa);
  let rq = 0;
  const poner = () => {
    rq = 0;
    const r = pie.getBoundingClientRect(), p = pg.getBoundingClientRect();
    if (r.top >= p.bottom) { capa.style.display = 'none'; return; }
    capa.style.display = 'block';
    capa.style.left = p.left + 'px';
    capa.style.width = p.width + 'px';
    capa.style.top = Math.max(p.top, r.top + 1) + 'px';
    capa.style.height = Math.max(0, p.bottom - Math.max(p.top, r.top + 1)) + 'px';
  };
  const pedir = () => { if (!rq) rq = requestAnimationFrame(poner); };
  pg.addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  poner();
})();
