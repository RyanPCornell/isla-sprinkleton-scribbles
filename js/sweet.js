// ============================================================================
//  SWEET: the Sprinkleton prop kit (all original designs)
//  Candy-pastel houses with framed windows, curtains, flower boxes and striped
//  awnings; lollipop trees, candy-floss trees, gumdrop bushes, mushrooms,
//  candy-cane lamps, picket fences, bunting, balloons, instanced flower fields,
//  sparkling water, puffy clouds, rainbows and stepping stones.
//  SWEET.gray(obj, k): drains (k = 1) or restores (k = 0) an object's colours,
//  which is how the Scribblers' grayness and Isla's paint work.
// ============================================================================
window.SWEET = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere;
  var V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); };
  var PASTEL = ["#ffb8d4", "#ffd8a0", "#fff0a0", "#c8f0b8", "#a8e0ff", "#d8c0ff", "#ffc8b0", "#b8f0e0"];
  var BRIGHT = ["#ff6a9a", "#ffb84a", "#ffe05a", "#6ad88a", "#5ab8ff", "#a87aff", "#ff8a6a", "#4ad8c0"];

  // ---------------------------------------------------------------- colour drain
  var GRAY = new T.Color();
  function remember(m) { if (!m.userData.c0) { m.userData.c0 = m.color.clone(); if (m.emissive) m.userData.e0 = m.emissive.clone(); } }
  function gray(obj, k) {
    obj.traverse(function (o) {
      var ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(function (m) {
        if (!m.color || m.userData.noGray) return; remember(m);
        var c0 = m.userData.c0, l = c0.r * 0.3 + c0.g * 0.59 + c0.b * 0.11;
        GRAY.setRGB(l * 0.82 + 0.06, l * 0.82 + 0.06, l * 0.86 + 0.08);
        m.color.copy(c0).lerp(GRAY, k);
        if (m.map) {   // textured walls and roofs: desaturate the texture itself in the shader
          if (!m.userData.desat) {
            var u = m.userData.desat = { value: 0 };
            m.onBeforeCompile = function (sh) {
              sh.uniforms.desat = u;
              sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform float desat;\nvoid main() {").replace("#include <map_fragment>", "#include <map_fragment>\n  float dl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dl * 0.82 + 0.06, dl * 0.82 + 0.06, dl * 0.86 + 0.08), desat);");
            };
            m.needsUpdate = true;
          }
          m.userData.desat.value = k;
        }
        if (m.emissive && m.userData.e0) m.emissive.copy(m.userData.e0).multiplyScalar(1 - k);
      });
    });
  }
  // give an object its own materials (so graying one house doesn't gray them all)
  function own(obj) { var map = new Map(); obj.traverse(function (o) { if (o.material && !Array.isArray(o.material)) { if (!map.has(o.material)) map.set(o.material, o.material.clone()); o.material = map.get(o.material); } }); return obj; }

  // ---------------------------------------------------------------- textures
  var TEX = {};
  function stripes(a, b, n, vertical) {
    var k = a + b + n + vertical; if (TEX[k]) return TEX[k];
    return (TEX[k] = C.canvasTex(128, 128, function (g, w, h) { for (var i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; if (vertical) g.fillRect(i * w / n, 0, w / n + 1, h); else g.fillRect(0, i * h / n, w, h / n + 1); } }));
  }
  function shingles(col) {
    var k = "sh" + col; if (TEX[k]) return TEX[k];
    var c = new T.Color(col), dk = c.clone().multiplyScalar(0.82).getStyle(), lt = c.clone().lerp(new T.Color("#ffffff"), 0.25).getStyle();
    return (TEX[k] = C.canvasTex(128, 128, function (g, w, h) {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      for (var r = 0; r < 8; r++) for (var i = -1; i < 5; i++) { var x = i * 32 + (r % 2) * 16, y = r * 16; g.fillStyle = (i + r) % 3 ? col : lt; g.beginPath(); g.arc(x + 16, y + 8, 15, 0, Math.PI); g.fill(); g.strokeStyle = dk; g.lineWidth = 2; g.stroke(); }
    }));
  }
  function siding(col) {
    var k = "sd" + col; if (TEX[k]) return TEX[k];
    var c = new T.Color(col), dk = c.clone().multiplyScalar(0.9).getStyle();
    return (TEX[k] = C.canvasTex(128, 128, function (g, w, h) { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = dk; g.lineWidth = 2; for (var y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); } }));
  }
  function sprinkleTex(base, n, scale) {
    var k = "sp" + base + n; if (TEX[k]) return TEX[k];
    var t = C.canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      var r = C.rng(7);
      for (var i = 0; i < (n || 160); i++) { g.save(); g.translate(r() * w, r() * h); g.rotate(r() * 6.28); g.fillStyle = BRIGHT[i % 8]; var L = 7 + r() * 5; g.beginPath(); g.moveTo(-L / 2, -2); g.lineTo(L / 2, -2); g.arc(L / 2, 0, 2, -Math.PI / 2, Math.PI / 2); g.lineTo(-L / 2, 2); g.arc(-L / 2, 0, 2, Math.PI / 2, -Math.PI / 2); g.fill(); g.restore(); }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; return (TEX[k] = t);
  }

  // ---------------------------------------------------------------- a candy house
  // o: { w, d, h, wall, trim, roof, roofKind: gable|cone|dome|round, door, awning:[a,b], sign, floors, flowers, chimney, heart }
  function house(o) {
    var g = new T.Group(), w = o.w || 5, d = o.d || 4, h = o.h || 3.4;
    var wallM = new T.MeshStandardMaterial({ color: "#ffffff", map: siding(o.wall || "#ffd8e8"), roughness: 0.85 });
    wallM.color.set("#ffffff"); wallM.userData.c0 = null;
    var trimM = std(o.trim || "#ffffff", { r: 0.6 }), roofM = new T.MeshStandardMaterial({ map: shingles(o.roof || "#ff7aa8"), roughness: 0.7 });
    var walls = mesh(new T.BoxGeometry(w, h, d), wallM, 0, h / 2, 0); g.add(walls);
    // corner posts and a base
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { g.add(mesh(new T.BoxGeometry(0.22, h, 0.22), trimM, c[0] * w / 2, h / 2, c[1] * d / 2)); });
    g.add(mesh(new T.BoxGeometry(w + 0.3, 0.3, d + 0.3), std(o.base || "#e8c8d8", { r: 0.8 }), 0, 0.15, 0));
    g.add(mesh(new T.BoxGeometry(w + 0.25, 0.16, d + 0.25), trimM, 0, h, 0));
    // the roof
    var rk = o.roofKind || "gable", top = h;
    if (rk === "gable") {
      var rh = o.roofH || w * 0.42, sh = new T.Shape(); sh.moveTo(-w / 2 - 0.45, 0); sh.lineTo(0, rh); sh.lineTo(w / 2 + 0.45, 0); sh.lineTo(-w / 2 - 0.45, 0);
      var rg = new T.ExtrudeGeometry(sh, { depth: d + 0.7, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.7) / 2);
      var roof = mesh(rg, roofM, 0, h, 0); g.add(roof);
      // gable end fill (wall colour) and a round attic window
      var gs = new T.Shape(); gs.moveTo(-w / 2, 0); gs.lineTo(0, rh - 0.3); gs.lineTo(w / 2, 0); gs.lineTo(-w / 2, 0);
      [-1, 1].forEach(function (s) { var gm = mesh(new T.ShapeGeometry(gs), wallM, 0, h, s * (d / 2 + 0.01)); if (s < 0) gm.rotation.y = Math.PI; g.add(gm); });
      var aw = mesh(new T.CircleGeometry(0.38, 20), std("#fff4c0", { e: "#ffd890", ei: 0.5 }), 0, h + rh * 0.42, d / 2 + 0.03); g.add(aw);
      g.add(mesh(new T.TorusGeometry(0.4, 0.06, 6, 20), trimM, 0, h + rh * 0.42, d / 2 + 0.04));
      top = h + rh;
    } else if (rk === "cone") {
      var cr = Math.max(w, d) * 0.72; var cone = mesh(new T.ConeGeometry(cr, o.roofH || cr * 1.4, 8), roofM, 0, h + (o.roofH || cr * 1.4) / 2, 0); cone.rotation.y = Math.PI / 8; g.add(cone); top = h + (o.roofH || cr * 1.4);
    } else if (rk === "dome") {
      var dr = Math.max(w, d) * 0.62; var dome = mesh(new T.SphereGeometry(dr, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), roofM, 0, h, 0); dome.scale.y = o.domeY || 0.9; g.add(dome); top = h + dr * (o.domeY || 0.9);
      // icing drips round the edge
      for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2; var dp = mesh(sphere(0.18 + (i % 3) * 0.05, 8, 6), std(o.icing || "#ffffff", { r: 0.4 }), Math.cos(a) * dr * 0.98, h - 0.05 - (i % 3) * 0.08, Math.sin(a) * dr * 0.98); dp.scale.y = 1.6; g.add(dp); }
    }
    if (o.topper === "cherry") g.add(mesh(sphere(0.35, 16, 12), std("#ff2a4a", { r: 0.25 }), 0, top + 0.25, 0));
    if (o.topper === "star") { var st = mesh(CAST.puffyStar(0.45, 0.2, 0.1, 0.06), std("#ffd84a", { e: "#ffc020", ei: 0.4 }), 0, top + 0.4, 0); g.add(st); }
    // windows: framed, with curtains and a warm glow, plus flower boxes
    var winM = std("#fff4c8", { e: "#ffd890", ei: 0.35, r: 0.2 }), curM = std(o.curtain || "#ffffff", { r: 0.9 });
    var floors = o.floors || 1, perRow = Math.max(1, Math.round(w / 2.4));
    for (var f = 0; f < floors; f++) for (var k = 0; k < perRow; k++) {
      var wx = -w / 2 + (k + 0.5) * w / perRow, wy = h * (f + 0.62) / floors;
      if (f === 0 && Math.abs(wx) < 0.9 && o.door !== false) continue;
      g.add(mesh(new T.BoxGeometry(0.95, 1.05, 0.08), winM, wx, wy, d / 2 + 0.02));
      g.add(mesh(new T.BoxGeometry(1.15, 0.12, 0.14), trimM, wx, wy + 0.57, d / 2 + 0.06)); g.add(mesh(new T.BoxGeometry(1.15, 0.12, 0.14), trimM, wx, wy - 0.57, d / 2 + 0.06));
      g.add(mesh(new T.BoxGeometry(0.1, 1.15, 0.14), trimM, wx - 0.53, wy, d / 2 + 0.06)); g.add(mesh(new T.BoxGeometry(0.1, 1.15, 0.14), trimM, wx + 0.53, wy, d / 2 + 0.06));
      g.add(mesh(new T.BoxGeometry(0.06, 1.0, 0.1), trimM, wx, wy, d / 2 + 0.06)); g.add(mesh(new T.BoxGeometry(1.0, 0.06, 0.1), trimM, wx, wy, d / 2 + 0.06));
      [-1, 1].forEach(function (s) { var cu = mesh(new T.BoxGeometry(0.22, 0.85, 0.04), curM, wx + s * 0.32, wy + 0.05, d / 2 + 0.07); g.add(cu); });
      if (o.flowers !== false) {
        g.add(mesh(new T.BoxGeometry(1.15, 0.26, 0.32), std(o.boxColor || "#c87a5a"), wx, wy - 0.74, d / 2 + 0.18));
        for (var b = 0; b < 5; b++) g.add(mesh(sphere(0.11, 8, 6), std(BRIGHT[(b * 3 + k) % 8], { r: 0.7 }), wx - 0.44 + b * 0.22, wy - 0.56, d / 2 + 0.2 + (b % 2) * 0.06));
      }
      if (o.shutters) [-1, 1].forEach(function (s) { g.add(mesh(new T.BoxGeometry(0.34, 1.1, 0.06), std(o.shutters), wx + s * 0.78, wy, d / 2 + 0.05)); });
    }
    // the front door, with a heart window and a step
    if (o.door !== false) {
      var doorM = std(o.door || "#c86a8a", { r: 0.6 });
      g.add(mesh(new T.BoxGeometry(1.2, 2.1, 0.12), doorM, 0, 1.05 + 0.3, d / 2 + 0.04));
      var arch = mesh(new T.CylinderGeometry(0.6, 0.6, 0.12, 20, 1, false, -Math.PI / 2, Math.PI), doorM, 0, 2.4, d / 2 + 0.04); arch.rotation.x = Math.PI / 2; g.add(arch);
      var hw = mesh(new T.ShapeGeometry(CAST.heartShape(0.18)), std("#fff4c8", { e: "#ffd890", ei: 0.5 }), 0, 1.9, d / 2 + 0.11); g.add(hw);
      g.add(mesh(sphere(0.07, 8, 6), std("#ffd84a", { m: 0.7, r: 0.3 }), 0.4, 1.35, d / 2 + 0.14));
      g.add(mesh(new T.BoxGeometry(1.8, 0.2, 0.8), std("#f4e4d8"), 0, 0.1, d / 2 + 0.45));
    }
    // a striped awning over the door
    if (o.awning) {
      var aw2 = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 2.4, 16, 1, true, -Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({ map: stripes(o.awning[0], o.awning[1], 8, true), side: T.DoubleSide, roughness: 0.8 }));
      aw2.rotation.z = Math.PI / 2; aw2.position.set(0, 2.9, d / 2 + 0.05); aw2.scale.set(1, 1, 0.8); aw2.castShadow = true; g.add(aw2);
      for (var sc = 0; sc < 8; sc++) g.add(mesh(sphere(0.15, 8, 6), std(sc % 2 ? o.awning[1] : o.awning[0]), -1.05 + sc * 0.3, 2.9 - 1.1 * 0.02, d / 2 + 0.05 + 1.1 * 0.8));
    }
    if (o.chimney) { var cx = w * 0.25; g.add(mesh(new T.BoxGeometry(0.6, 1.6, 0.6), std(o.chimney), cx, h + (o.roofH || w * 0.42) * 0.6, -d * 0.15)); g.add(mesh(new T.BoxGeometry(0.75, 0.18, 0.75), trimM, cx, h + (o.roofH || w * 0.42) * 0.6 + 0.82, -d * 0.15)); }
    if (o.sign) {
      var sg = new T.Mesh(new T.PlaneGeometry(2.6, 0.62), new T.MeshStandardMaterial({ map: C.textTex(o.sign, { w: 512, h: 120, size: 64, color: o.signColor || "#c83a6a", bg: o.signBg || "#fff8ec" }), roughness: 0.7 }));
      sg.position.set(0, h - 0.4, d / 2 + 0.09); g.add(sg); g.userData.sign = sg;
    }
    g.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    g.userData.top = top;
    return g;
  }

  // ---------------------------------------------------------------- plants and sweets (all into a Batch for speed)
  function lollipopTree(B, x, y, z, s, c1, c2) {
    B.add(new T.CylinderGeometry(0.09 * s, 0.11 * s, 2.6 * s, 8), V(x, y + 1.3 * s, z), null, 1, "#fff8f0");
    var n = 9; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; B.add(new T.TorusGeometry(0.2 * s + i * 0.09 * s, 0.11 * s, 6, 18, 0.9), V(x, y + 3.2 * s, z), [0, 0, a], [1, 1, 0.5], i % 2 ? c1 : c2); }
    B.add(new T.SphereGeometry(1.05 * s, 18, 14), V(x, y + 3.2 * s, z), null, [1, 1, 0.42], c1);
  }
  function flossTree(B, x, y, z, s, col, r) {
    B.add(new T.CylinderGeometry(0.16 * s, 0.24 * s, 2.4 * s, 8), V(x, y + 1.2 * s, z), [0, 0, (r() - 0.5) * 0.1], 1, "#c89a7a");
    for (var k = 0; k < 7; k++) { var a = k / 7 * 6.28 + r(); B.add(new T.IcosahedronGeometry(0.9 * s + r() * 0.35 * s, 2), V(x + Math.cos(a) * 0.8 * s, y + 2.9 * s + (k % 3) * 0.35 * s, z + Math.sin(a) * 0.8 * s), null, 1, k % 3 ? col : new T.Color(col).lerp(new T.Color("#ffffff"), 0.3).getStyle()); }
    B.add(new T.IcosahedronGeometry(1.1 * s, 2), V(x, y + 3.5 * s, z), null, 1, col);
  }
  function gumdrop(B, x, y, z, s, col) { B.add(new T.SphereGeometry(0.5 * s, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), V(x, y, z), null, [1, 1.2, 1], col); }
  function mushroom(B, x, y, z, s, cap) {
    B.add(new T.CylinderGeometry(0.18 * s, 0.24 * s, 0.7 * s, 10), V(x, y + 0.35 * s, z), null, 1, "#fff4e8");
    B.add(new T.SphereGeometry(0.55 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), V(x, y + 0.65 * s, z), null, [1, 0.75, 1], cap || "#ff5a7a");
    for (var i = 0; i < 6; i++) { var a = i * 1.1, b = 0.35 + (i % 3) * 0.2; B.add(new T.SphereGeometry(0.08 * s, 6, 4), V(x + Math.cos(a) * Math.cos(b) * 0.55 * s, y + 0.65 * s + Math.sin(b) * 0.4 * s, z + Math.sin(a) * Math.cos(b) * 0.55 * s), null, [1, 0.5, 1], "#ffffff"); }
  }
  function canePost(B, x, y, z, h, col) {
    for (var i = 0; i < 8; i++) B.add(new T.CylinderGeometry(0.09, 0.09, h / 8, 8), V(x, y + h * (i + 0.5) / 8, z), null, 1, i % 2 ? (col || "#ff4a6a") : "#ffffff");
    for (i = 0; i < 6; i++) { var a = i / 5 * Math.PI; B.add(new T.SphereGeometry(0.1, 8, 6), V(x + (1 - Math.cos(a)) * 0.3, y + h + Math.sin(a) * 0.3, z), null, 1, i % 2 ? (col || "#ff4a6a") : "#ffffff"); }
  }
  function fence(B, pts, col, h) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.5)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (var k = 0; k <= n; k++) { var x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; B.add(new T.BoxGeometry(0.16, h || 0.9, 0.06), V(x, (h || 0.9) / 2, z), [0, -ang, 0], 1, col || "#ffffff"); B.add(new T.ConeGeometry(0.11, 0.18, 4), V(x, (h || 0.9) + 0.09, z), [0, -ang + Math.PI / 4, 0], 1, col || "#ffffff"); }
      [0.3, 0.68].forEach(function (f) { B.add(new T.BoxGeometry(L, 0.08, 0.05), V((a[0] + b[0]) / 2, (h || 0.9) * f, (a[1] + b[1]) / 2), [0, -ang, 0], 1, col || "#ffffff"); });
    }
  }
  // a string of little triangle flags between two points, sagging in the middle
  function bunting(a, b, sag, n) {
    var g = new T.Group(); n = n || 14;
    var pts = []; for (var i = 0; i <= 20; i++) { var k = i / 20; pts.push(a.clone().lerp(b, k).add(V(0, -Math.sin(k * Math.PI) * (sag || 0.8), 0))); }
    g.add(C.thread(pts, "#ffffff", { r: 0.02 }));
    var cv = new T.CatmullRomCurve3(pts);
    var tri = new T.BufferGeometry(); tri.setAttribute("position", new T.BufferAttribute(new Float32Array([-0.22, 0, 0, 0.22, 0, 0, 0, -0.46, 0]), 3)); tri.computeVertexNormals();
    for (i = 0; i < n; i++) { var p = cv.getPointAt((i + 0.5) / n), fl = new T.Mesh(tri, std(BRIGHT[i % 8], { side: T.DoubleSide, r: 0.7 })); fl.position.copy(p); fl.lookAt(p.clone().add(V(-(b.z - a.z), 0, b.x - a.x))); g.add(fl); }
    return g;
  }
  // an instanced field of tiny five-petal flowers
  function flowerField(o) {
    var n = o.n || 600, petal = new T.SphereGeometry(0.06, 6, 4), center = new T.SphereGeometry(0.045, 6, 4), stem = new T.CylinderGeometry(0.012, 0.012, 0.3, 4);
    var g = new T.Group(), r = C.rng(o.seed || 3), m4 = new T.Matrix4(), q = new T.Quaternion(), s = V(1, 1, 1);
    var pm = new T.InstancedMesh(petal, std("#ffffff", { r: 0.7 }), n * 5), cm = new T.InstancedMesh(center, std("#ffd84a", { r: 0.6 }), n), sm = new T.InstancedMesh(stem, std("#5ab85a"), n);
    var col = new T.Color(), placed = 0, tries = 0;
    while (placed < n && tries++ < n * 6) {
      var x = C.lerp(o.x0, o.x1, r()), z = C.lerp(o.z0, o.z1, r()); if (o.inside && !o.inside(x, z)) continue;
      var y = (o.heightAt ? o.heightAt(x, z) : 0) + 0.3 * (o.size || 1), sc = (0.7 + r() * 0.6) * (o.size || 1);
      s.set(sc, sc, sc); m4.compose(V(x, y - 0.15 * sc, z), q, s); sm.setMatrixAt(placed, m4);
      m4.compose(V(x, y, z), q, s); cm.setMatrixAt(placed, m4);
      col.set((o.colors || BRIGHT)[Math.floor(r() * (o.colors || BRIGHT).length)]);
      for (var p = 0; p < 5; p++) { var a = p / 5 * 6.28; m4.compose(V(x + Math.cos(a) * 0.07 * sc, y, z + Math.sin(a) * 0.07 * sc), q, V(sc, sc * 0.5, sc)); pm.setMatrixAt(placed * 5 + p, m4); pm.setColorAt(placed * 5 + p, col); }
      placed++;
    }
    pm.count = placed * 5; cm.count = placed; sm.count = placed; if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
    g.add(sm); g.add(pm); g.add(cm);
    return g;
  }
  // puffy cartoon clouds
  function cloud(s, col, op) {
    var g = new T.Group(), m = std(col || "#ffffff", { r: 1, e: col || "#ffffff", ei: 0.18, op: op });
    [[0, 0, 0, 1], [1.1, -0.15, 0.1, 0.75], [-1.1, -0.2, 0, 0.8], [0.5, 0.45, -0.2, 0.7], [-0.5, 0.4, 0.2, 0.65], [1.9, -0.35, 0, 0.5], [-1.9, -0.38, 0.1, 0.5]].forEach(function (b) { var p = mesh(sphere(b[3] * s, 18, 12), m, b[0] * s, b[1] * s, b[2] * s); p.castShadow = false; g.add(p); });
    g.children.forEach(function (c) { c.scale.y = 0.85; });
    return g;
  }
  // a rainbow arc (6 bands); returns { group, bands }
  function rainbow(R, thick, arc) {
    var g = new T.Group(), bands = [];
    ["#ff5a6a", "#ffa84a", "#ffe04a", "#6ad87a", "#5ab0ff", "#a87aff"].forEach(function (c, k) {
      var b = new T.Mesh(new T.TorusGeometry(R - k * thick, thick * 0.5, 8, 64, arc || Math.PI), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4 })); b.scale.z = 2.2; g.add(b); bands.push(b);
    });
    return { group: g, bands: bands };
  }
  // a stepping stone: a fat rounded pebble with a little moss and flowers
  function stone(s, col) {
    var g = new T.Group();
    var st = mesh(new T.SphereGeometry(0.9 * s, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(col || "#d8c8e8", { r: 0.75 })); st.scale.set(1.15, 0.45, 1); g.add(st);
    var moss = mesh(new T.SphereGeometry(0.55 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#8ad87a", { r: 0.95 }), -0.3 * s, 0.08, 0.2 * s); moss.scale.set(1, 0.3, 0.7); g.add(moss);
    g.add(mesh(sphere(0.08 * s, 8, 6), std("#ffffff"), -0.35 * s, 0.26 * s, 0.25 * s)); g.add(mesh(sphere(0.06 * s, 8, 6), std("#ffd84a"), -0.2 * s, 0.25 * s, 0.38 * s));
    g.traverse(function (x) { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } });
    return g;
  }
  // a balloon (string + shiny balloon), for decorations
  function balloon(col, h) {
    var g = new T.Group();
    g.add(C.thread([V(0, 0, 0), V(0.08, (h || 2) * 0.5, 0), V(0, h || 2, 0)], "#ffffff", { r: 0.008 }));
    var b = mesh(sphere(0.38, 18, 14), std(col, { r: 0.2, e: col, ei: 0.12 }), 0, (h || 2) + 0.4, 0); b.scale.y = 1.15; g.add(b);
    g.add(mesh(new T.ConeGeometry(0.06, 0.1, 6), std(col), 0, (h || 2) - 0.02, 0));
    g.userData.b = b; return g;
  }

  // ---------------------------------------------------------------- sparkling pastel water
  function water(w, d, o) {
    o = o || {};
    var mat = new T.ShaderMaterial({
      transparent: true, fog: true,
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { time: { value: 0 }, deep: { value: new T.Color(o.deep || "#4ab8e8") }, shallow: { value: new T.Color(o.shallow || "#9af0f0") }, foam: { value: new T.Color(o.foam || "#ffffff") }, flow: { value: new T.Vector2(o.flowX || 0, o.flowZ || 0.25) }, op: { value: o.op || 0.9 } }]),
      vertexShader: ["varying vec2 vUv; varying vec3 vW;", "#include <fog_pars_vertex>", "void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;", "#include <fog_vertex>", "}"].join("\n"),
      fragmentShader: [
        "uniform float time; uniform vec3 deep; uniform vec3 shallow; uniform vec3 foam; uniform vec2 flow; uniform float op; varying vec2 vUv; varying vec3 vW;",
        "#include <fog_pars_fragment>",
        "float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }",
        "float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }",
        "void main(){",
        "  vec2 p = vW.xz * 0.35 - flow * time;",
        "  float w = n(p) * 0.6 + n(p * 2.3 + time * 0.2) * 0.4;",
        "  float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));",
        "  vec3 c = mix(shallow, deep, smoothstep(0.0, 0.35, edge) * 0.8 + w * 0.2);",
        "  float rip = smoothstep(0.62, 0.7, n(p * 3.0 + vec2(time * 0.3, 0.0))) * 0.35;",
        "  c = mix(c, foam, rip + smoothstep(0.06, 0.0, edge) * 0.6);",
        "  float sp = step(0.985, h(floor(vW.xz * 6.0) + floor(time * 3.0)));",
        "  c += vec3(1.0) * sp * 0.8;",
        "  gl_FragColor = vec4(c, op);",
        "  #include <fog_fragment>",
        "}",
      ].join("\n"),
    });
    var m = new T.Mesh(new T.PlaneGeometry(w, d, 1, 1), mat); m.rotation.x = -Math.PI / 2; m.receiveShadow = false;
    m.userData.tick = function (t) { mat.uniforms.time.value = t; };
    m.renderOrder = 1;
    return m;
  }

  // ---------------------------------------------------------------- a painted sign on a post
  function signpost(text, o) {
    o = o || {}; var g = new T.Group();
    g.add(mesh(new T.CylinderGeometry(0.08, 0.1, 2.2, 8), std("#c8a07a"), 0, 1.1, 0));
    var sg = new T.Mesh(new T.BoxGeometry(o.w || 2.4, 0.7, 0.1), [std("#fff4e0"), std("#fff4e0"), std("#fff4e0"), std("#fff4e0"), new T.MeshStandardMaterial({ map: C.textTex(text, { w: 512, h: 150, size: o.size || 62, color: o.color || "#c83a6a", bg: "#fff4e0" }) }), std("#fff4e0")]);
    sg.position.y = 2.0; sg.castShadow = true; g.add(sg);
    return g;
  }

  return {
    PASTEL: PASTEL, BRIGHT: BRIGHT, gray: gray, own: own, stripes: stripes, shingles: shingles, siding: siding, sprinkleTex: sprinkleTex,
    house: house, lollipopTree: lollipopTree, flossTree: flossTree, gumdrop: gumdrop, mushroom: mushroom, canePost: canePost, fence: fence,
    bunting: bunting, flowerField: flowerField, cloud: cloud, rainbow: rainbow, stone: stone, balloon: balloon, water: water, signpost: signpost,
  };
})();
