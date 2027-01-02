// Page structure. Versions and repository names come from the ecosystem feed, the example
// manifests, the Hub architecture doc and data/ (extracted from the released tags). Written copy is
// in content.mjs.
// Icons and colours are presentation only.
import { esc, table, link } from './html.mjs';
import { codeBlock, inline, markdown } from './md.mjs';
import { LAYER_COPY, LAYER_PARTS, STATE_CODE, START, EXAMPLE_RUN, WATCH, MIGRATE } from './content.mjs';

export const PLATFORM_LABEL = {
  ios: 'iOS',
  android: 'Android',
  rn: 'React Native',
  flutter: 'Flutter',
  none: 'Hub',
};

export const LAYER_LABEL = {
  foundation: 'Foundation',
  ui: 'UI',
  core: 'Core',
  services: 'Services',
  ai: 'AI',
  base: 'Base',
  hub: 'Hub',
};

// Stack order for neighbour links and the layer index.
export const LAYER_ORDER = ['foundation', 'ui', 'core', 'services', 'ai', 'base'];

// One colour class per layer. The colours are defined in site.css: three brand hues,
// each as a deep and a light variant, so no two layers share a colour.
const LAYER_CLASS = Object.fromEntries(LAYER_ORDER.map((l) => [l, `layer-${l}`]));

// Inline SVG icons, drawn with currentColor. Presentation only.
const PLATFORM_ICON = {
  ios: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8" fill="none" stroke="currentColor" stroke-width="2"/><line x1="10.5" y1="18.5" x2="13.5" y2="18.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  android: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 10.5a5.5 5.5 0 0 1 11 0v6.5a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5z" fill="currentColor"/><line x1="8.5" y1="3.5" x2="10" y2="6.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="15.5" y1="3.5" x2="14" y2="6.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="11" r="1" fill="var(--paper)"/><circle cx="14" cy="11" r="1" fill="var(--paper)"/></svg>',
  rn: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="1.9" fill="currentColor"/></svg>',
  flutter: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 3 6 11.5 9.5 15 18 6.5z" fill="currentColor"/><path d="M18 11.5 12.5 17 16 20.5 22 14.5z" fill="currentColor" opacity="0.7"/></svg>',
};

export function layerFile(layer) {
  return `layer-${layer}.html`;
}

export function flattenFeed(feed) {
  const rows = [];
  for (const layer of feed.layers) {
    for (const platform of layer.platforms) {
      for (const repo of platform.repos) {
        rows.push({ layer: layer.layer, platform: platform.platform, ...repo });
      }
    }
  }
  return rows;
}

const versionOf = (row) => row.version ?? '—';
const libraryRows = (feed) => flattenFeed(feed).filter((r) => r.layer !== 'hub');
export const PLATFORM_ORDER = ['ios', 'android', 'rn', 'flutter'];
const STACK = ['foundation', 'core', 'services', 'ui', 'ai', 'base'];
const layerVersion = (layer, feed) => [...new Set(libraryRows(feed).filter((r) => r.layer === layer).map(versionOf))].join(' / ');
// The newest library version, for the few places that name one version for everything.
export const currentVersion = (feed) => libraryRows(feed).map((r) => r.version).filter(Boolean).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
const icon = (p) => `<span class="p-icon">${PLATFORM_ICON[p]}</span>`;
export const apiFile = (repo) => `api-${repo}.html`;
const GITHUB = 'https://github.com/Syzygy-Hub';
const PORTFOLIO = 'https://aks5686.github.io/';
const badge = (repo) => `<a class="ci" href="${GITHUB}/${repo}/actions/workflows/ci.yml"><img src="${GITHUB}/${repo}/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status of ${esc(repo)}" loading="lazy" height="20"></a>`;

