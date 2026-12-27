// The Alignment: three rings that travel through the home page as you scroll.
// One full-screen WebGL quad, no libraries. site.js feeds it the scene; without WebGL the
// page falls back to flat colour and an SVG mark (see .no-gl in site.css).
(function () {
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uT;uniform vec3 uA;uniform vec3 uA2;uniform vec3 uB;uniform vec3 uB2;',
    'uniform vec4 uR[3];uniform vec3 uC[3];', // x, y, radius, half thickness
    'uniform vec2 uGlow;uniform float uEcl;uniform vec2 uStars;uniform float uEdge;uniform float uIn;', // x: current scene, y: the next one
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+7.1;a*=.5;}return v;}',
    'void main(){',
    ' float m=min(uRes.x,uRes.y);vec2 p=(gl_FragCoord.xy-.5*uRes)/m;float px=1.6/m;',
        // the next scene rises like a horizon, so colours meet at an edge and never mix
    ' float hx=p.x*m/uRes.x;float hy=(uEdge-.5)*uRes.y/m+.42*uEdge*(1.-uEdge)*(1.-4.*hx*hx);',
    ' float k=smoothstep(px,-px,p.y-hy);',
    ' float sh=smoothstep(-.7,.8,p.y+.35*p.x+.18*(fbm(p*1.4+uT*.03)-.5));vec3 bg=mix(uA,uB,k);',
    ' sh*=uIn;vec3 col=mix(mix(uA,uA2,sh),mix(uB,uB2,sh),k);float glow=mix(uGlow.x,uGlow.y,k);float stars=mix(uStars.x,uStars.y,k)*uIn;',
    // stars
    ' if(stars>.01){vec2 g=p*38.;vec2 id=floor(g);float h=hash(id);vec2 o=fract(g)-.5-(vec2(hash(id+3.),hash(id+9.))-.5)*.7;',
    '  float tw=.55+.45*sin(uT*(.6+h*1.7)+h*40.);col+=stars*step(.93,h)*tw*smoothstep(.07,.0,length(o))*vec3(.85,.86,1.);}',
    // glow behind the rings
    ' for(int i=0;i<3;i++){vec4 r=uR[i];float d=abs(length(p-r.xy)-r.z);',
    '  col+=uC[i]*glow*uIn*uIn*(.030/(d+.055)*.42+.16*exp(-d*3.2));}',
    // the rings: each one is a sheaf of fine strands that spread and draw together as they go
    // round. They add light on dark scenes and lie like ink on bright ones.
    ' float lit=smoothstep(0.,.2,glow);float solid=1.-smoothstep(.10,.72,uIn);float woven=smoothstep(.04,.60,uIn);',
    // uIn runs from 0 to 1 once, at the end of the intro: the logo's flat rings loosen into strands
    ' for(int i=0;i<3;i++){vec4 r=uR[i];vec2 q=p-r.xy;float l=length(q);float fi=float(i);',
    '  float far=r.w*3.+.16;float away=abs(l-r.z);if(away>far)continue;float soft=smoothstep(far,far*.35,away);',
    '  if(solid>0.){float band=smoothstep(px*.5,-px*.5,abs(l-r.z)-r.w*mix(.35,1.,solid));col=mix(col,uC[i],band*.85*solid);}',
    '  float an=atan(q.y,q.x);float open=(.30+.70*uIn)*(.16+.84*(.5+.5*sin(an+uT*.16+fi*2.1))*(.62+.38*sin(an*2.-uT*.11+fi)));',
    '  float ink=0.;float halo=0.;',
    '  for(int j=0;j<16;j++){float k=float(j);float s=(k-7.5)/7.5;',
    '   float o=s*open+.16*sin(an*3.+k*.55+uT*(.24+.012*k)+fi)*open+.05*sin(an*5.-k*.9-uT*.31);',
    '   float d=abs(l-r.z-o*r.w*1.45);',
    '   float run=.5+.5*sin(an*(1.+mod(k,3.))-uT*(.34+.05*mod(k,4.))+k*2.4+fi);float b=.26+.74*run*run;',
    '   ink+=smoothstep(px*1.15,0.,d-px*mix(.75,.35,lit))*b;halo+=soft*b*.0011/(d+.0032);}',
    '  vec3 c=uC[i];vec3 light=c*(ink*.95+halo*.34)+mix(c,vec3(1.),.75)*pow(min(ink,2.2),2.)*.22;',
    '  float cover=clamp(ink*.92+halo*.20,0.,1.);',
    '  col=mix(mix(col,c,cover*woven),col+light*woven,lit);}',
    // eclipse: a dark disc in front of an aligned corona
    ' if(uEcl>.001){vec4 r=uR[1];vec2 q=p-r.xy;float l=length(q);float an=atan(q.y,q.x);float R=r.z*1.02;',
    '  vec2 k=q/max(l,1e-4);float ray=fbm(k*2.6+vec2(l*.5-uT*.03,uT*.02)+9.)*.75+.45*fbm(k*7.5+vec2(uT*.03,l*.7)+31.);',
    '  float e=max(l-R,0.);float cor=exp(-e*(7.6-5.2*ray))*(.34+ray);',
    '  vec3 cc=mix(uC[0],uC[2],.5+.5*sin(an+uT*.08));cc=mix(cc,uC[1],.42*(.5+.5*sin(an*2.-1.2)));cc=mix(cc,vec3(1.,.97,.93),exp(-e*24.));',
    '  col=mix(col,bg*.6+cc*cor*1.25,uEcl);',
    '  float disc=smoothstep(px,-px,l-R);col=mix(col,vec3(.018,.014,.035),disc*uEcl);',
    '  vec2 dp=q-R*vec2(.72,.694);float dia=.0021/(dot(dp,dp)*5.+.0011);col+=uEcl*vec3(1.,.95,.88)*min(dia,1.6)*(.88+.12*sin(uT*1.1));}',
    ' col+=(hash(gl_FragCoord.xy+fract(uT))-.5)*.022*uIn;',
    ' gl_FragColor=vec4(col,1.);}'
  ].join('\n');

  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  var V = '#7C6CF0', T = '#2FB99B', C = '#FF7A5C';

  // Ring positions are in units of the shorter screen side, y up. Each scene has a wide and a
  // tall layout. The hero keeps the logo's exact proportions: spacing 0.658 R, half width 0.118 R.
  function logo(x, y, r) { return [[x - 0.658 * r, y, r, 0.118 * r], [x, y, r, 0.118 * r], [x + 0.658 * r, y, r, 0.118 * r]]; }
  var SCENES = {
    hero: { bg: ['#0B0914', '#120D26'], c: [V, T, C], glow: 0.46, stars: 1, wide: logo(0.36, 0.06, 0.25), tall: logo(0, 0.34, 0.235) },
    drift: { bg: ['#0B0914', '#0D0B1C'], c: [V, T, C], glow: 0.34, stars: 1,
      wide: [[-0.78, 0.36, 0.13, 0.016], [0.80, 0.30, 0.20, 0.024], [0.62, -0.42, 0.09, 0.011]],
      tall: [[-0.42, 0.80, 0.15, 0.018], [0.44, 0.62, 0.10, 0.012], [0.22, -0.86, 0.19, 0.022]] },
    foundation: { bg: ['#4A2BE8', '#6A4BFF'], c: ['#C9BCFF', '#FFFFFF', '#1C0B7A'], glow: 0, stars: 0,
      wide: [[0.60, -0.66, 0.78, 0.075], [0.60, -0.66, 0.56, 0.075], [0.60, -0.66, 0.34, 0.075]],
      tall: [[0.1, -1.24, 0.92, 0.07], [0.1, -1.24, 0.69, 0.07], [0.1, -1.24, 0.46, 0.07]] },
    core: { bg: ['#00906B', '#00B98A'], c: ['#EFFFF9', '#034A38', '#7DF5CD'], glow: 0, stars: 0,
      wide: [[-0.70, 0.30, 0.25, 0.06], [-0.48, 0.02, 0.25, 0.06], [-0.70, -0.26, 0.25, 0.06]],
      tall: [[-0.27, 0.58, 0.20, 0.046], [0.0, 0.42, 0.20, 0.046], [0.27, 0.58, 0.20, 0.046]] },
    services: { bg: ['#F0441D', '#FF6D45'], c: ['#6E1500', '#FFF3EC', '#FFB08F'], glow: 0, stars: 0,
      wide: [[0.82, 0.02, 0.20, 0.05], [0.82, 0.02, 0.42, 0.05], [0.82, 0.02, 0.64, 0.05]],
      tall: [[0.36, 0.66, 0.13, 0.035], [0.36, 0.66, 0.28, 0.035], [0.36, 0.66, 0.43, 0.035]] },
    ui: { bg: ['#F3EFFF', '#FFF6F1'], c: ['#5B45F5', '#00B98A', '#FF5B35'], glow: 0, stars: 0,
      wide: [[-0.72, -0.12, 0.34, 0.095], [-0.47, 0.20, 0.20, 0.056], [-0.30, -0.24, 0.12, 0.034]],
      tall: [[-0.20, 0.54, 0.23, 0.066], [0.24, 0.70, 0.12, 0.034], [0.27, 0.42, 0.08, 0.023]] },
    ai: { bg: ['#170A5C', '#3A1BC4'], c: ['#B9A8FF', '#33F0BE', '#FF8A5F'], glow: 0.30, stars: 0.5,
      wide: [[0.42, -0.02, 0.38, 0.012], [0.60, 0.06, 0.38, 0.012], [0.53, -0.16, 0.38, 0.012]],
      tall: [[-0.06, 0.66, 0.34, 0.010], [0.12, 0.76, 0.34, 0.010], [0.06, 0.55, 0.34, 0.010]] },
    base: { bg: ['#0B0914', '#1B1440'], c: [V, T, C], glow: 0.42, stars: 0.8,
      wide: [[-0.57, 0, 0.42, 0.046], [-0.57, 0, 0.30, 0.046], [-0.57, 0, 0.18, 0.046]],
      tall: [[0, 0.66, 0.36, 0.038], [0, 0.66, 0.26, 0.038], [0, 0.66, 0.16, 0.038]] },
    eclipse: { bg: ['#07050E', '#0B0816'], c: ['#8F7DFF', '#35E0B4', '#FF7347'], glow: 0, stars: 1, ecl: 1,
      wide: [[0, -0.02, 0.38, 0.02], [0, -0.02, 0.38, 0.02], [0, -0.02, 0.38, 0.02]],
      tall: [[0, 0.34, 0.40, 0.02], [0, 0.34, 0.40, 0.02], [0, 0.34, 0.40, 0.02]] }
  };
  Object.keys(SCENES).forEach(function (k) { var s = SCENES[k]; s.bgv = s.bg.map(hex); s.cv = s.c.map(hex); s.ecl = s.ecl || 0; });

  // The page's own sRGB colour, written in Display P3 numbers, so the canvas matches the logo.
  function srgbInP3(c) {
    var l = c.map(function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return [[0.8225, 0.1774, 0], [0.0332, 0.9669, 0], [0.0171, 0.0724, 0.9108]].map(function (m) {
      var v = m[0] * l[0] + m[1] * l[1] + m[2] * l[2];
      return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
    });
  }
  function mix(a, b, t) { return a + (b - a) * t; }
  function mixv(a, b, t) { return a.map(function (v, i) { return mix(v, b[i], t); }); }

  function create(canvas, still) {
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    // Without a graphics chip every frame is slow, so the rings are drawn still and only on scroll.
    var info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) still = true;
    var wide = false;
    try { if (window.matchMedia('(color-gamut: p3)').matches) { gl.drawingBufferColorSpace = 'display-p3'; wide = gl.drawingBufferColorSpace === 'display-p3'; } } catch (e) { /* sRGB */ }
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : (window.console && console.warn(gl.getShaderInfoLog(s)), null);
    }
    var v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!v || !f) return null;
    var prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uRes', 'uT', 'uA', 'uA2', 'uB', 'uB2', 'uR', 'uC', 'uGlow', 'uEcl', 'uStars', 'uEdge', 'uIn'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var state = { a: 'hero', b: 'hero', t: 0, edge: 0, intro: null, mx: 0, my: 0 };
    var cur = { mx: 0, my: 0 };
    var scale = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = 0, h = 0, slow = 0, last = 0, raf = 0, running = false, t0 = performance.now();

    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * scale)); canvas.height = Math.max(1, Math.round(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function layout(s) { return s.placed || (w / h > 0.95 ? s.wide : s.tall); }
    // Wide layouts are written for 16:10; pull the rings in on squarer screens.
    function fit(r) { if (r.fixed) return r; var k = w / h > 0.95 ? Math.min(1, (w / h) / 1.6) : 1; return [r[0] * k, r[1], r[2] * Math.max(0.82, k), r[3] * Math.max(0.82, k)]; }

    function draw(now) {
      var A = SCENES[state.a], B = SCENES[state.b], t = state.t;
      var time = still ? 12 : (now - t0) / 1000 + 12;
      cur.mx += (state.mx - cur.mx) * 0.05; cur.my += (state.my - cur.my) * 0.05;
      // During the hand-over from the intro the rings start exactly on the logo and grow into place.
      var it = state.intro ? state.intro(now) : null, live = it ? it.k : 1;
      var la = layout(A), lb = layout(B), R = [], C3 = [];
      for (var i = 0; i < 3; i += 1) {
        // The rings do not travel in step; each one leaves a little after the one before.
        var ti = Math.min(1, Math.max(0, t * 1.3 - i * 0.15)); ti = ti * ti * (3 - 2 * ti);
        var r = mixv(fit(la[i]), fit(lb[i]), ti);
        if (it) { var L = logo(it.x, it.y, it.r)[i]; r = mixv(L, r, it.k); }
        var fl = still ? 0 : live, depth = 0.010 + i * 0.006;
        R.push(r[0] + cur.mx * depth * 2 * live + fl * 0.006 * Math.sin(time * 0.5 + i * 2.1), r[1] + cur.my * depth * 2 * live + fl * 0.008 * Math.cos(time * 0.42 + i * 1.7), r[2], r[3]);
        var c = mixv(A.cv[i], B.cv[i], Math.min(1, Math.max(0, (ti - 0.35) / 0.3)));
        C3 = C3.concat(it && wide ? mixv(srgbInP3(c), c, it.s) : c);
      }
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uT, time); gl.uniform1f(U.uIn, it ? it.s : 1);
      gl.uniform3fv(U.uA, A.bgv[0]); gl.uniform3fv(U.uA2, A.bgv[1]); gl.uniform3fv(U.uB, B.bgv[0]); gl.uniform3fv(U.uB2, B.bgv[1]);
      gl.uniform4fv(U.uR, R); gl.uniform3fv(U.uC, C3);
      gl.uniform2f(U.uGlow, A.glow, B.glow); gl.uniform1f(U.uEdge, state.edge); gl.uniform1f(U.uEcl, mix(A.ecl, B.ecl, Math.max(0, t * 1.6 - 0.6)));
      gl.uniform2f(U.uStars, A.stars, B.stars);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) {
      raf = 0; if (!running) return;
      // Drop the resolution once if the device cannot keep up.
      if (last && now - last > 34 && now - last < 400) { slow += 1; if (slow === 24 && scale > 0.8) { scale = Math.max(0.75, scale * 0.6); size(); slow = 0; } } else if (slow > 0) slow -= 0.25;
      last = now; draw(now); raf = requestAnimationFrame(loop);
    }
    var api = {
      set: function (a2, b2, t2, edge) { state.a = a2; state.b = b2; state.t = t2; state.edge = edge; if (still) draw(0); },
      mouse: function (x, y) { if (!still) { state.mx = x; state.my = y; } },
      start: function () { if (still) { draw(0); return; } if (!running) { running = true; last = 0; raf = requestAnimationFrame(loop); } },
      stop: function () { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
      resize: function () { size(); draw(performance.now()); },
      // Take over from the intro. from: the logo's centre and ring radius in CSS pixels.
      land: function (from, ms) {
        if (still) { draw(0); return; }
        var m = Math.min(w, h), t1 = 0, x = (from.x - w / 2) / m, y = (h / 2 - from.y) / m, r = from.r / m;
        state.intro = function (now) {
          t1 = t1 || now;
          var t = Math.min(1, (now - t1) / ms), k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          if (t >= 1) state.intro = null;
          return { x: x, y: y, r: r, k: k, s: Math.min(1, Math.max(0, (t - 0.12) / 0.88)) };
        };
        draw(performance.now());
      },
      // Put the eclipse where the page leaves room for it. Centre and radius in CSS pixels.
      eclipse: function (x, y, r) { var m = Math.min(w, h), e = [(x - w / 2) / m, (h / 2 - y) / m, r / m, 0.02]; e.fixed = true; SCENES.eclipse.placed = [e, e, e]; },
      settle: function () { state.intro = null; },
      // Centre, radius and spacing of the hero rings in CSS pixels, for the intro hand-over.
      heroRing: function () { var r = fit(layout(SCENES.hero)[1]), m = Math.min(w, h); return { x: w / 2 + r[0] * m, y: h / 2 - r[1] * m, r: r[2] * m }; }
    };
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); api.stop(); document.documentElement.classList.add('no-gl'); });
    size(); draw(performance.now());
    return api;
  }
  window.SyzygyAlign = { create: create, scenes: Object.keys(SCENES) };
})();
