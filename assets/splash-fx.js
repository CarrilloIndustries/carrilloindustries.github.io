/* Background animations for the two service cards on the splash page.
   Engineering: circuit-board traces with signal pulses running along them.
   Websites: data packets travelling the card's grid lines, lighting up nodes as they pass.
   With prefers-reduced-motion, each card draws one still frame instead. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* Sizes a canvas to its card at the device's pixel ratio and calls build(w, h) again on resize. */
  function setup(canvas, build, draw) {
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, last = 0, state = null;
    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (Math.round(r.width) === w && Math.round(r.height) === h) return;
      w = Math.round(r.width); h = Math.round(r.height);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state = build(w, h);
      if (reduce) draw(ctx, state, w, h, 0);
    }
    function frame(t) {
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      if (state) draw(ctx, state, w, h, dt);
      requestAnimationFrame(frame);
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    if (!reduce) requestAnimationFrame(frame);
  }

  /* ---------- Engineering: PCB traces and signal pulses ---------- */
  function buildTraces(w, h) {
    var step = 22, traces = [];
    var rows = Math.floor(h / step);
    var count = Math.max(6, Math.round(rows * 0.55));
    var used = {};
    for (var i = 0; i < count; i++) {
      var row;
      do { row = 1 + Math.floor(Math.random() * (rows - 1)); } while (used[row] && Object.keys(used).length < rows - 1);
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
      traces.push({
        pts: pts, segs: segs, total: total, vias: vias,
        pos: rand(0, total), speed: rand(70, 150), tail: rand(60, 120)
      });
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
      ctx.strokeStyle = "rgba(191, 230, 218, 0.16)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      tr.pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.stroke();
      tr.vias.forEach(function (p) {
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#2E6E62"; ctx.fill();
        ctx.strokeStyle = "rgba(191, 230, 218, 0.30)"; ctx.lineWidth = 1.5; ctx.stroke();
      });
      tr.pos += tr.speed * dt;
      if (tr.pos - tr.tail > tr.total) tr.pos = 0;
      var n = 14, head = tr.pos;
      for (var i = 0; i < n; i++) {
        var d0 = head - tr.tail * (i / n), d1 = head - tr.tail * ((i + 1) / n);
        if (d0 < 0) break;
        var p0 = pointAt(tr, Math.min(d0, tr.total)), p1 = pointAt(tr, Math.max(d1, 0));
        ctx.strokeStyle = "rgba(225, 255, 245, " + (0.75 * (1 - i / n)).toFixed(3) + ")";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
      if (head >= 0 && head <= tr.total) {
        var hp = pointAt(tr, head);
        ctx.fillStyle = "rgba(235, 255, 248, 0.9)";
        ctx.shadowColor = "rgba(191, 230, 218, 0.9)"; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(hp[0], hp[1], 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
  }

  /* ---------- Websites: packets on the grid ---------- */
  var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  function spawn(w, h, step) {
    var cols = Math.floor(w / step), rows = Math.floor(h / step);
    var edge = Math.floor(Math.random() * 4), gx, gy, dir;
    if (edge === 0) { gx = 0; gy = Math.floor(rand(1, rows)); dir = 0; }
    else if (edge === 1) { gx = cols; gy = Math.floor(rand(1, rows)); dir = 2; }
    else if (edge === 2) { gx = Math.floor(rand(1, cols)); gy = 0; dir = 1; }
    else { gx = Math.floor(rand(1, cols)); gy = rows; dir = 3; }
    return { x: gx * step, y: gy * step, dir: dir, moved: 0, speed: rand(80, 140), trail: [] };
  }

  function buildPackets(w, h) {
    var step = 32, packets = [];
    var count = Math.max(8, Math.round((w * h) / 15000));
    for (var i = 0; i < count; i++) {
      var p = spawn(w, h, step);
      var warm = Math.floor(rand(0, 8));          // start some packets mid-journey
      for (var k = 0; k < warm; k++) { p.x += DIRS[p.dir][0] * step; p.y += DIRS[p.dir][1] * step; }
      packets.push(p);
    }
    return { step: step, packets: packets, rings: [] };
  }

  function drawPackets(ctx, st, w, h, dt) {
    ctx.clearRect(0, 0, w, h);
    var step = st.step;
    st.rings = st.rings.filter(function (r) {
      r.age += dt;
      var f = r.age / 0.9;
      if (f >= 1) return false;
      ctx.strokeStyle = "rgba(255, 116, 71, " + (0.45 * (1 - f)).toFixed(3) + ")";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, 3 + f * 14, 0, Math.PI * 2); ctx.stroke();
      return true;
    });
    st.packets.forEach(function (p, idx) {
      var d = DIRS[p.dir], move = p.speed * dt;
      p.x += d[0] * move; p.y += d[1] * move; p.moved += move;
      p.trail.unshift([p.x, p.y]);
      if (p.trail.length > 22) p.trail.pop();
      if (p.moved >= step) {                       // reached a grid node: snap, maybe turn
        p.x = Math.round(p.x / step) * step; p.y = Math.round(p.y / step) * step; p.moved = 0;
        if (Math.random() < 0.12) st.rings.push({ x: p.x, y: p.y, age: 0 });
        if (Math.random() < 0.3) p.dir = (p.dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
      }
      if (p.x < -step || p.y < -step || p.x > w + step || p.y > h + step) {
        st.packets[idx] = spawn(w, h, step);
        return;
      }
      for (var i = 1; i < p.trail.length; i++) {
        var a = p.trail[i - 1], b = p.trail[i];
        ctx.strokeStyle = "rgba(255, 116, 71, " + (0.6 * (1 - i / p.trail.length)).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.fillStyle = "#FF7447";
      ctx.shadowColor = "rgba(255, 116, 71, 0.9)"; ctx.shadowBlur = 10;
      ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
      ctx.shadowBlur = 0;
    });
  }

  var eng = document.querySelector(".option.eng .fx");
  var web = document.querySelector(".option.web .fx");
  if (eng && eng.getContext) setup(eng, buildTraces, drawTraces);
  if (web && web.getContext) setup(web, buildPackets, drawPackets);
})();
