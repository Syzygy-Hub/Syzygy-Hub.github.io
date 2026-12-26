#!/usr/bin/env node
// Reads the public API of the 20 libraries from local checkouts and writes data/api/<repo>.json.
// Run it after a library release, then commit the JSON:
//   node scripts/extract-api.mjs /path/to/Syzygy
// It reads git objects at the release tag in each repo's syzygy.yml, not the working tree.
import { execFileSync } from 'node:child_process';
import { writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.argv[2];
if (!root) { console.error('usage: extract-api.mjs <Syzygy folder>'); process.exit(1); }
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'api');
const LAYERS = [['foundation', 'Foundation'], ['core', 'Core'], ['services', 'Services'], ['ui', 'UI Libraries'], ['ai', 'AI']];
const SRC = {
  ios: (f) => /^Sources\/.*\.swift$/.test(f),
  android: (f) => /src\/main\/.*\.kt$/.test(f),
  rn: (f) => /^src\/.*\.tsx?$/.test(f) && !/__tests__|\.test\./.test(f),
  flutter: (f) => /^lib\/.*\.dart$/.test(f),
};
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });

// Same-length copy with comments and strings blanked, so braces inside them are not counted.
function mask(src, lang) {
  let o = '', i = 0;
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  while (i < src.length) {
    const rest = src.slice(i, i + 3);
    let end = -1;
    if (rest.startsWith('//')) { end = src.indexOf('\n', i); if (end < 0) end = src.length; }
    else if (rest.startsWith('/*')) { end = src.indexOf('*/', i + 2); end = end < 0 ? src.length : end + 2; }
    else if (rest === '"""' || (lang === 'flutter' && rest === "'''")) { end = src.indexOf(rest, i + 3); end = end < 0 ? src.length : end + 3; }
    else if (src[i] === '"' || (src[i] === "'" && lang !== 'ios') || (src[i] === '`' && lang === 'rn')) {
      const q = src[i]; let j = i + 1;
      while (j < src.length && src[j] !== q && (q === '`' || src[j] !== '\n')) j += src[j] === '\\' ? 2 : 1;
      end = Math.min(j + 1, src.length);
    }
    if (end > 0) { o += blank(src.slice(i, end)); i = end; } else { o += src[i]; i += 1; }
  }
  return o;
}