// The rings, in the Hub icon's geometry (brand/assets/icons/syzygy-icon.svg).
const RINGS = [{ cx: 190.17, stroke: '#7C6CF0' }, { cx: 256, stroke: '#2FB99B' }, { cx: 321.83, stroke: '#FF7A5C' }];
const TAGLINE = 'Engineering Ecosystem for Intelligent Applications';
const ring = (r) => `<circle cx="${r.cx}" cy="256" r="100.06" fill="none" stroke="${r.stroke}" stroke-opacity="0.85" stroke-width="23.70"/>`;
// The same rings as a sheaf of fine strands, for page headers and where WebGL is missing.
const strands = (r) => Array.from({ length: 12 }, (_, k) => `<ellipse cx="${r.cx}" cy="256" rx="${(100 + 7 * Math.sin(k * 1.3)).toFixed(1)}" ry="${(100 + 7 * Math.cos(k * 1.7)).toFixed(1)}" transform="rotate(${k * 37} ${r.cx} 256)" fill="none" stroke="${r.stroke}" stroke-width="1" stroke-opacity="${(0.4 + 0.55 * ((k * 5) % 12) / 12).toFixed(2)}"/>`).join('');
export const sheaf = (cls) => `<svg class="${cls}" viewBox="66 132 380 248" aria-hidden="true" focusable="false">${RINGS.map(strands).join('')}</svg>`;
export const mark = (cls) => `<svg class="${cls}" viewBox="66 132 380 248" aria-hidden="true" focusable="false">${RINGS.map(ring).join('')}</svg>`;

// The home intro. site.js plays it once per session, then hands the rings to the hero.
function intro() {
  const rings = RINGS.map((r, i) => `<svg class="intro-ring ring-${i + 1}" viewBox="0 0 512 512" focusable="false"><radialGradient id="glow-${i + 1}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".2" stop-color="${r.stroke}"/><stop offset=".6" stop-color="${r.stroke}" stop-opacity=".6"/><stop offset="1" stop-color="${r.stroke}" stop-opacity="0"/></radialGradient><circle class="intro-glow" cx="${r.cx}" cy="256" r="188" fill="url(#glow-${i + 1})"/>${ring(r)}</svg>`).join('');
  return `<div class="intro">
  <div class="intro-bg"></div>
  <div class="intro-stage" aria-hidden="true">
    <div class="intro-group">
      <div class="intro-logo-wrap"><div class="intro-logo">${rings}</div></div>
      <div class="intro-text">
        <div class="intro-word-wrap"><span class="intro-word">Syzygy</span></div>
        <span class="intro-tag">${esc(TAGLINE)}</span>
      </div>
    </div>
  </div>
</div>`;
}

