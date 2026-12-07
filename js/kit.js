// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE WORLD KIT
//  Shared building blocks for every level: batching, skies, rooms (built like
//  dollhouses, open on the camera side), furniture, glowing threads, crowds,
//  knots to untie, and the "stage" (one spelling challenge).
//  A world object: scene, ground, heightAt, walkable, blocked, obstacles,
//  spawn, letterSpots, hatSpot, stages[], setStage(s), reset(), objs, tick.
// ============================================================================
window.KIT = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function tw(d, f, e) { return new Promise(function (res) { C.tween(d, f, res, e); }); }
  function wait(s) { return C.wait(s); }

  // ---------------------------------------------------------------- batching (one draw call per batch)
  function Batch(opts) {
    var parts = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), col = new T.Color();
    return {
      add: function (geo, pos, rot, scl, color) {
        var g = geo.index ? geo.toNonIndexed() : geo.clone();
        e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0); q.setFromEuler(e);
        var s = typeof scl === "number" ? V(scl, scl, scl) : scl ? V(scl[0], scl[1], scl[2]) : V(1, 1, 1);
        m4.compose(pos, q, s); g.applyMatrix4(m4);
        if (!g.attributes.normal) g.computeVertexNormals();
        var n = g.attributes.position.count, cols = new Float32Array(n * 3);
        if (typeof color === "function") { var p = g.attributes.position; for (var i = 0; i < n; i++) { col.set(color(p.getX(i), p.getY(i), p.getZ(i))); cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b; } }
        else { col.set(color); for (var j = 0; j < n; j++) { cols[j * 3] = col.r; cols[j * 3 + 1] = col.g; cols[j * 3 + 2] = col.b; } }
        g.setAttribute("color", new T.BufferAttribute(cols, 3));
        if (g.attributes.uv) g.deleteAttribute("uv");
        parts.push(g);
      },
      build: function () {
        if (!parts.length) return new T.Group();
        var total = 0; parts.forEach(function (g) { total += g.attributes.position.count; });
        var pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), cl = new Float32Array(total * 3), o = 0;
        parts.forEach(function (g) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); cl.set(g.attributes.color.array, o); o += g.attributes.position.count * 3; g.dispose(); });
        var bg = new T.BufferGeometry();
        bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3)); bg.setAttribute("color", new T.BufferAttribute(cl, 3));
        var m = new T.Mesh(bg, std("#ffffff", Object.assign({ vc: true }, opts || {}))); m.castShadow = true; m.receiveShadow = true;
        return m;
      },
    };
  }

  // ---------------------------------------------------------------- the world skeleton
  function base(o) {
    var scene = new T.Scene();
    scene.fog = new T.Fog(o.fog, o.fogNear || 40, o.fogFar || 150);
    var sky = C.sky(o.sky); scene.add(sky);
    scene.environment = C.envFrom(o.env[0], o.env[1], o.env[2]);
    var L = C.lights(scene, o.light);
    return { scene: scene, sky: sky, L: L };
  }
  function World(id) {
    var W = { id: id, ticks: [], obstacles: [], objs: {}, vivid: C.Vivid(), look: {} };
    W.tick = function (t, dt) { W.ticks.forEach(function (f) { f(t, dt); }); };
    W.blocked = function (x, z, pad) {
      if (!W.walkable(x, z)) return true;
      for (var i = 0; i < W.obstacles.length; i++) { var o = W.obstacles[i], dx = x - o.x, dz = z - o.z; if (o.w) { if (Math.abs(dx) < o.w / 2 + (pad || 0.4) && Math.abs(dz) < o.d / 2 + (pad || 0.4)) return true; } else if (dx * dx + dz * dz < (o.r + (pad || 0.4)) * (o.r + (pad || 0.4))) return true; }
      return false;
    };
    return W;
  }
  function tickable(W, o) { if (o.userData && o.userData.tick) W.ticks.push(o.userData.tick); return o; }
  function box(W, x, z, w, d) { W.obstacles.push({ x: x, z: z, w: w, d: d }); }
  function round(W, x, z, r) { W.obstacles.push({ x: x, z: z, r: r }); }

  // ---------------------------------------------------------------- outdoor props
  function addTree(B, x, y, z, s, palette, r) {
    var trunkH = 3.2 * s;
    B.add(new T.CylinderGeometry(0.28 * s, 0.5 * s, trunkH, 8), V(x, y + trunkH / 2 - 0.2, z), [0, r() * 6, (r() - 0.5) * 0.1], 1, "#6e4a2c");
    var n = 5 + Math.floor(r() * 3);
    for (var i = 0; i < n; i++) {
      var ang = r() * Math.PI * 2, rad = (i ? 1.2 : 0) * s * (0.6 + r() * 0.6);
      var cy = y + trunkH + (i ? (r() - 0.3) * 1.4 * s : 0.8 * s), sz = (i ? 1.3 + r() * 0.7 : 2.1) * s;
      B.add(new T.IcosahedronGeometry(sz, 1), V(x + Math.cos(ang) * rad, cy, z + Math.sin(ang) * rad), [r(), r(), r()], [1, 0.82, 1], palette[Math.floor(r() * palette.length)]);
    }
  }
  function addBare(B, x, y, z, s, r, snow) {   // a leaf-bare winter tree
    B.add(new T.CylinderGeometry(0.2 * s, 0.4 * s, 4 * s, 7), V(x, y + 2 * s, z), null, 1, "#5a4636");
    for (var i = 0; i < 6; i++) {
      var a = r() * 6.28, h = (1.8 + r() * 2) * s, len = (1.2 + r()) * s;
      B.add(new T.CylinderGeometry(0.04 * s, 0.11 * s, len, 5), V(x + Math.cos(a) * len * 0.35, y + h + len * 0.3, z + Math.sin(a) * len * 0.35), [Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8], 1, snow && i % 2 ? "#e8eef6" : "#5a4636");
    }
  }
  function addPine(B, x, y, z, s, snow, r) {
    B.add(new T.CylinderGeometry(0.16 * s, 0.26 * s, 1.4 * s, 7), V(x, y + 0.6 * s, z), null, 1, "#5a3d27");
    for (var i = 0; i < 4; i++) {
      var w = (1.7 - i * 0.36) * s, h = 1.7 * s, yy = y + (1.3 + i * 1.05) * s;
      B.add(new T.ConeGeometry(w, h, 9), V(x, yy, z), [0, r() * 3, 0], 1, function (px, py) { return snow && py > yy + h * 0.05 ? "#f4f9ff" : i % 2 ? "#2f6b4f" : "#275c45"; });
    }
  }
  function addRock(B, x, y, z, s, color, r) { B.add(new T.DodecahedronGeometry(s, 0), V(x, y + s * 0.3, z), [r() * 3, r() * 3, r() * 3], [1 + r() * 0.5, 0.6 + r() * 0.4, 1 + r() * 0.3], color); }
  function addPalm(B, x, y, z, s, r) {
    var lean = (r() - 0.5) * 0.4;
    for (var i = 0; i < 6; i++) B.add(new T.CylinderGeometry(0.2 * s, 0.24 * s, 1.0 * s, 8), V(x + lean * i * 0.6 * s, y + 0.5 * s + i * 0.95 * s, z), [0, 0, -lean], 1, i % 2 ? "#8a6a42" : "#7a5a36");
    var tx = x + lean * 6 * 0.6 * s, ty = y + 6 * s;
    for (var k = 0; k < 7; k++) { var a = k / 7 * Math.PI * 2; B.add(new T.ConeGeometry(0.35 * s, 2.6 * s, 4), V(tx + Math.cos(a) * 1.1 * s, ty - 0.3 * s, z + Math.sin(a) * 1.1 * s), [Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9], [1, 1, 0.25], k % 2 ? "#3f9a4a" : "#4fae52"); }
  }
  function addCactus(B, x, z, s) {
    B.add(new T.CylinderGeometry(0.28 * s, 0.32 * s, 3 * s, 10), V(x, 1.5 * s, z), null, 1, "#4a8a4a");
    B.add(new T.CylinderGeometry(0.18 * s, 0.2 * s, 1.2 * s, 8), V(x + 0.55 * s, 1.7 * s, z), null, 1, "#4a8a4a");
    B.add(new T.CylinderGeometry(0.18 * s, 0.18 * s, 0.5 * s, 8), V(x + 0.35 * s, 1.15 * s, z), [0, 0, Math.PI / 2], 1, "#4a8a4a");
  }
  function lamp(scene, x, z, color, h) {
    h = h || 3.2;
    scene.add(mesh(new T.CylinderGeometry(0.07, 0.1, h, 8), std("#2a2a30", { m: 0.6, r: 0.4 }), x, h / 2, z));
    scene.add(mesh(new T.BoxGeometry(0.4, 0.5, 0.4), std("#ffe0a0", { e: "#ffb050", ei: 1.4 }), x, h + 0.15, z));
    var g = C.glowSprite(color || "#ffc070", 3, 0.75); g.position.set(x, h + 0.15, z); scene.add(g);
  }

  // ---------------------------------------------------------------- rooms (dollhouse style)
  // A floor with walls on the back, left and right (the camera side stays open).
  function room(B, W, o) {
    var x = o.x, z = o.z, w = o.w, d = o.d, h = o.h || 3.4, th = 0.3;
    var tile = o.tile || 1.2, f1 = o.floor || "#b89a74", f2 = o.floor2 || f1;
    if (!o.noFloor) for (var i = 0; i < Math.ceil(w / tile); i++) for (var j = 0; j < Math.ceil(d / tile); j++) {
      var tw2 = Math.min(tile, w - i * tile), td = Math.min(tile, d - j * tile);
      B.add(new T.BoxGeometry(tw2 - 0.02, 0.1, td - 0.02), V(x - w / 2 + i * tile + tw2 / 2, -0.05, z - d / 2 + j * tile + td / 2), null, 1, (i + j) % 2 ? f1 : f2);
    }
    var wall = o.wall || "#e8dcc4", trim = o.trim || "#8a6a4a";
    if (o.back !== false) { B.add(new T.BoxGeometry(w, h, th), V(x, h / 2, z - d / 2), null, 1, wall); B.add(new T.BoxGeometry(w, 0.25, th + 0.05), V(x, 0.12, z - d / 2 + 0.02), null, 1, trim); }
    // a side wall, with an optional doorway: door = [z centre, width]
    var sh = h * (o.sideH || 1);
    function side(sx, door) {
      if (!door) { B.add(new T.BoxGeometry(th, sh, d), V(sx, sh / 2, z), null, 1, wall); if (W) box(W, sx, z, 0.6, d); return; }
      var z0 = z - d / 2, z1 = z + d / 2, a = door[0] - door[1] / 2, b = door[0] + door[1] / 2, dh = Math.min(sh, 2.8);
      [[z0, a], [b, z1]].forEach(function (seg) { var L = seg[1] - seg[0]; if (L <= 0.01) return; B.add(new T.BoxGeometry(th, sh, L), V(sx, sh / 2, (seg[0] + seg[1]) / 2), null, 1, wall); if (W) box(W, sx, (seg[0] + seg[1]) / 2, 0.6, L); });
      if (sh > dh) B.add(new T.BoxGeometry(th, sh - dh, door[1]), V(sx, dh + (sh - dh) / 2, door[0]), null, 1, wall);   // over the doorway
      B.add(new T.BoxGeometry(th + 0.12, 0.18, door[1] + 0.3), V(sx, dh, door[0]), null, 1, trim);
    }
    if (o.left !== false) side(x - w / 2, o.doorL);
    if (o.right !== false) side(x + w / 2, o.doorR);
    if (o.front) { B.add(new T.BoxGeometry(w, 0.6, th), V(x, 0.3, z + d / 2), null, 1, wall); }
    if (W && o.back !== false) box(W, x, z - d / 2, w, 0.6);
  }
  // furniture
  function table(B, W, x, z, w, d, h, color, rot) {
    h = h || 0.8; color = color || "#7a5434"; rot = rot || 0;
    var c = Math.cos(rot), s = Math.sin(rot);
    B.add(new T.BoxGeometry(w, 0.08, d), V(x, h, z), [0, rot, 0], 1, color);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { var lx = p[0] * (w / 2 - 0.1), lz = p[1] * (d / 2 - 0.1); B.add(new T.BoxGeometry(0.08, h, 0.08), V(x + lx * c + lz * s, h / 2, z - lx * s + lz * c), null, 1, color); });
    if (W) { if (Math.abs(s) > 0.7) box(W, x, z, d, w); else box(W, x, z, w, d); }
  }
  function chair(B, x, z, rot, color) {
    color = color || "#6a4a2e"; var c = Math.cos(rot), s = Math.sin(rot);
    B.add(new T.BoxGeometry(0.42, 0.06, 0.42), V(x, 0.45, z), [0, rot, 0], 1, color);
    B.add(new T.BoxGeometry(0.42, 0.5, 0.05), V(x - s * 0.19, 0.72, z - c * 0.19), [0, rot, 0], 1, color);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { var lx = p[0] * 0.18, lz = p[1] * 0.18; B.add(new T.BoxGeometry(0.05, 0.45, 0.05), V(x + lx * c + lz * s, 0.22, z - lx * s + lz * c), null, 1, color); });
  }
  var BOOKC = ["#c83a3a", "#3a6ac8", "#3a9a5a", "#e0b040", "#8a4ab0", "#e07a3a", "#2a8a9a", "#f0e0c0", "#5a3a2a"];
  function shelf(B, W, x, z, w, h, rot, r) {
    rot = rot || 0; var c = Math.cos(rot), s = Math.sin(rot);
    function P(lx, ly, lz) { return V(x + lx * c + lz * s, ly, z - lx * s + lz * c); }
    B.add(new T.BoxGeometry(w, h, 0.5), P(0, h / 2, -0.05), [0, rot, 0], 1, "#6a4428");
    for (var row = 0; row < Math.floor(h / 0.55); row++) {
      var y = 0.12 + row * 0.55, bx = -w / 2 + 0.12;
      while (bx < w / 2 - 0.15) { var bw = 0.07 + r() * 0.06, bh = 0.3 + r() * 0.15; B.add(new T.BoxGeometry(bw, bh, 0.34), P(bx + bw / 2, y + bh / 2, 0.15), [0, rot, 0], 1, BOOKC[Math.floor(r() * BOOKC.length)]); bx += bw + 0.01; }
    }
    if (W) { if (Math.abs(s) > 0.7) box(W, x, z, 0.7, w); else box(W, x, z, w, 0.7); }
  }
  function rug(B, x, z, w, d, c1, c2) { B.add(new T.BoxGeometry(w, 0.02, d), V(x, 0.02, z), null, 1, c1); B.add(new T.BoxGeometry(w - 0.4, 0.025, d - 0.4), V(x, 0.025, z), null, 1, c2 || c1); }
  // a framed sign or poster with text on it
  function sign(text, o) {
    o = o || {};
    var tex = C.textTex(text, { w: o.tw || 512, h: o.th || 256, size: o.size || 80, color: o.color || "#2a1a10", bg: o.bg || "#f8f0dc", font: o.font });
    var m = new T.Mesh(new T.PlaneGeometry(o.w || 2, (o.w || 2) * (o.th || 256) / (o.tw || 512)), new T.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
    return m;
  }
  function window2(scene, x, y, z, w, h, rotY, color) {   // a glowing window pane
    var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: color || "#bfe0ff" }));
    m.position.set(x, y, z); m.rotation.y = rotY || 0; scene.add(m);
    var fr = new T.Mesh(new T.PlaneGeometry(w + 0.2, h + 0.2), std("#f4f0e8")); fr.position.set(x, y, z - 0.01 * Math.cos(rotY || 0)); fr.rotation.y = rotY || 0; scene.add(fr);
    return m;
  }

  // ---------------------------------------------------------------- labels that float above things
  function label(text, color, w) {
    var t = C.textTex(text, { w: 1024, h: 180, size: 84, color: color || "#fff4c8", glow: "rgba(0,0,0,0.95)" });
    var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
    var sc = w || 6; s.scale.set(sc, sc * 180 / 1024, 1); s.renderOrder = 20; return s;
  }
  function flashLabel(scene, text, at, color, w) {
    var s = label(text, color, w); s.position.copy(at); scene.add(s); s.material.opacity = 0;
    C.tween(3.4, function (k) { s.material.opacity = k < 0.12 ? k / 0.12 : k > 0.75 ? (1 - k) / 0.25 : 1; s.position.y = at.y + k * 0.7; },
      function () { scene.remove(s); s.material.map.dispose(); s.material.dispose(); });
  }

  // ---------------------------------------------------------------- crowds (instanced little people)
  // A crowd of simple shoppers / audience members, each an instance. Positions settable.
  function crowd(scene, n, palette) {
    var bodyG = C.capsule(0.22, 0.6, 10); bodyG.translate(0, 0.65, 0);
    var headG = new T.SphereGeometry(0.2, 12, 10); headG.translate(0, 1.36, 0);
    var bodies = new T.InstancedMesh(bodyG, new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), n);
    var heads = new T.InstancedMesh(headG, new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }), n);
    var col = new T.Color(), SK = ["#f6cfae", "#e0b08a", "#a8704a", "#7a4a30", "#f2dcc8", "#c8946a"];
    var P = [];
    for (var i = 0; i < n; i++) {
      col.set(palette[i % palette.length]); bodies.setColorAt(i, col);
      col.set(SK[(i * 7) % SK.length]); heads.setColorAt(i, col);
      P.push({ x: 0, y: 0, z: 0, ry: 0, s: 0.85 + ((i * 13) % 10) / 30, ph: i * 0.7, bob: 0, vis: 1 });
    }
    bodies.castShadow = true; heads.castShadow = true; bodies.frustumCulled = false; heads.frustumCulled = false;
    scene.add(bodies); scene.add(heads);
    var dm = new T.Object3D();
    function update(t) {
      for (var i = 0; i < n; i++) {
        var p = P[i], b = p.bob ? Math.abs(Math.sin(t * 6 + p.ph)) * p.bob : 0;
        dm.position.set(p.x, p.y + b, p.z); dm.rotation.set(0, p.ry, 0); dm.scale.setScalar(p.vis ? p.s : 0.0001); dm.updateMatrix();
        bodies.setMatrixAt(i, dm.matrix); heads.setMatrixAt(i, dm.matrix);
      }
      bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
    }
    return { P: P, update: update, bodies: bodies, heads: heads, n: n };
  }

  // ---------------------------------------------------------------- knots to untie (last in, first out)
  // Each loop has a little math problem on it; its answer is the order it was
  // tied in. The loop tied LAST (the biggest answer) has to be untied first.
  function mathFor(v, level) {
    var r = Math.random(), a, b;
    if (level >= 3 && r < 0.3 && v > 3) { for (var k = 2; k <= v; k++) if (v % k === 0 && k < v && k > 1) { return k + " × " + (v / k); } }
    if (level >= 3 && r < 0.45 && v * 2 <= 20) return (v * 2) + " ÷ 2";
    if (level >= 2 && r < 0.6 && v <= 9) { b = 1 + Math.floor(Math.random() * 5); return (v + b) + " − " + b; }
    if (v === 1) return "1";
    a = 1 + Math.floor(Math.random() * (v - 1)); return a + " + " + (v - a);
  }
  function makeKnot(scene, center, o) {
    o = o || {};
    var n = 10, loops = [], g = new T.Group(); g.position.copy(center); scene.add(g);
    var COLS = ["#ffd36b", "#9ad8ff", "#ff9ad0", "#a8ff9a", "#ffb060", "#c8a8ff", "#ffffff", "#7affd8", "#ff7a7a", "#e0e0ff"];
    var order = []; for (var i = 1; i <= n; i++) order.push(i);
    for (i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    var R = o.r || 1.6;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, lg = new T.Group();
      var px = Math.cos(a) * R * 0.75, py = Math.sin(a) * R * 0.75;
      lg.position.set(px, py, (i % 2 ? 0.2 : -0.2));
      lg.rotation.set(Math.sin(a * 2) * 0.6, Math.cos(a * 3) * 0.6, a);
      var torus = mesh(new T.TorusGeometry(R * 0.5, 0.11, 10, 40), std(COLS[i], { e: COLS[i], ei: 0.3, r: 0.4 })); torus.castShadow = false; lg.add(torus);
      var hit = new T.Mesh(new T.SphereGeometry(R * 0.42, 10, 8), new T.MeshBasicMaterial({ visible: false })); lg.add(hit);
      g.add(lg);
      var tag = label("", "#fff4c8", 1.6);
      loops.push({ g: lg, torus: torus, hit: hit, value: order[i], text: "", tag: tag, done: false, home: lg.position.clone(), col: COLS[i] });
    }
    // the tags sit in a ring just outside the knot, always readable
    loops.forEach(function (L, i) {
      var a = i / n * Math.PI * 2; L.tag.position.set(Math.cos(a) * R * 1.75, Math.sin(a) * R * 1.45, 1.2); L.tag.scale.set(1.9, 1.9 * 180 / 512, 1); g.add(L.tag);
      L.link = C.thread([L.tag.position.clone(), L.g.position.clone()], L.col, { r: 0.015, op: 0.5 }); g.add(L.link);
    });
    var glow = C.glowSprite("#fff0c0", R * 3, 0.15); g.add(glow);
    var K = {
      g: g, loops: loops, glow: glow,
      label: function (level) {
        loops.forEach(function (L) {
          L.text = mathFor(L.value, level || 1);
          var t = C.textTex(L.text, { w: 512, h: 180, size: 120, color: "#fff4c8", bg: "rgba(30,14,60,0.82)" });
          L.tag.material.map = t; L.tag.material.needsUpdate = true;
        });
      },
      remaining: function () { return loops.filter(function (L) { return !L.done; }); },
      next: function () { var r = K.remaining(), best = null; r.forEach(function (L) { if (!best || L.value > best.value) best = L; }); return best; },
      highlight: function (L, on) { L.torus.material.emissiveIntensity = on ? 1.2 : 0.3; L.g.scale.setScalar(on ? 1.15 : 1); },
      tighten: function (L) { AUDIO.sfx("tighten"); var s0 = 1; return tw(0.5, function (k) { L.g.scale.setScalar(s0 - Math.sin(k * Math.PI) * 0.25); L.g.rotation.z += 0.02; }); },
      untie: function (L) {
        L.done = true; AUDIO.sfx("untie"); L.tag.visible = false; L.link.visible = false;
        var from = L.g.position.clone(), to = from.clone().multiplyScalar(3.2).add(V(0, 2.5, 1.5));
        C.burst(scene, L.g.getWorldPosition(V()), { color: L.col, n: 50, speed: 6 });
        return tw(0.9, function (k) { L.g.position.lerpVectors(from, to, k); L.g.scale.setScalar(1 + k * 1.2); L.torus.material.opacity = 1 - k; L.torus.material.transparent = true; L.g.rotation.x += 0.05; }).then(function () { L.g.visible = false; glow.material.opacity = 0.15 * K.remaining().length / 10; });
      },
      reset: function () { loops.forEach(function (L) { L.done = false; L.g.visible = true; L.tag.visible = true; L.link.visible = true; L.g.position.copy(L.home); L.g.scale.setScalar(1); L.torus.material.opacity = 1; L.torus.material.transparent = false; K.highlight(L, false); }); glow.material.opacity = 0.15; },
      finish: function () { loops.forEach(function (L) { L.done = true; L.g.visible = false; L.tag.visible = false; L.link.visible = false; }); glow.material.opacity = 0; },
    };
    W_KNOT_TICK.push(function (t) { if (!g.visible) return; loops.forEach(function (L, i) { if (!L.done) L.torus.rotation.z = t * (0.3 + i * 0.03); }); });
    return K;
  }
  var W_KNOT_TICK = [];
  function tickKnots(t) { W_KNOT_TICK.forEach(function (f) { f(t); }); }
  // a knot challenge: before each word, tap the loop tied last
  function knotChoose(K, level, extraSay) {
    return function (i) {
      if (i === 0) K.label(level);
      var want = K.next();
      function ask(first) {
        var rem = K.remaining();
        return GAME.pick(rem.map(function (L) { return L.hit; }).concat(rem.map(function (L) { return L.tag; })), first ? "Tap the loop that was tied LAST: the biggest answer!" : "Not that one! Look for the biggest answer.", rem.indexOf(want)).then(function (k) {
          var L = rem[k % rem.length];
          if (L === want) { K.highlight(L, true); AUDIO.sfx("choice"); return L; }
          return K.tighten(L).then(function () { return ask(false); });
        });
      }
      return ask(true);
    };
  }

  // ---------------------------------------------------------------- one spelling challenge
  function stage(W, o) {
    var at = V(o.at[0], 0, o.at[1]); at.y = W.heightAt(at.x, at.z);
    var face = V(o.face[0], o.face[1], o.face[2]), cam;
    if (o.cam) cam = { pos: V(o.cam[0], o.cam[1], o.cam[2]), look: V(o.cam[3], o.cam[4], o.cam[5]) };
    else {
      var d = V(face.x - at.x, 0, face.z - at.z), dist = d.length(); d.normalize();
      var side = V(d.z, 0, -d.x);
      cam = { pos: at.clone().addScaledVector(d, -(o.back || 6.2) - 1.6).addScaledVector(side, o.side == null ? 1.8 : o.side).add(V(0, (o.up || 3.4) + 2.4, 0)),
              look: at.clone().addScaledVector(d, dist * 0.75).add(V(0, face.y * 0.5, 0)) };
    }
    W.obstacles = W.obstacles.filter(function (ob) { return ob.w || Math.hypot(ob.x - at.x, ob.z - at.z) > 2.2; });
    return {
      spot: { x: at.x, z: at.z }, reset: o.reset, done: o.done,
      enc: {
        islaAt: { x: at.x, z: at.z }, face: face, cam: cam, target: o.target, assister: o.assister, choose: o.choose, islaY: o.islaY, teamAt: o.teamAt,
        begin: o.begin || function () { return wait(0.3); },
        hit: o.hit,
        miss: o.miss || function () { AUDIO.sfx("fizzle"); return wait(0.6); },
        win: o.win || function () { return wait(0.3); },
      },
    };
  }
  // A challenge that brings one thing to life per word: o.items are objects (any count; words
  // wrap around). o.on(item, k) animates it in (k 0..1), o.off(item) puts it back.
  // Defaults: pop in from tiny, with a burst of sparks.
  function reveal(W, o) {
    var items = o.items, n = items.length;
    var on = o.on || function (it, k) { it.visible = true; it.scale.copy(it.userData.s0 || V(1, 1, 1)).multiplyScalar(Math.max(0.001, C.easeOut(k) * (1 + Math.sin(k * Math.PI) * 0.25))); };
    var off = o.off || function (it) { it.visible = false; };
    items.forEach(function (it) { it.userData.s0 = it.scale.clone(); });
    function at(it) { var p = V(); it.getWorldPosition(p); return p; }
    var lit = {};
    return stage(W, {
      at: o.at, face: o.face, cam: o.cam, back: o.back, side: o.side, up: o.up, islaY: o.islaY, teamAt: o.teamAt, assister: o.assister, begin: o.begin, win: o.win, choose: o.choose,
      target: o.target || function (i) { return at(items[i % n]).add(V(0, o.lift == null ? 0.5 : o.lift, 0)); },
      hit: function (i) {
        var k0 = (i - 1) % n, it = items[k0]; lit[k0] = true;
        if (o.sfx !== false) AUDIO.sfx(o.sfx || "place", i);
        if (o.onHit) o.onHit(i, it);
        return tw(o.dur || 0.6, function (k) { on(it, k, i); }).then(function () { if (o.burst !== false) C.burst(W.scene, at(it).add(V(0, o.lift == null ? 0.5 : o.lift, 0)), { color: o.color || "#ffe68a", n: 36, speed: 3.5 }); });
      },
      reset: function () { lit = {}; items.forEach(function (it) { off(it); }); if (o.reset) o.reset(); },
      done: function () { items.forEach(function (it) { on(it, 1, n); }); if (o.done) o.done(); },
    });
  }

  // A whack-a-thing challenge: items are objects; before each word, one of them glows and Isla
  // taps it. o.label / o.again are the prompts. Returns {choose, current, free, reset, finish}.
  function whack(W, items, o) {
    o = o || {};
    var S = { current: null, items: items.map(function (it) {
      var hit = new T.Mesh(new T.SphereGeometry(o.r || 0.9, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.position.y = o.hy || 0;
      it.add(hit); var gl = C.glowSprite(o.color || "#ffe68a", o.gs || 2.6, 0); gl.position.y = o.hy || 0; it.add(gl);
      return { it: it, hit: hit, gl: gl, done: false, lit: false };
    }) };
    S.free = function () { return S.items.filter(function (q) { return !q.done && q.it.visible; }); };
    S.choose = function () {
      var fr = S.free(); if (!fr.length) return Promise.resolve();
      var want = fr[Math.floor(Math.random() * fr.length)]; S.current = want;
      S.items.forEach(function (q) { q.lit = false; q.gl.material.opacity = 0; }); want.lit = true;
      function ask(first) {
        var f2 = S.free();
        return GAME.pick(f2.map(function (q) { return q.hit; }), first ? (o.label || "Tap the GLOWING one!") : (o.again || "Not that one! Find the glowing one!"), f2.indexOf(want)).then(function (k) {
          var q = f2[k];
          if (q === want) { AUDIO.sfx("choice"); want.done = true; want.lit = false; want.gl.material.opacity = 0; return; }
          AUDIO.sfx("fizzle"); var y0 = q.it.position.y;
          return tw(0.35, function (kk) { q.it.position.y = y0 + Math.sin(kk * Math.PI) * 0.5; }).then(function () { q.it.position.y = y0; return ask(false); });
        });
      }
      return ask(true);
    };
    S.reset = function () { S.current = null; S.items.forEach(function (q) { q.done = false; q.lit = false; q.gl.material.opacity = 0; q.it.visible = true; }); };
    S.finish = function () { S.current = null; S.items.forEach(function (q) { q.done = true; q.lit = false; q.gl.material.opacity = 0; }); };
    W.ticks.push(function (t) { S.items.forEach(function (q) { if (q.lit) q.gl.material.opacity = 0.55 + Math.sin(t * 7) * 0.35; }); });
    return S;
  }
  // a family car (or, with o.convertible, the Admiral's shiny black convertible)
  function car(o) {
    o = o || {}; var g = new T.Group(), body = std(o.color || "#3a6ac8", { m: 0.55, r: 0.25 }), dark = std("#1a1a20", { r: 0.6 }), glass = std("#a8c8e8", { m: 0.6, r: 0.08, op: 0.6 });
    g.add(mesh(new T.BoxGeometry(1.9, 0.6, 4.2), body, 0, 0.62, 0));
    if (!o.convertible) { g.add(mesh(new T.BoxGeometry(1.7, 0.6, 2.4), body, 0, 1.2, -0.3)); var ws = mesh(new T.BoxGeometry(1.72, 0.5, 2.3), glass, 0, 1.22, -0.3); g.add(ws); }
    else { var wsc = mesh(new T.BoxGeometry(1.6, 0.4, 0.06), glass, 0, 1.12, 0.55); wsc.rotation.x = -0.4; g.add(wsc); g.add(mesh(new T.BoxGeometry(1.5, 0.3, 1.4), std("#6a2a1a", { r: 0.5 }), 0, 0.95, -0.5)); }
    [[-0.95, 1.35], [0.95, 1.35], [-0.95, -1.35], [0.95, -1.35]].forEach(function (w) { var wh = mesh(new T.CylinderGeometry(0.36, 0.36, 0.28, 18), dark, w[0], 0.36, w[1]); wh.rotation.z = Math.PI / 2; g.add(wh); (function (o) { o.rotation.z = Math.PI / 2; g.add(o); })(mesh(new T.CylinderGeometry(0.18, 0.18, 0.3, 12), std("#c8ccd4", { m: 0.9, r: 0.2 }), w[0], 0.36, w[1])); });
    [-0.6, 0.6].forEach(function (x) { g.add(mesh(new T.BoxGeometry(0.35, 0.18, 0.05), std("#fff8d8", { e: "#fff0b0", ei: 1.2 }), x, 0.72, 2.11)); g.add(mesh(new T.BoxGeometry(0.35, 0.14, 0.05), std("#ff3a3a", { e: "#ff2020", ei: 1 }), x, 0.72, -2.11)); });
    if (o.rack) g.add(mesh(new T.BoxGeometry(1.5, 0.06, 1.8), std("#2a2a30", { m: 0.6 }), 0, 1.54, -0.3));
    var beams = new T.Group(); [-0.6, 0.6].forEach(function (x) { var b = C.glowSprite("#fff4d0", 1.6, 0.8); b.position.set(x, 0.72, 2.3); beams.add(b); }); g.add(beams); g.userData.beams = beams;
    return g;
  }
  // a canvas texture painted by fn(g, w, h)
  function paint(w, h, fn) { return C.canvasTex(w, h, function (g) { fn(g, w, h); }); }
  // a flat picture: a plane with a painted texture
  function picture(w, h, tw2, th2, fn, o) {
    o = o || {}; var tex = paint(tw2, th2, fn);
    var m = new T.Mesh(new T.PlaneGeometry(w, h), o.basic ? new T.MeshBasicMaterial({ map: tex, transparent: !!o.transparent, side: o.double ? T.DoubleSide : T.FrontSide }) : new T.MeshStandardMaterial({ map: tex, roughness: 0.75, transparent: !!o.transparent, emissive: o.glow ? "#ffffff" : "#000000", emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow || 0 }));
    return m;
  }
  var _earth = null;
  function earthTex() {
    if (_earth) return _earth;
    return (_earth = paint(1024, 512, function (g, w, h) {
    g.fillStyle = "#1a4aa8"; g.fillRect(0, 0, w, h);
    var LAND = [[[-160, 70], [-60, 72], [-55, 50], [-80, 25], [-100, 15], [-118, 30], [-125, 48], [-165, 60]], [[-80, 12], [-35, -5], [-40, -25], [-70, -55], [-75, -20]], [[-10, 36], [30, 36], [40, 15], [50, 10], [35, -30], [20, -35], [10, -5], [-17, 15]], [[-10, 40], [40, 45], [60, 70], [140, 70], [170, 60], [140, 40], [120, 20], [100, 10], [80, 25], [60, 25], [45, 40], [25, 45], [-10, 55]], [[115, -15], [150, -12], [153, -30], [140, -38], [115, -33]], [[-50, 62], [-25, 72], [-40, 82], [-60, 78]]];
    g.fillStyle = "#3a8a4a"; LAND.forEach(function (poly) { g.beginPath(); poly.forEach(function (p, k) { var x = (p[0] + 180) / 360 * w, y = (90 - p[1]) / 180 * h; if (k) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); });
    g.fillStyle = "#c8a86a"; [[25, 22, 40, 14], [-115, 35, 10, 6], [135, -25, 12, 6], [70, 40, 18, 6]].forEach(function (d) { g.beginPath(); g.ellipse((d[0] + 180) / 360 * w, (90 - d[1]) / 180 * h, d[2], d[3], 0, 0, 6.28); g.fill(); });
    g.fillStyle = "#f4f8ff"; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 30, w, 30);
    g.globalAlpha = 0.6; for (var c = 0; c < 140; c++) { g.beginPath(); g.ellipse(Math.random() * w, 40 + Math.random() * (h - 80), 20 + Math.random() * 50, 4 + Math.random() * 8, Math.random() * 0.4 - 0.2, 0, 6.28); g.fill(); }
    }));
  }
  function worldPos(o) { var p = V(); o.getWorldPosition(p); return p; }

  // ---------------------------------------------------------------- time of day
  // Change the sky and the lights (and what the colour-drain remembers about them).
  function retime(W, o) {
    var sky = W.B0.sky, u = sky.material.uniforms, sc = sky.userData.skyC;
    ["top", "mid", "bot"].forEach(function (k, i) { if (o[k]) { if (sc) sc[i].set(o[k]); u[k].value.set(o[k]); } });
    if (o.stars != null) u.stars.value = o.stars;
    if (o.aurora != null) u.aur.value = o.aurora;
    u.sunSize.value = o.sunSize != null ? o.sunSize : u.sunSize.value;
    function L(light, I, c) { if (I != null) { light.userData.vivI = I; light.intensity = I; } if (c) { if (light.userData.vivC) light.userData.vivC.set(c); light.color.set(c); } }
    L(W.B0.L.hemi, o.hemi, o.hemiC); L(W.B0.L.sun, o.sunI, o.sunC);
    if (o.fog) { W.scene.fog.color.set(o.fog); if (W.scene.userData.fogC) W.scene.userData.fogC.set(o.fog); }
    if (o.lamps != null && W.lamps) W.lamps.forEach(function (l) { L(l, o.lamps); });
    W.vivid.set(W.vivOverride != null ? W.vivOverride : 1);
  }

  // ---------------------------------------------------------------- the registry
  var BUILDERS = {}, cache = {};
  function register(id, fn) { BUILDERS[id] = fn; }
  function get(id) {
    if (!cache[id]) {
      var W = cache[id] = BUILDERS[id]();
      W.ticks.push(function (t) { C.tickWind(t); tickKnots(t); });
      polish(W, id);
    }
    return cache[id];
  }
  function has(id) { return !!cache[id]; }
  // ---------------------------------------------------------------- the graphics pass, run once on every world
  // Surface detail on big surfaces, painted clouds in daytime skies.
  var GFX = {
    yard: { clouds: 0.5, motes: { color: "#ffe0b0", n: 80, op: 0.4 } }, gold: { clouds: 0, motes: { color: "#c8d8ff", n: 60, op: 0.35 } }, train: { clouds: 0, tile: 3, groundAmp: [0.05, 0.03] }, ship: { clouds: 0, tile: 2, groundAmp: [0.05, 0.03] },
    erid: { clouds: 0, groundAmp: [0.25, 0.15], motes: { color: "#ffb070", n: 120, op: 0.5, pulse: true } }, caves: { clouds: 0, groundAmp: [0.3, 0.18], motes: { color: "#c8b8ff", n: 160, op: 0.6, pulse: true } }, sea: { clouds: 0, motes: { color: "#7af0d0", n: 140, op: 0.55, pulse: true } },
    home: { clouds: 0.6, motes: {} }, jpl: { clouds: 0.8, motes: { color: "#cfe0ff", n: 60, op: 0.3 } }, lab: { clouds: 0, tile: 3, groundAmp: [0.06, 0.04] }, wetlands: { clouds: 0.9, motes: { color: "#c8ffd8", n: 120, pulse: true } },
    moon: { clouds: 0, groundAmp: [0.25, 0.15] }, cosmo: { clouds: 0.5, motes: { color: "#ffffff", n: 220, op: 0.7, size: 0.16 } }, control: { clouds: 0, tile: 3, groundAmp: [0.05, 0.03] }, space: { clouds: 0 }, school: { clouds: 0.55 }, hogwarts: { clouds: 0.6, motes: {}, cobble: 1.25 }, ravenskill: { clouds: 0.6, motes: {}, cobble: 1.5 },
    forest: { clouds: 0.5, motes: { color: "#ffe6a0", n: 180 } }, starlab: { clouds: 0, tile: 3, groundAmp: [0.08, 0.05] }, mariland: { clouds: 0.7, motes: { color: "#ffd0ec", n: 160 }, cloudCol: "#fff2fa" }, park: { clouds: 0.25, motes: { color: "#d8ff8a", n: 200, size: 0.18, op: 0.9, pulse: true }, cloudCol: "#c8b8ff" },
  };
  function polish(W, id) {
    var g = GFX[id] || {};
    if (W.polish) W.polish();
    if (W.ground && W.ground.material) { W.ground.userData.detAmp = g.groundAmp || [0.2, 0.11]; if (g.cobble) W.ground.material.userData.cobble = g.cobble; if (g.tile) W.ground.material.userData.tile = g.tile; }
    C.detail(W.scene, g.detail);
    // floating motes: sunlit pollen by day, fireflies at the twilight festival
    if (g.motes) {
      var mo = C.field({ n: g.motes.n || 140, r: 26, y0: 0.4, y1: 6, size: g.motes.size || 0.13, color: g.motes.color || "#fff2c0", op: g.motes.op || 0.55, wander: 0.35, vy: 0.05, pulse: !!g.motes.pulse });
      mo.position.set(W.spawn ? W.spawn.x * 0.5 : 0, 0, W.spawn ? W.spawn.z * 0.4 : 0); W.scene.add(mo);
      W.ticks.push(function (t, dt) { mo.userData.tick(t, dt); });
    }
    W.scene.traverse(function (o) {
      if (o.material && o.material.isMeshStandardMaterial && o.material.envMapIntensity === 1) o.material.envMapIntensity = 0.22;   // pale skies otherwise wash every colour out
      var u = o.material && o.material.uniforms;
      if (u && u.cloud) { u.cloud.value = g.clouds || 0; if (g.cloudCol) u.cloudCol.value.set(g.cloudCol); }
    });
  }

  return {
    V: V, tw: tw, wait: wait, Batch: Batch, base: base, World: World, tickable: tickable, box: box, round: round,
    addTree: addTree, addBare: addBare, addPine: addPine, addRock: addRock, addPalm: addPalm, addCactus: addCactus, lamp: lamp,
    room: room, table: table, chair: chair, shelf: shelf, rug: rug, sign: sign, window2: window2, BOOKC: BOOKC,
    label: label, flashLabel: flashLabel, crowd: crowd, makeKnot: makeKnot, knotChoose: knotChoose, mathFor: mathFor,
    stage: stage, reveal: reveal, whack: whack, car: car, earthTex: earthTex, paint: paint, picture: picture, worldPos: worldPos, register: register, get: get, has: has, retime: retime,
  };
})();
// the game used to call this WORLDS; keep the name for the cutscenes
window.WORLDS = { get: function (id) { return KIT.get(id); }, Batch: KIT.Batch, addTree: KIT.addTree };
