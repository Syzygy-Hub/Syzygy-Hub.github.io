// A small Markdown renderer for changelog sections and doc comments, and a small code highlighter.
import { esc } from './html.mjs';

export function inline(text) {
  const codes = [];
  let s = String(text).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,:;]|$)/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}

const KEYWORDS = new Set('import struct class actor enum protocol interface extension func fun let var val const await async throws throw try new return if else for in where suspend data object final static public private override abstract extends implements type typealias typedef export default from inline reified operator init constructor case void required late factory mixin sealed base with get set readonly some any escaping true false null nil this self super'.split(' '));
export function highlight(code) {
  if (/^(git|npm|flutter|open|cd|\.\/|Email)\b|^\.\//.test(code)) return esc(code); // commands stay plain
  const re = /((?<!:)\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|([A-Za-z_][\w]*)|(\d[\d_.]*)/g;
  let out = '', last = 0;
  for (const m of code.matchAll(re)) {
    out += esc(code.slice(last, m.index));
    const t = esc(m[0]);
    if (m[1]) out += `<i class="c">${t}</i>`;
    else if (m[2]) out += `<i class="s">${t}</i>`;
    else if (m[3]) out += KEYWORDS.has(m[3]) ? `<i class="k">${t}</i>` : /^[A-Z]/.test(m[3]) ? `<i class="t">${t}</i>` : t;
    else out += `<i class="n">${t}</i>`;
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}
export const codeBlock = (code, label = '') => `<div class="code"${label ? ` data-label="${esc(label)}"` : ''}><pre tabindex="0"><code>${highlight(code.replace(/\s+$/, ''))}</code></pre></div>`;

const isTable = (lines, i) => /^\s*\|.*\|\s*$/.test(lines[i] ?? '') && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? '');
const cells = (l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

export function markdown(src, level = 3) {
  const lines = src.replace(/\r/g, '').split('\n');
  const width = (l) => /^\s*/.exec(l)[0].length;
  function block(ls) {
    let html = '', i = 0;
    while (i < ls.length) {
      const l = ls[i];
      if (!l.trim()) { i += 1; continue; }
      const fence = /^(\s*)(```+)\s*(\w*)/.exec(l);
      if (fence) {
        const body = []; i += 1;
        while (i < ls.length && !ls[i].trim().startsWith(fence[2])) { body.push(ls[i].slice(Math.min(width(ls[i]), fence[1].length))); i += 1; }
        i += 1; html += codeBlock(body.join('\n')); continue;
      }
      const h = /^#{2,6}\s+(.*)$/.exec(l);
      if (h) { const n = Math.min(6, level + (/^#+/.exec(l)[0].length - 3)); html += `<h${n}>${inline(h[1])}</h${n}>`; i += 1; continue; }
      if (isTable(ls, i)) {
        const head = cells(ls[i]); i += 2; const rows = [];
        while (i < ls.length && /^\s*\|/.test(ls[i])) { rows.push(cells(ls[i])); i += 1; }
        html += `<div class="table-wrap" tabindex="0"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      const li = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(l);
      if (li) {
        const tag = /\d/.test(li[2]) ? 'ol' : 'ul', ind = li[1].length, items = [];
        while (i < ls.length) {
          const x = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(ls[i]);
          if (x && x[1].length <= ind + 1 && x[1].length >= ind) {
            if ((/\d/.test(x[2]) ? 'ol' : 'ul') !== tag) break;
            items.push([x[3]]); i += 1;
          } else if (!ls[i].trim()) {
            if (i + 1 < ls.length && ls[i + 1].trim() && (width(ls[i + 1]) > ind || /^\s*([-*]|\d+\.)\s/.test(ls[i + 1]) && width(ls[i + 1]) === ind)) { items.at(-1).push(''); i += 1; } else break;
          } else if (width(ls[i]) > ind) { items.at(-1).push(ls[i]); i += 1; } else break;
        }
        const first = Number(/\d+/.exec(li[2])?.[0] ?? 1);
        html += `<${tag}${tag === 'ol' && first !== 1 ? ` start="${first}"` : ''}>${items.map((it) => {
          const head = [it[0]]; let k = 1;
          while (k < it.length && it[k].trim() && !/^\s*([-*]|\d+\.|```|\|)/.test(it[k])) { head.push(it[k].trim()); k += 1; }
          const rest = it.slice(k); const m = Math.min(...rest.filter((r) => r.trim()).map(width), 99);
          return `<li>${inline(head.join(' '))}${rest.some((r) => r.trim()) ? block(rest.map((r) => r.slice(m === 99 ? 0 : m))) : ''}</li>`;
        }).join('')}</${tag}>`;
        continue;
      }
      const p = [];
      while (i < ls.length && ls[i].trim() && !/^\s*(```|#{2,6}\s|[-*]\s|\d+\.\s)/.test(ls[i]) && !isTable(ls, i)) { p.push(ls[i].trim()); i += 1; }
      if (!p.length) { p.push(ls[i].trim()); i += 1; }
      html += `<p>${inline(p.join(' '))}</p>`;
    }
    return html;
  }
  return block(lines);
}