const MOD = {
  ios: '(?:@[\\w.]+(?:\\([^)]*\\))?\\s+)*(?:(?:public|open|final|static|class(?=\\s+(?:func|var)\\b)|nonisolated|indirect|override|mutating|convenience|required|lazy|weak|package|private|fileprivate|internal)(?:\\((?:set|unsafe)\\))?\\s+)*',
  android: '(?:@[\\w.:]+(?:\\([^)]*\\))?\\s+)*(?:(?:public|private|internal|protected|open|final|abstract|sealed|data|value|inline|suspend|override|operator|infix|tailrec|const|lateinit|companion|annotation|enum|inner|fun(?=\\s+interface)|reified|expect|actual)\\s+)*',
  rn: '(?:(?:export|default|declare|public|private|protected|static|readonly|abstract|async|override|get|set)\\s+)*',
  flutter: '(?:@[\\w.]+(?:\\([^)]*\\))?\\s+)*(?:(?:abstract|base|interface|final|sealed|mixin|static|const|late|external|factory|covariant)\\s+)*',
};
const TYPES = {
  ios: /^(struct|class|enum|protocol|actor|extension|typealias)\s+([\w.]+)/,
  android: /^(class|interface|object|typealias)\s*(\w+)?/,
  rn: /^(class|interface|enum|type)\s+(\w+)/,
  flutter: /^(class|enum|mixin|extension type|extension|typedef)\s+(\w+)/,
};
const MEMBERS = {
  ios: /^(func|var|let|init|subscript|case|associatedtype)\b\s*(`?[\w]+`?|[^\s\w(]+)?/,
  android: /^(fun|val|var|constructor)\b\s*(?:<[^>]*>\s*)?(?:[\w<>?, .*]+\.)?(\w+)?/,
  rn: /^(?:(function|const|let)\s+(\w+)|(constructor)\b|(\w+)\s*[?!]?\s*(?=[(<:]))/,
  flutter: null,
};

function parse(src, lang) {
  const m = mask(src, lang);
  const lines = src.split('\n');
  const starts = []; { let p = 0; for (const l of lines) { starts.push(p); p += l.length + 1; } }
  const symbols = [];
  const stack = []; // open braces: the type that opened it, or null
  let paren = 0;
  let doc = [];
  let line = 0;
  let pending = null;
  while (line < lines.length) {
    const from = starts[line];
    const ml = m.slice(from, from + lines[line].length);
    const raw = lines[line].trim();
    const top = stack.length === 0;
    const owner = stack.length === 1 ? stack[0] : null;
    if (/^\/\/\//.test(raw) && lang !== 'rn') { doc.push(raw.replace(/^\/\/\/ ?/, '')); line += 1; continue; }
    if (/^\/\*\*/.test(raw) && paren === 0) {
      const block = [];
      let l = line;
      for (;; l += 1) { block.push(lines[l]); if (l >= lines.length - 1 || lines[l].includes('*/')) break; }
      if (!lines[l].split('*/')[1]?.trim()) {
        doc = block.join('\n').replace(/^\s*\/\*\*/, '').replace(/\*\/\s*$/, '').split('\n').map((x) => x.replace(/^\s*\* ?/, '').trimEnd());
        line = l + 1; continue;
      }
    }
    if (!raw) { doc = []; line += 1; continue; }
    if (/^\/\//.test(raw)) { line += 1; continue; }
    if (/^@[\w.:]+(\([^)]*\))?$/.test(raw)) { line += 1; continue; }
    let consumed = false;
    if (paren === 0 && (top || owner)) {
      const at = from + (lines[line].length - lines[line].trimStart().length);
      const text = m.slice(at, at + 4000);
      const decl = declaration(text, lang, owner);
      if (decl) {
        const sigEnd = signatureEnd(m, at, lang, decl);
        const signature = tidy(src.slice(at, sigEnd), lang);
        const entry = { kind: decl.kind, name: decl.name, signature, doc: cleanDoc(doc), line: line + 1 };
        if (decl.visible) {
          if (decl.isType) { entry.members = []; symbols.push(entry); }
          else if (owner) owner.members.push(entry);
          else symbols.push(entry);
        }
        pending = decl.isType ? { ...entry, members: decl.visible ? entry.members : [], kind: decl.kind, open: decl.open } : null;
        // walk to the end of the signature, then let the brace counter continue from there
        doc = [];
        let l = line;
        while (l + 1 < lines.length && starts[l + 1] <= sigEnd) l += 1;
        for (let k = at; k < starts[l] + lines[l].length; k += 1) step(m[k], k >= sigEnd);
        line = l + 1; consumed = true;
        if (pending && stack.length === 0) pending = null;
      }
    }
    if (!consumed) { doc = []; for (const ch of ml) step(ch, true); line += 1; }
  }
  function step(ch, counted) {
    if (ch === '(' || ch === '[') paren += 1;
    else if (ch === ')' || ch === ']') paren = Math.max(0, paren - 1);
    else if (ch === '{') { stack.push(counted ? pending : null); if (counted) pending = null; }
    else if (ch === '}') stack.pop();
  }
  return symbols;
}

function declaration(text, lang, owner) {
  const mods = new RegExp(`^${MOD[lang]}`).exec(text)[0];
  const body = text.slice(mods.length);
  const t = TYPES[lang].exec(body);
  const inProtocol = owner && (owner.kind === 'protocol' || owner.kind === 'interface');
  const visible = {
    ios: () => /\b(public|open)\b/.test(mods) || (inProtocol) || (owner && owner.kind === 'extension' && owner.open && !/\b(private|fileprivate|internal)\b/.test(mods)),
    android: () => !/\b(private|internal|protected)\b/.test(mods) && !/\boverride\b/.test(mods),
    rn: () => (owner ? !/\b(private|protected)\b/.test(mods) : /\bexport\b/.test(mods)),
    flutter: () => true,
  }[lang]();
  if (t && !(lang === 'rn' && owner)) {
    let name = t[2] ?? (lang === 'android' ? 'Companion' : '');
    let kind = t[1];
    if (lang === 'android' && /\benum\b/.test(mods)) kind = 'enum';
    if (lang === 'android' && /\bcompanion\b/.test(mods)) return null;
    const ok = visible && !(lang === 'flutter' && name.startsWith('_'));
    return { isType: !/^(typealias|typedef)$/.test(kind) && !(lang === 'rn' && kind === 'type'), kind, name, visible: ok, open: /\b(public|open)\b/.test(mods) };
  }
  if (lang === 'flutter') return dartMember(text, mods, body, owner);
  if (lang === 'android' && owner && owner.kind === 'enum') {
    const e = /^([A-Z][A-Z0-9_]*)\s*[,(;{\n]/.exec(body);
    if (e) return { kind: 'case', name: e[1], visible: true };
  }
  const mm = MEMBERS[lang].exec(body);
  if (!mm) return null;
  if (lang === 'rn') {
    const kw = mm[1] ?? (mm[3] ? 'constructor' : 'member');
    const name = mm[2] ?? mm[3] ?? mm[4];
    if (!owner && !mm[1]) return null;
    if (owner && mm[1]) return null;
    if (/^(if|for|while|switch|return|catch|super|await|throw|else)$/.test(name) || name.startsWith('_')) return null;
    return { kind: kw, name, visible };
  }
  const kind = mm[1];
  let name = (mm[2] ?? '').replace(/`/g, '') || kind;
  if (kind === 'init' || kind === 'constructor') name = kind;
  if (lang === 'ios' && kind === 'case') return owner && owner.kind === 'enum' ? { kind, name, visible: true } : null;
  return { kind, name, visible };
}

function dartMember(text, mods, body, owner) {
  if (/^[})\];,.?:&|]/.test(body) || /^(import|export|library|part|return|if|for|while|switch|assert|super|this\.)\b/.test(body)) return null;
  if (owner && owner.kind === 'enum') {
    const e = /^([a-z]\w*)\s*(?:\([^)]*\))?\s*[,;\n]/.exec(body);
    if (e && !mods) return { kind: 'case', name: e[1], visible: true };
  }
  const stmt = body.slice(0, 1500);
  let g = /^(?:[\w<>?, .()[\]{}]+?\s+)?get\s+(\w+)/.exec(stmt);
  if (g && !g[0].includes('(')) return { kind: 'getter', name: g[1], visible: !g[1].startsWith('_') };
  g = /^(?:[\w<>?, .]+?\s+)?operator\s*(\S+?)\s*\(/.exec(stmt);
  if (g) return { kind: 'operator', name: g[1], visible: false };
  if (owner && owner.name) {
    g = new RegExp(`^${owner.name}(?:\\.(\\w+))?\\s*\\(`).exec(stmt);
    if (g) return { kind: 'constructor', name: g[1] ? `${owner.name}.${g[1]}` : owner.name, visible: !(g[1] ?? '').startsWith('_') };
  }
  g = /^(?:[\w.]+(?:<[^;={]*?>)?\??\s+|\([^)]*\)\??\s+)(\w+)\s*(?:<[^(]*>)?\s*\(/.exec(stmt);
  if (g) return { kind: 'method', name: g[1], visible: !g[1].startsWith('_') };
  g = /^(?:[\w.]+(?:<[^;={]*?>)?\??(?:\s+Function\([^)]*\)\??)?\s+)?(\w+)\s*(?:=[^=>]|;)/.exec(stmt);
  if (g && (mods || /^[\w.<>?,() ]+\s+\w+\s*[=;]/.test(g[0]) && !/^\w+\s*=/.test(g[0]))) return { kind: 'property', name: g[1], visible: !g[1].startsWith('_') };
  return null;
}

function signatureEnd(m, at, lang, decl) {
  let p = 0, angle = 0;
  const typeAlias = lang === 'rn' && decl.kind === 'type';
  let brace = 0;
  for (let i = at; i < m.length; i += 1) {
    const c = m[i];
    if (c === '(' || c === '[') p += 1;
    else if (c === ')' || c === ']') { if (p === 0) return i; p -= 1; }
    else if (c === '{') {
      const inType = lang === 'rn' && !decl.isType && /[:=|&<,]\s*$/.test(m.slice(at, i)) && decl.kind !== 'const';
      if (p > 0 || typeAlias || inType || (lang === 'flutter' && p > 0) || brace > 0) brace += 1; else return i;
    } else if (c === '}') { if (brace > 0) brace -= 1; else return i; }
    else if (p === 0 && brace === 0) {
      if (c === '<') angle += 1;
      else if (c === '>' && m[i - 1] !== '-' && m[i - 1] !== '=') angle = Math.max(0, angle - 1);
      else if (c === ';') return i;
      else if (c === ':' && lang === 'flutter' && m.slice(at, i).trimEnd().endsWith(')')) return i;
      else if (c === ',' && angle === 0 && (decl.kind === 'case' && lang !== 'ios')) return i;
      else if (c === '=' && !typeAlias && !/typealias|typedef|associatedtype/.test(decl.kind) && m[i + 1] !== '=' && m[i - 1] !== '=' && !(lang === 'ios' && m[i - 1] === '=')) {
        if (lang === 'rn' && m[i + 1] === '>') continue;
        return i;
      } else if (c === '\n' && lang !== 'flutter') {
        const next = /^\s*(\S+)/.exec(m.slice(i + 1, i + 200))?.[1] ?? '';
        const prev = m.slice(at, i).trimEnd().slice(-1);
        if (/^(where\b|->|:|async\b|throws\b|\||&|\?|extends|implements|by\b)/.test(next) || /[:,=|&]/.test(prev)) continue;
        if (lang === 'rn' && decl.isType) continue;
        if (typeAlias && next && !/^(export|import|function|const|type|interface|class|\/)/.test(next) && angle > 0) continue;
        return i;
      }
    }
  }
  return m.length;
}

function tidy(sig, lang) {
  let s = sig.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/[ \t]+\/\/.*$/gm, '');
  s = s.replace(/^(\s*@\w+(\([^)]*\))?\s+)+/, (a) => (lang === 'android' && a.includes('@Composable') ? '@Composable\n' : ''));
  const ls = s.split('\n').filter((l) => l.trim());
  const indent = Math.min(...ls.slice(1).map((l) => /^\s*/.exec(l)[0].length), 99);
  s = ls.map((l, i) => (i ? l.slice(indent === 99 ? 0 : indent) : l.trim())).map((l, i, a) => (i && i < a.length - 1 ? `  ${l.trim()}` : l.trimEnd())).join('\n');
  s = s.replace(/^(export |default |public |open )+/gm, '').replace(/\s+$/, '');
  return s.length < 96 ? s.replace(/\n\s*/g, ' ').replace(/\( /g, '(').replace(/,? \)/g, ')') : s.slice(0, 2400);
}

// One group name for the same folder on every platform.
const GROUP = { di: 'Dependency injection', eventbus: 'Event bus', featureflags: 'Feature flags', id: 'Identifiers', sharedtypes: 'Shared types', shared_types: 'Shared types', auth: 'Authentication', crashreporting: 'Crash reporting', deviceservices: 'Device', filemanagement: 'Files', persistence: 'Storage', pushnotifications: 'Push notifications', remoteconfig: 'Remote config', websocket: 'WebSocket', llm: 'LLM', rag: 'RAG', agent: 'Agents', openai: 'Providers', ai: 'General', version: 'General', 'syzygy-ui-ios': 'General', android: 'Lifecycle' };
const groupName = (g) => GROUP[g.toLowerCase()] ?? g.charAt(0).toUpperCase() + g.slice(1).toLowerCase();

const cleanDoc = (lines) => lines.join('\n').trim().slice(0, 3000);

// Names a package really exports: follow the barrel files.
function rnExports(files) {
  const names = new Map();
  const seen = new Set();
  const resolve = (from, spec) => {
    const base = path.posix.join(path.posix.dirname(from), spec);
    return [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((f) => files.has(f));
  };
  const all = new Set();
  (function walk(f) {
    if (!f || seen.has(f)) return; seen.add(f);
    const src = files.get(f);
    for (const x of src.matchAll(/export\s+(?:type\s+)?\*\s+from\s+['"]([^'"]+)['"]/g)) { const t = resolve(f, x[1]); if (t) { all.add(t); walk(t); } }
    for (const x of src.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}\s*from\s+['"]([^'"]+)['"]/g)) {
      let t = resolve(f, x[2]);
      for (const n of x[1].split(',').map((s) => s.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean)) {
        let target = t;
        for (let hop = 0; target && hop < 4 && !new RegExp(`export\\s+(?:default\\s+|declare\\s+|abstract\\s+|async\\s+)*(?:class|interface|type|enum|const|function)\\s+${n}\\b`).test(files.get(target)); hop += 1) {
          const again = new RegExp(`export\\s+(?:type\\s+)?\\{[^}]*\\b${n}\\b[^}]*\\}\\s*from\\s+['"]([^'"]+)['"]`).exec(files.get(target));
          target = again ? resolve(target, again[1]) : null;
        }
        if (target ?? t) { const k = target ?? t; if (!names.has(k)) names.set(k, new Set()); names.get(k).add(n); }
      }
    }
  }('src/index.ts'));
  return (f, n) => f === 'src/index.ts' || all.has(f) || names.get(f)?.has(n);
}
function dartExports(files) {
  const rules = new Map();
  const seen = new Set();
  (function walk(f, outer) {
    if (seen.has(f)) return; seen.add(f);
    for (const x of files.get(f).matchAll(/^export\s+'([^']+)'\s*((?:show|hide)[^;]*)?;/gm)) {
      const t = path.posix.join(path.posix.dirname(f), x[1]);
      if (!files.has(t)) continue;
      const list = (x[2] ?? '').replace(/^(show|hide)/, '').split(',').map((s) => s.trim()).filter(Boolean);
      const own = !x[2] ? outer : x[2].startsWith('show') ? (n) => list.includes(n) && outer(n) : (n) => !list.includes(n) && outer(n);
      rules.set(t, own); walk(t, own);
    }
  }([...files.keys()].filter((f) => /^lib\/[^/]+\.dart$/.test(f) && !/testing/.test(f))[0], () => true));
  return (f, n) => (rules.get(f) ?? (() => false))(n);
}

let total = 0;
for (const [layer, folder] of LAYERS) {
  for (const platform of ['ios', 'android', 'rn', 'flutter']) {
    const parent = path.join(root, folder, platform, 'src');
    const repo = (await readdir(parent)).find((d) => d.startsWith('syzygy-'));
    const dir = path.join(parent, repo);
    const version = /^version:\s*["']?([\d.]+)/m.exec(git(dir, 'show', 'origin/main:syzygy.yml'))[1];
    const list = git(dir, 'ls-tree', '-r', '--name-only', version).split('\n').filter(SRC[platform]);
    const files = new Map(list.map((f) => [f, git(dir, 'show', `${version}:${f}`)]));
    const exported = platform === 'rn' ? rnExports(files) : platform === 'flutter' ? dartExports(files) : () => true;
    const groups = new Map();
    const testing = (f) => /[Tt]esting/.test(f);
    for (const [f, src] of files) {
      if (testing(f)) continue;
      for (const s of parse(src, platform)) {
        if (s.kind === 'extension' && !s.members?.length) continue;
        if (!exported(f, s.name)) continue;
        const parts = f.replace(/^(Sources\/\w+|src|lib\/src|lib)\//, '').replace(/^.*src\/main\/(?:java|kotlin)\/com\/syzygy(?:hub)?\/\w+\//, '').split('/');
        const group = parts.length > 1 ? parts.slice(0, -1).pop() : 'General';
        if (/^internal$/i.test(group)) continue;
        const g = groupName(group);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push({ ...s, file: f });
      }
    }
    const data = { repo, layer, platform, version, groups: [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([name, symbols]) => ({ name, symbols: symbols.sort((a, b) => a.name.localeCompare(b.name)) })) };
    const count = data.groups.reduce((n, g) => n + g.symbols.length, 0);
    const members = data.groups.reduce((n, g) => n + g.symbols.reduce((k, s) => k + (s.members?.length ?? 0), 0), 0);
    const documented = data.groups.reduce((n, g) => n + g.symbols.filter((s) => s.doc).length, 0);
    total += count;
    console.log(`${repo.padEnd(28)} ${version} ${String(count).padStart(4)} symbols ${String(members).padStart(5)} members ${String(documented).padStart(4)} documented`);
    await writeFile(path.join(out, `${repo}.json`), `${JSON.stringify(data)}\n`);
  }
}
console.log(`total ${total}`);
