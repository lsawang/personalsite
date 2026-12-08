/* Hero pool: soft animated caustics drawn with WebGL on canvas[data-pool].
   Draws only; never adds or removes DOM nodes. Falls back to the static pool images if WebGL is missing. */
(function () {
  var FRAG = [
    'precision mediump float;',
    'uniform vec2 r; uniform float t;',
    'float caustic(vec2 uv, float tm){',
    '  vec2 p = mod(uv*6.28318, 6.28318) - 250.0; vec2 i = p; float c = 1.0; float k = 0.005;',
    '  for (int n = 0; n < 4; n++) { float tt = tm * (1.0 - (3.5 / float(n + 1)));',
    '    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));',
    '    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / k), p.y / (cos(i.y + tt) / k))); }',
    '  c /= 4.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 7.0); }',
    'void main(){',
    '  vec2 q = gl_FragCoord.xy / r; vec2 uv = gl_FragCoord.xy / r.y;',
    '  float tm = t * 0.16 + 23.0;',
    '  vec2 w = uv * 1.15 + vec2(sin(uv.y*3.0 + t*0.25), cos(uv.x*2.6 + t*0.21)) * 0.025;',
    '  float c = caustic(w, tm) * 0.75 + caustic(w * 1.9 + 3.1, tm * 1.25) * 0.35;',
    '  vec3 top = vec3(0.850, 0.933, 0.976); vec3 deep = vec3(0.655, 0.820, 0.925);',
    '  vec3 col = mix(deep, top, smoothstep(0.0, 1.0, q.y));',
    '  vec2 d = (q - vec2(0.5, 0.52)) * vec2(1.25, 1.6); float calm = smoothstep(0.18, 0.78, length(d));',
    '  col += vec3(1.0) * c * mix(0.22, 0.62, calm);',
    '  col += vec3(1.0) * 0.05 * smoothstep(0.9, 0.0, distance(q, vec2(0.22, 1.05)));',
    '  gl_FragColor = vec4(min(col, 1.0), 1.0); }'
  ].join('\n');
  var VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

  function start(cv) {
    if (cv.__pool) return; cv.__pool = true;
    var gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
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
    var scale = 0.55, visible = true, last = 0, t0 = performance.now(), raf = 0;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      var w = Math.max(1, Math.round(cv.clientWidth * scale)), h = Math.max(1, Math.round(cv.clientHeight * scale));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw(now) {
      size(); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!cv.style.opacity || cv.style.opacity === '0') cv.style.opacity = '1';
    }
    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last > 33) { last = now; draw(now); }
      raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && !still) raf = requestAnimationFrame(loop); }
    draw(performance.now() + 4000);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) kick(); }).observe(cv);
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', function () { if (still) draw(performance.now()); });
    kick();
  }

  function scan() { var c = document.querySelector('canvas[data-pool]'); if (c && c.clientWidth) start(c); return c && c.__pool; }
  if (!scan()) {
    var mo = new MutationObserver(function () { if (scan()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
  }
})();