function tabs(id, label, items) {
  return `<div class="tabs" data-tabs>
  <div class="tablist" role="tablist" aria-label="${esc(label)}">${items.map(([k, name], i) => `<button role="tab" id="${id}-t-${k}" aria-controls="${id}-p-${k}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} data-key="${k}">${esc(name)}</button>`).join('')}</div>
  ${items.map(([k, , html], i) => `<div role="tabpanel" id="${id}-p-${k}" aria-labelledby="${id}-t-${k}"${i ? ' hidden' : ''}>${html}</div>`).join('\n  ')}
</div>`;
}

function modules(layer, apis) {
  const seen = new Set();
  for (const a of apis.filter((x) => x.layer === layer)) for (const g of a.groups) if (!['General', 'Contracts', 'Types', 'Tokens', 'Testing', 'Utils'].includes(g.name)) seen.add(g.name);
  return [...seen];
}

export function homePage(feed, apis) {
  const rows = libraryRows(feed);
  const libs = rows.filter((r) => r.layer !== 'base').length;
  const scene = (layer) => {
    const [line, text] = LAYER_COPY[layer];
    const mods = LAYER_PARTS[layer] ?? [];
    return `<section class="scene s-${layer}" data-scene="${layer}" id="${layer}">
  <div class="scene-in">
    <h2><a href="${layerFile(layer)}">${esc(LAYER_LABEL[layer])}</a></h2>
    <p class="line">${esc(line)}</p>
    <p class="text">${esc(text)}</p>
    ${mods.length ? `<p class="mods">${mods.map((m) => `<span>${esc(m)}</span>`).join(' ')}</p>` : ''}
    <p class="go"><a class="btn" href="${layer === 'base' ? 'start.html' : layerFile(layer)}">${layer === 'base' ? 'Start from Base' : `Open ${esc(LAYER_LABEL[layer])}`}</a></p>
  </div>
</section>`;
  };
  return `${intro()}
<canvas class="sky" aria-hidden="true"></canvas>
<script type="application/ld+json">{"@context": "https://schema.org", "@type": "SoftwareSourceCode", "name": "Syzygy", "description": "Syzygy is a free, open-source mobile framework for iOS, Android, React Native and Flutter: 20 libraries that behave the same on all four platforms, with app templates and example apps.", "url": "https://syzygy-hub.github.io/", "codeRepository": "https://github.com/Syzygy-Hub", "programmingLanguage": ["Swift", "Kotlin", "TypeScript", "Dart"], "runtimePlatform": ["iOS", "Android", "React Native", "Flutter"], "version": "${currentVersion(feed)}", "license": "https://opensource.org/license/mit", "author": {"@type": "Person", "@id": "https://aks5686.github.io/#me", "name": "Ayush Kumar Sethi", "url": "https://aks5686.github.io"}}</script>
<section class="scene hero" data-scene="hero">
  <div class="scene-in">
    <h1>Everything lines up.</h1>
    <p class="text">Most phone apps have to be built twice, once for iPhone and once for Android. Syzygy gives developers ${libs} sets of ready-made parts that work the same on both, so apps get made faster and with fewer mistakes. It’s free for anyone to use.</p>
    <p class="go"><a class="btn solid" href="start.html">Start an app</a><a class="btn" href="#foundation">See the layers</a></p>
    ${sheaf('hero-fallback')}
  </div>
</section>
<section class="scene drift" data-scene="drift">
  <div class="scene-in">
    <h2>Two apps that should be twins, but aren’t.</h2>
    <p class="text">Say you build the same app for iPhone and Android. You fix a mistake in one and forget the other. A button works here but not there. Month by month they drift apart. Syzygy starts with one description of how things should work, and holds every version to it.</p>
  </div>
</section>
${STACK.map(scene).join('\n')}
<section class="proof">
  <div class="wrap proof-grid">
    <div>
      <h2>Learn it once.</h2>
      <p class="text">For the curious, this is what it looks like to a developer. It’s the same small piece, a counter, written in the four ways people build phone apps. The words change but the idea doesn’t, and we test that all four give the same answer.</p>
    </div>
    ${tabs('state', 'Platform', PLATFORM_ORDER.map((p) => [p, PLATFORM_LABEL[p], codeBlock(STATE_CODE[p])]))}
  </div>
</section>
<section class="scene eclipse" data-scene="eclipse">
  <div class="scene-in">
    <h2>Aligned.</h2>
    <p class="text">A syzygy is the moment three bodies in space line up, as the Sun, Moon and Earth do in an eclipse. That’s the idea: everything is aligned.</p>
    <p class="go"><a class="btn solid" href="start.html">Start an app</a><a class="btn" href="${GITHUB}">View on GitHub</a></p>
  </div>
</section>`;
}

const pageHead = (title, lede, cls = '') => `<header class="page-head ${cls}"><div class="wrap">${sheaf('head-mark')}<h1>${title}</h1><p class="lede">${lede}</p></div></header>`;

export function layersIndexPage(feed) {
  return `${pageHead('Layers', 'Syzygy comes in layers, like floors in a building. Use one, or use them all. Core, Services, UI and AI all stand on Foundation, and Base is a new app with all of them connected.')}
<div class="wrap">
<ol class="strata">
${STACK.slice().reverse().map((l) => `<li class="${LAYER_CLASS[l]}"><a href="${layerFile(l)}"><span class="strata-name">${esc(LAYER_LABEL[l])}</span><span class="strata-role">${esc(LAYER_COPY[l][0])}</span><span class="strata-v">${esc(layerVersion(l, feed))}</span></a></li>`).join('\n')}
</ol>
</div>`;
}

const INSTALL = {
  ios: (repo, v) => `.package(url: "${GITHUB}/${repo}", from: "${v}")`,
  android: (repo, v) => `implementation("com.github.Syzygy-Hub:${repo}:${v}")`,
  rn: (repo) => `npm install ${repo}`,
  flutter: (repo, v) => `${repo.replace(/-/g, '_')}: ^${v}`,
};

export function layerPage(layer, feed, roles, apis, examples) {
  const rows = PLATFORM_ORDER.map((p) => libraryRows(feed).find((r) => r.layer === layer && r.platform === p)).filter(Boolean);
  const [line, text] = LAYER_COPY[layer];
  const i = STACK.indexOf(layer);
  const mods = modules(layer, apis);
  const items = rows.map((r) => {
    const deps = Object.entries(r.dependency_constraints ?? {}).map(([k, v]) => `${LAYER_LABEL[k] ?? k} ${v}`);
    if (r.syzygy_foundation) deps.unshift(`Foundation ${r.syzygy_foundation}`);
    const api = apis.find((a) => a.repo === r.name);
    const ex = examples.find((e) => e.platform === r.platform);
    return `<li class="pkg">
  <h3>${icon(r.platform)}${esc(PLATFORM_LABEL[r.platform])}</h3>
  <p class="pkg-meta"><strong>${esc(versionOf(r))}</strong>${badge(r.name)}</p>
  ${layer === 'base' ? codeBlock(`git clone ${GITHUB}/${r.name}.git`) : codeBlock(INSTALL[r.platform](r.name, r.version))}
  <p class="pkg-dep">${deps.length ? `Needs ${esc(deps.join(', '))}` : 'No Syzygy dependency'}</p>
  <p class="pkg-links">${api ? `<a href="${apiFile(r.name)}">API</a>` : `<a href="start-${r.platform}.html">Get started</a>`}<a href="${esc(r.repo_url)}">Source</a><a href="${esc(r.repo_url)}/blob/main/CHANGELOG.md">Changes</a>${ex ? `<a href="${esc(ex.url)}">Example app</a>` : ''}</p>
</li>`;
  }).join('\n');
  const prev = STACK[i - 1], next = STACK[i + 1];
  return `${pageHead(esc(LAYER_LABEL[layer]), esc(`${line} ${text}`), LAYER_CLASS[layer])}
<div class="wrap">
${mods.length ? `<p class="mods">${mods.map((m) => `<span>${esc(m)}</span>`).join(' ')}</p>` : ''}
<h2>Packages</h2>
<ul class="pkgs">${items}</ul>
<nav class="pager" aria-label="Neighbouring layers">${prev ? `<a href="${layerFile(prev)}">← ${esc(LAYER_LABEL[prev])}</a>` : '<span></span>'}${next ? `<a href="${layerFile(next)}">${esc(LAYER_LABEL[next])} →</a>` : '<span></span>'}</nav>
</div>`;
}

const nameCell = (r) => link(r.repo_url ?? r.url, r.name);
export function ecosystemPage(feed, roles, examples) {
  const rows = libraryRows(feed);
  const sect = (title, id, role, list) => `<section id="${id}"><h2>${title}</h2><p>${role}</p>
${table(['Repository', 'Platform', 'Version', 'Published on', 'CI on main'], list.map((r) => [nameCell(r), esc(PLATFORM_LABEL[r.platform]), esc(versionOf(r)), esc(r.package_manager && r.layer !== 'base' ? { spm: 'Swift Package Manager', jitpack: 'JitPack', npm: 'npm', pub: 'pub.dev', 'pub.dev': 'pub.dev' }[r.package_manager] ?? r.package_manager : 'GitHub only'), badge(r.name)]))}</section>`;
  return `${pageHead('Every repository', `${rows.length} library and template repositories and ${examples.length} example apps, with their current versions and build status.`)}
<div class="wrap">
${STACK.map((l) => sect(esc(LAYER_LABEL[l]), `ecosystem-${l}`, esc(roles[l]), PLATFORM_ORDER.map((p) => rows.find((r) => r.layer === l && r.platform === p)).filter(Boolean))).join('\n')}
${sect('Example apps', 'ecosystem-examples', 'Every layer working together in one app per platform.', examples)}
</div>`;
}

export function examplesPage(examples) {
  return `${pageHead('Example apps', 'Finished apps that show every layer at work, one for each way of building. Copy one, run it, and choose “Use the demo account”. You don’t need a server.')}
<div class="wrap"><ul class="pkgs">
${examples.map((e) => `<li class="pkg"><h2>${icon(e.platform)}${esc(PLATFORM_LABEL[e.platform])}</h2><p class="pkg-meta"><strong>${esc(e.version)}</strong>${badge(e.name)}</p><p>${esc(e.description)}</p>${codeBlock(`git clone ${e.url}.git`)}${e.demonstrates.length ? `<p class="pkg-dep">Shows ${esc(e.demonstrates.join(', '))}</p>` : ''}<p class="pkg-links"><a href="${esc(e.url)}">Source</a><a href="${esc(e.url)}/releases">Releases</a></p></li>`).join('\n')}
</ul></div>`;
}

export function startIndexPage() {
  return `${pageHead('Start an app', 'This part is for developers. Pick how you build, and in a few commands you have your own app, with every layer connected and ready for its first screen.')}
<div class="wrap"><ul class="choose">
${PLATFORM_ORDER.map((p) => `<li><a href="start-${p}.html">${icon(p)}<span>${esc(PLATFORM_LABEL[p])}</span></a></li>`).join('\n')}
</ul>
<h2>Already have an app?</h2>
<p>You don’t need the template. Every library can be added alone. Open a <a href="layers.html">layer</a> and copy its install line.</p>
<p>Already using Syzygy? Read what to check when <a href="upgrade.html">moving to the current version</a>. Coming from 3.0.0, start with the <a href="migrate.html">migration guide</a>.</p></div>`;
}

export function startPage(p, feed) {
  const s = START[p];
  const v = libraryRows(feed).find((r) => r.layer === 'core' && r.platform === p).version;
  const fill = (t) => t.replaceAll('{v}', v);
  return `${pageHead(`Start on ${esc(PLATFORM_LABEL[p])}`, s.lead)}
<div class="wrap prose">
<nav class="switch" aria-label="Platform">${PLATFORM_ORDER.map((x) => `<a href="start-${x}.html"${x === p ? ' aria-current="page"' : ''}>${esc(PLATFORM_LABEL[x])}</a>`).join('')}</nav>
<h2>What you need</h2>
<ul>${s.needs.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
<ol class="steps">
<li><h2>Copy the template and make it yours</h2><p>Use your own name and identifier. The script renames the project once, on a fresh copy.</p>${codeBlock(s.clone)}</li>
<li><h2>Run it</h2>${codeBlock(s.run[0])}<p>${s.run[1]}</p></li>
<li><h2>Build your first screen</h2><p>The app opens on a blank screen with its name. Everything behind it is ready: settings, navigation, storage, networking, logging and an AI helper in demo mode. The template’s README adds a <a href="${GITHUB}/syzygy-base-${p}#add-your-first-feature">first feature</a> step by step, with its screen, route and test.</p></li>
<li><h2>Connect your server</h2><p>${s.server[0]}</p>${s.server[1] ? codeBlock(s.server[1]) : ''}
<p>These are the addresses a Syzygy app uses for signing in. The template already renews the session. The sign-in screen itself is in the <a href="${GITHUB}/syzygy-example-${p}">example app</a>, ready to copy.</p>
${table(['Request', 'Sends', 'Returns'], [['<code>POST /auth/login</code>', 'JSON with <code>email</code> and <code>password</code>', '<code>access_token</code>, <code>refresh_token</code>, <code>expires_in</code>'], ['<code>POST /auth/refresh</code>', 'Form with <code>grant_type=refresh_token</code> and the token', 'The same three values. A 400 or 401 ends the session'], ['<code>POST /auth/logout</code>', 'The access token as a bearer header', 'Anything. The app signs out either way']])}</li>
</ol>
<h2>See a finished app first</h2>
<p>The example app has sign-in, a list, an AI assistant, settings, and a page for every feature of the libraries. It runs without a server. Choose <strong>Use the demo account</strong> on the first screen.</p>
${codeBlock(`git clone ${GITHUB}/syzygy-example-${p}.git\ncd syzygy-example-${p}\n${EXAMPLE_RUN[p][0]}`)}<p>${EXAMPLE_RUN[p][1]}</p>
<h2>Add a library to an app you already have</h2>
${codeBlock(fill(s.add[1]), s.add[0])}
<p>Then register something and ask for it back:</p>
${codeBlock(s.di)}
<h2>Where next</h2>
<ul><li>See every layer working in the <a href="${GITHUB}/syzygy-example-${p}">${esc(PLATFORM_LABEL[p])} example app</a>.</li><li>Look up a type in the <a href="api.html">API reference</a>.</li><li>Read the <a href="${GITHUB}/syzygy-base-${p}#readme">template’s README</a> for signing, icons and crash reporting.</li></ul>
</div>`;
}

export function migratePage(changes) {
  return `${pageHead('From 3.0.0 to 3.5.0', 'This release breaks things on purpose. Here is what changed, what to do about it, and the three changes your compiler may not catch.')}
<div class="wrap prose wide">
<section class="watch"><h2>Check these first</h2><p>Your code can still compile and behave differently.</p>
<ol>${WATCH.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${d}</p></li>`).join('')}</ol></section>
<h2>A safe order</h2>
<ol><li>Update every Syzygy package together. The 3.5.0 libraries need Foundation 3.5.0.</li><li>Fix compile errors from the bottom up: Foundation, Core, Services, UI, then AI.</li><li>Test an upgrade over an installed 3.0.0 build, so that saved data and sessions are covered.</li><li>Then read <a href="upgrade.html">what changed after 3.5.0</a>. You can go straight to the current version if your app meets its minimum versions.</li></ol>
${STACK.map((l) => `<section id="${l}" class="mig ${LAYER_CLASS[l]}"><h2>${esc(LAYER_LABEL[l])}</h2><p>${MIGRATE[l]}</p>
${PLATFORM_ORDER.map((p) => `<details><summary>${icon(p)}${esc(PLATFORM_LABEL[p])}: every change</summary><div class="mig-body">${markdown(changes[`syzygy-${l}-${p}`], 4)}</div></details>`).join('\n')}</section>`).join('\n')}
</div>`;
}

// The upgrade note is the Hub's own document, without its banner and title.
export function upgradePage(note) {
  const at = note.indexOf('\n# ');
  const [title, ...body] = note.slice(at + 3).split('\n');
  return `${pageHead(esc(title.replace(/^Upgrade f/, 'F')), 'For developers who already use Syzygy: what to check first, and what behaves differently.')}
<div class="wrap prose wide">${markdown(body.join('\n'))}</div>`;
}

export function apiIndexPage(apis) {
  const layers = STACK.filter((l) => l !== 'base');
  const count = (a) => a.groups.reduce((n, g) => n + g.symbols.length, 0);
  return `${pageHead('API reference', 'The full parts list, for developers: every type and function in the 20 libraries, read from the released source.')}
<div class="wrap">
<div class="search" role="search"><label for="q">Find a type or function</label><input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="StateStore" data-api-search><ul class="results" aria-live="polite"></ul></div>
${table(['Layer', ...PLATFORM_ORDER.map((p) => PLATFORM_LABEL[p])], layers.map((l) => [`<strong>${esc(LAYER_LABEL[l])}</strong>`, ...PLATFORM_ORDER.map((p) => { const a = apis.find((x) => x.layer === l && x.platform === p); return `<a href="${apiFile(a.repo)}">${count(a)} entries</a>`; })]))}
</div>`;
}

const anchor = (s, used) => { let id = s.name.replace(/[^\w.]/g, ''); let n = 1; while (used.has(id)) { n += 1; id = `${s.name}-${n}`; } used.add(id); return id; };
export function apiPage(a, apis) {
  const used = new Set();
  const groups = a.groups.map((g) => ({ name: g.name, id: `g-${g.name.toLowerCase().replace(/\W+/g, '-')}`, symbols: g.symbols.map((s) => ({ ...s, id: anchor(s, used) })) }));
  const src = (s) => `${GITHUB}/${a.repo}/blob/${a.version}/${s.file.split('/').map(encodeURIComponent).join('/')}#L${s.line}`;
  const nav = groups.map((g) => `<details open><summary>${esc(g.name)}</summary><ul>${g.symbols.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.name)}</a></li>`).join('')}</ul></details>`).join('\n');
  const main = groups.map((g) => `<section id="${g.id}"><h2>${esc(g.name)}</h2>
${g.symbols.map((s) => `<article id="${esc(s.id)}" class="sym"><h3><a href="#${esc(s.id)}">${esc(s.name)}</a><a class="src" href="${esc(src(s))}">Source</a></h3>
${codeBlock(s.signature)}${s.doc ? `<div class="doc">${markdown(s.doc, 5)}</div>` : ''}${s.members?.length ? `<ul class="members">${s.members.map((m) => `<li>${codeBlock(m.signature)}${m.doc ? `<div class="doc">${markdown(m.doc, 6)}</div>` : ''}</li>`).join('')}</ul>` : ''}</article>`).join('\n')}</section>`).join('\n');
  return { groups, html: `${pageHead(`${esc(LAYER_LABEL[a.layer])} <span class="for">for ${esc(PLATFORM_LABEL[a.platform])}</span>`, `<code>${esc(a.repo)}</code> ${esc(a.version)}`, LAYER_CLASS[a.layer])}
<div class="wrap api">
<aside class="api-nav"><nav class="switch" aria-label="Platform">${PLATFORM_ORDER.map((p) => { const x = apis.find((y) => y.layer === a.layer && y.platform === p); return `<a href="${apiFile(x.repo)}"${p === a.platform ? ' aria-current="page"' : ''}>${esc(PLATFORM_LABEL[p])}</a>`; }).join('')}</nav>
<label class="sr-only" for="f">Filter this page</label><input id="f" type="search" placeholder="Filter this page" autocomplete="off" spellcheck="false" data-api-filter>
<div class="api-toc">${nav}</div></aside>
<div class="api-main">${main}</div>
</div>` };
}

export function docsPage(docLinks) {
  const own = [['start.html', 'Start an app', 'From an empty folder to your own app, on each platform.'], ['upgrade.html', 'Move from 3.5.0', 'Minimum versions, and what behaves differently now.'], ['migrate.html', 'Move from 3.0.0 to 3.5.0', 'Every breaking change, and what to do about it.'], ['api.html', 'API reference', 'Every public type and function in the 20 libraries.'], ['examples.html', 'Example apps', 'All the layers working together.'], ['release-status.html', 'Release status', 'Current versions on every platform.'], ['ecosystem.html', 'Every repository', 'Versions, registries and build status.']];
  return `${pageHead('Docs', 'Everything a developer needs to use Syzygy. The rules for working on it live with the code on GitHub.')}
<div class="wrap"><ul class="doc-list">${own.map(([h, t, d]) => `<li><a href="${h}"><strong>${esc(t)}</strong><span>${esc(d)}</span></a></li>`).join('')}</ul>
<h2>Project standards</h2><ul class="plain">${docLinks.map((d) => `<li>${link(d.url, d.label)}</li>`).join('')}</ul></div>`;
}

export function releaseStatusPage(feed, examples) {
  const rows = libraryRows(feed);
  const cell = (l, p) => esc(versionOf(rows.find((r) => r.layer === l && r.platform === p) ?? {}));
  return `${pageHead('Release status', 'The current version of everything, read from the project feed each time this site is built.')}
<div class="wrap">${table(['', ...PLATFORM_ORDER.map((p) => PLATFORM_LABEL[p])], [...STACK.map((l) => [`<a href="${layerFile(l)}">${esc(LAYER_LABEL[l])}</a>`, ...PLATFORM_ORDER.map((p) => cell(l, p))]), ['<a href="examples.html">Example app</a>', ...PLATFORM_ORDER.map((p) => esc(examples.find((e) => e.platform === p)?.version ?? '—'))]])}
<p>Build status for each repository is on the <a href="ecosystem.html">repository list</a>.</p></div>`;
}

export const notFoundPage = () => `${pageHead('Out of line.', 'There is no page at this address.')}<div class="wrap"><p><a href="index.html">Go to the home page</a> or <a href="docs.html">open the docs</a>.</p></div>`;

const NAV = [['layers.html', 'Layers'], ['start.html', 'Get started'], ['docs.html', 'Docs'], ['api.html', 'API'], ['examples.html', 'Examples']];
export function navHtml(current) {
  const on = (h) => h === current || (current.startsWith('layer-') && h === 'layers.html') || (current.startsWith('start-') && h === 'start.html') || (current.startsWith('api-') && h === 'api.html') || (['upgrade.html', 'migrate.html', 'ecosystem.html', 'release-status.html'].includes(current) && h === 'docs.html');
  return `<ul>${NAV.map(([href, label]) => `<li><a href="${href}"${on(href) ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`).join('')}<li><a href="${GITHUB}">GitHub</a></li></ul>`;
}
export const footerHtml = () => `<div class="wrap foot">${mark('foot-mark')}<p>© <span data-year>${new Date().getFullYear()}</span> <a href="${PORTFOLIO}">Ayush Kumar Sethi</a> · Built with Care</p><p class="share"><a href="https://www.linkedin.com/sharing/share-offsite/?url=https://syzygy-hub.github.io/" target="_blank" rel="noopener">Share on LinkedIn</a> <a href="https://wa.me/?text=Have%20a%20look%20at%20Syzygy%3A%20https%3A%2F%2Fsyzygy-hub.github.io%2F" target="_blank" rel="noopener">Share on WhatsApp</a> <button type="button" data-share-copy="https://syzygy-hub.github.io/">Copy link</button></p><p><a href="${PORTFOLIO}#contact">Contact</a> <a href="${GITHUB}">GitHub</a> <a href="upgrade.html">Upgrade</a> <a href="ecosystem.html">Repositories</a> <a href="${GITHUB}/.github/blob/main/LICENSE">MIT licence</a></p></div>`;

export function pageTitle(file, roles) {
  const layer = /^layer-(\w+)\.html$/.exec(file)?.[1];
  if (layer) return [`${LAYER_LABEL[layer]} layer`, LAYER_COPY[layer].join(' ')];
  const start = /^start-(\w+)\.html$/.exec(file)?.[1];
  if (start) return [`Start on ${PLATFORM_LABEL[start]}`, `Create a ${PLATFORM_LABEL[start]} app with Syzygy: requirements, setup, your first screen and connecting a server.`];
  const api = /^api-syzygy-(\w+)-(\w+)\.html$/.exec(file);
  if (api) return [`${LAYER_LABEL[api[1]]} API for ${PLATFORM_LABEL[api[2]]}`, `Public API of syzygy-${api[1]}-${api[2]}.`];
  return {
    'index.html': ['Home', 'Free, ready-made parts for building phone apps that work the same on iPhone and Android. For iOS, Android, React Native and Flutter.'],
    'layers.html': ['Layers', 'Foundation, Core, Services, UI, AI and Base: what each Syzygy layer does.'],
    'ecosystem.html': ['Every repository', 'Every Syzygy repository with its version, registry and build status.'],
    'examples.html': ['Example apps', 'One Syzygy example app for each platform, with every layer working together.'],
    'docs.html': ['Docs', 'Syzygy guides, API reference and project standards.'],
    'release-status.html': ['Release status', 'Current Syzygy versions by layer and platform.'],
    'start.html': ['Start an app', 'Create an app with Syzygy on iOS, Android, React Native or Flutter.'],
    'upgrade.html': ['From 3.5.0 to the current version', 'What to check when an app moves from Syzygy 3.5.0 to the current version.'],
    'migrate.html': ['From 3.0.0 to 3.5.0', 'How to move an app from Syzygy 3.0.0 to 3.5.0, with every breaking change.'],
    'api.html': ['API reference', 'The public API of the 20 Syzygy libraries, with search.'],
    '404.html': ['Page not found', 'There is no page at this address.'],
  }[file];
}
