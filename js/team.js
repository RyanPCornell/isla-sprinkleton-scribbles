// ============================================================================
//  ISLA AND THE GREAT JUMBLE — THE KEEPERS' TEAM (and friends and foe)
//  Hermione, Rocky in his travel bubble, Dr. Grace, Seven with Pepper the toad,
//  Firepaw and Fireheart, Pikachu, the Gray Stranger / Ottoline Thrum, the
//  Great Zero, the Number stones and the mother Lapras. Every model faces +z
//  with its feet at y = 0. People share Isla's skeleton, so CHARS.animIsla
//  animates all of them.
// ============================================================================
window.TEAM = (function () {
  var C = CORE, T = THREE, std = C.std, mesh = C.mesh, sphere = C.sphere, capsule = C.capsule;
  var V = function (x, y, z) { return new T.Vector3(x, y, z); };
  function basic(c) { return new T.MeshBasicMaterial({ color: c }); }

  // ======================================================================== PEOPLE
  // o: { skin, hair, hairColor, hair2, top, top2, bottom, shoes, eyes, glasses, scale, robe }
  function buildPerson(o) {
    var root = new T.Group(), P = { locks: [] };
    root.userData.parts = P;
    var skin = std(o.skin || "#f6cfae", { r: 0.62 });
    var topM = std(o.top || "#7a4a8a", { r: 0.7 }), top2 = std(o.top2 || "#ffd36b", { r: 0.35, m: 0.6 });
    var legM = std(o.bottom || "#3a4a7a", { r: 0.75 }), shoeM = std(o.shoes || "#f2f2f2", { r: 0.5 });
    var hairM = std(o.hairColor || "#6b4226", { r: 0.7 });
    var body = new T.Group(); root.add(body); P.body = body;
    function leg(s) {
      var hip = new T.Group(); hip.position.set(0.11 * s, 0.66, 0); body.add(hip);
      hip.add(mesh(capsule(0.085, 0.2), legM, 0, -0.14, 0));
      var knee = new T.Group(); knee.position.y = -0.3; hip.add(knee);
      knee.add(mesh(capsule(0.08, 0.18), o.robe ? topM : legM, 0, -0.12, 0));
      var shoe = mesh(sphere(0.11, 18, 12), shoeM, 0, -0.29, 0.045); shoe.scale.set(0.95, 0.7, 1.35); knee.add(shoe);
      return { hip: hip, knee: knee };
    }
    P.lLeg = leg(-1); P.rLeg = leg(1);
    var torso = new T.Group(); torso.position.y = 0.66; body.add(torso); P.torso = torso;
    var flare = o.robe ? 0.42 : o.dress ? 0.37 : 0.3, low = o.robe ? -0.62 : o.dress ? -0.38 : -0.1;
    var prof = [[0.0, low], [flare, low - 0.02], [flare * 0.95, low + 0.12], [0.24, 0.12], [0.21, 0.3], [0.21, 0.42], [0.22, 0.52], [0.2, 0.6], [0.11, 0.66], [0.0, 0.67]];
    var tg = new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 32);
    var tunic = mesh(tg, topM); tunic.scale.set(1, 1, 0.86); torso.add(tunic);
    if (o.cardigan) {   // open cardigan over a T-shirt, with shiny gold buttons
      torso.add(mesh(new T.PlaneGeometry(0.13, 0.44), std(o.shirt || "#2f5aa8"), 0, 0.33, 0.19));
      [0.22, 0.32, 0.42, 0.52].forEach(function (y) { torso.add(mesh(sphere(0.02, 10, 8), top2, 0.08, y, 0.185)); });
    }
    if (o.labcoat) {
      var coat = mesh(new T.CylinderGeometry(0.235, 0.34, 0.75, 24, 1, true), std("#f4f6f8", { r: 0.7, side: T.DoubleSide }), 0, 0.16, -0.01);
      coat.scale.z = 0.88; torso.add(coat);
    }
    if (o.collar) { var cl = mesh(new T.TorusGeometry(0.12, 0.035, 8, 24), std(o.collar, { r: 0.6 }), 0, 0.64, 0.02); cl.rotation.x = Math.PI / 2 - 0.25; cl.scale.set(1.1, 1, 0.6); torso.add(cl); }
    if (o.apron) torso.add(mesh(new T.PlaneGeometry(0.3, 0.5), std(o.apron, { r: 0.8, side: T.DoubleSide }), 0, 0.05, 0.26));
    if (o.waistcoat) {   // Bilbo's yellow waistcoat with brass buttons, under a green coat
      torso.add(mesh(new T.PlaneGeometry(0.2, 0.42), std(o.waistcoat, { r: 0.6, side: T.DoubleSide }), 0, 0.3, 0.205));
      [0.2, 0.3, 0.4].forEach(function (y, i) { torso.add(mesh(sphere(0.022, 10, 8), std("#d8a83a", { m: 0.8, r: 0.3 }), 0.02 + i * 0.006, y, 0.215)); });
      torso.add(mesh(new T.BoxGeometry(0.07, 0.05, 0.02), std("#c8302a"), -0.14, 0.42, 0.2));   // a red handkerchief
    }
    if (o.belt) { var b = mesh(new T.TorusGeometry(0.225, 0.03, 10, 30), std(o.belt), 0, 0.15, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.86, 1.4); torso.add(b); }
    if (o.scarf) {   // Hogwarts-style striped scarf
      var sc = mesh(new T.TorusGeometry(0.15, 0.06, 12, 28), std(o.scarf[0], { r: 0.85 }), 0, 0.6, 0); sc.rotation.x = Math.PI / 2 - 0.15; torso.add(sc);
      for (var k = 0; k < 3; k++) {
        var st = mesh(new T.BoxGeometry(0.1, 0.06, 0.04), std(k % 2 ? o.scarf[1] : o.scarf[0], { r: 0.85 }), 0.08, 0.5 - k * 0.07, 0.18); torso.add(st);
      }
    }
    if (o.backpack) torso.add(mesh(new T.BoxGeometry(0.34, 0.38, 0.16), std(o.backpack, { r: 0.7 }), 0, 0.34, -0.25));
    function arm(s) {
      var sh = new T.Group(); sh.position.set(0.25 * s, 0.56, 0); torso.add(sh);
      sh.add(mesh(capsule(0.075, 0.16), topM, 0, -0.1, 0));
      var elbow = new T.Group(); elbow.position.y = -0.24; sh.add(elbow);
      elbow.add(mesh(capsule(0.068, 0.12), o.labcoat ? std("#f4f6f8") : topM, 0, -0.08, 0));
      var hand = mesh(sphere(0.07, 14, 10), o.gloves ? std(o.gloves) : skin, 0, -0.22, 0.01); elbow.add(hand);
      var grip = new T.Group(); grip.position.set(0, -0.25, 0.04); elbow.add(grip);
      return { sh: sh, elbow: elbow, grip: grip, hand: hand };
    }
    P.lArm = arm(-1); P.rArm = arm(1);
    torso.add(mesh(new T.CylinderGeometry(0.065, 0.07, 0.1, 14), skin, 0, 0.7, 0));
    // head
    var head = new T.Group(); head.position.y = 1.38; body.add(head); P.head = head;
    var skull = mesh(sphere(0.34, 40, 30), skin); skull.scale.set(1, 0.97, 0.95); head.add(skull);
    var jaw = mesh(sphere(0.26, 24, 18), skin, 0, -0.1, 0.06); jaw.scale.set(1.02, 0.85, 0.9); head.add(jaw);
    [-1, 1].forEach(function (s) { var ear = mesh(sphere(0.06, 12, 10), skin, 0.33 * s, -0.03, 0); ear.scale.set(0.55, 1, 0.8); head.add(ear); });
    P.eyes = [];
    var white = std("#ffffff", { r: 0.2 }), iris = std(o.eyes || "#6b4a2a", { r: 0.25 }), pupil = std("#1a1410", { r: 0.2 });
    [-1, 1].forEach(function (s) {
      var e = new T.Group(); e.position.set(0.125 * s, -0.01, 0.285); e.rotation.y = 0.2 * s;
      var w = mesh(sphere(0.068, 18, 12), white); w.scale.set(1, 1.15, 0.5); e.add(w);
      var ir = mesh(sphere(0.05, 16, 12), iris, 0, -0.008, 0.026); ir.scale.set(1, 1.1, 0.45); e.add(ir);
      var pu = mesh(sphere(0.028, 12, 8), pupil, 0, -0.008, 0.042); pu.scale.set(1, 1.1, 0.45); e.add(pu);
      e.add(mesh(sphere(0.015, 8, 6), basic("#ffffff"), 0.02, 0.024, 0.05));
      var brow = mesh(capsule(0.012, 0.07, 8), hairM, 0, 0.12, 0.02); brow.rotation.z = Math.PI / 2 + 0.15 * s; e.add(brow);
      head.add(e); P.eyes.push(e);
      var cheek = mesh(new T.CircleGeometry(0.045, 18), std("#ff8c9e", { op: 0.4, r: 1 }), 0.2 * s, -0.11, 0.28); cheek.rotation.y = 0.6 * s; cheek.castShadow = false; head.add(cheek);
    });
    var nose = mesh(sphere(0.028, 12, 10), skin, 0, -0.07, 0.33); nose.scale.set(1.1, 0.85, 0.8); head.add(nose);
    var mouth = mesh(new T.TorusGeometry(0.048, 0.011, 8, 20, Math.PI), std("#9b3344", { r: 0.5 }), 0, -0.145, 0.305);
    mouth.rotation.z = Math.PI; mouth.rotation.x = -0.25; head.add(mouth); P.mouth = mouth;
    var openM = mesh(new T.CircleGeometry(0.043, 20, Math.PI, Math.PI), std("#7a2236"), 0, -0.14, 0.312); openM.visible = false; head.add(openM); P.openMouth = openM;
    if (o.glasses) {
      var fr = std(o.glasses, { r: 0.3, m: 0.5 });
      var th = o.bold ? 0.022 : 0.012, rad = o.bold ? 0.095 : (o.half ? 0.07 : 0.08);
      [-1, 1].forEach(function (s) {
        C.put(head, mesh(new T.TorusGeometry(rad, th, 8, 24, o.half ? Math.PI : Math.PI * 2), fr, 0.125 * s, -0.02, 0.335)).rotation.z = o.half ? Math.PI : 0;
        if (o.bold) { var lens = mesh(new T.CircleGeometry(rad, 24), new T.MeshStandardMaterial({ color: "#cfe8ff", transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.4, depthWrite: false }), 0.125 * s, -0.02, 0.338); lens.castShadow = false; head.add(lens);
          var arm2 = mesh(new T.BoxGeometry(0.018, 0.018, 0.3), fr, 0.215 * s, -0.01, 0.2); arm2.rotation.y = -0.12 * s; head.add(arm2); }
      });
      head.add(mesh(new T.BoxGeometry(o.bold ? 0.05 : 0.06, th, th), fr, 0, 0, 0.34));
    }
    buildHair(head, o, hairM, P);
    if (o.cap) {   // a baseball cap that doesn't quite fit
      var capM = std(o.cap, { r: 0.6 });
      var cp = mesh(new T.SphereGeometry(0.33, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), capM, 0, 0.18, 0.02); cp.rotation.x = -0.25; head.add(cp);
      var brim = mesh(new T.CylinderGeometry(0.22, 0.22, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), capM, 0, 0.17, 0.25); brim.rotation.x = 0.15; head.add(brim);
    }
    if (o.wand) {
      var wand = mesh(new T.CylinderGeometry(0.012, 0.018, 0.34, 8), std("#5a3a22"), 0, 0.14, 0); wand.rotation.x = 1.2;
      P.rArm.grip.add(wand); P.wandTip = new T.Group(); P.wandTip.position.set(0, 0.3, 0); wand.add(P.wandTip);
    }
    if (o.hold) P.lArm.grip.add(o.hold);
    root.traverse(function (x) { if (x.isMesh) x.castShadow = true; });
    if (o.scale) root.scale.setScalar(o.scale);
    root.userData.t = Math.random() * 4; root.userData.mode = "idle"; root.userData.speed = 0; root.userData.cast = 0; root.userData.kind = "person";
    return root;
  }
  function buildHair(head, o, m, P) {
    var style = o.hair;
    if (style === "bushy") {   // Hermione: very bushy, puffy brown hair
      var g = new T.Group();
      for (var i = 0; i < 110; i++) {
        var th = Math.acos(1 - Math.random() * 1.55), ph = Math.random() * Math.PI * 2;
        var x = Math.sin(th) * Math.cos(ph), z = Math.sin(th) * Math.sin(ph), y = Math.cos(th);
        if (z > 0.45 && y < 0.6 && y > -0.55) continue;      // keep the face clear
        var rr = 0.47 + Math.random() * 0.12 + (y < 0 ? 0.08 : 0);
        var b = mesh(sphere(0.13 + Math.random() * 0.07, 12, 9), m, x * rr, y * rr * 0.95 + 0.02, z * rr - 0.04);
        g.add(b);
      }
      head.add(g); P.hair = g; return;
    }
    if (style === "poofy") {   // Seven: a big, round, poofy cloud of dark curls
      var g3 = new T.Group();
      for (var q = 0; q < 190; q++) {
        var th3 = Math.acos(1 - Math.random() * 1.62), ph3 = Math.random() * Math.PI * 2;
        var x3 = Math.sin(th3) * Math.cos(ph3), z3 = Math.sin(th3) * Math.sin(ph3), y3 = Math.cos(th3);
        if (z3 > 0.42 && y3 < 0.55 && y3 > -0.62) continue;
        var r3 = 0.5 + Math.random() * 0.14 + (y3 < 0.2 ? 0.05 : 0);
        var cc = mesh(new T.TorusGeometry(0.085, 0.045, 6, 12), m, x3 * r3 * 1.08, y3 * r3 * 0.92 + 0.08, z3 * r3 - 0.06);
        cc.rotation.set(Math.random() * 3, Math.random() * 3, 0); g3.add(cc);
      }
      var core = mesh(sphere(0.5, 24, 18), m, 0, 0.09, -0.08); core.scale.set(1.08, 0.95, 1); g3.add(core);
      head.add(g3); P.hair = g3; return;
    }
    if (style === "curls") {   // dark curls
      var g2 = new T.Group();
      for (var j = 0; j < 80; j++) {
        var th2 = Math.acos(1 - Math.random() * 1.4), ph2 = Math.random() * Math.PI * 2;
        var x2 = Math.sin(th2) * Math.cos(ph2), z2 = Math.sin(th2) * Math.sin(ph2), y2 = Math.cos(th2);
        if (z2 > 0.5 && y2 < 0.6 && y2 > -0.6) continue;
        var r2 = 0.4 + Math.random() * 0.06;
        var c = mesh(new T.TorusGeometry(0.07, 0.035, 6, 12), m, x2 * r2, y2 * r2 * 0.95, z2 * r2 - 0.03);
        c.rotation.set(Math.random() * 3, Math.random() * 3, 0); g2.add(c);
      }
      g2.add(mesh(sphere(0.36, 24, 18), m, 0, 0.04, -0.04));
      head.add(g2); P.hair = g2; return;
    }
    // a cap of hair for the other styles
    var cap = mesh(new T.SphereGeometry(0.365, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), m, 0, 0.0, -0.01);
    cap.rotation.x = -0.3; cap.scale.set(1.04, 1.02, 1.05); head.add(cap);
    if (style === "wavy") {   // Hermione: straighter, shoulder-length, with just a little wave at the ends
      var gw = new T.Group(); head.add(gw); P.hair = gw;
      var crown = mesh(new T.SphereGeometry(0.39, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), m, 0, 0.0, -0.03); crown.scale.set(1.06, 1.05, 1.06); gw.add(crown);
      for (var sk = 0; sk < 40; sk++) {
        var a4 = -0.78 * Math.PI + sk / 39 * 1.56 * Math.PI;   // all the way round the back, leaving the face clear
        var front = Math.abs(a4) > 0.6 * Math.PI, n4 = front ? 6 : 7;
        for (var sj = 0; sj < n4; sj++) {
          var wave = Math.sin(sj * 1.1 + sk * 0.7) * 0.018 + (sj >= n4 - 2 ? 0.03 : 0);
          var rad4 = 0.385 + sj * 0.016 + wave;
          var lock = mesh(sphere(0.07, 10, 8), m, Math.sin(a4) * rad4, 0.06 - sj * 0.095, -Math.cos(a4) * rad4 - 0.03);
          lock.scale.set(0.9, 1.75, 0.75); lock.rotation.y = -a4; gw.add(lock);
        }
      }
    }
    if (style === "long") {   // Luna: long, straggly, dirty-blond hair, uneven at the ends
      var gl = new T.Group(); head.add(gl); P.hair = gl;
      for (var lk = 0; lk < 34; lk++) {
        var al = -0.8 * Math.PI + lk / 33 * 1.6 * Math.PI, len = 0.75 + ((lk * 37) % 11) / 11 * 0.45;
        var st2 = mesh(capsule(0.045, len, 6), m, Math.sin(al) * 0.37, -len / 2 + 0.08, -Math.cos(al) * 0.37 - 0.05);
        st2.rotation.z = Math.sin(al) * 0.12; st2.rotation.x = Math.cos(al) * 0.1; gl.add(st2);
      }
    }
    if (style === "bun") {   // Madame Curie: pulled back tight into a bun
      head.add(mesh(sphere(0.15, 16, 12), m, 0, 0.12, -0.36));
    }
    if (style === "braid") {   // little Manya: one long braid with a ribbon
      var prevB = new T.Group(); prevB.position.set(0, -0.05, -0.34); head.add(prevB);
      for (var bk = 0; bk < 7; bk++) { var sB = mesh(sphere(0.075 - bk * 0.004, 10, 8), m, (bk % 2 ? 0.02 : -0.02), -bk * 0.09, -0.02 - bk * 0.01); sB.scale.set(1, 1.25, 1); prevB.add(sB); }
      var rib = mesh(new T.TorusGeometry(0.05, 0.02, 6, 12), std(o.ribbon || "#3a5ab8"), 0, -0.6, -0.08); prevB.add(rib);
    }
    if (style === "neat") {   // Mrs. Johnson: short, neatly curled
      var gn = new T.Group(); head.add(gn);
      for (var nk = 0; nk < 46; nk++) {
        var thn = Math.acos(1 - Math.random() * 1.2), phn = Math.random() * Math.PI * 2;
        var xn = Math.sin(thn) * Math.cos(phn), zn = Math.sin(thn) * Math.sin(phn), yn = Math.cos(thn);
        if (zn > 0.55 && yn < 0.55) continue;
        gn.add(mesh(sphere(0.07, 8, 6), m, xn * 0.37, yn * 0.36 + 0.02, zn * 0.37 - 0.03));
      }
    }
    if (style === "messy") {   // Grace: short, sticking up in every direction
      for (var k = 0; k < 14; k++) {
        var a = Math.random() * Math.PI * 2, sp = mesh(new T.ConeGeometry(0.06, 0.2, 6), m, Math.cos(a) * 0.2, 0.33, Math.sin(a) * 0.18 - 0.04);
        sp.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); head.add(sp);
      }
    }
    if (style === "silver") {   // Ottoline: long silver hair that was once dark and curly
      var back = mesh(new T.SphereGeometry(0.38, 30, 18, Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.2, Math.PI * 0.6), m, 0, 0, -0.01);
      back.material = m.clone(); back.material.side = T.DoubleSide; head.add(back);
      var curtain = mesh(capsule(0.28, 0.5), m, 0, -0.5, -0.16); curtain.scale.set(1.2, 1, 0.45); head.add(curtain);
      var bun = mesh(sphere(0.14, 16, 12), m, 0, 0.18, -0.34); head.add(bun);
    }
  }

  function animate(o, dt) {
    var U = o.userData, P = U.parts; if (!P) return;
    if (U.kind === "person") { CHARS.animIsla(o, dt); return; }
  }

  // ======================================================================== the team (none here: the cast lives in cast.js)
  var M = {};
  function build() { return M; }
  return { buildPerson: buildPerson, animate: animate, build: build, M: M };
})();
