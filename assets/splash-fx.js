/* Background animations for the two service cards on the splash page.
   Engineering: green circuit-board traces with signal pulses running along them (canvas 2D).
   Websites: the wavy topographic contour lines from the web design site's hero (WebGL), at the
   hero's own scale, speed and faintness, in its orange, bending toward the pointer.
   With prefers-reduced-motion, each card draws one still frame instead. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ---------- Engineering: PCB traces and signal pulses ---------- */
  var TRACE = "rgba(79, 163, 147, 0.42)", VIA_RING = "rgba(79, 163, 147, 0.65)", CARD = "#16262A";

  function buildTraces(w, h) {
    var step = 22, traces = [];
    var rows = Math.floor(h / step);
    var count = Math.max(6, Math.round(rows * 0.55));
    var used = {};
    for (var i = 0; i < count; i++) {
      var row, tries = 0;
      do { row = 1 + Math.floor(Math.random() * (rows - 1)); } while (used[row] && ++tries < 20);
      used[row] = true;
      var x = -step, y = row * step, pts = [[x, y]];
      while (x < w + step) {
        x += step * Math.floor(rand(2, 7));
        pts.push([x, y]);
        if (x > w) break;
        var dir = pick([-1, 1, 0, 0]);
        var k = Math.floor(rand(1, 3));
        if (dir && y + dir * k * step > step / 2 && y + dir * k * step < h - step / 2) {
          x += k * step; y += dir * k * step;
          pts.push([x, y]);
        }
      }
      var segs = [], total = 0;
      for (var j = 1; j < pts.length; j++) {
        var dx = pts[j][0] - pts[j - 1][0], dy = pts[j][1] - pts[j - 1][1];
        var len = Math.sqrt(dx * dx + dy * dy);
        segs.push({ a: pts[j - 1], b: pts[j], len: len, start: total });
        total += len;
      }
      var vias = [];
      for (var v = 1; v < pts.length - 1; v++) if (Math.random() < 0.35) vias.push(pts[v]);
      traces.push({ pts: pts, segs: segs, total: total, vias: vias,
                    pos: rand(0, total), speed: rand(70, 150), tail: rand(60, 120) });
    }
    return { traces: traces };
  }

  function pointAt(tr, d) {
    for (var i = 0; i < tr.segs.length; i++) {
      var s = tr.segs[i];
      if (d <= s.start + s.len) {
        var f = (d - s.start) / s.len;
        return [s.a[0] + (s.b[0] - s.a[0]) * f, s.a[1] + (s.b[1] - s.a[1]) * f];
      }
    }
    return tr.pts[tr.pts.length - 1];
  }

  function drawTraces(ctx, st, w, h, dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    st.traces.forEach(function (tr) {
      ctx.strokeStyle = TRACE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      tr.pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.stroke();
      tr.vias.forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
        ctx.fillStyle = CARD; ctx.fill();
        ctx.strokeStyle = VIA_RING; ctx.lineWidth = 1.5; ctx.stroke();
      });
      tr.pos += tr.speed * dt;
      if (tr.pos - tr.tail > tr.total) tr.pos = 0;
      var n = 14, head = tr.pos;
      for (var i = 0; i < n; i++) {
        var d0 = head - tr.tail * (i / n), d1 = head - tr.tail * ((i + 1) / n);
        if (d0 < 0) break;
        var p0 = pointAt(tr, Math.min(d0, tr.total)), p1 = pointAt(tr, Math.max(d1, 0));
        ctx.strokeStyle = "rgba(120, 220, 196, " + (0.85 * (1 - i / n)).toFixed(3) + ")";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      if (head >= 0 && head <= tr.total) {
        var hp = pointAt(tr, head);
        ctx.fillStyle = "#B8F2E2";
        ctx.shadowColor = "rgba(79, 163, 147, 0.95)"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
  }

  function engineering(canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var w = 0, h = 0, last = 0, state = null;
    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.round(r.width) === w && Math.round(r.height) === h) return;
      w = Math.round(r.width); h = Math.round(r.height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state = buildTraces(w, h);
      drawTraces(ctx, state, w, h, 0);
    }
    function frame(t) {
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      if (state) drawTraces(ctx, state, w, h, dt);
      requestAnimationFrame(frame);
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    if (!reduce) requestAnimationFrame(frame);
  }

  /* ---------- Websites: topographic contour lines (same shader as the /web/ hero) ---------- */
  function website(canvas, card) {
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl || !gl.getExtension("OES_standard_derivatives")) return;   // the CSS grid stays as it is

    var vs = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
    var fs = [
      "#extension GL_OES_standard_derivatives : enable",
      "precision mediump float;",
      "uniform vec2 uRes; uniform float uTime; uniform vec2 uPtr; uniform float uPtrAmt; uniform float uScale;",
      "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
      "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);",
      "  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }",
      "float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 4; k++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; } return v; }",
      "float iso(float n, float w){ float f = fract(n); return 1.0 - smoothstep(0.0, w, min(f, 1.0 - f)); }",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy / uScale;",
      "  float t = uTime * 0.035;",
      "  float v = fbm(uv * 1.5 + vec2(t, -t * 0.6)) + 0.35 * fbm(uv * 3.1 - vec2(t * 0.7, t));",
      "  vec2 d = (gl_FragCoord.xy - uPtr) / uScale;",
      "  v += uPtrAmt * 0.22 * exp(-dot(d, d) * 14.0);",
      "  float n = v * 10.0;",
      "  float w = fwidth(n);",
      "  float a = 0.45 * iso(n, w * 1.1) + 0.62 * iso(n / 5.0, w * 0.4);",
      "  gl_FragColor = vec4(vec3(1.0, 0.455, 0.278) * a, a);",
      "}"
    ].join("\n");

    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var v = shader(gl.VERTEX_SHADER, vs), f = shader(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return;
    var prog = gl.createProgram();
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ["uRes", "uTime", "uPtr", "uPtrAmt", "uScale"].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });

    var dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(U.uRes, w, h);
      gl.uniform1f(U.uScale, 800 * dpr);   // the /web/ hero is about 800 px tall
    }

    var ptr = { x: -9999, y: -9999, on: false }, amt = 0;
    if (!reduce) {
      card.addEventListener("pointermove", function (e) {
        var r = canvas.getBoundingClientRect();
        ptr.x = (e.clientX - r.left) * dpr;
        ptr.y = (r.bottom - e.clientY) * dpr;
        ptr.on = true;
      });
      card.addEventListener("pointerleave", function () { ptr.on = false; });
    }

    var start = performance.now(), raf = 0, visible = true;
    function draw(now) {
      amt += ((ptr.on ? 1 : 0) - amt) * 0.06;
      gl.uniform1f(U.uTime, reduce ? 40.0 : 40.0 + (now - start) / 1000);
      gl.uniform2f(U.uPtr, ptr.x, ptr.y);
      gl.uniform1f(U.uPtrAmt, amt);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) { draw(now); raf = requestAnimationFrame(loop); }
    function play() { if (!reduce && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    resize();
    draw(performance.now());
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); draw(performance.now()); }).observe(canvas);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) play(); else stop(); }).observe(canvas);
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else play(); });
    canvas.addEventListener("webglcontextlost", stop);
    play();
  }

  var eng = document.querySelector(".option.eng .fx");
  var web = document.querySelector(".option.web .fx");
  if (eng && eng.getContext) engineering(eng);
  if (web && web.getContext) website(web, web.parentNode);
})();
