// ============================================================================
//  ISLA AND THE SPRINKLETON SCRIBBLES: THE CAST (all original characters)
//  A soft, toy-like style: big round heads, small bodies, dot eyes with
//  sparkles, rosy cheeks, pastel colours.
//    Mischa Moonbat: a pint-sized lavender bat in a slouchy black beanie and
//      enormous sneakers, with star cheek patches and her Notebook of Grudges.
//    critter(o): every animal friend in Sprinkleton (Biscuit the baker cat,
//      Puff the cloud puppy, Ferdinand the frog ferryman, the townsfolk).
//    Snooze the marshmallow, Twinkle and Glimmer the star sprites,
//    the Scribblers (grumpy living ink scribbles) and the Grand Grudge.
//  Every model faces +z with its feet at y = 0.
// ============================================================================
window.CAST = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;
  var V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); };
  function basic(c, o) { return new T.MeshBasicMaterial(Object.assign({ color: c }, o || {})); }
  var Z = V(0, 0, 1);

  // ---------------------------------------------------------------- merging (fewer draw calls on iPad)
  function bake(group) {
    if (!group) return;
    group.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(group.matrixWorld).invert(), byMat = new Map(), kill = [];
    group.traverse(function (o) {
      if (!o.isMesh || o === group) return;
      var m4 = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      if (g.attributes.uv) g.deleteAttribute("uv");
      g.applyMatrix4(m4);
      if (!byMat.has(o.material)) byMat.set(o.material, []);
      byMat.get(o.material).push(g); kill.push(o);
    });
    kill.forEach(function (o) { o.parent.remove(o); });
    byMat.forEach(function (list, mat) {
      var n = 0; list.forEach(function (g) { n += g.attributes.position.count; });
      var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), o = 0;
      list.forEach(function (g) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; g.dispose(); });
      var bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(pos, 3)); bg.setAttribute("normal", new T.BufferAttribute(nor, 3));
      var m = new T.Mesh(bg, mat); m.castShadow = true; group.add(m);
    });
  }
  // a flat picture painted on a canvas (stickers, patches, notebook covers)
  function decal(w, h, size, draw, lit) {
    var tex = C.canvasTex(w, h, draw);
    var mat = lit ? new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false })
                  : new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    var m = new T.Mesh(new T.PlaneGeometry(size * w / h, size), mat); m.castShadow = false; m.renderOrder = 2;
    return m;
  }
  // put something on the surface of a sphere (centre c, radius r) at a yaw/pitch, facing outward
  function onSurf(parent, c, r, yaw, pitch, obj, push) {
    var n = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    obj.position.copy(c).addScaledVector(n, r + (push || 0));
    obj.quaternion.setFromUnitVectors(Z, n);
    parent.add(obj); return obj;
  }
  function starShape(R, r, n) {
    var s = new T.Shape(); n = n || 5;
    for (var i = 0; i <= n * 2; i++) { var a = Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) s.moveTo(x, y); else s.lineTo(x, y); }
    return s;
  }
  function puffyStar(R, r, depth, bevel) { var g = new T.ExtrudeGeometry(starShape(R, r), { depth: depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 6 }); g.center(); return g; }
  function heartShape(s) {
    var h = new T.Shape(); h.moveTo(0, -0.9 * s); h.bezierCurveTo(-1.1 * s, -0.1 * s, -1.0 * s, 0.85 * s, 0, 0.35 * s); h.bezierCurveTo(1.0 * s, 0.85 * s, 1.1 * s, -0.1 * s, 0, -0.9 * s); return h;
  }

  // ---------------------------------------------------------------- the kawaii face kit
  // eyes: big glossy dots with two sparkles; cheeks: soft pink ovals; mouths of several kinds
  var INK = std("#231a2e", { r: 0.2 }), WHITE = basic("#ffffff"), BLUSH = new T.MeshBasicMaterial({ color: "#ff8ab4", transparent: true, opacity: 0.55, depthWrite: false });
  function eye(o) {
    o = o || {}; var g = new T.Group(), s = o.s || 1;
    if (o.style === "sleepy" || o.style === "happy") {   // closed: a little arc (sleepy droops down, happy curves up)
      var arc = mesh(new T.TorusGeometry(0.045 * s, 0.011 * s, 6, 16, Math.PI), INK); arc.rotation.z = o.style === "happy" ? 0 : Math.PI; g.add(arc);
      g.userData.closed = true; return g;
    }
    var ball = mesh(sphere(0.06 * s, 18, 14), o.mat || INK); ball.scale.set(o.wide || 0.85, o.tall || 1.15, 0.45); g.add(ball);
    var h1 = mesh(sphere(0.019 * s, 8, 6), WHITE, 0.018 * s, 0.03 * s, 0.03 * s); g.add(h1);
    var h2 = mesh(sphere(0.009 * s, 8, 6), WHITE, -0.016 * s, -0.024 * s, 0.03 * s); g.add(h2);
    g.userData.ball = ball; return g;
  }
  function face(head, c, r, o) {
    o = o || {}; var P = {};
    var ey = o.eyeYaw || 0.3, ep = o.eyePitch == null ? -0.05 : o.eyePitch;
    P.eyes = [-1, 1].map(function (s) { var e = eye({ s: o.eyeS || 1, style: o.eyes, wide: o.wide, tall: o.tall }); onSurf(head, c, r, ey * s, ep, e, 0.005); return e; });
    if (o.cheeks !== false) [-1, 1].forEach(function (s) { var ck = mesh(sphere(0.05 * (o.cheekS || 1), 12, 8), BLUSH); ck.scale.set(1.3, 0.75, 0.25); onSurf(head, c, r, (o.cheekYaw || 0.52) * s, (o.cheekPitch || -0.24), ck, 0.004); });
    var mt = o.mouth || "smile", m;
    if (mt === "smile") { m = mesh(new T.TorusGeometry(0.035, 0.009, 6, 14, Math.PI), INK); m.rotation.z = Math.PI; }
    else if (mt === "w") { m = new T.Group(); [-1, 1].forEach(function (s) { var a = mesh(new T.TorusGeometry(0.022, 0.008, 6, 12, Math.PI), INK, s * 0.021, 0, 0); a.rotation.z = Math.PI; m.add(a); }); }
    else if (mt === "o") { m = mesh(sphere(0.026, 12, 8), std("#7a2a3a")); m.scale.set(1, 1.2, 0.4); }
    else if (mt === "wide") { m = mesh(new T.TorusGeometry(0.09, 0.011, 6, 20, Math.PI), INK); m.rotation.z = Math.PI; }
    else m = new T.Group();
    onSurf(head, c, r, 0, o.mouthPitch == null ? -0.22 : o.mouthPitch, m, 0.006);
    P.mouth = m;
    return P;
  }

  // ======================================================================== MISCHA MOONBAT
  // Round, lavender, tiny wings, star cheek patches, a slouchy black beanie with
  // a pink star patch, a single tiny fang, and ENORMOUS purple-and-white sneakers.
  function buildMischa() {
    var root = new T.Group(), P = {};
    var body = new T.Group(); root.add(body); P.body = body;
    var fur = std("#b49ae8", { r: 0.85 }), belly = std("#efe6ff", { r: 0.9 }), dark = std("#5a3a9a", { r: 0.7 }), pinkIn = std("#ffb0d4", { r: 0.8 });
    // the body: a little pear, with a pale tummy
    var torso = mesh(sphere(0.23, 28, 20), fur, 0, 0.42, 0); torso.scale.set(1, 1.08, 0.94); body.add(torso);
    var tum = mesh(sphere(0.17, 22, 16), belly, 0, 0.4, 0.1); tum.scale.set(1, 1.05, 0.6); body.add(tum);
    // the head: big and round
    var head = new T.Group(); head.position.set(0, 0.86, 0.02); body.add(head); P.head = head;
    var hc = V(0, 0, 0), HR = 0.36;
    var skull = mesh(sphere(HR, 40, 30), fur); skull.scale.set(1.06, 0.96, 1); head.add(skull);
    var muzzle = mesh(sphere(0.15, 22, 16), belly, 0, -0.11, 0.27); muzzle.scale.set(1.3, 0.8, 0.6); head.add(muzzle);
    var F = face(head, hc, HR, { eyeYaw: 0.29, eyePitch: 0.0, eyeS: 1.25, cheeks: false, mouth: "none" });
    P.eyes = F.eyes;
    // the smirk and the single fang
    var smirk = mesh(new T.TorusGeometry(0.05, 0.01, 6, 16, Math.PI * 0.8), INK); smirk.rotation.z = Math.PI * 1.1; onSurf(head, hc, HR, 0.03, -0.27, smirk, 0.03); P.mouth = smirk;
    var fang = mesh(new T.ConeGeometry(0.014, 0.04, 6), WHITE); fang.rotation.x = Math.PI; onSurf(head, hc, HR, 0.09, -0.31, new T.Group(), 0.03).add(fang); P.fang = fang;
    // grumpy little brows (they tilt when she's scheming)
    P.brows = [-1, 1].map(function (s) { var b = mesh(capsule(0.012, 0.06, 6), INK); b.rotation.z = Math.PI / 2; var g = onSurf(head, hc, HR, 0.29 * s, 0.22, new T.Group(), 0.01); g.add(b); g.userData.s = s; return g; });
    // star cheek patches
    [-1, 1].forEach(function (s) { var st = mesh(puffyStar(0.055, 0.025, 0.01, 0.006), std("#ffd25a", { r: 0.4, e: "#ffb020", ei: 0.25 })); onSurf(head, hc, HR, 0.55 * s, -0.2, st, 0.01); });
    // bat ears, poking through the beanie
    P.ears = [-1, 1].map(function (s) {
      var g = new T.Group(); g.position.set(0.19 * s, 0.24, -0.02); g.rotation.z = -0.45 * s; head.add(g);
      var e = mesh(new T.ConeGeometry(0.11, 0.34, 20), fur, 0, 0.16, 0); e.scale.z = 0.55; g.add(e);
      var ein = mesh(new T.ConeGeometry(0.07, 0.24, 16), pinkIn, 0, 0.13, 0.035); ein.scale.z = 0.35; g.add(ein);
      var tuft = mesh(sphere(0.03, 8, 6), dark, 0, 0.33, 0); g.add(tuft);
      return { g: g, s: s };
    });
    // the beanie: slouched back, folded rim, a pink star patch and a pompom
    var bk = std("#2a2238", { r: 0.95 }), rimM = std("#3a3050", { r: 0.95 });
    var beanie = new T.Group(); beanie.position.set(0, 0.13, -0.06); beanie.rotation.x = -0.42; head.add(beanie); P.beanie = beanie;
    var cap = mesh(new T.SphereGeometry(0.37, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), bk); cap.scale.set(1.02, 1.15, 1.05); beanie.add(cap);
    var slouch = mesh(sphere(0.22, 20, 14), bk, 0, 0.36, -0.18); slouch.scale.set(1.2, 0.8, 1.1); beanie.add(slouch);
    var rim = mesh(new T.TorusGeometry(0.37, 0.05, 10, 40), rimM, 0, 0.02, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(1.02, 1.05, 1); beanie.add(rim);
    for (var i = 0; i < 20; i++) { var a = i / 20 * Math.PI * 2; var rib = mesh(new T.BoxGeometry(0.012, 0.09, 0.02), bk, Math.sin(a) * 0.405, 0.02, Math.cos(a) * 0.41); rib.rotation.y = a; beanie.add(rib); }
    var patch = mesh(puffyStar(0.075, 0.035, 0.012, 0.008), std("#ff6ab4", { r: 0.5 })); patch.position.set(0.12, 0.2, 0.3); patch.rotation.set(-0.5, 0.35, 0.2); beanie.add(patch);
    var pom = mesh(sphere(0.085, 14, 10), std("#ff6ab4", { r: 1 }), 0, 0.5, -0.32); beanie.add(pom); P.pom = pom;
    // tiny wings on the back
    var wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.quadraticCurveTo(0.2, 0.25, 0.44, 0.2); wingShape.quadraticCurveTo(0.38, 0.08, 0.42, -0.02);
    wingShape.quadraticCurveTo(0.32, 0.0, 0.3, -0.12); wingShape.quadraticCurveTo(0.2, -0.04, 0.16, -0.16); wingShape.quadraticCurveTo(0.08, -0.06, 0, 0);
    var wGeo = new T.ExtrudeGeometry(wingShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
    P.wings = [-1, 1].map(function (s) {
      var g = new T.Group(); g.position.set(0.1 * s, 0.52, -0.16); body.add(g);
      var w = mesh(wGeo, dark); w.scale.set(s, 1, 1); w.rotation.y = -0.4 * s; g.add(w);
      for (var k = 0; k < 3; k++) { var rib2 = mesh(new T.CylinderGeometry(0.008, 0.006, 0.3, 5), fur); rib2.position.set(s * (0.11 + k * 0.08) * 0.92, 0.06 - k * 0.04, -s * (0.11 + k * 0.08) * 0.39 + 0.01); rib2.rotation.z = -s * (0.9 + k * 0.35); g.add(rib2); }
      return { g: g, s: s };
    });
    // arms, with the Notebook of Grudges in the right hand
    P.arms = [-1, 1].map(function (s) {
      var sh = new T.Group(); sh.position.set(0.2 * s, 0.55, 0.02); body.add(sh);
      var arm = mesh(capsule(0.055, 0.12, 10), fur, 0, -0.1, 0); sh.add(arm);
      var paw = mesh(sphere(0.06, 12, 10), belly, 0, -0.2, 0); sh.add(paw);
      return { sh: sh, s: s };
    });
    var book = new T.Group(); book.position.set(0, -0.24, 0.08); P.arms[1].sh.add(book); P.book = book;
    book.add(mesh(new T.BoxGeometry(0.2, 0.26, 0.05), std("#1e1828", { r: 0.6 })));
    book.add(mesh(new T.BoxGeometry(0.19, 0.25, 0.04), std("#f8f2e4", { r: 0.9 }), 0.006, 0, 0));
    var cover = decal(128, 160, 0.22, function (g, w, h) {
      g.fillStyle = "#ff6ab4"; g.beginPath(); g.moveTo(w * 0.58, h * 0.12); g.lineTo(w * 0.3, h * 0.55); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.38, h * 0.9); g.lineTo(w * 0.72, h * 0.42); g.lineTo(w * 0.52, h * 0.42); g.closePath(); g.fill();
      g.strokeStyle = "#ffd25a"; g.lineWidth = 5; g.stroke();
    }); cover.position.z = 0.027; book.add(cover);
    // legs, and the ENORMOUS sneakers
    var purple = std("#7a5ad8", { r: 0.55 }), sole = std("#fbfaf6", { r: 0.7 }), pink = std("#ff6ab4", { r: 0.5 }), lace = std("#ffffff", { r: 0.6 });
    P.legs = [-1, 1].map(function (s) {
      var hip = new T.Group(); hip.position.set(0.1 * s, 0.24, 0); body.add(hip);
      hip.add(mesh(capsule(0.05, 0.08, 8), fur, 0, -0.08, 0));
      var shoe = new T.Group(); shoe.position.set(0.03 * s, -0.18, 0.08); hip.add(shoe);
      var so = mesh(capsule(0.085, 0.24, 14), sole, 0, -0.035, 0); so.rotation.x = Math.PI / 2; so.scale.set(1.35, 1, 0.55); shoe.add(so);
      var up = mesh(sphere(0.13, 22, 16), purple, 0, 0.04, -0.03); up.scale.set(1.0, 0.72, 1.45); shoe.add(up);
      var toe = mesh(sphere(0.1, 18, 12), sole, 0, 0.0, 0.14); toe.scale.set(1.1, 0.7, 0.9); shoe.add(toe);
      var stripe = mesh(new T.TorusGeometry(0.125, 0.018, 6, 24, Math.PI), pink, 0, 0.02, -0.03); stripe.rotation.set(0, Math.PI / 2 * s, 0.35); stripe.scale.set(1.3, 0.7, 1); shoe.add(stripe);
      for (var k = 0; k < 3; k++) { var l = mesh(new T.BoxGeometry(0.1, 0.012, 0.018), lace, 0, 0.115 - k * 0.012, 0.03 + k * 0.045); l.rotation.x = -0.4; shoe.add(l); }
      var bow = mesh(sphere(0.025, 8, 6), lace, 0, 0.13, 0.0); bow.scale.set(2, 0.6, 1); shoe.add(bow);
      return { hip: hip, shoe: shoe, s: s };
    });
    root.userData = { parts: P, t: Math.random() * 4, kind: "mischa", mode: "idle" };
    root.traverse(function (o) { if (o.isMesh && o.material !== BLUSH) o.castShadow = true; });
    return root;
  }

  // ======================================================================== CRITTERS: every animal friend
  // o: { fur, inner, light, ear: cat|bear|bunny|dog|frog|mouse|sheep|duck|none, eyes, mouth,
  //      outfit: { kind: apron|vest|overalls|dress|scarf|sweater, color, color2, pattern },
  //      hat: chef|boater|beret|flowercrown|cap|bonnet|crown|bow, hatColor, holds: whisk|oar|broom|letter|balloon|basket|wand,
  //      tail, scale, cloud, stripes, mustache, nose }
  function critter(o) {
    var root = new T.Group(), P = {}, s0 = o.scale || 1;
    var body = new T.Group(); root.add(body); P.body = body;
    var fur = std(o.fur, { r: 0.85 }), light = std(o.light || "#fff8f0", { r: 0.9 }), inner = std(o.inner || "#ffb8d0", { r: 0.8 });
    var frog = o.ear === "frog", duck = o.ear === "duck";
    // body
    var torso = mesh(sphere(0.25, 28, 20), fur, 0, 0.4, 0); torso.scale.set(1, 1.05, 0.92); body.add(torso);
    if (!o.outfit || o.outfit.kind !== "dress") { var tum = mesh(sphere(0.18, 20, 14), light, 0, 0.38, 0.1); tum.scale.set(1, 1, 0.6); body.add(tum); }
    // head
    var head = new T.Group(); head.position.set(0, 0.86, 0.02); body.add(head); P.head = head;
    var HR = 0.36, hc = V(0, 0, 0);
    var skull = mesh(sphere(HR, 40, 30), fur); skull.scale.set(frog ? 1.22 : 1.08, frog ? 0.82 : 0.95, 1); head.add(skull);
    if (o.stripes) for (var i = 0; i < 3; i++) { var st = mesh(new T.BoxGeometry(0.03, 0.12, 0.02), std(o.stripes)); onSurf(head, hc, HR * 0.97, (i - 1) * 0.18, 0.6, st, 0.002); }
    if (!frog && !duck) { var mz = mesh(sphere(0.15, 22, 16), light, 0, -0.12, 0.26); mz.scale.set(1.35, 0.78, 0.6); head.add(mz); }
    if (duck) { var beak = mesh(sphere(0.1, 18, 12), std("#ffb84a", { r: 0.5 }), 0, -0.08, 0.33); beak.scale.set(1.5, 0.45, 1); head.add(beak); }
    if (o.nose) { var ns = mesh(sphere(0.032, 12, 10), std(o.nose, { r: 0.4 })); ns.scale.set(1.3, 0.9, 0.8); onSurf(head, hc, HR, 0, -0.13, ns, 0.035); }
    var eyeOpts = { eyeYaw: frog ? 0.38 : 0.3, eyePitch: frog ? 0.12 : -0.02, eyeS: o.eyeS || 1.05, eyes: o.eyes, mouth: o.mouth || (duck ? "none" : "w"), mouthPitch: frog ? -0.16 : -0.24 };
    if (frog) {   // eyes sit on two round bumps on top
      [-1, 1].forEach(function (s) { var bump = mesh(sphere(0.13, 20, 14), fur, 0.2 * s, 0.2, 0.06); head.add(bump); var e = eye({ s: 1.2, style: o.eyes }); e.position.set(0.2 * s, 0.22, 0.18); head.add(e); });
      eyeOpts.eyes = "none";
      var lid = o.eyes === "sleepy";
      var F = face(head, hc, HR * 1.05, { eyeYaw: 3, eyePitch: 0, mouth: "wide", mouthPitch: -0.12, cheekYaw: 0.6, cheekPitch: -0.05 });
      F.eyes.forEach(function (e) { e.visible = false; }); P.mouth = F.mouth;
      if (lid) [-1, 1].forEach(function (s) { var l = mesh(new T.SphereGeometry(0.135, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), fur, 0.2 * s, 0.21, 0.07); l.rotation.x = 0.6; head.add(l); });
    } else { var F2 = face(head, hc, HR, eyeOpts); P.eyes = F2.eyes; P.mouth = F2.mouth; }
    if (o.mustache) { [-1, 1].forEach(function (s) { var mu = mesh(capsule(0.025, 0.08, 8), std(o.mustache)); mu.rotation.z = Math.PI / 2 + 0.35 * s; mu.position.set(0.06 * s, -0.11, 0.37); head.add(mu); }); }
    // ears
    var ear = o.ear || "cat";
    P.ears = [];
    [-1, 1].forEach(function (s) {
      var g = new T.Group(); head.add(g); P.ears.push({ g: g, s: s });
      if (ear === "cat") { g.position.set(0.21 * s, 0.24, 0); g.rotation.z = -0.35 * s; var e = mesh(new T.ConeGeometry(0.12, 0.2, 4), fur, 0, 0.08, 0); e.rotation.y = Math.PI / 4; e.scale.z = 0.6; g.add(e); var ei = mesh(new T.ConeGeometry(0.07, 0.13, 4), inner, 0, 0.06, 0.035); ei.rotation.y = Math.PI / 4; ei.scale.z = 0.35; g.add(ei); if (o.earTips) { var tip = mesh(new T.ConeGeometry(0.05, 0.07, 4), std(o.earTips), 0, 0.165, 0); tip.rotation.y = Math.PI / 4; tip.scale.z = 0.62; g.add(tip); } }
      else if (ear === "bear" || ear === "mouse") { var R = ear === "mouse" ? 0.13 : 0.1; g.position.set((ear === "mouse" ? 0.25 : 0.24) * s, 0.24, -0.02); g.add(mesh(sphere(R, 16, 12), fur)); var bi = mesh(sphere(R * 0.62, 12, 10), inner, 0, 0, R * 0.5); bi.scale.z = 0.4; g.add(bi); g.children[0].scale.z = 0.6; }
      else if (ear === "bunny") { g.position.set(0.12 * s, 0.28, -0.03); g.rotation.z = -0.15 * s; var be = mesh(capsule(0.07, 0.28, 12), fur, 0, 0.2, 0); be.scale.z = 0.55; g.add(be); var bi2 = mesh(capsule(0.04, 0.24, 10), inner, 0, 0.2, 0.025); bi2.scale.z = 0.3; g.add(bi2); }
      else if (ear === "dog") { g.position.set(0.3 * s, 0.1, -0.02); g.rotation.z = 0.55 * s; var de = mesh(sphere(0.12, 16, 12), std(o.earColor || o.fur, { r: 0.9 }), 0, -0.1, 0); de.scale.set(0.75, 1.3, 0.4); g.add(de); }
      else if (ear === "sheep") { g.position.set(0.32 * s, 0.05, 0); g.rotation.z = 1.2 * s; var se = mesh(sphere(0.08, 12, 10), std(o.earColor || "#f0d8c0"), 0, -0.06, 0); se.scale.set(0.6, 1.3, 0.5); g.add(se); }
    });
    if (ear === "sheep") for (i = 0; i < 14; i++) { var a = i / 14 * Math.PI * 2; head.add(mesh(sphere(0.11, 12, 10), std(o.wool || "#ffffff", { r: 1 }), Math.cos(a) * 0.26, 0.22 + Math.sin(a) * 0.08, -0.04 + Math.sin(a * 2) * 0.05)); }
    // arms and legs
    P.arms = [-1, 1].map(function (s) {
      var sh = new T.Group(); sh.position.set(0.22 * s, 0.52, 0.02); body.add(sh);
      sh.add(mesh(capsule(0.06, 0.12, 10), fur, 0, -0.1, 0));
      sh.add(mesh(sphere(0.065, 12, 10), duck ? std("#ffb84a") : light, 0, -0.2, 0));
      return { sh: sh, s: s };
    });
    P.legs = [-1, 1].map(function (s) {
      var hip = new T.Group(); hip.position.set(0.11 * s, 0.2, 0); body.add(hip);
      var lg = mesh(capsule(0.07, 0.08, 10), duck ? std("#ffb84a") : fur, 0, -0.08, 0.01); hip.add(lg);
      var ft = mesh(sphere(0.085, 14, 10), duck ? std("#ffb84a") : light, 0, -0.16, 0.05); ft.scale.set(1, 0.55, 1.3); hip.add(ft);
      return { hip: hip, s: s };
    });
    // a tail
    if (o.tail === "curl" || o.tail === "cat") { var tl = C.thread([V(0, 0.32, -0.2), V(0.06, 0.4, -0.36), V(0.02, 0.6, -0.42), V(-0.06, 0.66, -0.34)], o.tailColor || o.fur, { r: 0.04, core: o.tailColor || o.fur, op: 1 }); body.add(tl); P.tail = tl; }
    else if (o.tail === "puff") { P.tail = mesh(sphere(0.08, 12, 10), light, 0, 0.3, -0.24); body.add(P.tail); }
    // outfit
    var of = o.outfit;
    if (of) {
      if (of.kind === "apron") {
        var apTex = C.canvasTex(128, 160, function (g, w, h) {
          g.fillStyle = of.color || "#ffffff"; g.fillRect(0, 0, w, h);
          if (of.pattern === "strawberry") for (var y = 10; y < h; y += 34) for (var x = (y / 34 % 2) * 17 + 8; x < w; x += 34) { g.fillStyle = "#ff4a6a"; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x, y + 18, x + 7, y); g.closePath(); g.fill(); g.fillStyle = "#4ab85a"; g.fillRect(x - 5, y - 3, 10, 3); }
          if (of.pattern === "dots") for (var y2 = 8; y2 < h; y2 += 20) for (var x2 = (y2 / 20 % 2) * 10 + 5; x2 < w; x2 += 20) { g.fillStyle = of.color2 || "#ff8ab8"; g.beginPath(); g.arc(x2, y2, 4, 0, 7); g.fill(); }
          g.strokeStyle = of.color2 || "#ff8ab8"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
        });
        var ap = new T.Mesh(new T.CylinderGeometry(0.262, 0.27, 0.36, 24, 1, true, -0.9, 1.8), new T.MeshStandardMaterial({ map: apTex, roughness: 0.85, side: T.DoubleSide })); ap.position.y = 0.36; ap.castShadow = true; body.add(ap);
        var bib = new T.Mesh(new T.PlaneGeometry(0.2, 0.14), new T.MeshStandardMaterial({ map: apTex, roughness: 0.85, side: T.DoubleSide })); bib.position.set(0, 0.56, 0.205); bib.rotation.x = -0.35; body.add(bib);
      } else if (of.kind === "vest") {
        var vest = mesh(new T.CylinderGeometry(0.255, 0.27, 0.3, 24, 1, true, 0.5, Math.PI * 2 - 1), std(of.color, { r: 0.7, side: T.DoubleSide }), 0, 0.46, 0); body.add(vest);
        for (i = 0; i < 3; i++) body.add(mesh(sphere(0.018, 8, 6), std("#ffd84a", { m: 0.6, r: 0.3 }), 0.07, 0.38 + i * 0.07, 0.24));
        if (of.color2) { var tie = mesh(sphere(0.04, 10, 8), std(of.color2), 0, 0.6, 0.22); tie.scale.set(2.2, 0.9, 0.6); body.add(tie); }
      } else if (of.kind === "overalls") {
        var ov = mesh(new T.CylinderGeometry(0.262, 0.27, 0.24, 24), std(of.color, { r: 0.85 }), 0, 0.3, 0); body.add(ov);
        [-1, 1].forEach(function (s) { var strap = mesh(new T.BoxGeometry(0.05, 0.3, 0.02), std(of.color), 0.1 * s, 0.5, 0.21); strap.rotation.x = -0.25; body.add(strap); body.add(mesh(sphere(0.02, 8, 6), std("#ffd84a", { m: 0.6 }), 0.1 * s, 0.58, 0.24)); });
      } else if (of.kind === "dress") {
        var dr = mesh(new T.CylinderGeometry(0.2, 0.36, 0.42, 28), std(of.color, { r: 0.8 }), 0, 0.36, 0); body.add(dr);
        var hem = mesh(new T.TorusGeometry(0.36, 0.025, 6, 30), std(of.color2 || "#ffffff"), 0, 0.16, 0); hem.rotation.x = Math.PI / 2; body.add(hem);
      } else if (of.kind === "scarf") {
        var sc = mesh(new T.TorusGeometry(0.17, 0.06, 10, 24), std(of.color, { r: 0.95 }), 0, 0.62, 0.02); sc.rotation.x = Math.PI / 2; body.add(sc);
        var tailS = mesh(new T.BoxGeometry(0.09, 0.2, 0.04), std(of.color2 || of.color, { r: 0.95 }), 0.1, 0.5, 0.2); tailS.rotation.z = 0.2; body.add(tailS);
      } else if (of.kind === "sweater") {
        var sw = mesh(sphere(0.258, 28, 18), std(of.color, { r: 1 }), 0, 0.42, 0); sw.scale.set(1, 1.02, 0.93); body.add(sw);
        for (i = 0; i < 4; i++) { var bd = mesh(new T.TorusGeometry(0.24, 0.012, 6, 30), std(of.color2 || "#ffffff"), 0, 0.3 + i * 0.07, 0); bd.rotation.x = Math.PI / 2; bd.scale.set(1.02, 0.93, 1); body.add(bd); }
      }
    }
    // hat
    if (o.hat) { var hat = buildHat(o.hat, o.hatColor); hat.position.y = 0.03; head.add(hat); P.hat = hat; }
    // something to hold
    if (o.holds) { var it = prop(o.holds, o.holdColor); it.position.set(0, -0.22, 0.06); P.arms[1].sh.add(it); P.held = it; }
    // Puff rides a little cloud
    if (o.cloud) {
      var cl = new T.Group(); cl.position.y = 0.02; root.add(cl); P.cloud = cl;
      var cm = std("#ffffff", { r: 1, e: "#e8f4ff", ei: 0.25 });
      [[0, 0, 0, 0.3], [0.28, 0.02, 0.05, 0.22], [-0.28, 0.0, 0.03, 0.24], [0.1, 0.04, -0.22, 0.22], [-0.14, 0.03, 0.22, 0.2], [0.18, 0.1, 0.22, 0.17], [-0.2, 0.1, -0.18, 0.19]].forEach(function (b) { var pf = mesh(sphere(b[3], 18, 12), cm, b[0], b[1], b[2]); pf.scale.y = 0.6; cl.add(pf); });
      body.position.y = 0.2;
    }
    root.scale.setScalar(s0);
    root.userData = { parts: P, t: Math.random() * 4, kind: "critter", mode: "idle", cloud: !!o.cloud, bodyY: o.cloud ? 0.2 : 0 };
    root.traverse(function (x) { if (x.isMesh && x.material !== BLUSH) x.castShadow = true; });
    return root;
  }

  // things to hold
  function prop(id, col) {
    var g = new T.Group();
    if (id === "whisk") {
      g.add(mesh(new T.CylinderGeometry(0.02, 0.025, 0.14, 8), std("#ff8ab8"), 0, 0.02, 0));
      for (var i = 0; i < 5; i++) { var w = mesh(new T.TorusGeometry(0.05, 0.004, 4, 16), std("#d8dce4", { m: 0.8, r: 0.2 }), 0, -0.1, 0); w.rotation.y = i / 5 * Math.PI; w.scale.y = 1.6; g.add(w); }
    } else if (id === "oar") {
      var sh = mesh(new T.CylinderGeometry(0.018, 0.018, 0.9, 8), std("#a8703a"), 0, 0.1, 0); g.add(sh);
      var bl = mesh(new T.BoxGeometry(0.12, 0.26, 0.02), std("#c8904a"), 0, -0.42, 0); g.add(bl); g.rotation.z = 0.3;
    } else if (id === "letter") {
      g.add(mesh(new T.BoxGeometry(0.18, 0.12, 0.01), std("#fff8e8"), 0, -0.03, 0.03));
      var hs = mesh(new T.ShapeGeometry(heartShape(0.02)), basic("#ff5a8a"), 0, -0.03, 0.037); g.add(hs);
    } else if (id === "balloon") {
      g.add(C.thread([V(0, 0, 0), V(0.02, 0.4, 0), V(0, 0.8, 0)], "#ffffff", { r: 0.005 }));
      var b = mesh(sphere(0.16, 16, 12), std(col || "#ff6ab4", { r: 0.25, e: col || "#ff6ab4", ei: 0.15 }), 0, 0.95, 0); b.scale.y = 1.15; g.add(b);
    } else if (id === "basket") {
      var bk = mesh(new T.CylinderGeometry(0.12, 0.09, 0.1, 14), std("#c8904a", { r: 0.9 }), 0, -0.05, 0.05); g.add(bk);
      var hd = mesh(new T.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), std("#a8703a"), 0, 0.0, 0.05); g.add(hd);
      [[-0.04, "#ff5a6a"], [0.04, "#ffd84a"], [0, "#7ad86a"]].forEach(function (f) { g.add(mesh(sphere(0.04, 8, 6), std(f[1]), f[0], 0.01, 0.05)); });
    } else if (id === "broom") {
      g.add(mesh(new T.CylinderGeometry(0.015, 0.015, 0.8, 6), std("#a8703a"), 0, 0.1, 0));
      g.add(mesh(new T.ConeGeometry(0.09, 0.22, 10), std("#e8c868", { r: 1 }), 0, -0.38, 0));
    } else if (id === "wand") {
      g.add(mesh(new T.CylinderGeometry(0.012, 0.012, 0.32, 6), std("#ffffff"), 0, 0.05, 0));
      var st = mesh(puffyStar(0.06, 0.028, 0.01, 0.008), std("#ffd84a", { e: "#ffc020", ei: 0.4 }), 0, 0.24, 0); g.add(st);
    } else if (id === "lollipop") {
      g.add(mesh(new T.CylinderGeometry(0.01, 0.01, 0.3, 6), std("#ffffff"), 0, 0.05, 0));
      var lp = mesh(new T.CylinderGeometry(0.1, 0.1, 0.03, 20), std(col || "#ff8ab8", { r: 0.3 }), 0, 0.26, 0); lp.rotation.x = Math.PI / 2; g.add(lp);
    }
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }

  // ======================================================================== SNOOZE the marshmallow
  function buildSnooze() {
    var root = new T.Group(), P = {};
    var body = new T.Group(); root.add(body); P.body = body;
    var pts = [], R = 0.42, H = 0.7, rr = 0.14;
    pts.push(new T.Vector2(0, 0));
    for (var i = 0; i <= 8; i++) { var a = -Math.PI / 2 + i / 8 * Math.PI / 2; pts.push(new T.Vector2(R - rr + Math.cos(a) * rr, rr + Math.sin(a) * rr)); }
    for (i = 0; i <= 8; i++) { a = i / 8 * Math.PI / 2; pts.push(new T.Vector2(R - rr + Math.cos(a) * rr, H - rr + Math.sin(a) * rr)); }
    pts.push(new T.Vector2(0, H));
    var marsh = mesh(new T.LatheGeometry(pts, 40), std("#ffd0e0", { r: 0.95 })); body.add(marsh); P.marsh = marsh;
    var top = mesh(new T.CylinderGeometry(R - rr * 0.6, R - rr * 0.6, 0.01, 40), std("#ffe4ee", { r: 1 }), 0, H + 0.001, 0); body.add(top);
    // face on the front
    var fg = new T.Group(); fg.position.set(0, 0.36, R - 0.01); body.add(fg); P.faceG = fg;
    P.sleepEyes = [-1, 1].map(function (s) { var e = eye({ style: "sleepy", s: 1.3 }); e.position.set(0.12 * s, 0.04, 0.012); fg.add(e); return e; });
    P.openEyes = [-1, 1].map(function (s) { var e = eye({ s: 1.2 }); e.position.set(0.12 * s, 0.05, 0.02); e.visible = false; fg.add(e); return e; });
    [-1, 1].forEach(function (s) { var ck = mesh(sphere(0.05, 12, 8), BLUSH, 0.2 * s, -0.04, 0.01); ck.scale.set(1.4, 0.7, 0.2); fg.add(ck); });
    var mo = mesh(sphere(0.022, 10, 8), std("#c84a6a"), 0, -0.07, 0.012); mo.scale.set(1, 1.3, 0.3); fg.add(mo); P.mouth = mo;
    // the drool bubble that grows and shrinks while he sleeps
    var bub = mesh(sphere(0.06, 16, 12), new T.MeshStandardMaterial({ color: "#cfefff", transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.2, depthWrite: false }), 0.05, -0.07, 0.06); fg.add(bub); P.bubble = bub;
    // nightcap: a long striped cone flopping over to one side, with a pompom
    var capG = new T.Group(); capG.position.set(0, H - 0.04, 0); body.add(capG); P.cap = capG;
    var capPts = []; for (i = 0; i < 9; i++) { var k = i / 8; capPts.push(V(Math.sin(k * 1.6) * 0.5 * k, k * 0.55 + Math.sin(k * 3) * 0.03, -k * 0.12)); }
    var cv = new T.CatmullRomCurve3(capPts);
    for (i = 0; i < 8; i++) {
      var k0 = i / 8, p0 = cv.getPointAt(k0), r0 = 0.36 * (1 - k0) + 0.03;
      var seg = mesh(new T.CylinderGeometry(0.36 * (1 - (i + 1) / 8) + 0.03, r0, 0.09, 24), std(i % 2 ? "#ffffff" : "#7a9ae8", { r: 0.95 }));
      seg.position.copy(p0); var tan = cv.getTangentAt(Math.min(0.999, k0 + 0.03)); seg.quaternion.setFromUnitVectors(V(0, 1, 0), tan); capG.add(seg);
    }
    var pom = mesh(sphere(0.07, 12, 10), std("#ffd84a", { r: 1 })); pom.position.copy(cv.getPointAt(1)); capG.add(pom);
    // tiny arms (hugging a pillow) and feet
    P.arms = [-1, 1].map(function (s) { var sh = new T.Group(); sh.position.set(0.4 * s, 0.32, 0.05); body.add(sh); sh.add(mesh(capsule(0.05, 0.08, 8), std("#ffd0e0"), 0, -0.06, 0)); return { sh: sh, s: s }; });
    [-1, 1].forEach(function (s) { var f = mesh(sphere(0.08, 12, 8), std("#ffc0d4"), 0.16 * s, 0.03, 0.12); f.scale.set(1, 0.5, 1.4); body.add(f); });
    var pillow = mesh(new T.BoxGeometry(0.42, 0.14, 0.22), std("#ffffff", { r: 1 }), 0, 0.26, 0.48); pillow.scale.set(1, 1, 1); P.pillow = pillow; body.add(pillow);
    // floating Zs
    P.zs = [0, 1, 2].map(function (k) { var z = C.letterSprite("Z", "#bcd4ff", 0.3 + k * 0.08); root.add(z); z.userData.k = k; return z; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "snooze", mode: "sleep" };
    root.traverse(function (x) { if (x.isMesh && x.material !== BLUSH && !x.material.transparent) x.castShadow = true; });
    return root;
  }
  function wakeSnooze(o, awake) { var P = o.userData.parts; P.sleepEyes.forEach(function (e) { e.visible = !awake; }); P.openEyes.forEach(function (e) { e.visible = !!awake; }); P.bubble.visible = !awake; P.zs.forEach(function (z) { z.visible = !awake; }); o.userData.mode = awake ? "idle" : "sleep"; }

  // ======================================================================== TWINKLE and GLIMMER, the star sprites
  function buildStar(col, accent) {
    var root = new T.Group(), P = {};
    var body = new T.Group(); body.position.y = 0.9; root.add(body); P.body = body;
    var st = mesh(puffyStar(0.42, 0.22, 0.12, 0.09), std(col, { r: 0.35, e: col, ei: 0.35 })); body.add(st); P.star = st;
    var fg = new T.Group(); fg.position.z = 0.16; body.add(fg);
    P.eyes = [-1, 1].map(function (s) { var e = eye({ s: 1.0 }); e.position.set(0.09 * s, 0.03, 0.01); fg.add(e); return e; });
    [-1, 1].forEach(function (s) { var ck = mesh(sphere(0.04, 10, 8), BLUSH, 0.17 * s, -0.05, 0.005); ck.scale.set(1.3, 0.7, 0.2); fg.add(ck); });
    var m = mesh(new T.TorusGeometry(0.03, 0.008, 6, 12, Math.PI), INK, 0, -0.06, 0.01); m.rotation.z = Math.PI; fg.add(m);
    // a little crown of sparkles and a ribbon
    var bowM = std(accent, { r: 0.5 });
    var bowG = new T.Group(); bowG.position.set(0.2, 0.3, 0.06); bowG.rotation.z = -0.4; body.add(bowG);
    [-1, 1].forEach(function (s) { var lb = mesh(sphere(0.06, 12, 8), bowM, 0.06 * s, 0, 0); lb.scale.set(1.3, 0.8, 0.5); bowG.add(lb); });
    bowG.add(mesh(sphere(0.03, 8, 6), bowM));
    var glow = C.glowSprite(col, 2.0, 0.45); body.add(glow); P.glow = glow;
    P.arms = [-1, 1].map(function (s) { var sh = new T.Group(); sh.position.set(0.3 * s, -0.08, 0.05); body.add(sh); sh.add(mesh(capsule(0.035, 0.08, 8), std(col, { e: col, ei: 0.3 }), 0, -0.05, 0)); return { sh: sh, s: s }; });
    root.userData = { parts: P, t: Math.random() * 4, kind: "star", mode: "idle" };
    return root;
  }

  // ======================================================================== THE SCRIBBLERS
  // A grumpy knot of living ink: loops of black scribble, two white eyes with
  // tiny pupils, cross little brows, and four scribbly legs.
  var INKM = null;
  function inkMat() { if (!INKM) INKM = std("#1e1a2a", { r: 0.45, e: "#3a1a5a", ei: 0.25 }); return INKM; }
  function scribbleLoop(r, rng, n, thick) {
    var pts = [], k;
    for (k = 0; k < (n || 14); k++) { var a = k * 2.4 + rng() * 0.6, b = (rng() - 0.5) * 2.4; pts.push(V(Math.cos(a) * Math.cos(b) * r * (0.7 + rng() * 0.4), Math.sin(b) * r * 0.9, Math.sin(a) * Math.cos(b) * r * (0.7 + rng() * 0.4))); }
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), (n || 14) * 6, thick || 0.035, 6, true);
  }
  function buildScribbler(seed, size) {
    var rng = C.rng(seed || 7), root = new T.Group(), P = {}, sz = size || 1;
    var body = new T.Group(); body.position.y = 0.55 * sz; root.add(body); P.body = body;
    P.loops = [0, 1, 2].map(function (k) { var m = mesh(scribbleLoop(0.42 * sz, rng, 12, 0.032 * sz), inkMat()); body.add(m); return m; });
    var core = mesh(sphere(0.3 * sz, 16, 12), std("#2a2240", { r: 0.8 })); core.scale.set(1, 0.9, 0.8); body.add(core);
    var fg = new T.Group(); fg.position.set(0, 0.04 * sz, 0.27 * sz); body.add(fg); P.face = fg;
    P.eyes = [-1, 1].map(function (s) {
      var w = mesh(sphere(0.085 * sz, 14, 10), basic("#ffffff"), 0.1 * s * sz, 0.02 * sz, 0); w.scale.z = 0.5; fg.add(w);
      var p = mesh(sphere(0.034 * sz, 10, 8), basic("#1a1020"), 0.1 * s * sz + 0.01 * s * sz, 0.0, 0.04 * sz); fg.add(p);
      var br = mesh(new T.BoxGeometry(0.11 * sz, 0.025 * sz, 0.02 * sz), basic("#ffffff"), 0.1 * s * sz, 0.12 * sz, 0.02 * sz); br.rotation.z = 0.45 * s; fg.add(br);
      return { w: w, p: p, br: br, s: s };
    });
    var frown = mesh(new T.TorusGeometry(0.05 * sz, 0.012 * sz, 6, 14, Math.PI), basic("#ffffff"), 0, -0.1 * sz, 0.02 * sz); fg.add(frown); P.frown = frown;
    P.legs = [0, 1, 2, 3].map(function (k) {
      var x = (k % 2 ? 1 : -1) * 0.14 * sz, z = (k < 2 ? 0.08 : -0.1) * sz;
      var l = C.thread([V(x, 0.3 * sz, z), V(x * 1.4, 0.15 * sz, z + 0.04 * sz), V(x * 1.2, 0.02 * sz, z)], "#1e1a2a", { r: 0.025 * sz, core: "#1e1a2a", op: 1 });
      root.add(l); return l;
    });
    var glow = C.glowSprite("#7a3ab8", 1.6 * sz, 0); body.add(glow); P.glow = glow;
    root.userData = { parts: P, t: Math.random() * 4, kind: "scribbler", mode: "idle", sz: sz };
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return root;
  }
  // a scribbler that has been un-grumped: its loops turn into rainbow ribbons, and it smiles
  function cheerScribbler(o, k) {
    var P = o.userData.parts, cols = ["#ff6ab4", "#ffd84a", "#7ae0a0", "#7ab8ff", "#c88aff"];
    P.loops.forEach(function (l, i) { if (!l.userData.happy) { l.userData.happy = std(cols[(i + (o.userData.sz * 10 | 0)) % 5], { r: 0.4, e: cols[(i + 1) % 5], ei: 0.25 }); } l.material = k > 0.5 ? l.userData.happy : inkMat(); });
    P.frown.rotation.z = k > 0.5 ? Math.PI : 0;
    P.eyes.forEach(function (e) { e.br.visible = k <= 0.5; });
  }

  // ======================================================================== THE GRAND GRUDGE
  // A towering storm cloud of scribbles and torn notebook pages, with two
  // glowing eyes and a long grumpy mouth. Built big (about 9 units tall).
  function buildGrudge() {
    var rng = C.rng(99), root = new T.Group(), P = {};
    var body = new T.Group(); body.position.y = 5; root.add(body); P.body = body;
    var cloudM = std("#3a3450", { r: 1, flat: false }), cloudD = std("#2a2438", { r: 1 });
    for (var i = 0; i < 26; i++) { var a = rng() * Math.PI * 2, b = (rng() - 0.3) * 1.4, r = 2.2 + rng() * 1.2; var pf = mesh(sphere(1.1 + rng() * 0.9, 16, 12), i % 3 ? cloudM : cloudD, Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r * 0.8, Math.sin(a) * Math.cos(b) * r * 0.7 - 0.4); body.add(pf); }
    body.add(mesh(sphere(2.8, 28, 20), cloudM));
    P.loops = []; for (i = 0; i < 9; i++) { var lp = mesh(scribbleLoop(3.2 + rng() * 0.8, rng, 12, 0.09), inkMat()); body.add(lp); P.loops.push(lp); }
    // eyes and mouth on the front
    var fg = new T.Group(); fg.position.set(0, 0.4, 2.6); body.add(fg); P.face = fg;
    var eyeM = basic("#ff5ad0"), eyeC = basic("#fff0ff");
    P.eyes = [-1, 1].map(function (s) {
      var e = mesh(sphere(0.55, 20, 14), eyeM, 1.1 * s, 0.4, 0); e.scale.set(1.1, 0.7, 0.4); fg.add(e);
      var c = mesh(sphere(0.2, 12, 10), eyeC, 1.1 * s, 0.4, 0.2); fg.add(c);
      var br = mesh(new T.BoxGeometry(1.2, 0.2, 0.2), basic("#1a1020"), 1.1 * s, 1.0, 0.15); br.rotation.z = 0.4 * s; fg.add(br);
      var gl = C.glowSprite("#ff5ad0", 3.2, 0.7); gl.position.set(1.1 * s, 0.4, 0.3); fg.add(gl);
      return { e: e, c: c, br: br, gl: gl };
    });
    var mouth = mesh(new T.TorusGeometry(1.0, 0.13, 8, 24, Math.PI), basic("#1a1020"), 0, -0.9, 0.1); fg.add(mouth); P.mouth = mouth;
    // torn pages swirling around it
    var pageTex = C.canvasTex(64, 80, function (g, w, h) { g.fillStyle = "#f4eedc"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a8c0e8"; g.lineWidth = 2; for (var y = 12; y < h; y += 9) { g.beginPath(); g.moveTo(4, y); g.lineTo(w - 4, y); g.stroke(); } g.strokeStyle = "#2a2238"; g.lineWidth = 3; g.beginPath(); for (var k = 0; k < 6; k++) g.lineTo(8 + Math.random() * 48, 14 + Math.random() * 56); g.stroke(); });
    var pmat = new T.MeshStandardMaterial({ map: pageTex, side: T.DoubleSide, roughness: 0.9 });
    P.pages = []; for (i = 0; i < 30; i++) { var pg = new T.Mesh(new T.PlaneGeometry(0.5, 0.62), pmat); pg.userData = { a: rng() * 6.28, r: 4 + rng() * 2.4, y: (rng() - 0.5) * 6, sp: 0.4 + rng() * 0.6 }; root.add(pg); P.pages.push(pg); }
    var glow = C.glowSprite("#8a3ab8", 18, 0.25); body.add(glow); P.glow = glow;
    root.userData = { parts: P, t: 0, kind: "grudge", mode: "idle", calm: 0 };
    return root;
  }

  // ======================================================================== hats (Isla's souvenirs, and the critters' hats)
  var HATS = [
    { id: "bow", name: "Big Pink Bow", from: "the back of Isla's closet", world: "home" },
    { id: "boater", name: "Ferryman's Boater", from: "Ferdinand's spare hat box", world: "meadow" },
    { id: "cupcake", name: "Cupcake Hat", from: "Biscuit's bakery window", world: "town" },
    { id: "cloud", name: "Cloud Puff Hat", from: "a very small, very friendly cloud", world: "sky" },
    { id: "cap", name: "Sprinkleton Cup Cap", from: "Coach Clover's lost and found", world: "park" },
    { id: "nightcap", name: "Snooze's Nightcap", from: "under Snooze's giant pillow", world: "slumber" },
    { id: "starband", name: "Twin Star Headband", from: "the observatory telescope", world: "stars" },
    { id: "crown", name: "Grudge Castle Crown", from: "the top of the tallest tower", world: "castle" },
    { id: "flowercrown", name: "Jubilee Flower Crown", from: "the Jubilee flower stand", world: "jubilee" },
    { id: "beanie", name: "Mischa's Spare Beanie", from: "Mischa (earn 30 stars)", stars: 30 },
    { id: "chef", name: "Biscuit's Chef Hat", from: "Biscuit (earn 45 stars)", stars: 45 },
    { id: "strawberry", name: "Strawberry Hat", from: "the Mayor (earn 60 stars)", stars: 60 },
    { id: "rainbow", name: "Rainbow Halo", from: "everyone (earn every star)", stars: 78 },
  ];
  function buildHat(id, col) {
    var g = new T.Group();
    if (id === "chef") {
      var wm = std("#ffffff", { r: 0.9 });
      g.add(mesh(new T.CylinderGeometry(0.26, 0.27, 0.16, 24), wm, 0, 0.32, 0));
      [[0, 0.5, 0, 0.2], [0.14, 0.46, 0.05, 0.15], [-0.14, 0.46, 0.04, 0.15], [0.05, 0.47, -0.13, 0.15], [-0.07, 0.48, 0.13, 0.14]].forEach(function (b) { g.add(mesh(sphere(b[3], 14, 10), wm, b[0], b[1], b[2])); });
    } else if (id === "boater") {
      var straw = std(col || "#e8c878", { r: 0.95 });
      g.add(mesh(new T.CylinderGeometry(0.5, 0.5, 0.025, 30), straw, 0, 0.27, 0));
      g.add(mesh(new T.CylinderGeometry(0.27, 0.28, 0.16, 26), straw, 0, 0.36, 0));
      g.add(mesh(new T.CylinderGeometry(0.283, 0.283, 0.05, 26), std("#c83a5a"), 0, 0.31, 0));
    } else if (id === "beret") {
      var be = mesh(sphere(0.32, 22, 12), std(col || "#c83a5a", { r: 0.95 }), 0.05, 0.3, -0.02); be.scale.set(1.1, 0.35, 1.1); be.rotation.z = -0.25; g.add(be);
      g.add(mesh(new T.CylinderGeometry(0.015, 0.015, 0.06, 6), std(col || "#c83a5a"), 0.08, 0.42, 0));
    } else if (id === "flowercrown") {
      var cols = ["#ff7ab0", "#ffd84a", "#ffffff", "#c8a8ff", "#ff9a6a"];
      for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2, x = Math.sin(a) * 0.32, z = Math.cos(a) * 0.32; for (var p = 0; p < 5; p++) { var pa = p / 5 * 6.28; g.add(mesh(sphere(0.035, 8, 6), std(cols[i % 5]), x + Math.cos(pa) * 0.035, 0.26 + Math.sin(pa) * 0.035 * 0.4, z + Math.sin(pa) * 0.035)); } g.add(mesh(sphere(0.022, 6, 4), std("#ffd84a"), x, 0.27, z)); }
    } else if (id === "cap") {
      var cc = std(col || "#5ab8ff", { r: 0.8 });
      var dome = mesh(new T.SphereGeometry(0.33, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), cc, 0, 0.14, 0); g.add(dome);
      var bill = mesh(new T.CylinderGeometry(0.22, 0.22, 0.02, 20, 1, false, -Math.PI / 2, Math.PI), cc, 0, 0.16, 0.24); g.add(bill);
    } else if (id === "bonnet") {
      var bn = mesh(new T.SphereGeometry(0.38, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), std(col || "#ffd0e8", { r: 0.9 }), 0, 0.06, -0.06); bn.rotation.x = -0.45; g.add(bn);
      var rb = mesh(new T.TorusGeometry(0.36, 0.025, 6, 30), std("#ff7ab0"), 0, 0.05, 0.02); rb.rotation.x = 1.1; g.add(rb);
    } else if (id === "crown") {
      var gold = std("#ffd04a", { m: 0.8, r: 0.25, e: "#a87010", ei: 0.2 });
      g.add(mesh(new T.CylinderGeometry(0.24, 0.24, 0.1, 24, 1, true), gold, 0, 0.32, 0));
      for (i = 0; i < 6; i++) { var a2 = i / 6 * 6.28; g.add(mesh(new T.ConeGeometry(0.05, 0.13, 6), gold, Math.sin(a2) * 0.24, 0.42, Math.cos(a2) * 0.24)); g.add(mesh(sphere(0.025, 8, 6), std(["#ff5a8a", "#5ab8ff", "#7ae0a0"][i % 3]), Math.sin(a2) * 0.245, 0.33, Math.cos(a2) * 0.245)); }
    } else if (id === "bow") {
      var bm = std(col || "#ff7ab0", { r: 0.5 });
      var bg = new T.Group(); bg.position.set(-0.2, 0.3, 0.05); bg.rotation.z = 0.4; g.add(bg);
      [-1, 1].forEach(function (s) { var l = mesh(sphere(0.08, 12, 8), bm, 0.08 * s, 0, 0); l.scale.set(1.4, 0.8, 0.5); bg.add(l); });
      bg.add(mesh(sphere(0.04, 8, 6), bm));
    } else if (id === "strawberry") {
      var berry = mesh(sphere(0.34, 22, 16), std("#ff4a6a", { r: 0.5 }), 0, 0.28, -0.02); berry.scale.set(1.05, 0.8, 1.05); g.add(berry);
      for (i = 0; i < 26; i++) { var a3 = i * 2.4, b3 = 0.2 + (i % 5) * 0.12; g.add(mesh(sphere(0.012, 6, 4), std("#ffe68a"), Math.cos(a3) * 0.35 * Math.cos(b3) * 1.05, 0.28 + Math.sin(b3) * 0.27, Math.sin(a3) * 0.35 * Math.cos(b3) * 1.05 - 0.02)); }
      for (i = 0; i < 6; i++) { var a4 = i / 6 * 6.28, lf = mesh(new T.ConeGeometry(0.06, 0.18, 4), std("#4ab85a"), Math.sin(a4) * 0.08, 0.52, Math.cos(a4) * 0.08); lf.rotation.set(Math.cos(a4) * 1.2, 0, -Math.sin(a4) * 1.2); g.add(lf); }
      g.add(mesh(new T.CylinderGeometry(0.02, 0.025, 0.12, 6), std("#3a8a3a"), 0, 0.6, 0));
    } else if (id === "cupcake") {
      g.add(mesh(new T.CylinderGeometry(0.3, 0.24, 0.16, 20), std("#ffb8d8"), 0, 0.3, 0));
      for (i = 0; i < 3; i++) C.put(g, mesh(new T.TorusGeometry(0.26 - i * 0.07, 0.07, 10, 24), std("#fff4f8"), 0, 0.42 + i * 0.07, 0)).rotation.x = Math.PI / 2;
      g.add(mesh(sphere(0.06, 10, 8), std("#ff3a5a", { r: 0.3 }), 0, 0.64, 0));
    } else if (id === "nightcap") {
      var nc = std("#7a9ae8", { r: 0.95 });
      var cone = mesh(new T.ConeGeometry(0.33, 0.6, 22), nc, 0, 0.5, -0.05); cone.rotation.x = -0.6; cone.rotation.z = 0.4; g.add(cone);
      C.put(g, mesh(new T.TorusGeometry(0.31, 0.05, 8, 26), std("#ffffff"), 0, 0.24, 0)).rotation.x = Math.PI / 2;
      g.add(mesh(sphere(0.07, 10, 8), std("#ffd84a"), -0.22, 0.65, -0.32));
    } else if (id === "cloud") {
      var cm = std("#ffffff", { r: 1, e: "#e8f4ff", ei: 0.2 });
      [[0, 0.36, 0, 0.2], [0.18, 0.32, 0, 0.15], [-0.18, 0.32, 0, 0.15], [0.08, 0.42, -0.1, 0.14], [-0.1, 0.4, 0.1, 0.13]].forEach(function (b) { g.add(mesh(sphere(b[3], 14, 10), cm, b[0], b[1], b[2])); });
    } else if (id === "starband") {
      C.put(g, mesh(new T.TorusGeometry(0.33, 0.02, 6, 30), std("#ffffff"), 0, 0.22, 0)).rotation.x = Math.PI / 2;
      [-1, 1].forEach(function (s) { g.add(mesh(new T.CylinderGeometry(0.008, 0.008, 0.25, 4), std("#ffffff"), 0.15 * s, 0.4, 0)); g.add(mesh(puffyStar(0.07, 0.033, 0.015, 0.01), std(s > 0 ? "#ffd84a" : "#ffa8d8", { e: s > 0 ? "#ffd84a" : "#ffa8d8", ei: 0.4 }), 0.15 * s, 0.55, 0)); });
    } else if (id === "beanie") {
      var bk = std("#2a2238", { r: 0.95 });
      var cp = mesh(new T.SphereGeometry(0.36, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), bk, 0, 0.12, -0.02); cp.scale.set(1.05, 1.1, 1.05); g.add(cp);
      C.put(g, mesh(new T.TorusGeometry(0.36, 0.05, 8, 30), std("#3a3050"), 0, 0.13, -0.02)).rotation.x = Math.PI / 2;
      var pt = mesh(puffyStar(0.07, 0.033, 0.012, 0.008), std("#ff6ab4"), 0.12, 0.28, 0.3); pt.rotation.x = -0.6; g.add(pt);
      g.add(mesh(sphere(0.07, 10, 8), std("#ff6ab4", { r: 1 }), 0, 0.5, -0.05));
    } else if (id === "rainbow") {
      ["#ff5a6a", "#ffa84a", "#ffe04a", "#6ad87a", "#5ab0ff", "#a87aff"].forEach(function (c, k) { var arc = mesh(new T.TorusGeometry(0.38 - k * 0.035, 0.018, 6, 28, Math.PI), std(c, { e: c, ei: 0.2 }), 0, 0.22, -0.02); g.add(arc); });
    }
    g.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    return g;
  }
  function wearHat(isla, id) {
    var head = isla.userData.parts.head;
    if (isla.userData.hat) { head.remove(isla.userData.hat); isla.userData.hat = null; }
    if (id) { var h = buildHat(id); head.add(h); isla.userData.hat = h; }
  }

  // ======================================================================== animation
  function animate(o, dt) {
    var U = o.userData, P = U.parts; if (!P) return;
    var k = U.kind;
    if (k === "person") { TEAM.animate(o, dt); return; }
    U.t += dt; var t = U.t, walk = U.mode === "walk", m = U.mode;
    if (k === "mischa") {
      var fly = m === "fly";
      var hop = walk ? Math.abs(Math.sin(t * 9)) * 0.12 : m === "cheer" || m === "happy" ? Math.abs(Math.sin(t * 8)) * 0.28 : fly ? 0.35 + Math.sin(t * 3) * 0.08 : m === "scared" ? Math.abs(Math.sin(t * 22)) * 0.04 : Math.sin(t * 2) * 0.012;
      P.body.position.y = hop;
      P.wings.forEach(function (w) { w.g.rotation.y = w.s * (fly || m === "cheer" ? 0.2 + Math.sin(t * 22) * 0.7 : -0.25 + Math.sin(t * 2.4) * 0.12); });
      P.ears.forEach(function (e, i) { e.g.rotation.z = -e.s * (0.45 + Math.sin(t * (walk ? 9 : 2.2) + i) * (walk ? 0.12 : 0.05)) + (m === "scared" || m === "sulk" ? e.s * 0.4 : 0); });
      var draw = m === "cast" || m === "draw";
      P.arms.forEach(function (a) {
        var z = a.s * 0.45;
        if (m === "cheer") z = a.s * (2.5 + Math.sin(t * 12 + a.s) * 0.2);
        else if (draw) z = a.s > 0 ? 1.3 + Math.sin(t * 14) * 0.15 : -0.9 - Math.sin(t * 14) * 0.2;
        else if (m === "scheme") z = a.s * (0.9 + Math.sin(t * 10 + (a.s > 0 ? 0 : Math.PI)) * 0.15);
        else if (m === "scared") z = a.s * 2.7;
        else if (m === "point") z = a.s > 0 ? 1.6 : 0.4 * a.s;
        else if (walk) z = a.s * (0.45 + Math.sin(t * 9 + a.s) * 0.2);
        a.sh.rotation.z = z; a.sh.rotation.x = m === "scheme" ? -0.8 : 0;
      });
      P.legs.forEach(function (l, i) { l.hip.rotation.x = walk ? Math.sin(t * 9 + i * Math.PI) * 0.55 : fly ? 0.3 + Math.sin(t * 3 + i) * 0.15 : 0; });
      P.book.visible = draw || m === "scheme" || !!U.book;
      var angry = m === "scheme" || m === "sulk" || m === "grump";
      P.brows.forEach(function (b) { b.rotation.z = angry ? -0.5 * b.userData.s : m === "scared" || m === "sad" ? 0.4 * b.userData.s : 0; });
      P.head.rotation.z = m === "sulk" ? 0.22 : Math.sin(t * 1.3) * 0.05;
      P.head.rotation.x = m === "sad" ? 0.25 : 0;
      P.pom.position.y = 0.5 + Math.sin(t * 5) * 0.015;
      return;
    }
    if (k === "critter") {
      var bounce = walk ? Math.abs(Math.sin(t * 8)) * 0.08 : m === "cheer" || m === "happy" ? Math.abs(Math.sin(t * 7)) * 0.22 : Math.sin(t * 2) * 0.01;
      P.body.position.y = (U.bodyY || 0) + bounce + (U.cloud ? Math.sin(t * 1.6) * 0.06 : 0);
      if (P.cloud) { P.cloud.position.y = 0.02 + Math.sin(t * 1.6) * 0.06; P.cloud.rotation.y = Math.sin(t * 0.7) * 0.15; }
      P.arms.forEach(function (a) {
        var z = a.s * 0.35;
        if (m === "cheer" || m === "happy") z = a.s * (2.4 + Math.sin(t * 10 + a.s) * 0.25);
        else if (m === "cast") z = a.s > 0 ? 1.7 + Math.sin(t * 12) * 0.2 : 0.35 * a.s;
        else if (m === "wave") z = a.s > 0 ? 2.5 + Math.sin(t * 9) * 0.35 : 0.35 * a.s;
        else if (m === "work") z = a.s * (0.9 + Math.sin(t * 9 + (a.s > 0 ? 0 : 2)) * 0.4);
        else if (walk) z = a.s * (0.35 + Math.sin(t * 8 + a.s) * 0.15);
        a.sh.rotation.z = z; a.sh.rotation.x = m === "work" ? -0.9 : walk ? Math.sin(t * 8 + (a.s > 0 ? Math.PI : 0)) * 0.4 : 0;
      });
      P.legs.forEach(function (l, i) { l.hip.rotation.x = walk && !U.cloud ? Math.sin(t * 8 + i * Math.PI) * 0.5 : 0; });
      P.ears.forEach(function (e, i) { e.g.rotation.x = Math.sin(t * 2 + i) * 0.06; });
      P.head.rotation.z = Math.sin(t * 1.1 + 1) * 0.05 + (m === "sad" ? 0.2 : 0);
      P.head.rotation.x = m === "sad" ? 0.25 : 0;
      return;
    }
    if (k === "snooze") {
      var asleep = m === "sleep";
      var br = asleep ? Math.sin(t * 1.4) : Math.sin(t * 3) * 0.3;
      P.marsh.scale.set(1 + br * 0.03, 1 - br * 0.025, 1 + br * 0.03);
      P.body.position.y = m === "walk" ? Math.abs(Math.sin(t * 6)) * 0.06 : m === "cheer" ? Math.abs(Math.sin(t * 7)) * 0.18 : 0;
      P.bubble.scale.setScalar(asleep ? 0.6 + (br + 1) * 0.5 : 0.01);
      P.cap.rotation.z = Math.sin(t * 0.9) * 0.06;
      P.zs.forEach(function (z) { var q = (t * 0.35 + z.userData.k / 3) % 1; z.position.set(0.3 + q * 0.5, 0.8 + q * 0.9, 0.1); z.material.opacity = asleep ? Math.sin(q * Math.PI) : 0; });
      P.arms.forEach(function (a) { a.sh.rotation.z = m === "cheer" ? a.s * 2.4 : a.s * (asleep ? -0.3 : 0.2) + Math.sin(t * 2 + a.s) * 0.05; });
      P.pillow.visible = asleep || !!U.pillow;
      return;
    }
    if (k === "star") {
      P.body.position.y = 0.9 + Math.sin(t * 2.2) * 0.12 + (m === "cheer" ? Math.abs(Math.sin(t * 8)) * 0.3 : 0);
      P.body.rotation.z = Math.sin(t * 1.4) * 0.12 + (m === "cheer" ? t * 6 : 0) % (Math.PI * 2);
      if (m !== "cheer") P.body.rotation.z = Math.sin(t * 1.4) * 0.12;
      P.glow.material.opacity = 0.4 + Math.sin(t * 3) * 0.1;
      P.arms.forEach(function (a) { a.sh.rotation.z = a.s * (m === "cheer" || m === "cast" ? 2.3 : 0.4 + Math.sin(t * 3 + a.s) * 0.15); });
      return;
    }
    if (k === "scribbler") {
      var jit = m === "hit" ? 0.2 : 0.04;
      P.body.position.y = 0.55 * U.sz + (walk ? Math.abs(Math.sin(t * 12)) * 0.12 : Math.abs(Math.sin(t * 5)) * 0.05) * U.sz;
      P.loops.forEach(function (l, i) { l.rotation.y = t * (0.6 + i * 0.4) * (i % 2 ? -1 : 1); l.rotation.x = Math.sin(t * 1.3 + i) * 0.4; l.position.x = (Math.random() - 0.5) * jit * U.sz; });
      P.eyes.forEach(function (e) { e.p.position.x = e.w.position.x + Math.sin(t * 1.7) * 0.02 * U.sz; });
      P.glow.material.opacity = U.lit ? 0.7 + Math.sin(t * 8) * 0.25 : 0;
      return;
    }
    if (k === "grudge") {
      var calm = U.calm || 0;
      P.body.position.y = 5 + Math.sin(t * 0.8) * 0.3;
      P.body.rotation.y = Math.sin(t * 0.3) * 0.08;
      P.loops.forEach(function (l, i) { l.rotation.y = t * (0.2 + i * 0.05) * (i % 2 ? -1 : 1) * (1 - calm * 0.8); l.rotation.z = Math.sin(t * 0.5 + i) * 0.3; });
      P.pages.forEach(function (pg) { var u = pg.userData; u.a += dt * u.sp * (1 - calm * 0.7); pg.position.set(Math.cos(u.a) * u.r, 5 + u.y + Math.sin(u.a * 2) * 0.5, Math.sin(u.a) * u.r * 0.7); pg.rotation.set(u.a * 2, u.a, u.a * 0.5); });
      P.mouth.rotation.z = calm > 0.5 ? Math.PI : 0;
      P.eyes.forEach(function (e) { e.gl.material.opacity = 0.5 + Math.sin(t * 3) * 0.2; e.br.visible = calm < 0.5; });
      return;
    }
  }

  // ======================================================================== the cast, built once
  var M = {};
  var PEOPLE = {
    biscuit: { fur: "#fff2dc", light: "#fffaf0", inner: "#ffb8c8", ear: "cat", earTips: "#d8a06a", eyes: "dot", mouth: "w", nose: "#ff9ab0", outfit: { kind: "apron", color: "#ffffff", color2: "#ff6a8a", pattern: "strawberry" }, hat: "chef", holds: "whisk", tail: "cat", tailColor: "#e8b880", stripes: "#e8b880" },
    puff: { fur: "#a8ecd2", light: "#f4fffa", inner: "#ffc8dc", ear: "dog", earColor: "#7ad0b0", mouth: "smile", nose: "#5a8a7a", outfit: { kind: "scarf", color: "#ffd84a", color2: "#ff9a4a" }, tail: "puff", cloud: true },
    ferdinand: { fur: "#8ac85a", light: "#e8f4c8", ear: "frog", eyes: "sleepy", outfit: { kind: "vest", color: "#e8564a", color2: "#3a5ab8" }, hat: "boater", holds: "oar", mustache: "#6a4a2a", scale: 1.1 },
  };
  function build() {
    M.mischa = buildMischa();
    M.biscuit = critter(PEOPLE.biscuit);
    M.puff = critter(PEOPLE.puff);
    M.snooze = buildSnooze(); M.snooze.scale.setScalar(0.9);
    M.twinkle = buildStar("#ffd84a", "#5ab0ff");
    M.glimmer = buildStar("#ffa8d8", "#a87aff"); M.glimmer.scale.setScalar(0.9);
    return M;
  }
  var FLY = { twinkle: true, glimmer: true };

  return {
    build: build, M: M, animate: animate, bake: bake, decal: decal, onSurf: onSurf, face: face, eye: eye,
    buildMischa: buildMischa, critter: critter, prop: prop, PEOPLE: PEOPLE, buildSnooze: buildSnooze, wakeSnooze: wakeSnooze, buildStar: buildStar,
    buildScribbler: buildScribbler, cheerScribbler: cheerScribbler, buildGrudge: buildGrudge, scribbleLoop: scribbleLoop, inkMat: inkMat,
    starShape: starShape, puffyStar: puffyStar, heartShape: heartShape,
    HATS: HATS, buildHat: buildHat, wearHat: wearHat, FLY: FLY,
  };
})();
