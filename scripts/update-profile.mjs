// Draws the profile card and badges from public GitHub data.
// Run locally with `node scripts/update-profile.mjs`; the daily workflow does the same.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const username = 'michaelBedDev';
const assets = new URL('../assets/', import.meta.url);

// A fixed pick, not live playback. To change it, edit this, assets/cover.jpg and the README link.
const song = {
  title: 'Piano Concerto No. 2',
  detail: 'Rachmaninoff, first movement',
  artist: 'Nikolai Lugansky, Sakari Oramo',
};

// Sakura City Pop 90s palette, plus a light version with enough contrast.
const themes = {
  dark: { surface: '#1b1d2e', text: '#e9ddcb', muted: '#9a9dbd', accent: '#f49ac1', white: '#e9ddcb', black: '#10111c', suffix: '' },
  light: { surface: '#f6f8fa', text: '#1b1d2e', muted: '#5c6080', accent: '#b03a72', white: '#dfe3ea', black: '#1b1d2e', suffix: '-light' },
};
const font = '-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif';

const escape = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const format = number => number.toLocaleString('en-US');

async function get(url, headers = {}) {
  const response = await fetch(url, { headers: { 'User-Agent': 'profile-readme', ...headers } });
  assert(response.ok, `${url} returned ${response.status}`);
  return response;
}

async function getRepositories() {
  const token = process.env.GITHUB_TOKEN;
  const response = await get(
    `https://api.github.com/users/${username}/repos?per_page=100&type=owner&sort=pushed`,
    token ? { Authorization: `Bearer ${token}` } : {},
  );
  const repositories = (await response.json()).filter(repo => !repo.fork && repo.name !== username);
  assert(repositories.length > 0, 'GitHub returned no public repositories');
  return repositories;
}

// The same calendar everybody sees on the profile page, so no token is needed.
async function getDays() {
  const html = await (await get(`https://github.com/users/${username}/contributions`)).text();
  const counts = new Map([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?/g)]
    .map(([, id, count]) => [id, count === 'No' ? 0 : Number(count.replaceAll(',', ''))]));
  const days = [...html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)].map(([tag]) => {
    const id = tag.match(/\bid="([^"]+)"/)[1];
    assert(counts.has(id), `No contribution count for ${id}`);
    return { date: tag.match(/data-date="([^"]+)"/)[1], count: counts.get(id) };
  }).sort((a, b) => a.date.localeCompare(b.date));
  assert(days.length >= 365, `Expected a year of contributions, got ${days.length} days`);
  return days;
}

// The calendar starts on a Sunday, so every seven days is one of its columns.
function getWeeks(days) {
  const weeks = [];
  for (let start = 0; start < days.length; start += 7) {
    weeks.push(days.slice(start, start + 7).reduce((sum, day) => sum + day.count, 0));
  }
  return weeks.slice(-52);
}

function wrap(text, width, maxLines) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const line = `${lines.at(-1)} ${word}`.trim();
    if (line.length <= width) lines[lines.length - 1] = line;
    else if (lines.length < maxLines) lines.push(word);
    else {
      lines[lines.length - 1] += '…';
      break;
    }
  }
  return lines;
}

function renderBadge(label, value, colors) {
  const width = Math.ceil(label.length * 7 + value.length * 8 + 40);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="34" role="img" aria-label="${label}: ${value}">
  <rect width="${width}" height="34" rx="5" fill="${colors.surface}"/>
  <g font-family="${font}">
    <text x="12" y="22" fill="${colors.text}" font-size="13" font-weight="500">${label}</text>
    <text x="${width - 12}" y="22" text-anchor="end" fill="${colors.accent}" font-size="14" font-weight="600">${value}</text>
  </g>
</svg>
`;
}

function renderCard(repo, weeks, colors) {
  const peak = Math.max(...weeks, 1);
  const bars = weeks.map((count, index) => {
    const height = Math.max(3, Math.round((count / peak) * 84));
    const delay = -((index * 0.37) % 1.8).toFixed(2);
    return `<rect class="bar" style="animation-delay:${delay}s" x="${360 + index * 5}" y="${112 - height}" width="3" height="${height}" rx="1.5"/>`;
  }).join('\n    ');
  const description = wrap(repo.description ?? '', 44, 2)
    .map((line, index) => `<text x="24" y="${84 + index * 19}" font-size="14" fill="${colors.muted}">${escape(line)}</text>`)
    .join('\n    ');
  const name = repo.name.length > 28 ? `${repo.name.slice(0, 27)}…` : repo.name;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 144" role="img" aria-label="Latest project: ${escape(repo.name)}. Bars show weekly contributions over the last year.">
  <style>
    .bar { fill: ${colors.accent}; transform-box: fill-box; transform-origin: bottom; animation: beat 1.8s ease-in-out infinite; }
    @keyframes beat { 50% { transform: scaleY(.78); } }
    @media (prefers-reduced-motion: reduce) { .bar { animation: none; } }
  </style>
  <rect width="640" height="144" rx="8" fill="${colors.surface}"/>
  <g font-family="${font}">
    <text x="24" y="32" font-size="12" fill="${colors.muted}">Latest push</text>
    <text x="24" y="59" font-size="20" font-weight="600" fill="${colors.text}">${escape(name)}</text>
    ${description}
    <text x="24" y="129" font-size="12" fill="${colors.accent}">${escape(repo.language ?? '')}</text>
    <text x="618" y="129" text-anchor="end" font-size="12" fill="${colors.muted}">Contributions per week, last 12 months</text>
  </g>
  <g>
    ${bars}
  </g>
</svg>
`;
}

