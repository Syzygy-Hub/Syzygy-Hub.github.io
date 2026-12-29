// Section stops: the page scrolls freely, and when the scroll stops between two sections it glides on
// to the nearest one, so it never rests halfway. Nothing runs under prefers-reduced-motion; the page
// then scrolls as usual.
//
// `list()` returns the places where the page may rest, top to bottom, as { lo, hi, pinned }:
//   lo and hi are scroll positions. The page may rest anywhere between them, so long sections can be read.
//   pinned means nothing changes on screen between lo and hi, so the keyboard passes over that stretch.
// On a phone the browser's own scroll snapping does this. With a mouse, a trackpad or the scrollbar this
// script waits for the scroll to stop. The arrow and page keys move from one stop to the next.
window.SectionStops = function (list, busy, pace) {
  var root = document.documentElement, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var max = function () { return root.scrollHeight - innerHeight; };
  function stops() { var m = max(); return list().map(function (s) { var lo = clamp(Math.round(s.lo), 0, m); return { lo: lo, hi: clamp(Math.round(s.hi), lo, m), pinned: s.pinned }; }); }
  var touch = matchMedia('(hover: none) and (pointer: coarse)');

  // ---- Touch: snap areas for the browser. A swipe may pass several sections; it always ends on one. ----
  var layer = null, width = 0, marks = null;
  function snap(on) { root.style.scrollSnapType = on && touch.matches ? 'y mandatory' : ''; }
  function mark() {
    snap(true); marks = null;
    if (!touch.matches) { if (layer) layer.textContent = ''; return; }
    if (!layer) { layer = document.createElement('div'); layer.setAttribute('aria-hidden', 'true'); layer.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:0;visibility:hidden;pointer-events:none'; document.body.appendChild(layer); }
    layer.textContent = '';
    marks = stops(); marks.forEach(function (s) {
      var e = document.createElement('div'), long = !s.pinned && s.hi > s.lo;
      e.style.cssText = 'position:absolute;left:0;width:1px;top:' + s.lo + 'px;height:' + (long ? s.hi - s.lo + innerHeight : 1) + 'px;scroll-snap-align:start';
      layer.appendChild(e);
    });
  }

  // ---- Moving ----
  var PACE = pace || 1.55; // seconds to cross one screen with the keyboard
  var raf = 0, last = 0, glide = null, target = null, speed = 14, rest = 0, way = 1, seen = scrollY;
  var put = function (y) { seen = y; scrollTo({ top: y, behavior: 'instant' }); };
  function frame(now) {
    raf = 0; var dt = Math.min(now - last, 60) / 1000; last = now;
    if (glide) {
      glide.t = Math.min(1, glide.t + dt / glide.time); var t = glide.t, e = t * t * (3 - 2 * t); if (glide.quick) e = 1 - Math.pow(1 - e, 1.7);
      put(glide.from + (glide.to - glide.from) * e);
      if (t === 1) { if (glide.end !== undefined) put(glide.end); glide = null; snap(true); return; }
    } else if (target !== null) {
      var y = scrollY, n = y + (target - y) * (1 - Math.exp(-dt * speed));
      if (Math.abs(target - n) < 1) { put(target); target = null; return; }
      put(target > y ? Math.max(n, y + 1) : Math.min(n, y - 1));
    } else return;
    raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function halt() { if (glide) snap(true); glide = null; target = null; }
  function go(to, from, end, quick) { target = null; from = from === undefined ? scrollY : from; if (Math.abs(to - from) < 2) { put(to); return; } var far = Math.abs(to - from) / innerHeight; glide = { from: from, to: to, end: end, t: 0, quick: quick, time: quick ? clamp(0.32 + 0.4 * far, 0.35, 0.8) : clamp(PACE * (0.35 + 0.65 * far), 0.5, 2) }; snap(false); run(); }
  // Where am I: inside a stop, or between two?
  function where(y) { var s = marks || stops(), i = 0; while (i < s.length - 1 && y >= s[i + 1].lo - 1) i += 1; return { s: s, i: i, at: y <= s[i].hi + 1 ? s[i] : null }; }
  // On to the next stop in this direction. Returns false at either end of the page.
  function step(d) {
    if (marks) marks = stops(); var y = scrollY, w = where(y), next = d > 0 ? w.s[w.i + 1] : w.at ? w.s[w.i - 1] : w.s[w.i];
    if (!next) return false;
    var from = w.at && w.at.pinned ? (d > 0 ? w.at.hi : w.at.lo) : y;
    go(d > 0 ? next.lo : next.hi, from, next.pinned ? next.lo : undefined); return true;
  }

  // The wheel and trackpad scroll natively. A new push during a glide takes over from it; the last tiny
  // events of a trackpad's own momentum don't.
  var notch = false;
  addEventListener('wheel', function (e) {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (busy && busy()) { if (e.cancelable) e.preventDefault(); return; }
    var size = Math.abs(e.deltaY); notch = e.deltaMode !== 0 || (size >= 100 && Math.abs(e.wheelDeltaY || 0) % 120 === 0);
    if (!glide && target === null) return;
    if (size > 4 || e.deltaMode !== 0) halt(); else if (e.cancelable) e.preventDefault();
  }, { passive: false });

  addEventListener('keydown', function (e) {
    if (touch.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    var space = e.key === ' ' && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName), tab = e.target.getAttribute && e.target.getAttribute('role') === 'tab';
    var page = e.key === 'PageDown' || e.key === 'PageUp' || space, d = e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || (space && e.shiftKey) ? -1 : 0;
    if (!d || tab) { if (e.key === 'Home' || e.key === 'End') halt(); return; }
    e.preventDefault(); if ((busy && busy()) || glide) return;
    way = d; var y = target === null ? scrollY : target, w = where(y);
    if (w.at && !w.at.pinned && (d > 0 ? y < w.at.hi - 1 : y > w.at.lo + 1)) { target = clamp(y + d * (page ? innerHeight * 0.85 : 90), w.at.lo, w.at.hi); speed = 13; run(); }
    else if (!e.repeat) step(d);
  });

  // Once the page stops moving between two sections, finish the way to the nearest.
  var held = false;
  addEventListener('mousedown', function () { held = true; }); addEventListener('mouseup', function () { held = false; later(); });
  addEventListener('mousemove', function (e) { if (held && !e.buttons) { held = false; later(); } }); // let go of the scrollbar
  addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href*="#"]')) halt(); }, true);
  function later() { clearTimeout(rest); if (!touch.matches) rest = setTimeout(settle, 120); }
  function settle() {
    if (glide || target !== null || held || (busy && busy())) return;
    var y = scrollY, w = where(y); if (w.at) return;
    var up = w.s[w.i].hi, down = w.s[w.i + 1] ? w.s[w.i + 1].lo : max();
    // Nearest, leaning the way you were going: a quarter of the way is enough, or one click of a mouse wheel.
    var gone = (way > 0 ? y - up : down - y) / (down - up), on = notch || gone > 0.25; notch = false;
    go(on === way > 0 ? down : up, y, undefined, true);
  }
  addEventListener('scroll', function () { var y = scrollY; if (glide || target !== null) return; if (y !== seen) way = y > seen ? 1 : -1; seen = y; later(); }, { passive: true });

  function fit() { mark(); if (glide) halt(); later(); }
  addEventListener('resize', function () { if (touch.matches && innerWidth === width) return; width = innerWidth; fit(); }); // a phone's address bar only changes the height
  addEventListener('load', fit); if (touch.addEventListener) touch.addEventListener('change', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // Fonts, and a phone settling its toolbars, can change the layout after it was measured.
  if (window.ResizeObserver) new ResizeObserver(function () {
    if (!marks || glide) return;
    var now = stops(); if (now.length !== marks.length || now.some(function (s, i) { return Math.abs(s.lo - marks[i].lo) > 2; })) mark();
  }).observe(document.body);
  root.style.scrollPaddingTop = '0px'; // the stops already say where each section sits under the header
  width = innerWidth; mark();
  return { stops: stops, refresh: fit };
};

// A stop for one element: centred when it fits the screen, or read from top to bottom when it doesn't.
window.SectionStops.around = function (el, spare) {
  var b = el.getBoundingClientRect(), top = b.top + scrollY, over = b.height - innerHeight;
  if (over <= innerHeight * (spare === undefined ? 0.2 : spare)) { top += over / 2; return { lo: top, hi: top }; }
  return { lo: top, hi: top + over };
};
