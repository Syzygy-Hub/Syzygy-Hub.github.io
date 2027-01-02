// Progressive enhancement only. The pages work without this script.
// Loaded at the top of <body> without defer, so the first block can mark the page before it
// paints; everything that touches the DOM waits for DOMContentLoaded.
//
// 1. Home intro: plays on the first visit and on every refresh, on the home page only, when motion is allowed.
//    It always plays to the end. Only transform, opacity and filter are animated.
// 2. Home scenes: scrolling moves the rings in align.js between sections. The canvas stops while
//    it is covered or the tab is hidden. Under prefers-reduced-motion the intro is skipped, the
//    rings hold still and all text is shown at once.
// 3. Reading pages: menu, tabs, copy buttons, API search and page filter.
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var INTRO_KEY = 'syzygy-intro-played';

  // The intro plays on the first visit and on every refresh, but not when someone comes back to
  // the home page through a link on the site.
  function introAlreadyPlayed() {
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'reload') return false;
    try { return window.sessionStorage.getItem(INTRO_KEY) === '1'; } catch (e) { return true; }
  }
  function markIntroPlayed() {
    try { window.sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* storage unavailable */ }
  }

  var isHome = document.body && document.body.getAttribute('data-page') === 'Home';
  var canAnimate = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function';
  var playIntro = isHome && !reduce && canAnimate && !introAlreadyPlayed();
  if (playIntro) {
    root.classList.add('intro-pending');
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // start at the top
    if (location.hash) history.replaceState(null, '', location.pathname + location.search); // or Safari jumps to that section mid-intro
    // The page stays at the top until the intro ends, whatever tries to move it.
    var hold = function () { if (!root.classList.contains('intro-pending')) { removeEventListener('scroll', hold); return; } if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' }); };
    hold(); addEventListener('scroll', hold); addEventListener('load', hold, { once: true });
  }

  // Stage durations in milliseconds. Total: 200 + 1400 + 1200 + 1000 + 700 + 500 + 1200 + 2200 = 8400.
  var T = { blank: 200, glow: 1400, sharpen: 1200, converge: 1000, slide: 700, tagIn: 500, hold: 1200, land: 2200 };
  var START = {};
  START.glow = T.blank;
  START.sharpen = START.glow + T.glow;
  START.converge = START.sharpen + T.sharpen;
  START.slide = START.converge + T.converge;
  START.tagIn = START.slide + T.slide;
  START.land = START.tagIn + T.tagIn + T.hold;
  var TOTAL = START.land + T.land;
  // The timeline starts after the fonts (at most FONT_WAIT) and one frame (at most FRAME_WAIT).
  // The failsafe shows the site FAILSAFE_MARGIN after the latest possible end, and is re-armed
  // when the timeline actually starts, so it can never cut the intro short.
  var FONT_WAIT = 1200;
  var FRAME_WAIT = 60;
  var FAILSAFE_MARGIN = 1000;
  var FAILSAFE = FONT_WAIT + FRAME_WAIT + TOTAL + FAILSAFE_MARGIN;

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // ---- Home intro ----
  function runIntro(done) {
    var overlay = document.querySelector('.intro');
    if (!overlay) { root.classList.remove('intro-pending'); done(); return; }
    var bg = overlay.querySelector('.intro-bg');
    var logoWrap = overlay.querySelector('.intro-logo-wrap');
    var logo = overlay.querySelector('.intro-logo');
    var rings = overlay.querySelectorAll('.intro-ring');
    var text = overlay.querySelector('.intro-text');
    var wordWrap = overlay.querySelector('.intro-word-wrap');
    var word = overlay.querySelector('.intro-word');
    var tag = overlay.querySelector('.intro-tag');
    var sky = document.querySelector('.sky');
    var headerWord = document.querySelector('.site-header .brand span');

    markIntroPlayed();

    // Lock scrolling while the intro plays; restore the previous values afterwards.
    var prevHtmlOverflow = root.style.overflow;
    var prevBodyOverflow = document.body.style.overflow;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    var timers = [];
    var finished = false;
    var ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
    // fill 'both' only for an element's first animation; later stages use 'forwards' so their
    // starting keyframe does not override the earlier stages while they wait for their delay.
    function anim(el, frames, delay, duration, fill, curve) {
      return el.animate(frames, { delay: delay, duration: duration, easing: curve || ease, fill: fill || 'both' });
    }

    function finish() {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      overlay.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      if (align) { align.settle(); align.start(); }
      root.classList.remove('intro-pending', 'intro-lift', 'intro-landing');
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      root.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      done();
    }

    // Start the timeline once the web fonts are ready (at most FONT_WAIT) and the overlay has been
    // laid out, so the measurements below use the final wordmark and tagline widths. The overlay
    // already shows the plain page background while it waits, which is stage 1.
    // The font list itself loads without holding up the page, so wait for that first.
    var list = document.getElementById('fonts');
    var fontsReady = !document.fonts || !document.fonts.load ? Promise.resolve() : new Promise(function (resolve) {
      if (!list || list.rel === 'stylesheet') resolve(); else { list.addEventListener('load', function () { setTimeout(resolve, 0); }); list.addEventListener('error', resolve); }
    }).then(function () { return Promise.all([document.fonts.load('800 40px Sora', 'Syzygy'), document.fonts.load('500 16px Sora', 'Engineering')]); }).catch(function () {});
    var started = false;
    function go() {
      if (started || finished) return;
      started = true;
      start();
    }
    Promise.race([fontsReady, new Promise(function (resolve) { timers.push(setTimeout(resolve, FONT_WAIT)); })])
      .then(function () {
        // Whichever comes first: the next frame (layout is current) or a short timer, so a tab
        // that does not paint frames still starts and finishes the intro.
        window.requestAnimationFrame(go);
        timers.push(setTimeout(go, FRAME_WAIT));
      });
    // Failsafe: whatever happens, the site is shown shortly after the longest possible intro.
    var failsafe = setTimeout(finish, FAILSAFE);
    timers.push(failsafe);

    function start() {
    // Re-arm the failsafe from the real start time, so a late start never cuts the intro short.
    clearTimeout(failsafe);
    timers.push(setTimeout(finish, TOTAL + FAILSAFE_MARGIN));
    // Before the slide, the logo sits alone in the centre: shift it right by half of the text
    // block's width plus the gap, so the group is centred on the logo.
    var gap = parseFloat(getComputedStyle(text.parentNode).columnGap) || 0;
    var centreShift = (text.getBoundingClientRect().width + gap) / 2;

    // Stage 2: three soft points of light, spread apart, one per ring colour.
    // Stage 3: they sharpen into clear rings. Stage 4: they move together into the logo.
    var spread = [-1, 0, 1];
    // The light itself is a soft disc inside each ring: a blurred outline alone is too faint to see.
    var form = 'cubic-bezier(0.5, 0, 0.2, 1)';
    Array.prototype.forEach.call(rings, function (ring, i) {
      var light = ring.querySelector('.intro-glow');
      anim(light, [{ opacity: 1 }, { opacity: 0 }], START.sharpen, T.sharpen * 0.85, 'both', form);
      var dx = spread[i] * 85; // percent of the logo width
      // One animation for all three stages: Safari on a Mac draws nothing while several are stacked on a ring.
      var from = START.glow + i * 90, span = START.slide - from, at = function (t) { return (t - from) / span; };
      var apart = 'translate(' + dx + '%, 0) scale(';
      ring.animate([
        { offset: 0, opacity: 0, transform: apart + '0.3)', filter: 'blur(16px)', easing: ease },
        { offset: at(START.sharpen - 90), opacity: 1, transform: apart + '0.45)', filter: 'blur(11px)', easing: 'linear' },
        { offset: at(START.sharpen), opacity: 1, transform: apart + '0.45)', filter: 'blur(11px)', easing: form },
        { offset: at(START.converge), opacity: 1, transform: apart + '1)', filter: 'blur(0px)', easing: ease },
        { offset: 1, opacity: 1, transform: 'translate(0%, 0) scale(1)', filter: 'blur(0px)' },
      ], { delay: from, duration: span, fill: 'both' });
    });

    // Stage 5: the logo slides left and the wordmark appears beside it.
    anim(logo, [
      { transform: 'translateX(' + centreShift + 'px)' },
      { transform: 'translateX(0)' },
    ], START.slide, T.slide);
    anim(word, [
      { opacity: 0, transform: 'translateX(-12px)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], START.slide + 120, T.slide - 120);

    // Stage 6: the tagline appears below the wordmark and holds.
    anim(tag, [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], START.tagIn, T.tagIn);

    // Stage 7: the canvas takes over. Its first frame is the same logo in the same place, so the
    // swap cannot be seen; then the rings grow into the hero while they loosen into strands.
    timers.push(setTimeout(function () {
      if (finished) return;
      root.classList.add('intro-lift'); // the page itself stays hidden until the rings have settled
      var from = logoWrap.getBoundingClientRect();
      anim(tag, [{ opacity: 1 }, { opacity: 0 }], 0, 350);
      if (align && from.width) {
        align.land({ x: from.left + from.width / 2, y: from.top + from.height / 2, r: from.width * 0.19543 }, T.land);
        align.start();
        sky.style.transition = 'none'; sky.style.opacity = 1;
        logoWrap.style.visibility = 'hidden'; bg.style.visibility = 'hidden';
      } else { anim(logoWrap, [{ opacity: 1 }, { opacity: 0 }], 0, T.land); anim(bg, [{ opacity: 1 }, { opacity: 0 }], 0, T.land); }
      var wf = wordWrap.getBoundingClientRect();
      var wt = headerWord ? headerWord.getBoundingClientRect() : null;
      if (wt && wf.width) wordWrap.animate([{ transform: 'translate(0, 0) scale(1)' }, { transform: 'translate(' + (wt.left - wf.left) + 'px, ' + (wt.top - wf.top) + 'px) scale(' + wt.width / wf.width + ')' }], { duration: T.land * 0.8, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' });
      else anim(wordWrap, [{ opacity: 1 }, { opacity: 0 }], 0, T.land);
      // The headline comes in while the rings are still settling.
      timers.push(setTimeout(function () { root.classList.add('intro-landing'); done(); }, T.land * 0.62));
    }, START.land));

    timers.push(setTimeout(finish, TOTAL));
    }
  }


  // ---- Coming to rest ----
  // Scrolling is never held or steered. Only when it has stopped with two screens sharing the view does
  // the page finish the move, the way you were going; any touch, wheel or key takes over.
  function rest() {
    var parts = Array.prototype.slice.call(document.querySelectorAll('.scene, .proof'));
    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
    var last = window.scrollY, lastAt = 0, speed = 0, touched = false, way = 1, timer = 0, glide = 0, down = false;
    function stop() { if (glide) cancelAnimationFrame(glide); glide = 0; clearTimeout(timer); }
    function wait() { clearTimeout(timer); timer = setTimeout(function () { speed = 0; settle(window.scrollY); }, 130); }
    // `end` is where the page has stopped, or where a swipe is about to run out.
    function settle(end) {
      if (down || glide || root.classList.contains('intro-pending')) return;
      var y = window.scrollY, vh = window.innerHeight, p = parts.map(function (e) { var t = e.getBoundingClientRect().top + y; return [t, t + Math.max(0, e.offsetHeight - vh)]; }), i = 0;
      p[p.length - 1][1] = 1e9;
      while (i < p.length - 1 && end > p[i][1] + 2) i += 1;
      if (!i || end >= p[i][0] - 2) return;
      var a = p[i - 1][1], b = p[i][0], done = (end - a) / (b - a), to = Math.round(way > 0 ? (done > 0.1 ? b : a) : (done < 0.9 ? a : b));
      var d = to - y, v = d * speed > 0 ? speed : 0, t0 = 0;
      // It sets off at the speed the page already has and slows into place, so a swipe stays one movement.
      var ms = clamp(360 + Math.abs(d) * 0.5, 400, 800), push = clamp(v * ms / d, 0, 2.6);
      if (!d) return;
      clearTimeout(timer);
      (function step(t) {
        if (t) {
          t0 = t0 || t; var k = clamp((t - t0) / ms, 0, 1), ahead = k * k * (3 - 2 * k) + push * k * (1 - k) * (1 - k);
          window.scrollTo({ top: y + d * ahead, behavior: 'instant' }); if (k >= 1) { glide = 0; return; }
        }
        glide = requestAnimationFrame(step);
      })(0);
    }
    window.addEventListener('scroll', function () {
      var y = window.scrollY, now = performance.now(), gone = now - lastAt;
      if (!glide) {
        if (Math.abs(y - last) > 0.5) way = y > last ? 1 : -1;
        if (gone > 4) speed = gone < 100 ? speed * 0.5 + (y - last) / gone * 0.5 : 0;
        wait(); if (touched && !down && speed && Math.abs(speed) < 1.3) settle(y + speed * 480);
      }
      last = y; lastAt = now;
    }, { passive: true });
    ['wheel', 'keydown', 'mousedown'].forEach(function (n) { window.addEventListener(n, function () { touched = false; stop(); }, { passive: true }); });
    window.addEventListener('mousedown', function () { down = true; }); window.addEventListener('mouseup', function () { down = false; wait(); });
    window.addEventListener('touchstart', function () { down = touched = true; stop(); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (n) { window.addEventListener(n, function (e) { if (!e.touches.length) { down = false; wait(); } }, { passive: true }); });
  }

  // ---- Home scenes ----
  var align = null;
  function setupScenes() {
    var canvas = document.querySelector('.sky');
    var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
    if (!canvas || !scenes.length) return;
    align = window.SyzygyAlign && window.SyzygyAlign.create(canvas, reduce);
    if (!align) root.classList.add('no-gl');
    var LIGHT = { ui: 1, core: 1, services: 1 };
    var tops = [], frame = 0;
    var last = document.querySelector('.eclipse'), foot = document.querySelector('.site-footer');
    function measure() {
      // The last screen holds the eclipse and the footer, so the eclipse sits in what the footer leaves.
      if (last && foot) {
        root.style.setProperty('--foot', foot.offsetHeight + 'px');
        var tall = window.innerWidth <= 860, room = tall ? last.querySelector('h2') : last.firstElementChild, y = tall ? room.offsetTop : 0; // offsets, as the text may still be moving in
        if (align) align.eclipse(window.innerWidth / 2, y + room.offsetHeight / 2 + (tall ? 0 : 14), Math.min(window.innerWidth * 0.40, room.offsetHeight * (tall ? 0.46 : 0.425)));
      }
      tops = scenes.map(function (s) { return [s.offsetTop, s.offsetHeight]; });
    }
    function update() {
      frame = 0;
      var y = window.scrollY, vh = window.innerHeight, i = 0;
      while (i + 1 < scenes.length && y + vh * 0.5 >= tops[i + 1][0]) i += 1;
      // Between two scenes the rings travel while the next one slides over the previous one.
      var a = i, b = i, t = 0, next = tops[i + 1];
      if (next && y + vh > next[0]) { b = i + 1; t = (y + vh - next[0]) / vh; }
      else if (i > 0 && y < tops[i][0]) { a = i - 1; b = i; t = (y + vh - tops[i][0]) / vh; }
      var edge = t > 0.996 ? 1 : Math.max(0, t);
      t = Math.min(1, Math.max(0, (t - 0.12) / 0.76));
      if (reduce) t = t < 0.5 ? 0 : 1;
      if (align) align.set(scenes[a].dataset.scene, scenes[b].dataset.scene, t, edge);
      var shown = edge > 0.95 ? scenes[b] : scenes[a];
      // The old scene's words are gone before the header would run over them.
      scenes.forEach(function (s, k) { s.firstElementChild.style.opacity = k === a && a !== b ? Math.max(0, 1 - edge * 2.1) : ''; });
      scenes.forEach(function (s, k) { if (y + vh * 0.62 > tops[k][0] && y + vh * 0.2 < tops[k][0] + tops[k][1]) s.classList.add('in'); });
      document.body.classList.toggle('on-light', !!LIGHT[shown.dataset.scene]);
    }
    function request() { if (!frame) frame = requestAnimationFrame(update); }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', function () { measure(); if (align) align.resize(); request(); });
    window.addEventListener('load', function () { measure(); request(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); request(); });
    if (align) {
      window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') align.mouse(e.clientX / window.innerWidth * 2 - 1, 1 - e.clientY / window.innerHeight * 2); }, { passive: true });
      var covered = false;
      var run = function () { if (document.hidden || covered || root.classList.contains('intro-pending')) align.stop(); else align.start(); };
      document.addEventListener('visibilitychange', run);
      var proof = document.querySelector('.proof');
      if (proof && 'IntersectionObserver' in window) {
        var check = function () { var r = proof.getBoundingClientRect(); document.body.classList.toggle('on-solid', r.top <= 60 && r.bottom > 60); var c = r.top <= 0 && r.bottom >= window.innerHeight; if (c !== covered) { covered = c; run(); } };
        window.addEventListener('scroll', check, { passive: true });
      }
      run();
    }
    measure();
    if (!reduce) rest();
    return function () { update(); };
  }

  // ---- Reading pages ----
  function setupMenu() {
    var header = document.querySelector('.site-header'), b = document.querySelector('.menu');
    if (!b) return;
    function set(open) { header.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Close' : 'Menu'; }
    b.addEventListener('click', function () { set(!header.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && header.classList.contains('open')) { set(false); b.focus(); } });
  }
  function setupTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (box) {
      var tabs = Array.prototype.slice.call(box.querySelectorAll('[role=tab]'));
      function pick(t, focus) {
        tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
        if (focus) t.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { pick(t); });
        t.addEventListener('keydown', function (e) {
          var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
        });
      });
    });
  }
  function setupShare() {
    document.querySelectorAll('[data-share-copy]').forEach(function (b) {
      if (!navigator.clipboard) { b.hidden = true; return; }
      b.addEventListener('click', function () { navigator.clipboard.writeText(b.getAttribute('data-share-copy')).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy link'; }, 2200); }); });
    });
  }
  function setupCopy() {
    if (!navigator.clipboard) return;
    document.querySelectorAll('.code').forEach(function (c) {
      if (c.closest('.members')) return;
      var b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(c.querySelector('pre').innerText).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1600); });
      });
      c.appendChild(b);
    });
  }
  function setupSearch() {
    var q = document.querySelector('[data-api-search]');
    if (!q) return;
    var list = document.querySelector('.results'), data = null, loading = null;
    var P = { ios: 'iOS', android: 'Android', rn: 'React Native', flutter: 'Flutter' };
    function load() { loading = loading || fetch('api-index.json').then(function (r) { return r.json(); }).then(function (d) { data = d; }); return loading; }
    function show() {
      var v = q.value.trim().toLowerCase();
      list.textContent = '';
      if (!v || !data) return;
      var hits = data.names.filter(function (n) { return n[0].toLowerCase().indexOf(v) >= 0; })
        .sort(function (a, b) { return (a[0].toLowerCase() !== v) - (b[0].toLowerCase() !== v) || a[0].toLowerCase().indexOf(v) - b[0].toLowerCase().indexOf(v) || a[0].length - b[0].length; });
      if (!hits.length) { var none = document.createElement('li'); none.textContent = 'Nothing matches. Try part of the name.'; list.appendChild(none); return; }
      hits.slice(0, 24).forEach(function (n) {
        var pg = data.pages[n[1]], li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
        a.href = pg[0] + '#' + (n[2] || n[0]); b.textContent = n[0];
        s.textContent = pg[1].charAt(0).toUpperCase() + pg[1].slice(1).replace(/^i$/, 'I') + ', ' + P[pg[2]];
        a.appendChild(b); a.appendChild(s); li.appendChild(a); list.appendChild(li);
      });
    }
    q.addEventListener('focus', load);
    q.addEventListener('input', function () { load().then(show); });
  }
  function setupFilter() {
    var f = document.querySelector('[data-api-filter]');
    if (!f) return;
    var syms = Array.prototype.slice.call(document.querySelectorAll('.sym'));
    f.addEventListener('input', function () {
      var v = f.value.trim().toLowerCase();
      syms.forEach(function (s) { s.hidden = !!v && s.id.toLowerCase().indexOf(v) < 0; });
      document.querySelectorAll('.api-main > section').forEach(function (s) { s.hidden = !s.querySelector('.sym:not([hidden])'); });
      document.querySelectorAll('.api-toc li').forEach(function (li) { li.hidden = !!v && li.textContent.toLowerCase().indexOf(v) < 0; });
      document.querySelectorAll('.api-toc details').forEach(function (d) { d.hidden = !d.querySelector('li:not([hidden])'); });
    });
  }

  function home() {
    var show = setupScenes();
    if (playIntro) runIntro(show || function () {}); else if (show) show();
  }
  if (isHome) {
    var lib = document.createElement('script');
    lib.src = 'align.js'; lib.async = false;
    lib.onload = lib.onerror = function () { onReady(home); };
    document.head.appendChild(lib);
  }
  onReady(function () { document.querySelectorAll('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); }); });
  onReady(function () { setupMenu(); setupTabs(); setupShare(); setupCopy(); setupSearch(); setupFilter(); });

  // Exposed for verification only: the computed stage start times and total duration.
  window.SyzygyIntroTiming = { stages: T, starts: START, total: TOTAL, failsafe: FAILSAFE, failsafeAfterStart: TOTAL + FAILSAFE_MARGIN };
})();
