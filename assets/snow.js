/* Hero "fresh snow": soft drifting snow light + slow falling flakes, WebGL on canvas[data-pool].
   Draws only; never adds or removes DOM nodes. Falls back to whatever sits underneath if WebGL is missing. */
(function () {
  var FRAG = [
    'precision mediump float;',
    'uniform vec2 r; uniform float t;',
    'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);',
    '  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }',
    'float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 5; k++){ v += a*n(p); p = p*2.03 + 1.7; a *= 0.5; } return v; }',
    'float flakes(vec2 uv, float scale, float speed, float size){',
    '  uv *= scale; uv.y += t*speed; uv.x += sin(uv.y*0.35 + t*0.4)*0.35;',
    '  vec2 id = floor(uv), g = fract(uv) - 0.5;',
    '  float rnd = h(id); if (rnd < 0.55) return 0.0;',
    '  vec2 o = vec2(h(id+3.1), h(id+7.7)) - 0.5; o *= 0.6;',
    '  float d = length(g - o);',
    '  return smoothstep(size, size*0.35, d) * (0.6 + 0.4*h(id+1.3)); }',
    'void main(){',
    '  vec2 q = gl_FragCoord.xy / r; vec2 uv = gl_FragCoord.xy / r.y;',
    '  vec2 drift = vec2(t*0.012, -t*0.006);',
    '  float a = fbm(uv*1.6 + drift);',
    '  float b = fbm(uv*3.4 - drift*1.7 + a*0.8);',
    '  float sheen = smoothstep(0.45, 0.85, b);',
    '  vec3 top = vec3(0.965, 0.980, 0.992); vec3 low = vec3(0.835, 0.902, 0.949);',
    '  vec3 col = mix(low, top, smoothstep(0.0, 1.0, q.y*0.9 + a*0.25));',
    '  col = mix(col, vec3(0.78, 0.86, 0.93), (1.0 - sheen) * 0.18 * (1.0 - q.y));',
    '  col += vec3(1.0) * sheen * 0.10;',
    '  vec2 d2 = (q - vec2(0.5, 0.52)) * vec2(1.25, 1.6); float calm = smoothstep(0.15, 0.75, length(d2));',
    '  float f = flakes(uv, 11.0, 0.35, 0.07) * 0.6 + flakes(uv + 4.0, 6.0, 0.55, 0.065) * 0.85 + flakes(uv + 9.0, 3.2, 0.8, 0.05) * 1.0;',
    '  col = mix(col, vec3(1.0), clamp(f, 0.0, 1.0) * mix(0.45, 0.95, calm));',
    '  gl_FragColor = vec4(min(col, 1.0), 1.0); }'
  ].join('\n');
  var VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';
  function start(cv) {
    if (cv.__pool) return; cv.__pool = true;
    var gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG); if (!vs || !fs) return;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');
    var scale = 0.75, visible = true, last = 0, t0 = performance.now(), raf = 0;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() { var w = Math.max(1, Math.round(cv.clientWidth * scale)), hh = Math.max(1, Math.round(cv.clientHeight * scale)); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); } }
    function draw(now) { size(); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000 + 20); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    function loop(now) { raf = 0; if (!visible || document.hidden) return; if (now - last > 33) { last = now; draw(now); } raf = requestAnimationFrame(loop); }
    function kick() { if (!raf && !still) raf = requestAnimationFrame(loop); }
    draw(performance.now());
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', function () { if (still) draw(performance.now()); });
    kick();
  }
  function scan() { var c = document.querySelector('canvas[data-pool]'); if (c && c.clientWidth) start(c); return c && c.__pool; }
  if (!scan()) { var mo = new MutationObserver(function () { if (scan()) mo.disconnect(); }); mo.observe(document.documentElement, { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 15000); }
})();