// Two octaves of piano keys, with a C minor chord fading in and out.
function renderKeys(x, y, colors) {
  const chord = new Set(['w0', 'b1', 'w4', 'w7', 'b8', 'w11']);
  const key = (id, left, width, height, fill) => {
    const rect = (color, extra = '') => `<rect x="${left}" y="${y}" width="${width}" height="${height}" rx="1.5" fill="${color}"${extra}/>`;
    return rect(fill) + (chord.has(id) ? rect(colors.accent, ' class="note"') : '');
  };
  const white = Array.from({ length: 14 }, (_, i) => key(`w${i}`, x + i * 13, 12, 72, colors.white));
  const black = Array.from({ length: 14 }, (_, i) => i)
    .filter(i => ![2, 6].includes(i % 7))
    .map(i => key(`b${i}`, x + i * 13 + 8.5, 8, 44, colors.black));
  return [...white, ...black].join('\n    ');
}

function renderSong(cover, colors) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 120" role="img" aria-label="Listen on Spotify: ${escape(`${song.title}, ${song.detail}, ${song.artist}`)}">
  <style>
    .note { opacity: .9; animation: play 4s ease-in-out infinite; }
    @keyframes play { 50% { opacity: .15; } }
    @media (prefers-reduced-motion: reduce) { .note { animation: none; } }
  </style>
  <clipPath id="cover"><rect x="16" y="16" width="88" height="88" rx="6"/></clipPath>
  <rect width="640" height="120" rx="8" fill="${colors.surface}"/>
  <image x="16" y="16" width="88" height="88" clip-path="url(#cover)" href="data:image/jpeg;base64,${cover}"/>
  <g font-family="${font}">
    <text x="124" y="31" font-size="12" fill="${colors.accent}">Listen on Spotify</text>
    <text x="124" y="57" font-size="20" font-weight="600" fill="${colors.text}">${escape(song.title)}</text>
    <text x="124" y="80" font-size="14" fill="${colors.muted}">${escape(song.detail)}</text>
    <text x="124" y="99" font-size="14" fill="${colors.muted}">${escape(song.artist)}</text>
  </g>
  <g>
    ${renderKeys(437, 24, colors)}
  </g>
</svg>
`;
}

// Fetch everything before writing, so a failure leaves the published images alone.
const [repositories, days, cover] = await Promise.all([
  getRepositories(), getDays(), readFile(new URL('cover.jpg', assets), 'base64'),
]);
const stars = repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0);
const contributions = days.reduce((sum, day) => sum + day.count, 0);
const weeks = getWeeks(days);
const bestWeek = Math.max(...weeks);

await mkdir(assets, { recursive: true });
for (const colors of Object.values(themes)) {
  const files = {
    song: renderSong(cover, colors),
    card: renderCard(repositories[0], weeks, colors),
    contributions: renderBadge('Contributions, last year', format(contributions), colors),
    'best-week': renderBadge('Best week', format(bestWeek), colors),
    stars: renderBadge('GitHub stars', format(stars), colors),
  };
  for (const [name, svg] of Object.entries(files)) {
    await writeFile(new URL(`${name}${colors.suffix}.svg`, assets), svg);
  }
}
console.log({ latest: repositories[0].name, contributions, bestWeek, stars, weeks: weeks.join(' ') });
