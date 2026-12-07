// ============================================================================
//  ISLA AND THE GREAT JUMBLE — CHARACTERS
//  Isla (green glasses, brown-to-blond hair), Pip the paper bird, the Heart
//  Stones, and the three foes: the Ink Kraken, the Frost Wyrm, the Inkshade.
//  Every model faces +z with its feet at y = 0.
// ============================================================================
window.CHARS = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;

  // vertex-colour a geometry by height: stops = [[y, "#hex"], ...] (low to high)
  function gradeY(g, stops) {
    var p = g.attributes.position, cols = new Float32Array(p.count * 3), a = new T.Color(), b = new T.Color();
    for (var i = 0; i < p.count; i++) {
      var y = p.getY(i), k = 0;
      while (k < stops.length - 2 && y > stops[k + 1][0]) k++;
      var s0 = stops[k], s1 = stops[k + 1], t = C.clamp((y - s0[0]) / (s1[0] - s0[0]), 0, 1);
      a.set(s0[1]); b.set(s1[1]); a.lerp(b, t);
      cols[i * 3] = a.r; cols[i * 3 + 1] = a.g; cols[i * 3 + 2] = a.b;
    }
    g.setAttribute("color", new T.BufferAttribute(cols, 3));
    return g;
  }

  // ======================================================================== ISLA
  var HAIR_ROOT = "#6e4626", HAIR_MID = "#b07a3e", HAIR_TIP = "#f2d488";
  function buildIsla() {
    var root = new T.Group(), P = {};
    root.userData.parts = P;
    var skin = std("#f6cfae", { r: 0.62 });
    var coat = std("#6b4fd8", { r: 0.62 }), coatDark = std("#4a33a8", { r: 0.7 });
    var gold = std("#ffc84a", { r: 0.3, m: 0.75 });
    var cream = std("#fbf2df", { r: 0.8 });
    var legM = std("#3a2f5e", { r: 0.75 });
    var bootM = std("#7a4a2a", { r: 0.55 });
    var hair = std("#ffffff", { vc: true, r: 0.5 });

    var body = new T.Group(); root.add(body); P.body = body;

    // ---- legs
    function leg(s) {
      var hip = new T.Group(); hip.position.set(0.11 * s, 0.66, 0); body.add(hip);
      hip.add(mesh(capsule(0.085, 0.2), legM, 0, -0.14, 0));
      var knee = new T.Group(); knee.position.y = -0.3; hip.add(knee);
      knee.add(mesh(capsule(0.08, 0.18), legM, 0, -0.12, 0));
      var boot = mesh(sphere(0.12, 20, 14), bootM, 0, -0.29, 0.045); boot.scale.set(0.95, 0.75, 1.35); knee.add(boot);
      var cuff = mesh(new T.CylinderGeometry(0.1, 0.095, 0.08, 18), std("#9a6238", { r: 0.5 }), 0, -0.2, 0.0); knee.add(cuff);
      return { hip: hip, knee: knee };
    }
    P.lLeg = leg(-1); P.rLeg = leg(1);

    // ---- tunic / coat (lathe, flared skirt)
    var torso = new T.Group(); torso.position.y = 0.66; body.add(torso); P.torso = torso;
    var prof = [[0.0, 0.0], [0.31, -0.02], [0.33, 0.04], [0.27, 0.16], [0.22, 0.3], [0.21, 0.42], [0.22, 0.52], [0.2, 0.6], [0.11, 0.66], [0.0, 0.67]];
    var coatG = new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1] - 0.1); }), 32);
    var tunic = mesh(coatG, coat); tunic.scale.set(1, 1, 0.86); torso.add(tunic);
    // golden hem + belt
    var hem = mesh(new T.TorusGeometry(0.315, 0.018, 8, 40), gold, 0, -0.1, 0); hem.rotation.x = Math.PI / 2; hem.scale.set(1, 0.86, 1); torso.add(hem);
    var belt = mesh(new T.TorusGeometry(0.225, 0.035, 10, 36), std("#5a3518", { r: 0.5 }), 0, 0.2, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.86, 1.6); torso.add(belt);
    var buckle = mesh(new T.BoxGeometry(0.09, 0.08, 0.03), gold, 0, 0.2, 0.2); torso.add(buckle);
    // coat front opening shows the cream shirt
    var shirt = mesh(new T.PlaneGeometry(0.12, 0.3), cream, 0, 0.42, 0.188); torso.add(shirt);
    [0.33, 0.42, 0.51].forEach(function (y) { torso.add(mesh(sphere(0.018, 10, 8), gold, 0, y, 0.195)); });
    // collar + scarf
    var scarfM = std("#3fae5e", { r: 0.85 });
    var scarf = mesh(new T.TorusGeometry(0.15, 0.06, 12, 28), scarfM, 0, 0.6, 0); scarf.rotation.x = Math.PI / 2 - 0.15; torso.add(scarf);
    var tailS = mesh(capsule(0.045, 0.16), scarfM, 0.09, 0.48, 0.17); tailS.rotation.z = 0.25; tailS.rotation.x = 0.2; torso.add(tailS);
    var thimble = mesh(new T.CylinderGeometry(0.022, 0.028, 0.045, 12), std("#e8ecf2", { m: 0.9, r: 0.25 }), 0.12, 0.38, 0.2); torso.add(thimble);
    // satchel
    var strap = mesh(new T.TorusGeometry(0.29, 0.016, 6, 40), std("#6b3f1d"), 0, 0.33, 0); strap.rotation.set(0.1, 0, 0.85); strap.scale.set(1, 1, 0.75); torso.add(strap);
    var bag = mesh(new T.BoxGeometry(0.2, 0.16, 0.08), std("#8a5a2b", { r: 0.6 }), -0.25, 0.08, 0.1); bag.rotation.y = -0.6; torso.add(bag);
    var flap = mesh(new T.BoxGeometry(0.21, 0.08, 0.085), std("#6e4320", { r: 0.6 }), -0.25, 0.13, 0.105); flap.rotation.y = -0.6; torso.add(flap);

    // ---- cape (animated cloth)
    var capeG = new T.PlaneGeometry(0.62, 0.78, 8, 10);
    capeG.translate(0, -0.39, 0);
    var capeM = std("#24317f", { r: 0.8, side: T.DoubleSide });
    var cape = mesh(capeG, capeM, 0, 0.6, -0.2); cape.castShadow = true;
    cape.userData.base = capeG.attributes.position.array.slice();
    torso.add(cape); P.cape = cape;
    var capeIn = std("#d8a33a", { r: 0.5, m: 0.4 });
    var clasp = mesh(new T.OctahedronGeometry(0.05), capeIn, 0, 0.62, 0.17); torso.add(clasp);

    // ---- arms
    function arm(s) {
      var sh = new T.Group(); sh.position.set(0.25 * s, 0.56, 0); torso.add(sh);
      sh.add(mesh(capsule(0.075, 0.16), coat, 0, -0.1, 0));
      var elbow = new T.Group(); elbow.position.y = -0.24; sh.add(elbow);
      elbow.add(mesh(capsule(0.068, 0.12), coat, 0, -0.08, 0));
      var cuff = mesh(new T.TorusGeometry(0.07, 0.02, 8, 18), gold, 0, -0.16, 0); cuff.rotation.x = Math.PI / 2; elbow.add(cuff);
      var hand = mesh(sphere(0.075, 16, 12), skin, 0, -0.23, 0.01); elbow.add(hand);
      var grip = new T.Group(); grip.position.set(0, -0.26, 0.04); elbow.add(grip);
      return { sh: sh, elbow: elbow, grip: grip, hand: hand };
    }
    P.lArm = arm(-1); P.rArm = arm(1);

    // ---- the Lexicon (held in the left hand)
    var book = new T.Group();
    var cover = std("#7b2d4a", { r: 0.5 });
    book.add(mesh(new T.BoxGeometry(0.26, 0.04, 0.2), cover, 0, -0.02, 0));
    book.add(mesh(new T.BoxGeometry(0.24, 0.04, 0.185), cream, 0.005, 0.015, 0));
    book.add(mesh(new T.BoxGeometry(0.26, 0.012, 0.2), cover, 0, 0.04, 0));
    var gem = mesh(new T.OctahedronGeometry(0.035), std("#9ff3ff", { e: "#58d8ff", ei: 1.6, r: 0.1 }), 0, 0.05, 0); gem.scale.y = 0.5; book.add(gem);
    var bookGlow = C.glowSprite("#8fe3ff", 0.7, 0.0); bookGlow.position.y = 0.1; book.add(bookGlow);
    book.rotation.set(0.2, 0, 1.4); book.position.set(0.02, -0.02, 0.06);
    P.lArm.grip.add(book); P.book = book; P.bookGlow = bookGlow;

    // ---- head
    var neck = mesh(new T.CylinderGeometry(0.065, 0.07, 0.1, 14), skin, 0, 0.7, 0); torso.add(neck);
    var head = new T.Group(); head.position.y = 1.38; body.add(head); P.head = head;
    var skull = mesh(sphere(0.34, 40, 30), skin); skull.scale.set(1, 0.97, 0.95); head.add(skull);
    var jaw = mesh(sphere(0.26, 24, 18), skin, 0, -0.1, 0.06); jaw.scale.set(1.02, 0.85, 0.9); head.add(jaw);
    [-1, 1].forEach(function (s) { var ear = mesh(sphere(0.06, 12, 10), skin, 0.33 * s, -0.03, 0); ear.scale.set(0.55, 1, 0.8); head.add(ear); });
    // eyes (big, warm hazel)
    var white = std("#ffffff", { r: 0.2 }), iris = std("#6b8e3a", { r: 0.25 }), pupil = std("#1a1410", { r: 0.2 });
    var shine = new T.MeshBasicMaterial({ color: "#ffffff" });
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      var e = new T.Group(); e.position.set(0.125 * s, -0.01, 0.285); e.rotation.y = 0.2 * s;
      var w = mesh(sphere(0.072, 20, 14), white); w.scale.set(1, 1.18, 0.5); e.add(w);
      var ir = mesh(sphere(0.054, 20, 14), iris, 0, -0.008, 0.026); ir.scale.set(1, 1.12, 0.45); e.add(ir);
      var pu = mesh(sphere(0.03, 14, 10), pupil, 0, -0.008, 0.042); pu.scale.set(1, 1.12, 0.45); e.add(pu);
      e.add(mesh(sphere(0.016, 10, 8), shine, 0.022, 0.026, 0.05));
      e.add(mesh(sphere(0.008, 8, 6), shine, -0.018, -0.03, 0.05));
      var lid = mesh(new T.SphereGeometry(0.076, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), skin, 0, 0.012, 0); lid.scale.set(1.02, 1.2, 0.56); e.add(lid);
      var lash = mesh(new T.TorusGeometry(0.066, 0.009, 6, 18, Math.PI * 0.9), pupil, 0, 0.01, 0.022); lash.rotation.z = Math.PI * 0.05; lash.scale.y = 1.15; e.add(lash);
      var brow = mesh(capsule(0.012, 0.07, 8), std(HAIR_MID), 0, 0.125, 0.02); brow.rotation.z = Math.PI / 2 + 0.15 * s; e.add(brow);
      head.add(e); P.eyes.push(e);
      var cheek = mesh(new T.CircleGeometry(0.05, 20), std("#ff8c9e", { op: 0.45, r: 1 }), 0.2 * s, -0.11, 0.28);
      cheek.rotation.y = 0.6 * s; cheek.castShadow = false; head.add(cheek);
    });
    // freckles
    [[-0.17, -0.07], [-0.2, -0.09], [-0.15, -0.1], [0.17, -0.07], [0.2, -0.09], [0.15, -0.1]].forEach(function (f) {
      var fr = mesh(new T.CircleGeometry(0.007, 8), std("#c98a62"), f[0], f[1], 0.31 - Math.abs(f[0]) * 0.18); fr.rotation.y = f[0] * 3; fr.castShadow = false; head.add(fr);
    });
    var nose = mesh(sphere(0.028, 12, 10), skin, 0, -0.07, 0.33); nose.scale.set(1.15, 0.85, 0.8); head.add(nose);
    var mouth = mesh(new T.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), std("#9b3344", { r: 0.5 }), 0, -0.145, 0.305);
    mouth.rotation.z = Math.PI; mouth.rotation.x = -0.25; head.add(mouth); P.mouth = mouth;
    var openM = mesh(new T.CircleGeometry(0.045, 20, Math.PI, Math.PI), std("#7a2236"), 0, -0.14, 0.312); openM.visible = false; head.add(openM); P.openMouth = openM;

    // ---- green glasses
    var frame = std("#1fae55", { r: 0.25, m: 0.35 }), lens = std("#d8ffe9", { op: 0.18, r: 0.02, m: 0.2 });
    var glasses = new T.Group();
    [-1, 1].forEach(function (s) {
      var ring = mesh(new T.TorusGeometry(0.085, 0.017, 10, 30), frame, 0.125 * s, -0.005, 0.335); glasses.add(ring);
      var l = mesh(new T.CircleGeometry(0.08, 26), lens, 0.125 * s, -0.005, 0.333); l.castShadow = false; glasses.add(l);
      var armG = mesh(new T.BoxGeometry(0.014, 0.014, 0.3), frame, 0.215 * s, 0.005, 0.18); armG.rotation.y = 0.06 * s; glasses.add(armG);
      var hinge = mesh(sphere(0.02, 10, 8), frame, 0.205 * s, -0.005, 0.33); glasses.add(hinge);
    });
    var bridge = mesh(new T.TorusGeometry(0.03, 0.012, 8, 14, Math.PI), frame, 0, 0.005, 0.345); glasses.add(bridge);
    head.add(glasses); P.glasses = glasses;

    // ---- hair: brown at the roots fading to honey blond at the tips
    var hairGroup = new T.Group(); head.add(hairGroup); P.hair = hairGroup;
    var capG = new T.SphereGeometry(0.37, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55);
    gradeY(capG, [[0.0, "#c08a48"], [0.22, HAIR_MID], [0.37, HAIR_ROOT]]);
    var capM = mesh(capG, hair, 0, 0.0, -0.01); capM.rotation.x = -0.32; capM.scale.set(1.04, 1.02, 1.05); hairGroup.add(capM);
    // back of the head
    var backG = new T.SphereGeometry(0.375, 32, 20, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.2, Math.PI * 0.55);
    gradeY(backG, [[-0.3, HAIR_MID], [0.1, HAIR_ROOT]]);
    var back = mesh(backG, hair, 0, 0.0, -0.01); back.material = hair.clone(); back.material.side = T.DoubleSide; hairGroup.add(back);
    // side-swept bangs
    var bangs = [[-0.2, 0.2, 0.25, 0.13, -0.5], [-0.07, 0.25, 0.29, 0.14, -0.35], [0.07, 0.24, 0.29, 0.13, -0.2], [0.2, 0.18, 0.25, 0.12, 0.1], [0.28, 0.08, 0.18, 0.09, 0.4]];
    bangs.forEach(function (b) {
      var g = gradeY(new T.SphereGeometry(b[3], 18, 12), [[-b[3], "#d6a85c"], [b[3], HAIR_MID]]);
      var o = mesh(g, hair, b[0], b[1] - 0.01, b[2] - 0.03); o.scale.set(1.35, 0.5, 0.6); o.rotation.z = b[4]; hairGroup.add(o);
    });
    // long wavy locks
    P.locks = [];
    function lock(len, r, wave) {
      var g = new T.CylinderGeometry(r, r * 0.28, len, 10, 14, false);
      g.translate(0, -len / 2, 0);
      var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) {
        var y = p.getY(i), k = -y / len;
        p.setX(i, p.getX(i) + Math.sin(k * Math.PI * 2.2 + wave) * 0.035 * k);
        p.setZ(i, p.getZ(i) * 0.7 + Math.cos(k * Math.PI * 2 + wave) * 0.02 * k);
      }
      g.computeVertexNormals();
      gradeY(g, [[-len, HAIR_TIP], [-len * 0.55, "#d3a85a"], [-len * 0.2, HAIR_MID], [0, HAIR_ROOT]]);
      return g;
    }
    for (var i = 0; i < 13; i++) {
      var a = Math.PI * (0.62 + (i / 12) * 0.76);          // around the back
      var side = Math.abs(Math.cos(a));
      var len = 0.62 + (1 - side) * 0.12 + (i % 2) * 0.05;
      var l = mesh(lock(len, 0.085 + (i % 3) * 0.008, i * 1.7), hair, Math.cos(a) * 0.3, 0.06, Math.sin(a) * 0.3 - 0.02);
      l.rotation.z = Math.cos(a) * 0.22; l.rotation.x = -Math.sin(a) * 0.14;
      l.userData.rz = l.rotation.z; l.userData.rx = l.rotation.x; l.userData.ph = i;
      hairGroup.add(l); P.locks.push(l);
    }
    // front locks framing the face
    [-1, 1].forEach(function (s) {
      var l = mesh(lock(0.5, 0.07, s * 2), hair, 0.3 * s, 0.05, 0.12);
      l.rotation.z = 0.12 * s; l.userData.rz = l.rotation.z; l.userData.rx = 0; l.userData.ph = s * 3;
      hairGroup.add(l); P.locks.push(l);
    });
    // star clip
    var clipShape = new T.Shape();
    for (var k = 0; k < 10; k++) { var ang = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 0.025 : 0.06; clipShape[k ? "lineTo" : "moveTo"](Math.cos(ang) * rr, Math.sin(ang) * rr); }
    var clip = mesh(new T.ExtrudeGeometry(clipShape, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }), gold, -0.24, 0.2, 0.22);
    clip.rotation.y = -0.6; hairGroup.add(clip);

    root.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    root.userData.t = 0; root.userData.mode = "idle"; root.userData.speed = 0; root.userData.cast = 0;
    return root;
  }

  // mode: idle | walk | cast | hit | cheer | fly | sit | kneel | wave
  function animIsla(av, dt) {
    var P = av.userData.parts, U = av.userData;
    U.t += dt;
    var t = U.t, m = U.mode, sp = U.speed || 0;
    U.walkPh = (U.walkPh || 0) + dt * (4 + sp * 1.6) * (m === "walk" ? 1 : 0);
    var w = U.walkPh, swing = m === "walk" ? Math.min(0.75, 0.25 + sp * 0.11) : 0;
    var bodyY = 0, lean = 0;
    // legs
    var lh = Math.sin(w) * swing, rh = -Math.sin(w) * swing;
    P.lLeg.hip.rotation.set(lh, 0, 0); P.rLeg.hip.rotation.set(rh, 0, 0);
    P.lLeg.knee.rotation.x = Math.max(0, -Math.cos(w)) * swing * 1.2; P.rLeg.knee.rotation.x = Math.max(0, Math.cos(w)) * swing * 1.2;
    if (m === "walk") { bodyY = Math.abs(Math.sin(w)) * 0.05; lean = 0.08 + sp * 0.01; }
    // arms (defaults)
    var la = { x: -rh * 0.8, z: 0.14, e: -0.5 }, ra = { x: -lh * 0.9, z: -0.14, e: -0.25 };
    if (m === "idle" || m === "wave") { la.x = -0.35 + Math.sin(t * 1.6) * 0.03; la.e = -0.9; ra.x = Math.sin(t * 1.6 + 1) * 0.04; }
    if (m === "walk") { la.x = -0.45 + Math.sin(w) * 0.12; la.e = -0.9; }
    if (m === "wave") { ra = { x: 0, z: -2.6 + Math.sin(t * 9) * 0.35, e: -0.4 }; }
    var c = U.cast || 0;
    if (m === "cast" || c > 0) {
      var k = m === "cast" ? 1 : c;
      ra = { x: C.lerp(ra.x, -1.55, k), z: C.lerp(ra.z, -0.25, k), e: C.lerp(ra.e, -0.1, k) };
      la = { x: C.lerp(la.x, -1.2, k), z: C.lerp(la.z, 0.4, k), e: C.lerp(la.e, -0.6, k) };
      lean = -0.06 * k;
    }
    if (m === "hit") { lean = -0.25; la = { x: -0.8, z: 0.7, e: -1.4 }; ra = { x: -0.8, z: -0.7, e: -1.4 }; }
    if (m === "cheer") {
      la = { x: -0.2, z: 2.6 + Math.sin(t * 10) * 0.2, e: -0.2 }; ra = { x: -0.2, z: -2.6 - Math.sin(t * 10) * 0.2, e: -0.2 };
      bodyY = Math.abs(Math.sin(t * 6)) * 0.22;
    }
    if (m === "fly") {
      lean = 0.5; la = { x: -0.2, z: 1.2, e: -0.2 }; ra = { x: -0.2, z: -1.2, e: -0.2 };
      P.lLeg.hip.rotation.x = 0.4 + Math.sin(t * 3) * 0.1; P.rLeg.hip.rotation.x = 0.2 - Math.sin(t * 3) * 0.1;
      P.lLeg.knee.rotation.x = 0.6; P.rLeg.knee.rotation.x = 0.3;
    }
    if (m === "sit" || m === "kneel") {
      P.lLeg.hip.rotation.x = -1.4; P.rLeg.hip.rotation.x = -1.4; P.lLeg.knee.rotation.x = 1.4; P.rLeg.knee.rotation.x = 1.4;
      bodyY = -0.42; la = { x: -0.9, z: 0.2, e: -0.8 }; ra = { x: -0.9, z: -0.2, e: -0.8 };
      if (m === "kneel") { P.lLeg.hip.rotation.x = -1.5; P.lLeg.knee.rotation.x = 2.4; P.rLeg.hip.rotation.x = 0.2; P.rLeg.knee.rotation.x = 2.2; bodyY = -0.34; lean = 0.2; }
    }
    P.lArm.sh.rotation.set(la.x, 0, la.z); P.lArm.elbow.rotation.x = la.e;
    P.rArm.sh.rotation.set(ra.x, 0, ra.z); P.rArm.elbow.rotation.x = ra.e;
    P.body.position.y = bodyY + (m === "idle" ? Math.sin(t * 2.1) * 0.006 : 0);
    P.body.rotation.x = C.lerp(P.body.rotation.x, lean, Math.min(1, dt * 8));
    P.torso.scale.y = 1 + Math.sin(t * 2.2) * 0.008;
    // head looks around a little; blinks
    var look = m === "idle" ? Math.sin(t * 0.6) * 0.25 : 0;
    P.head.rotation.y = C.lerp(P.head.rotation.y, (U.lookY || 0) + look, Math.min(1, dt * 4));
    P.head.rotation.x = C.lerp(P.head.rotation.x, U.lookX || (m === "fly" ? -0.4 : 0), Math.min(1, dt * 4));
    var blink = (t % 3.7) < 0.12 ? 0.12 : 1;
    P.eyes.forEach(function (e) { e.scale.y = blink; });
    var happy = m === "cheer" || U.happy;
    P.openMouth.visible = !!happy; P.mouth.visible = !happy;
    // cape and hair sway
    var wind = (m === "walk" ? 0.5 + sp * 0.08 : m === "fly" ? 1.2 : 0.18);
    var pa = P.cape ? P.cape.geometry.attributes.position : { count: 0 }, base = P.cape ? P.cape.userData.base : null;
    for (var i = 0; i < pa.count; i++) {
      var bx = base[i * 3], by = base[i * 3 + 1], kk = -by / 0.78;
      pa.setZ(i, -kk * kk * (0.1 + wind * 0.35) + Math.sin(t * 5 + bx * 4 + kk * 3) * 0.035 * kk * (0.5 + wind));
      pa.setX(i, bx * (1 + kk * 0.25));
    }
    if (P.cape) { pa.needsUpdate = true; P.cape.geometry.computeVertexNormals(); }
    P.locks.forEach(function (l) {
      l.rotation.x = l.userData.rx + Math.sin(t * 2.3 + l.userData.ph) * 0.03 * (1 + wind) + (m === "walk" ? 0.12 : 0) + (m === "fly" ? 0.6 : 0);
      l.rotation.z = l.userData.rz + Math.sin(t * 1.7 + l.userData.ph * 0.7) * 0.025 * (1 + wind);
    });
    // book glow
    if (!P.bookGlow) return;
    P.bookGlow.material.opacity = C.lerp(P.bookGlow.material.opacity, (m === "cast" || c > 0.3) ? 1 : 0.1 + Math.sin(t * 2) * 0.04, Math.min(1, dt * 6));
    var gs = 0.45 + (m === "cast" ? Math.sin(t * 20) * 0.15 + 0.7 : 0);
    P.bookGlow.scale.set(gs, gs, 1);
  }

  // ======================================================================== PIP
  function buildPip() {
    var root = new T.Group(), P = {};
    var paper = new T.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.85, emissive: "#ffd98a", emissiveIntensity: 0.35, side: T.DoubleSide, flatShading: true });
    function tri(a, b, c) {
      var g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute([].concat(a, b, c), 3));
      g.computeVertexNormals(); return g;
    }
    var bodyG = new T.Group(); root.add(bodyG);
    // body: two folded halves
    bodyG.add(mesh(tri([0, 0.08, 0.25], [0, 0.02, -0.25], [0.09, -0.06, 0]), paper));
    bodyG.add(mesh(tri([0, 0.08, 0.25], [0, 0.02, -0.25], [-0.09, -0.06, 0]), paper));
    // neck + head
    bodyG.add(mesh(tri([0, 0.05, 0.12], [0.02, 0.0, 0.18], [0, 0.32, 0.36]), paper));
    bodyG.add(mesh(tri([0, 0.05, 0.12], [-0.02, 0.0, 0.18], [0, 0.32, 0.36]), paper));
    bodyG.add(mesh(tri([0, 0.32, 0.36], [0.015, 0.3, 0.33], [0, 0.26, 0.47]), paper));
    // tail
    bodyG.add(mesh(tri([0, 0.03, -0.1], [0.02, 0.0, -0.18], [0, 0.3, -0.42]), paper));
    bodyG.add(mesh(tri([0, 0.03, -0.1], [-0.02, 0.0, -0.18], [0, 0.3, -0.42]), paper));
    // eyes
    var eyeM = new T.MeshBasicMaterial({ color: "#2a3b7a" });
    [-1, 1].forEach(function (s) { bodyG.add(mesh(sphere(0.012, 8, 6), eyeM, 0.012 * s, 0.31, 0.38)); });
    // wings
    function wing(s) {
      var w = new T.Group(); w.position.set(0.02 * s, 0.06, 0.02);
      w.add(mesh(tri([0, 0, 0.14], [0, 0, -0.12], [0.42 * s, 0.05, -0.04]), paper));
      w.add(mesh(tri([0.42 * s, 0.05, -0.04], [0.28 * s, 0.02, 0.06], [0.58 * s, 0.12, 0.08]), paper));
      bodyG.add(w); return w;
    }
    P.lw = wing(-1); P.rw = wing(1);
    var glow = C.glowSprite("#ffe9a8", 1.4, 0.65); root.add(glow); P.glow = glow;
    var light = new T.PointLight("#ffe2a0", 0.7, 7, 2); root.add(light); P.light = light;
    root.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    root.scale.setScalar(0.9);
    root.userData.parts = P; root.userData.t = Math.random() * 10;
    return root;
  }
  function animPip(pip, dt, flapFast) {
    var P = pip.userData.parts; pip.userData.t += dt;
    var t = pip.userData.t, f = Math.sin(t * (flapFast ? 16 : 9));
    P.lw.rotation.z = f * 0.7; P.rw.rotation.z = -f * 0.7;
    P.glow.material.opacity = 0.55 + Math.sin(t * 3) * 0.12;
  }

  // ======================================================================== HEART STONE
  function buildStone(color) {
    var g = new T.Group();
    var gem = mesh(new T.OctahedronGeometry(0.5, 0), new T.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 1.2, roughness: 0.08, metalness: 0.2, flatShading: true, transparent: true, opacity: 0.94 }));
    gem.scale.set(1.1, 1.7, 1.1); g.add(gem);
    var inner = C.glowSprite("#ffffff", 0.9, 0.9); g.add(inner);
    var halo = C.glowSprite(color, 3.4, 0.85); g.add(halo);
    var ring = mesh(new T.TorusGeometry(0.85, 0.025, 8, 60), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.7, blending: T.AdditiveBlending })); ring.rotation.x = Math.PI / 2; g.add(ring);
    var L = new T.PointLight(color, 2.2, 14, 2); g.add(L);
    g.userData.tick = function (t) {
      gem.rotation.y = t * 1.2; ring.rotation.z = t * 0.8; ring.rotation.x = Math.PI / 2 + Math.sin(t) * 0.3;
      halo.material.opacity = 0.7 + Math.sin(t * 3) * 0.15;
    };
    g.userData.gem = gem; g.userData.light = L;
    return g;
  }

  // ======================================================================== INK KRAKEN
  function buildKraken() {
    var root = new T.Group(), P = { tent: [], drips: [] };
    var skin = std("#1d1630", { r: 0.35, m: 0.1, e: "#2a0f45", ei: 0.4 });
    var belly = std("#2b2040", { r: 0.4 });
    var head = new T.Group(); head.position.y = 4.2; root.add(head); P.head = head;
    var dome = mesh(sphere(2.4, 48, 36), skin); dome.scale.set(1, 1.3, 0.95); dome.position.y = 0.9; head.add(dome);
    var face = mesh(sphere(2.0, 40, 30), belly, 0, -0.3, 0.55); face.scale.set(1.05, 0.85, 0.8); head.add(face);
    // spots
    for (var i = 0; i < 14; i++) {
      var a = (i / 14) * Math.PI * 2, y = 1.2 + Math.sin(i * 2.3) * 1.1;
      var sp = mesh(sphere(0.25 + (i % 3) * 0.08, 14, 10), std("#3b2b5e", { r: 0.4 }), Math.cos(a) * 2.25, y, Math.sin(a) * 2.1);
      sp.scale.z = 0.4; sp.lookAt(0, y, 0); head.add(sp); P.drips.push(sp);
    }
    // eyes
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      var e = new T.Group(); e.position.set(0.85 * s, 0.1, 1.95);
      e.add(mesh(sphere(0.62, 28, 20), std("#f8f4ff", { r: 0.15 })));
      var iris = mesh(sphere(0.42, 24, 16), std("#c040ff", { e: "#a020ff", ei: 1.5, r: 0.2 }), 0, -0.02, 0.33); iris.scale.z = 0.5; e.add(iris);
      var pu = mesh(sphere(0.22, 16, 12), new T.MeshBasicMaterial({ color: "#0a0612" }), 0, -0.02, 0.5); pu.scale.set(0.7, 1.1, 0.4); e.add(pu);
      e.add(mesh(sphere(0.09, 10, 8), new T.MeshBasicMaterial({ color: "#ffffff" }), 0.15, 0.17, 0.56));
      var lid = mesh(new T.SphereGeometry(0.66, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.38), skin); lid.rotation.x = 0.35; e.add(lid);
      head.add(e); P.eyes.push({ g: e, iris: iris, lid: lid });
    });
    var mouth = mesh(new T.TorusGeometry(0.35, 0.08, 10, 24, Math.PI), std("#120a1c"), 0, -0.95, 1.95); mouth.rotation.z = Math.PI; head.add(mouth); P.mouth = mouth;
    // tentacles: chains of tapered segments
    for (var k = 0; k < 8; k++) {
      var ang = (k / 8) * Math.PI * 2 + 0.2, chain = [], parent = new T.Group();
      parent.position.set(Math.cos(ang) * 1.6, 3.0, Math.sin(ang) * 1.4 + 0.3);
      parent.rotation.y = -ang + Math.PI / 2;
      root.add(parent);
      var cur = parent;
      for (var s = 0; s < 11; s++) {
        var r = 0.55 * (1 - s / 13);
        var seg = new T.Group(); seg.position.y = s ? 0.78 * (1 - s / 16) : 0; cur.add(seg);
        var ball = mesh(sphere(r, 16, 12), skin); ball.scale.set(1, 1.3, 1); seg.add(ball);
        if (s % 2 === 0 && s < 9) { var suck = mesh(sphere(r * 0.38, 10, 8), std("#ff9fb8", { r: 0.5 }), 0, 0, r * 0.85); suck.scale.z = 0.4; seg.add(suck); }
        chain.push(seg); cur = seg;
      }
      P.tent.push({ chain: chain, ph: k * 0.9, base: parent, ang: ang });
    }
    var inkPool = mesh(new T.CircleGeometry(5.5, 48), new T.MeshBasicMaterial({ color: "#0d0818", transparent: true, opacity: 0.55, depthWrite: false }), 0, 0.12, 0);
    inkPool.rotation.x = -Math.PI / 2; inkPool.castShadow = false; root.add(inkPool); P.pool = inkPool;
    root.userData.parts = P; root.userData.t = 0; root.userData.clean = 0; root.userData.skin = skin; root.userData.belly = belly;
    root.userData.attack = 0;
    return root;
  }
  var INK = new T.Color(), TMP = new T.Color();
  function cleanKraken(kr, k) {
    var U = kr.userData; U.clean = k;
    INK.set("#1d1630"); TMP.set("#ff7fa6"); U.skin.color.copy(INK).lerp(TMP, k);
    U.skin.emissive.set(k > 0.5 ? "#ff3d7a" : "#2a0f45"); U.skin.emissiveIntensity = 0.15 + (1 - k) * 0.25;
    INK.set("#2b2040"); TMP.set("#ffd0de"); U.belly.color.copy(INK).lerp(TMP, k);
    U.parts.eyes.forEach(function (e) {
      INK.set("#c040ff"); TMP.set("#38b8ff"); e.iris.material.color.copy(INK).lerp(TMP, k); e.iris.material.emissive.copy(e.iris.material.color);
      e.iris.material.emissiveIntensity = 1.5 - k;
    });
    U.parts.drips.forEach(function (d, i) { d.visible = i / U.parts.drips.length >= k; });
    U.parts.pool.material.opacity = 0.55 * (1 - k);
  }
  function animKraken(kr, dt) {
    var U = kr.userData, P = U.parts; U.t += dt; var t = U.t;
    P.head.position.y = 4.2 + Math.sin(t * 1.1) * 0.25;
    P.head.rotation.z = Math.sin(t * 0.7) * 0.05;
    var atk = U.attack;   // 0..1 slap
    P.tent.forEach(function (tn, i) {
      var front = Math.sin(tn.ang) > 0.3;
      tn.chain.forEach(function (seg, s) {
        var k = s / tn.chain.length;
        seg.rotation.x = (s === 0 ? 0.6 : 0) + Math.sin(t * 1.6 + tn.ph + s * 0.45) * 0.12 + 0.05 + (front ? atk * 0.3 * k : 0);
        seg.rotation.z = Math.cos(t * 1.2 + tn.ph + s * 0.35) * 0.09;
      });
    });
    var blink = (t % 4.3) < 0.15;
    P.eyes.forEach(function (e) {
      e.lid.rotation.x = blink ? 1.4 : (U.clean > 0.6 ? 0.25 : 0.55);
      e.g.rotation.y = Math.sin(t * 0.8) * 0.1;
    });
    P.mouth.rotation.z = U.clean > 0.6 ? 0 : Math.PI;      // frown → smile
    P.mouth.position.y = U.clean > 0.6 ? -0.75 : -0.95;
  }

  // ======================================================================== FROST WYRM
  function buildWyrm() {
    var root = new T.Group(), P = { segs: [], crystals: [] };
    var ice = std("#bfe9ff", { r: 0.18, m: 0.25, e: "#4aa6d8", ei: 0.25 });
    var belly = std("#eaf8ff", { r: 0.3 });
    var spikeM = std("#8fd3ff", { r: 0.1, m: 0.3, e: "#3fa4ff", ei: 0.5, flat: true });
    var inkM = std("#1a1028", { r: 0.15, m: 0.4, e: "#5a1a8a", ei: 0.6, flat: true });
    var N = 18;
    for (var i = 0; i < N; i++) {
      var r = 0.85 * (i < 3 ? 0.85 + i * 0.07 : 1 - (i - 3) / (N + 2));
      var seg = new T.Group(); root.add(seg);
      var ball = mesh(sphere(r, 20, 14), ice); ball.scale.set(1, 0.9, 1.2); seg.add(ball);
      var b = mesh(sphere(r * 0.82, 16, 12), belly, 0, -r * 0.25, 0); b.scale.set(0.9, 0.7, 1.15); seg.add(b);
      var sp = mesh(new T.ConeGeometry(r * 0.32, r * 0.9, 5), spikeM, 0, r * 0.95, 0); seg.add(sp);
      seg.userData.r = r; P.segs.push(seg);
    }
    // head
    var head = new T.Group(); root.add(head); P.head = head;
    var skull = mesh(sphere(1.0, 28, 20), ice); skull.scale.set(1, 0.85, 1.25); head.add(skull);
    var snout = mesh(sphere(0.7, 24, 16), ice, 0, -0.18, 0.95); snout.scale.set(0.9, 0.6, 1.2); head.add(snout);
    var jawM = mesh(sphere(0.62, 20, 14), belly, 0, -0.45, 0.8); jawM.scale.set(0.85, 0.4, 1.2); head.add(jawM);
    [-1, 1].forEach(function (s) {
      var horn = mesh(new T.ConeGeometry(0.16, 1.4, 8), spikeM, 0.5 * s, 0.75, -0.55); horn.rotation.x = -0.9; horn.rotation.z = -0.3 * s; head.add(horn);
      var eye = mesh(sphere(0.16, 14, 10), new T.MeshBasicMaterial({ color: "#7cf6ff" }), 0.48 * s, 0.18, 0.62); head.add(eye);
      var g = C.glowSprite("#6ef0ff", 0.9, 0.8); g.position.copy(eye.position); head.add(g);
      var fin = mesh(new T.ConeGeometry(0.3, 0.9, 4), spikeM, 0.85 * s, 0.1, -0.2); fin.rotation.z = -1.2 * s; fin.scale.z = 0.3; head.add(fin);
    });
    // wings (crystal sails)
    function wingShape() {
      var s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(1.5, 2.4, 4.2, 2.8); s.lineTo(3.4, 1.7); s.lineTo(4.0, 1.0); s.lineTo(2.9, 0.6); s.lineTo(3.2, -0.1); s.quadraticCurveTo(1.6, 0.1, 0, 0); return s;
    }
    var wingM = new T.MeshStandardMaterial({ color: "#d9f6ff", transparent: true, opacity: 0.72, roughness: 0.1, metalness: 0.2, side: T.DoubleSide, emissive: "#5fc8ff", emissiveIntensity: 0.3 });
    P.wings = [];
    [-1, 1].forEach(function (s) {
      var w = new T.Mesh(new T.ShapeGeometry(wingShape(), 10), wingM); w.scale.x = s; w.rotation.x = -Math.PI / 2;
      var hold = new T.Group(); hold.add(w); P.segs[3].add(hold); P.wings.push(hold); hold.userData.s = s;
    });
    // ink crystals stuck along the body (one per word)
    for (var c = 0; c < 10; c++) {
      var host = P.segs[2 + Math.floor(c * 1.45)];
      var cl = new T.Group();
      for (var q = 0; q < 3; q++) {
        var cr = mesh(new T.OctahedronGeometry(0.28 + q * 0.06, 0), inkM, (q - 1) * 0.22, 0, 0); cr.scale.y = 1.8; cr.rotation.z = (q - 1) * 0.5; cl.add(cr);
      }
      var side = c % 2 ? 1 : -1;
      cl.position.set(side * host.userData.r * 0.8, host.userData.r * 0.4, 0); cl.rotation.z = -side * 0.8;
      var g2 = C.glowSprite("#9a3cff", 1.3, 0.5); cl.add(g2);
      host.add(cl); P.crystals.push(cl);
    }
    root.userData.parts = P; root.userData.t = 0; root.userData.mode = "coil"; root.userData.free = 0;
    root.userData.ice = ice; root.userData.attack = 0;
    return root;
  }
  var M4 = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);
  function animWyrm(wy, dt) {
    var U = wy.userData, P = U.parts; U.t += dt; var t = U.t;
    // path: a raised S-curve that sways (coil) or a flying wave
    var fly = U.mode === "fly";
    var pts = [];
    for (var i = 0; i <= P.segs.length; i++) {
      var k = i / P.segs.length, x, y, z;
      if (fly) {
        x = Math.sin(t * 2 - k * 5) * 1.2; y = Math.sin(t * 1.4 - k * 4) * 0.8; z = -k * 14;
      } else {
        var rise = 1 - k;
        x = Math.sin(k * 7 + t * 0.9) * (1.2 + k * 2.4);
        z = -k * 9 + Math.cos(k * 5 + t * 0.7) * 1.2;
        y = 0.9 + rise * rise * 5.5 + Math.sin(t * 1.2 + k * 3) * 0.3 + U.attack * rise * rise * 1.5;
        z += U.attack * rise * 2.5;
      }
      pts.push(new T.Vector3(x, y, z));
    }
    P.head.position.copy(pts[0]).add(new T.Vector3(0, 0.3, 0.6));
    var tgt = P.head.position.clone().add(pts[0].clone().sub(pts[1]).setY(fly ? 0 : -0.15));
    M4.lookAt(tgt, P.head.position, UP); P.head.quaternion.setFromRotationMatrix(M4);
    P.head.rotateX(fly ? 0 : -0.1);
    P.segs.forEach(function (s, i) {
      s.position.copy(pts[i + 1]);
      M4.lookAt(pts[i], s.position, UP); s.quaternion.setFromRotationMatrix(M4);
    });
    P.wings.forEach(function (w) { w.rotation.z = w.userData.s * (0.35 + Math.sin(t * (fly ? 5 : 1.5)) * (fly ? 0.5 : 0.15)); w.rotation.y = 0; });
    P.crystals.forEach(function (c, i) { c.rotation.y = Math.sin(t * 2 + i) * 0.05; });
  }

  // ======================================================================== INKSHADE
  function buildInkshade() {
    var root = new T.Group(), P = {};
    var cloakM = std("#140c22", { r: 0.55, e: "#3a0f6a", ei: 0.35, side: T.DoubleSide });
    var prof = [];
    for (var i = 0; i <= 14; i++) { var k = i / 14; prof.push(new T.Vector2(0.15 + Math.pow(1 - k, 1.6) * 2.1, k * 5.4)); }
    var g = new T.LatheGeometry(prof, 40);
    var p = g.attributes.position;
    for (i = 0; i < p.count; i++) {   // ragged hem
      var y = p.getY(i);
      if (y < 0.6) { var a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, y - (0.6 - y) * (0.5 + 0.5 * Math.sin(a * 9)) * 0.8); }
    }
    g.computeVertexNormals();
    var cloak = mesh(g, cloakM); root.add(cloak); P.cloak = cloak;
    var hood = mesh(new T.SphereGeometry(1.0, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), cloakM, 0, 5.3, -0.05); hood.scale.set(1, 1.25, 1.05); root.add(hood);
    var hoodTip = mesh(new T.ConeGeometry(0.5, 1.2, 16), cloakM, 0, 6.6, -0.4); hoodTip.rotation.x = -0.7; root.add(hoodTip);
    var face = mesh(sphere(0.78, 24, 18), new T.MeshBasicMaterial({ color: "#04020a" }), 0, 5.15, 0.25); face.scale.set(1, 1.1, 0.7); root.add(face);
    P.eyes = [];
    [-1, 1].forEach(function (s) {
      var e = C.glowSprite("#c86bff", 0.9, 1); e.position.set(0.28 * s, 5.25, 0.82); root.add(e);
      var e2 = C.glowSprite("#ffffff", 0.25, 1); e2.position.set(0.28 * s, 5.25, 0.85); root.add(e2);
      P.eyes.push(e, e2);
    });
    // arms
    P.arms = [];
    [-1, 1].forEach(function (s) {
      var sh = new T.Group(); sh.position.set(1.0 * s, 4.4, 0.1); root.add(sh);
      var sl = mesh(new T.ConeGeometry(0.45, 2.4, 14, 1, true), cloakM, 0, -1.1, 0); sl.rotation.x = Math.PI; sh.add(sl);
      var hand = mesh(sphere(0.22, 12, 10), new T.MeshBasicMaterial({ color: "#05020c" }), 0, -2.3, 0); sh.add(hand);
      var orb = C.glowSprite("#9a3cff", 1.2, 0.8); orb.position.y = -2.45; sh.add(orb);
      sh.rotation.z = 0.35 * s; P.arms.push({ sh: sh, s: s, orb: orb });
    });
    var aura = C.glowSprite("#5a1a9a", 9, 0.35); aura.position.y = 3.5; root.add(aura); P.aura = aura;
    var smoke = C.field({ n: 60, r: 2.4, y0: 0, y1: 6.5, size: 2.2, color: "#2a1040", tex: C.smokeTex, normal: true, op: 0.55, vy: 0.6, wander: 0.6 });
    root.add(smoke); P.smoke = smoke;
    var L = new T.PointLight("#9a3cff", 2, 16, 2); L.position.set(0, 4, 2); root.add(L); P.light = L;
    root.userData.parts = P; root.userData.t = 0; root.userData.light = 0; root.userData.cloakM = cloakM; root.userData.attack = 0;
    return root;
  }
  function lightInkshade(sh, k) {
    var U = sh.userData; U.light = k;
    var s = 0.85 * (1 - k * 0.45); sh.scale.setScalar(s);
    U.cloakM.emissive.set(k > 0.5 ? "#a678ff" : "#3a0f6a"); U.cloakM.emissiveIntensity = 0.35 + k * 0.6;
    INK.set("#140c22"); TMP.set("#5d4a86"); U.cloakM.color.copy(INK).lerp(TMP, k);
    U.parts.aura.material.opacity = 0.35 * (1 - k) + 0.05;
  }
  function animInkshade(sh, dt) {
    var U = sh.userData, P = U.parts; U.t += dt; var t = U.t;
    sh.position.y = (U.baseY || 0) + Math.sin(t * 1.3) * 0.35;
    sh.rotation.y = Math.sin(t * 0.5) * 0.12;
    P.arms.forEach(function (a) {
      a.sh.rotation.z = a.s * (0.35 + Math.sin(t * 1.4 + a.s) * 0.12) + a.s * U.attack * 0.9;
      a.sh.rotation.x = -U.attack * 1.1;
      a.orb.material.opacity = 0.6 + Math.sin(t * 4 + a.s) * 0.25;
    });
    P.eyes.forEach(function (e, i) { e.material.opacity = (t % 5) < 0.15 ? 0.1 : 1; });
    P.smoke.userData.tick(t, dt);
  }

  // ======================================================================== THE TEAM
  // Bramble the fox (Woods), Coral the shy kraken (Reef), Ember the forge spark
  // (Peaks) and Glint the Frost Wyrm (Tundra). Each joins Isla after she frees
  // their world, and from then on travels and fights beside her.
  function buildFox() {
    var root = new T.Group(), P = {};
    var fur = std("#e8823a", { r: 0.75 }), white = std("#fff4e6", { r: 0.8 }), dark = std("#3a2418", { r: 0.6 });
    var body = new T.Group(); body.position.y = 0.42; root.add(body); P.body = body;
    var torso = mesh(capsule(0.17, 0.34, 16), fur); torso.rotation.x = Math.PI / 2; body.add(torso);
    var chest = mesh(sphere(0.15, 16, 12), white, 0, -0.04, 0.22); chest.scale.set(1, 1.1, 0.8); body.add(chest);
    // legs
    P.legs = [];
    [[-0.09, 0.2], [0.09, 0.2], [-0.09, -0.2], [0.09, -0.2]].forEach(function (l) {
      var hip = new T.Group(); hip.position.set(l[0], -0.06, l[1]); body.add(hip);
      hip.add(mesh(capsule(0.05, 0.22, 10), fur, 0, -0.16, 0));
      hip.add(mesh(sphere(0.06, 10, 8), dark, 0, -0.33, 0.02));
      P.legs.push(hip);
    });
    // head
    var head = new T.Group(); head.position.set(0, 0.2, 0.33); body.add(head); P.head = head;
    var skull = mesh(sphere(0.19, 24, 18), fur); skull.scale.set(1.1, 0.95, 1); head.add(skull);
    [-1, 1].forEach(function (s) {
      var cheek = mesh(sphere(0.1, 14, 10), white, 0.1 * s, -0.06, 0.08); cheek.scale.set(1, 0.8, 1); head.add(cheek);
      var ear = mesh(new T.ConeGeometry(0.08, 0.2, 10), fur, 0.11 * s, 0.2, -0.02); ear.rotation.z = -0.25 * s; head.add(ear);
      var tip = mesh(new T.ConeGeometry(0.045, 0.08, 8), dark, 0.135 * s, 0.29, -0.02); tip.rotation.z = -0.25 * s; head.add(tip);
      var eye = mesh(sphere(0.035, 12, 10), new T.MeshBasicMaterial({ color: "#1a1008" }), 0.075 * s, 0.03, 0.165); head.add(eye);
      head.add(mesh(sphere(0.011, 8, 6), new T.MeshBasicMaterial({ color: "#ffffff" }), 0.082 * s, 0.045, 0.195));
    });
    var snout = mesh(new T.ConeGeometry(0.09, 0.2, 14), white, 0, -0.05, 0.24); snout.rotation.x = Math.PI / 2; head.add(snout);
    head.add(mesh(sphere(0.03, 10, 8), dark, 0, -0.04, 0.34));
    // tail
    var tail = new T.Group(); tail.position.set(0, 0.04, -0.3); body.add(tail); P.tail = tail;
    var tg = mesh(sphere(0.14, 16, 12), fur, 0, 0.1, -0.2); tg.scale.set(0.9, 0.9, 1.9); tail.add(tg);
    var tt = mesh(sphere(0.1, 14, 10), white, 0, 0.16, -0.45); tt.scale.set(0.9, 0.9, 1.2); tail.add(tt);
    tail.rotation.x = -0.5;
    // leaf-green scarf: a member of the team
    var scarf = mesh(new T.TorusGeometry(0.13, 0.04, 8, 20), std("#3fbf6a", { r: 0.8 }), 0, 0.12, 0.25); scarf.rotation.x = Math.PI / 2 - 0.5; body.add(scarf);
    root.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    root.userData = { parts: P, t: Math.random() * 5, kind: "fox", mode: "idle" };
    return root;
  }
  function animFox(f, dt) {
    var U = f.userData, P = U.parts; U.t += dt; var t = U.t, walk = U.mode === "walk";
    var ph = t * 11;
    P.legs.forEach(function (l, i) { l.rotation.x = walk ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.7 : 0; });
    P.body.position.y = 0.42 + (walk ? Math.abs(Math.sin(ph)) * 0.05 : 0);
    P.tail.rotation.y = Math.sin(t * (U.mode === "happy" ? 14 : 3)) * (U.mode === "happy" ? 0.6 : 0.25);
    P.head.rotation.x = U.mode === "sad" ? 0.45 : Math.sin(t * 1.3) * 0.05;
    P.head.rotation.y = walk ? 0 : Math.sin(t * 0.7) * 0.3;
    if (U.mode === "happy") P.body.position.y = 0.42 + Math.abs(Math.sin(t * 7)) * 0.18;
  }

  function buildEmber() {
    var root = new T.Group(), P = {};
    var core = mesh(sphere(0.2, 24, 18), new T.MeshStandardMaterial({ color: "#ffb340", emissive: "#ff7a1a", emissiveIntensity: 1.6, roughness: 0.4 }));
    core.scale.y = 1.1; root.add(core); P.core = core;
    var tipM = new T.MeshStandardMaterial({ color: "#ffd060", emissive: "#ff9a2a", emissiveIntensity: 1.4 });
    P.flames = [];
    [[0, 0.24, 0, 0.12, 0.3], [-0.09, 0.18, -0.03, 0.08, 0.2], [0.1, 0.17, -0.02, 0.08, 0.22]].forEach(function (f) {
      var c = mesh(new T.ConeGeometry(f[3], f[4], 12), tipM, f[0], f[1], f[2]); root.add(c); P.flames.push(c);
    });
    [-1, 1].forEach(function (s) {
      root.add(mesh(sphere(0.035, 10, 8), new T.MeshBasicMaterial({ color: "#2a1004" }), 0.07 * s, 0.03, 0.17));
      root.add(mesh(sphere(0.012, 6, 4), new T.MeshBasicMaterial({ color: "#ffffff" }), 0.078 * s, 0.045, 0.2));
    });
    var smile = mesh(new T.TorusGeometry(0.04, 0.01, 6, 12, Math.PI), new T.MeshBasicMaterial({ color: "#2a1004" }), 0, -0.04, 0.18); smile.rotation.z = Math.PI; root.add(smile);
    var g = C.glowSprite("#ff9a3a", 1.4, 0.8); root.add(g); P.glow = g;
    var L = new T.PointLight("#ff8a30", 0.9, 6, 2); root.add(L);
    root.traverse(function (o) { if (o.isMesh) { o.castShadow = false; } });
    root.userData = { parts: P, t: Math.random() * 5, kind: "ember", hover: true };
    return root;
  }
  function animEmber(e, dt) {
    var U = e.userData, P = U.parts; U.t += dt; var t = U.t;
    P.flames.forEach(function (f, i) { f.scale.set(1, 1 + Math.sin(t * 12 + i * 2) * 0.25, 1); });
    P.core.scale.set(1 + Math.sin(t * 6) * 0.05, 1.1 + Math.cos(t * 6) * 0.05, 1);
    P.glow.material.opacity = 0.65 + Math.sin(t * 9) * 0.15;
  }

  function buildMiniKraken() {
    var k = buildKraken(); cleanKraken(k, 1);
    k.userData.parts.pool.visible = false;
    var root = new T.Group(); k.scale.setScalar(0.1); k.position.y = -0.55; root.add(k);
    var bub = mesh(sphere(0.55, 24, 18), new T.MeshStandardMaterial({ color: "#d8f6ff", transparent: true, opacity: 0.12, roughness: 0.02, depthWrite: false }), 0, 0.05, 0);
    bub.castShadow = false; root.add(bub);
    root.userData = { inner: k, t: Math.random() * 5, kind: "coral", hover: true };
    return root;
  }
  function buildMiniWyrm() {
    var w = buildWyrm(); w.userData.parts.crystals.forEach(function (c) { c.visible = false; });
    w.userData.ice.emissiveIntensity = 0.9; w.userData.mode = "fly";
    var root = new T.Group(); w.scale.setScalar(0.17); root.add(w);
    root.userData = { inner: w, t: Math.random() * 5, kind: "glint", hover: true };
    return root;
  }
  function animTeam(f, dt) {
    var k = f.userData.kind;
    if (k === "fox") animFox(f, dt);
    else if (k === "ember") animEmber(f, dt);
    else if (k === "coral") { f.userData.t += dt; animKraken(f.userData.inner, dt); }
    else if (k === "glint") { f.userData.t += dt; animWyrm(f.userData.inner, dt); }
  }

  return {
    buildFox: buildFox, buildEmber: buildEmber, buildMiniKraken: buildMiniKraken, buildMiniWyrm: buildMiniWyrm, animTeam: animTeam,
    buildIsla: buildIsla, animIsla: animIsla, buildPip: buildPip, animPip: animPip, buildStone: buildStone,
    buildKraken: buildKraken, animKraken: animKraken, cleanKraken: cleanKraken,
    buildWyrm: buildWyrm, animWyrm: animWyrm,
    buildInkshade: buildInkshade, animInkshade: animInkshade, lightInkshade: lightInkshade, gradeY: gradeY,
  };
})();
