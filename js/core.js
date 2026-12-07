// ============================================================================
//  ISLA AND THE GREAT JUMBLE — CORE
//  Renderer, shared helpers, procedural textures, particles, sky, terrain and
//  the "vividness" system (worlds start drained of colour and get it back).
// ============================================================================
window.CORE = (function () {
  var T = THREE;
  var Q = { high: true };
  try { var qs = JSON.parse(localStorage.getItem("isla10-settings") || "{}"); if (qs.quality === "low") Q.high = false; } catch (e) {}

  // ---------------------------------------------------------------- renderer
  var canvas = document.getElementById("scene");
  var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  function setQuality(high) {
    Q.high = high;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 2 : 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (post) post.size();
  }

  // ---------------------------------------------------------------- the glow pass (new in the sequel)
  // On "high" quality the picture goes through a soft bloom, so glowing threads,
  // magic and windows really shine, then a gentle vignette and colour grade.
  // Battery saver (or a browser without the passes) renders straight to the screen.
  var post = null;
  var GRADE = {
    uniforms: { tDiffuse: { value: null }, vig: { value: 0.32 }, warm: { value: 0.03 }, lift: { value: 0.012 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: [
      "uniform sampler2D tDiffuse; uniform float vig; uniform float warm; uniform float lift; varying vec2 vUv;",
      "vec3 toSRGB(vec3 c){ c = max(c, vec3(0.0)); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }",
      "void main(){",
      "  vec3 c = texture2D(tDiffuse, vUv).rgb;",
      "  c = toSRGB(c);",
      "  c = c + lift*(1.0 - c);",                                   // lift the deepest shadows a touch
      "  c = mix(vec3(dot(c, vec3(0.299,0.587,0.114))), c, 1.06);",   // a little extra colour
      "  c.r += warm*0.6; c.b -= warm*0.4;",
      "  vec2 d = vUv - 0.5; float v = 1.0 - vig*smoothstep(0.25, 0.85, dot(d,d)*2.2);",
      "  gl_FragColor = vec4(c*v, 1.0);",
      "}",
    ].join("\n"),
  };
  function makePost() {
    if (!T.EffectComposer || !T.UnrealBloomPass || !T.RenderPass || !T.ShaderPass) return null;
    try {
      var gl2 = renderer.capabilities.isWebGL2;
      var rto = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, type: gl2 ? T.HalfFloatType : T.UnsignedByteType };
      var rt = gl2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(innerWidth, innerHeight, rto) : new T.WebGLRenderTarget(innerWidth, innerHeight, rto);
      if (rt.samples !== undefined) rt.samples = 4;
      var comp = new T.EffectComposer(renderer, rt);
      var rp = new T.RenderPass(new T.Scene(), camera); comp.addPass(rp);
      var bloom = new T.UnrealBloomPass(new T.Vector2(innerWidth / 2, innerHeight / 2), 0.55, 0.5, 0.93); comp.addPass(bloom);
      var grade = new T.ShaderPass(GRADE); comp.addPass(grade);
      var P = {
        comp: comp, rp: rp, bloom: bloom, grade: grade,
        size: function () {
          var pr = renderer.getPixelRatio();
          comp.setPixelRatio(pr); comp.setSize(innerWidth, innerHeight);
          bloom.setSize(innerWidth * pr / 2, innerHeight * pr / 2);
        },
      };
      P.size();
      return P;
    } catch (e) { return null; }
  }
  setQuality(Q.high);
  // draw a frame, through the glow pass when it's on
  var looks = { bloom: 0.55, vig: 0.32, warm: 0.03, thr: 0.93 };
  function render(scene, cam) {
    if (Q.high && !post && post !== false) post = makePost() || false;
    if (Q.high && post) {
      post.rp.scene = scene; post.rp.camera = cam;
      post.bloom.strength = looks.bloom; post.bloom.threshold = looks.thr; post.grade.uniforms.vig.value = looks.vig; post.grade.uniforms.warm.value = looks.warm;
      post.comp.render();
    } else renderer.render(scene, cam);
  }
  function setLook(o) { looks.thr = o.thr != null ? o.thr : 0.93; looks.bloom = o.bloom != null ? o.bloom : 0.55; looks.vig = o.vig != null ? o.vig : 0.32; looks.warm = o.warm != null ? o.warm : 0.03; }

  var camera = new T.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 900);
  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (post) post.size();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.fov = camera.aspect < 0.9 ? 62 : 50;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  // ---------------------------------------------------------------- helpers
  function std(color, o) {
    o = o || {};
    var m = new T.MeshStandardMaterial({
      color: color, roughness: o.r != null ? o.r : 0.7, metalness: o.m || 0,
      flatShading: !!o.flat, transparent: o.op != null, opacity: o.op != null ? o.op : 1,
      emissive: o.e || "#000000", emissiveIntensity: o.ei != null ? o.ei : 1, side: o.side || T.FrontSide,
      vertexColors: !!o.vc,
    });
    if (o.op != null && o.op < 1) m.depthWrite = !!o.dw;
    return m;
  }
  function mesh(g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; return o; }
  function put(parent, o) { parent.add(o); return o; }
  function group() { var g = new T.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function sphere(r, w, h) { return new T.SphereGeometry(r, w || 24, h || 16); }
  function capsule(r, len, seg) {
    var pts = [], n = 8;
    for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r - len / 2)); }
    for (i = 0; i <= n; i++) { a = (i / n) * Math.PI / 2; pts.push(new T.Vector2(Math.cos(a) * r, Math.sin(a) * r + len / 2)); }
    return new T.LatheGeometry(pts, seg || 18);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  // seeded random so every world is laid out the same way each time
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // smooth value noise
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function noise(x, y) {
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    var a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }
  function fbm(x, y, oct) { var v = 0, a = 0.5, f = 1; for (var i = 0; i < (oct || 4); i++) { v += a * noise(x * f, y * f); f *= 2; a *= 0.5; } return v; }

  // ---------------------------------------------------------------- textures
  function canvasTex(w, h, draw) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  var glowTex = canvasTex(128, 128, function (g, w) {
    var gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,0.85)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.25)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  var sparkTex = canvasTex(128, 128, function (g, w) {
    var gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
    g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath(); g.ellipse(w / 2, w / 2, w * 0.48, 2.2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(w / 2, w / 2, 2.2, w * 0.48, 0, 0, Math.PI * 2); g.fill();
  });
  var smokeTex = canvasTex(128, 128, function (g, w) {
    for (var i = 0; i < 9; i++) {
      var x = w / 2 + rand(-18, 18), y = w / 2 + rand(-18, 18), r = rand(22, 40);
      var gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    }
  });
  var letterCache = {};
  function letterTex(ch, color) {
    var k = ch + color;
    if (letterCache[k]) return letterCache[k];
    letterCache[k] = canvasTex(128, 128, function (g, w) {
      g.font = "700 96px Fredoka, 'Trebuchet MS', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.shadowColor = color; g.shadowBlur = 22; g.fillStyle = color; g.fillText(ch, w / 2, w / 2 + 6);
      g.shadowBlur = 8; g.fillStyle = "#ffffff"; g.fillText(ch, w / 2, w / 2 + 6);
    });
    return letterCache[k];
  }
  function glowSprite(color, size, op) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: op == null ? 1 : op }));
    s.scale.set(size, size, 1); return s;
  }
  function letterSprite(ch, color, size) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: letterTex(ch, color || "#ffe68a"), transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    s.scale.set(size || 1, size || 1, 1); return s;
  }
  // ---------------------------------------------------------------- surface detail (graphics pass)
  // A tileable noise texture, sampled three ways (by the surface's facing) in world
  // space, so floors, walls, terrain and big props get soft patches and a fine grain
  // instead of flat colour. Very bright albedos are eased down a little so sunlit
  // sand and white floors keep their shading instead of clipping to white.
  var detTex = (function () {
    var N = 256, c = document.createElement("canvas"); c.width = c.height = N;
    var g = c.getContext("2d"), img = g.createImageData(N, N), d = img.data;
    function vn(x, y, P) { // periodic value noise
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      function h(a, b) { a = ((a % P) + P) % P; b = ((b % P) + P) % P; var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
      var u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
      return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), w);
    }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var v = 0, a = 0.5, f = 4, tot = 0;
      for (var o = 0; o < 5; o++) { v += a * vn(x / N * f, y / N * f, f); tot += a; a *= 0.5; f *= 2; }
      v /= tot;
      var gr = vn(x / N * 64, y / N * 64, 64); // fine speckle in the green channel
      var i = (y * N + x) * 4; d[i] = v * 255; d[i + 1] = gr * 255; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
  })();
  var detU = { uDet: { value: detTex } };
  function detailMat(m, amp) {
    if (!m || m.userData.det || !m.isMeshStandardMaterial || m.map || m.transparent || m.wireframe) return;
    m.userData.det = true;
    var a = amp || [0.13, 0.07], cob = m.userData.cobble || 0, tile = m.userData.tile || 0;
    var prev = m.onBeforeCompile;
    m.onBeforeCompile = function (sh, r) {
      if (prev) prev(sh, r);
      sh.uniforms.uDet = detU.uDet;
      sh.uniforms.uDetAmp = { value: new T.Vector2(a[0], a[1]) };
      sh.uniforms.uCob = { value: cob }; sh.uniforms.uTile = { value: tile };
      sh.vertexShader = "varying vec3 vDW; varying vec3 vDN;\n" + sh.vertexShader.replace("#include <begin_vertex>", [
        "#include <begin_vertex>",
        "vec4 dwp = vec4(transformed, 1.0); vec3 dwn = objectNormal;",
        "#ifdef USE_INSTANCING",
        "  dwp = instanceMatrix * dwp; dwn = mat3(instanceMatrix) * dwn;",
        "#endif",
        "vDW = (modelMatrix * dwp).xyz; vDN = normalize(mat3(modelMatrix) * dwn);",
      ].join("\n"));
      sh.fragmentShader = "uniform sampler2D uDet; uniform vec2 uDetAmp; uniform float uCob; uniform float uTile; varying vec3 vDW; varying vec3 vDN;\n" +
        "vec2 cobH(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }\n" +
        "vec3 cobble(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; vec2 id = vec2(0.0);\n" +
        "  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = 0.5 + 0.38 * (cobH(i + g) - 0.5) * 2.0; float d = length(g + o - f);\n" +
        "    if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d; }\n" +
        "  return vec3(d2 - d1, cobH(id).x, d1); }\n" + sh.fragmentShader.replace("#include <color_fragment>", [
        "#include <color_fragment>",
        "{",
        "  vec3 bw = pow(abs(vDN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z + 1e-4);",
        "  float big = texture2D(uDet, vDW.zy * 0.045).r * bw.x + texture2D(uDet, vDW.xz * 0.045).r * bw.y + texture2D(uDet, vDW.xy * 0.045).r * bw.z;",
        "  float fine = texture2D(uDet, vDW.zy * 0.11).g * bw.x + texture2D(uDet, vDW.xz * 0.11).g * bw.y + texture2D(uDet, vDW.xy * 0.11).g * bw.z;",
        "  float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));",
        "  diffuseColor.rgb *= mix(1.0, 0.86, smoothstep(0.62, 0.98, lum));",
        "  diffuseColor.rgb *= 1.0 + uDetAmp.x * (big - 0.5) * 2.2 + uDetAmp.y * (fine - 0.5) * 2.0;",
        "  if (uCob > 0.0 && vDN.y > 0.6) {",
        "    vec3 cc = diffuseColor.rgb; float sat = max(cc.r, max(cc.g, cc.b)) - min(cc.r, min(cc.g, cc.b));",
        "    float stone = 1.0 - smoothstep(0.05, 0.12, cc.g - max(cc.r, cc.b));",   // not on grass
        "    vec3 cb = cobble(vDW.xz * uCob);",
        "    float mortar = 1.0 - smoothstep(0.03, 0.11, cb.x);",
        "    float dome = 1.0 - 0.18 * smoothstep(0.15, 0.55, cb.z);",
        "    vec3 st = cc * (0.9 + 0.2 * cb.y) * dome; st = mix(st, cc * 0.52, mortar);",
        "    diffuseColor.rgb = mix(cc, st, stone);",
        "  }",
        "  if (uTile > 0.0 && vDN.y > 0.6) {",
        "    vec2 tg = abs(fract((vDW.xz + 100.0) / uTile) - 0.5); float e = max(tg.x, tg.y);",
        "    diffuseColor.rgb *= 1.0 - 0.1 * smoothstep(0.36, 0.47, e) - 0.38 * smoothstep(0.468, 0.49, e);",
        "  }",
        "}",
      ].join("\n"));
    };
    var k = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : function () { return ""; };
    m.customProgramCacheKey = function () { return k() + "|det" + a[0] + a[1] + "c" + cob + "t" + tile; };
    m.needsUpdate = true;
  }
  // repaint a vertex-coloured terrain: fn(x, z, y, current Color) -> hex or null to keep
  // (lin: the terrain stores linear colours, as the first game's worlds do; fn always sees sRGB)
  function repaint(m, fn, lin) {
    var g = m.geometry, p = g.attributes.position, a = g.attributes.color, c = new T.Color(), v = new T.Vector3();
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); m.localToWorld(v);
      c.setRGB(a.getX(i), a.getY(i), a.getZ(i)); if (lin) c.convertLinearToSRGB();
      var h = fn(v.x, v.z, v.y, c); if (h == null) continue;
      c.set(h); if (lin) c.convertSRGBToLinear(); a.setXYZ(i, c.r, c.g, c.b);
    }
    a.needsUpdate = true;
    if (m.userData.vcOrig) m.userData.vcOrig = a.array.slice();
  }
  // give every big, plain surface in a scene the detail treatment
  function detail(root, o) {
    o = o || {};
    var minR = o.minR || 2.2, box = new T.Box3(), sz = new T.Vector3();
    root.updateMatrixWorld(true);
    root.traverse(function (ob) {
      if (!ob.isMesh || ob.isInstancedMesh && !o.inst || !ob.material || ob.userData.noDetail) return;
      if (!ob.geometry.boundingSphere) ob.geometry.computeBoundingSphere();
      box.setFromObject(ob).getSize(sz);
      var big = Math.max(sz.x, sz.y, sz.z);
      if (big < minR) return;
      (Array.isArray(ob.material) ? ob.material : [ob.material]).forEach(function (m) { detailMat(m, ob.userData.detAmp || o.amp); });
    });
  }
  // a soft gradient used for environment reflections
  function envFrom(top, mid, bottom) {
    var t = canvasTex(256, 128, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, top); gr.addColorStop(0.5, mid); gr.addColorStop(1, bottom);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    t.mapping = T.EquirectangularReflectionMapping;
    var pm = new T.PMREMGenerator(renderer);
    var rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose();
    return rt.texture;
  }

  // ---------------------------------------------------------------- sky
  function sky(o) {
    var mat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new T.Color(o.top) }, mid: { value: new T.Color(o.mid) }, bot: { value: new T.Color(o.bot) },
        sunDir: { value: new T.Vector3().copy(o.sunDir || new T.Vector3(0.3, 0.4, -1)).normalize() },
        sunCol: { value: new T.Color(o.sun || "#fff3c4") }, sunSize: { value: o.sunSize || 0.0 },
        stars: { value: o.stars || 0 }, time: { value: 0 },
        aur: { value: o.aurora || 0 },
        cloud: { value: o.clouds != null ? o.clouds : 0 }, cloudCol: { value: new T.Color(o.cloudCol || "#ffffff") },
      },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: [
        "uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunSize; uniform float stars; uniform float time; uniform float aur; uniform float cloud; uniform vec3 cloudCol;",
        "varying vec3 vP;",
        "float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }",
        "float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5); float b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*43758.5); float c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*43758.5); float d=fract(sin(dot(i+vec2(1,1),vec2(12.9,78.2)))*43758.5); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }",
        "void main(){",
        "  float y = vP.y;",
        "  vec3 c = y > 0.0 ? mix(mid, top, pow(clamp(y,0.0,1.0), 0.6)) : mix(mid, bot, pow(clamp(-y*2.5,0.0,1.0), 0.7));",
        "  float sd = max(dot(normalize(vP), sunDir), 0.0);",
        "  c += sunCol * (pow(sd, 8.0) * 0.35 + pow(sd, 90.0) * 0.8) * step(0.0001, sunSize);",
        "  c += sunCol * smoothstep(1.0 - sunSize*0.0014, 1.0 - sunSize*0.001, sd) * 2.5;",
        "  if (cloud > 0.0 && y > 0.0) {",
        "    vec2 cp = vP.xz / (y + 0.18) * 1.6 + vec2(time * 0.012, time * 0.004);",
        "    float cn = 0.0, ca = 0.5; vec2 cq = cp;",
        "    for (int i = 0; i < 5; i++) { cn += ca * n2(cq); cq = cq * 2.03 + vec2(1.7, 9.2); ca *= 0.5; }",
        "    float cov = smoothstep(0.52, 0.78, cn) * smoothstep(0.0, 0.16, y) * cloud;",
        "    float shade = smoothstep(0.45, 0.9, n2(cp * 2.0 + 4.0));",
        "    vec3 cb = mix(mid, vec3(1.0), 0.7) * cloudCol;",
        "    vec3 cc = mix(cb, cb * vec3(0.8, 0.83, 0.92), shade * 0.6) + sunCol * pow(max(dot(normalize(vP), sunDir), 0.0), 6.0) * 0.25;",
        "    c = mix(c, cc, cov * 0.9);",
        "  }",
        "  if (stars > 0.0) {",
        "    vec3 q = floor(vP * 260.0); float s = h(q); float tw = 0.6 + 0.4*sin(time*2.0 + s*60.0);",
        "    c += vec3(1.0, 0.95, 0.9) * step(0.9965, s) * tw * stars * smoothstep(-0.05, 0.25, y);",
        "    float neb = n2(vP.xz*3.0 + vP.y*2.0) * n2(vP.xy*5.0 + 3.0);",
        "    c += vec3(0.55, 0.25, 0.8) * pow(neb, 2.5) * stars * 0.6 * smoothstep(0.0, 0.5, y);",
        "  }",
        "  if (aur > 0.0) {",
        "    float a1 = sin(vP.x*6.0 + time*0.4 + n2(vP.xz*4.0 + time*0.1)*4.0);",
        "    float band = smoothstep(0.25, 0.0, abs(y - 0.45 - a1*0.08)) * (0.5 + 0.5*n2(vec2(vP.x*20.0 + time, y*8.0)));",
        "    float band2 = smoothstep(0.18, 0.0, abs(y - 0.62 - sin(vP.z*5.0 + time*0.3)*0.07)) * 0.6;",
        "    c += (vec3(0.15, 1.0, 0.55) * band + vec3(0.6, 0.3, 1.0) * band2) * aur;",
        "  }",
        "  gl_FragColor = linearToOutputTexel(vec4(c, 1.0));",
        "}",
      ].join("\n"),
    });
    var m = new T.Mesh(new T.SphereGeometry(600, 48, 24), mat);
    m.renderOrder = -10; m.frustumCulled = false;
    m.userData.tick = function (t) { mat.uniforms.time.value = t; };
    return m;
  }

  // ---------------------------------------------------------------- terrain
  // heightFn(x, z) -> y; colorFn(x, z, y) -> hex. Returns a mesh with a raycast-friendly geometry.
  function terrain(size, segs, heightFn, colorFn) {
    var g = new T.PlaneGeometry(size, size, segs, segs);
    g.rotateX(-Math.PI / 2);
    var p = g.attributes.position, cols = new Float32Array(p.count * 3), c = new T.Color();
    for (var i = 0; i < p.count; i++) {
      var x = p.getX(i), z = p.getZ(i), y = heightFn(x, z);
      p.setY(i, y);
      c.set(colorFn(x, z, y)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new T.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    var m = new T.Mesh(g, std("#ffffff", { vc: true, r: 0.92 }));
    m.receiveShadow = true;
    return m;
  }

  // ---------------------------------------------------------------- particles
  // A drifting point field (fireflies, bubbles, embers, snow, stardust).
  function field(o) {
    var n = Q.high ? o.n : Math.round(o.n * 0.55);
    var g = new T.BufferGeometry(), pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      pos[i * 3] = rand(-o.r, o.r); pos[i * 3 + 1] = rand(o.y0, o.y1); pos[i * 3 + 2] = rand(-o.r, o.r);
      seed[i] = Math.random() * 100;
    }
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    var mat = new T.PointsMaterial({ map: o.tex || glowTex, color: o.color, size: o.size, transparent: true, depthWrite: false,
      blending: o.normal ? T.NormalBlending : T.AdditiveBlending, opacity: o.op || 1, sizeAttenuation: true });
    var pts = new T.Points(g, mat);
    pts.frustumCulled = false;
    pts.userData.tick = function (t, dt) {
      for (var i = 0; i < n; i++) {
        var k = i * 3, s = seed[i];
        pos[k] += Math.sin(t * 0.5 + s) * (o.wander || 0.4) * dt + (o.vx || 0) * dt;
        pos[k + 1] += (o.vy || 0) * dt + Math.cos(t * 0.7 + s * 1.3) * (o.wander || 0.4) * 0.5 * dt;
        pos[k + 2] += Math.cos(t * 0.4 + s) * (o.wander || 0.4) * dt;
        if (pos[k + 1] > o.y1) pos[k + 1] = o.y0; if (pos[k + 1] < o.y0) pos[k + 1] = o.y1;
        if (pos[k] > o.r) pos[k] = -o.r; if (pos[k] < -o.r) pos[k] = o.r;
      }
      g.attributes.position.needsUpdate = true;
      if (o.pulse) mat.opacity = (o.op || 1) * (0.75 + 0.25 * Math.sin(t * 2));
    };
    return pts;
  }

  // One-shot bursts of sparks (impacts, pickups, celebrations).
  var bursts = [];
  function burst(scene, at, o) {
    o = o || {};
    var n = Q.high ? (o.n || 60) : Math.round((o.n || 60) * 0.6);
    var g = new T.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
    for (var i = 0; i < n; i++) {
      pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z;
      var v = new T.Vector3(rand(-1, 1), rand(-0.6, 1), rand(-1, 1)).normalize().multiplyScalar(rand(0.3, 1) * (o.speed || 8));
      if (o.up) v.y = Math.abs(v.y) * o.up;
      vel.push(v);
    }
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    var mat = new T.PointsMaterial({ map: o.tex || sparkTex, color: o.color || "#ffe680", size: o.size || 0.7, transparent: true,
      depthWrite: false, blending: o.normal ? T.NormalBlending : T.AdditiveBlending });
    var p = new T.Points(g, mat); p.frustumCulled = false;
    scene.add(p);
    bursts.push({ p: p, vel: vel, n: n, life: o.life || 1.3, t: 0, grav: o.grav == null ? 6 : o.grav, scene: scene, drag: o.drag || 1.6 });
  }
  function tickBursts(dt) {
    for (var b = bursts.length - 1; b >= 0; b--) {
      var B = bursts[b]; B.t += dt;
      var pos = B.p.geometry.attributes.position.array;
      for (var i = 0; i < B.n; i++) {
        var v = B.vel[i]; v.y -= B.grav * dt; v.multiplyScalar(1 - B.drag * dt);
        pos[i * 3] += v.x * dt; pos[i * 3 + 1] += v.y * dt; pos[i * 3 + 2] += v.z * dt;
      }
      B.p.geometry.attributes.position.needsUpdate = true;
      B.p.material.opacity = 1 - Math.pow(B.t / B.life, 2);
      if (B.t >= B.life) { B.scene.remove(B.p); B.p.geometry.dispose(); B.p.material.dispose(); bursts.splice(b, 1); }
    }
  }

  // ---------------------------------------------------------------- vividness
  // Every world registers its materials; v=0 is drained gray, v=1 full colour.
  function Vivid() {
    var mats = [], lights = [], extra = [];
    var gray = new T.Color();
    function snap(m) {
      if (!m || m.userData.viv) return;
      m.userData.viv = { c: m.color ? m.color.clone() : null, e: m.emissive ? m.emissive.clone() : null };
      if (m.vertexColors) m.userData.viv.vc = true;
      mats.push(m);
    }
    var vcMeshes = [], icMeshes = [];
    return {
      add: function (root) {
        if (root.isScene && root.fog && !root.userData.fogC) {
          root.userData.fogC = root.fog.color.clone();
          extra.push(function (v) { var src = root.userData.fogC, l = src.r * 0.3 + src.g * 0.59 + src.b * 0.11; root.fog.color.copy(src).lerp(gray.setRGB(l, l, l), (1 - v) * 0.8).multiplyScalar(0.8 + 0.2 * v); });
        }
        root.traverse(function (o) {
          if (o.material && o.material.uniforms && o.material.uniforms.top && !o.userData.skyC) {
            var u = o.material.uniforms; o.userData.skyC = [u.top.value.clone(), u.mid.value.clone(), u.bot.value.clone()];
            (function (uu, src) { extra.push(function (v) { ["top", "mid", "bot"].forEach(function (k, i) { var c = src[i], l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11; uu[k].value.copy(c).lerp(gray.setRGB(l, l, l), (1 - v) * 0.85).multiplyScalar(0.75 + 0.25 * v); }); }); })(u, o.userData.skyC);
          }
          if (o.material && o.material.isMeshStandardMaterial && o.material.envMapIntensity === 1) o.material.envMapIntensity = 0.22;
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(snap);
          if (o.isMesh && o.geometry.attributes.color && o.material.vertexColors && !o.userData.vcOrig) {
            o.userData.vcOrig = o.geometry.attributes.color.array.slice(); vcMeshes.push(o);
          }
          if (o.isLight && !o.userData.vivI) { o.userData.vivI = o.intensity; o.userData.vivC = o.color.clone(); lights.push(o); }
          if (o.isInstancedMesh && o.instanceColor && !o.userData.icOrig) { o.userData.icOrig = o.instanceColor.array.slice(); icMeshes.push(o); }
        });
      },
      also: function (fn) { extra.push(fn); },
      set: function (v) {
        v = clamp(v, 0, 1);
        function wash(src, out, amt) {
          var l = src.r * 0.3 + src.g * 0.59 + src.b * 0.11;
          gray.setRGB(l, l, l);
          out.copy(src).lerp(gray, amt);
        }
        var amt = (1 - v) * 0.85, dark = 0.72 + 0.28 * v;
        mats.forEach(function (m) {
          var s = m.userData.viv;
          if (s.c && m.color) { wash(s.c, m.color, amt); if (!m.isSpriteMaterial && !m.isPointsMaterial) m.color.multiplyScalar(dark); }
          if (s.e && m.emissive) { wash(s.e, m.emissive, amt); m.emissive.multiplyScalar(0.35 + 0.65 * v); }
        });
        vcMeshes.forEach(function (o) {
          var a = o.geometry.attributes.color, src = o.userData.vcOrig, d = a.array;
          for (var i = 0; i < d.length; i += 3) {
            var l = src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11;
            d[i] = lerp(src[i], l, amt) * dark; d[i + 1] = lerp(src[i + 1], l, amt) * dark; d[i + 2] = lerp(src[i + 2], l, amt) * dark;
          }
          a.needsUpdate = true;
        });
        icMeshes.forEach(function (o) {
          var a = o.instanceColor, src = o.userData.icOrig, d = a.array;
          for (var i = 0; i < d.length; i += 3) {
            var l = src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11;
            d[i] = lerp(src[i], l, amt) * dark; d[i + 1] = lerp(src[i + 1], l, amt) * dark; d[i + 2] = lerp(src[i + 2], l, amt) * dark;
          }
          a.needsUpdate = true;
        });
        lights.forEach(function (L) {
          L.intensity = L.userData.vivI * (0.55 + 0.45 * v);
          wash(L.userData.vivC, L.color, amt * 0.7);
        });
        extra.forEach(function (fn) { fn(v); });
      },
    };
  }

  // ---------------------------------------------------------------- tweens
  var tweens = [];
  function tween(dur, fn, done, easing) {
    var tw = { t: 0, dur: dur, fn: fn, done: done, e: easing || ease };
    tweens.push(tw); return tw;
  }
  function tickTweens(dt) {
    for (var i = tweens.length - 1; i >= 0; i--) {
      var tw = tweens[i]; tw.t += dt;
      var k = Math.min(1, tw.t / tw.dur);
      tw.fn(tw.e(k), k);
      if (k >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); }
    }
  }
  function wait(sec) { return new Promise(function (res) { tween(sec, function () {}, res); }); }
  function clearTweens() { tweens.length = 0; }


  // a jagged lightning bolt from a to b that flashes and fades (Pikachu's Thunderbolt)
  function bolt(scene, a, b, color, life) {
    var pts = [], n = 10, d = b.clone().sub(a), len = d.length();
    for (var i = 0; i <= n; i++) {
      var p = a.clone().addScaledVector(d, i / n);
      if (i > 0 && i < n) p.add(new T.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(len * 0.06));
      pts.push(p);
    }
    var curve = new T.CatmullRomCurve3(pts, false, "catmullrom", 0.1);
    var g = new T.Group();
    var core = new T.Mesh(new T.TubeGeometry(curve, 40, 0.05, 6), new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    var glow = new T.Mesh(new T.TubeGeometry(curve, 40, 0.18, 6), new T.MeshBasicMaterial({ color: color || "#fff27a", transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false }));
    g.add(core); g.add(glow); scene.add(g);
    var L = new T.PointLight(color || "#fff27a", 4, 20, 2); L.position.copy(b); g.add(L);
    tween(life || 0.45, function (k, raw) { var f = 1 - raw; core.material.opacity = f; glow.material.opacity = 0.6 * f; L.intensity = 4 * f; }, function () {
      scene.remove(g); core.geometry.dispose(); glow.geometry.dispose();
    }, function (k) { return k; });
  }
  // text drawn on a canvas, for signs, screens and numbers on things
  function textTex(text, o) {
    o = o || {};
    var w = o.w || 512, h = o.h || 256;
    var t = canvasTex(w, h, function (g) {
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
      g.font = (o.weight || 700) + " " + (o.size || 120) + "px " + (o.font || "Fredoka, sans-serif");
      g.textAlign = "center"; g.textBaseline = "middle";
      if (o.glow) { g.shadowColor = o.glow; g.shadowBlur = 24; }
      g.fillStyle = o.color || "#ffffff";
      String(text).split("\n").forEach(function (line, i, arr) { g.fillText(line, w / 2, h / 2 + (i - (arr.length - 1) / 2) * (o.size || 120) * 1.1); });
    });
    return t;
  }

  // standard lighting rig
  function lights(scene, o) {
    var hemi = new T.HemisphereLight(o.sky || "#cfe6ff", o.ground || "#6b5a48", o.hemi || 0.7); scene.add(hemi);
    var sun = new T.DirectionalLight(o.sun || "#fff1d6", o.sunI || 1.6);
    sun.position.copy(o.sunPos || new T.Vector3(30, 50, 20));
    sun.castShadow = true;
    var sz = Q.high ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz);
    var d = o.shadowR || 45;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d; sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 200; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
    scene.add(sun); scene.add(sun.target);
    return { hemi: hemi, sun: sun };
  }

  // ---------------------------------------------------------------- swaying grass (new)
  // o: { n, inside(x,z)->bool, x0,x1,z0,z1, heightAt, colors:[...], h, seed }
  var windTime = { value: 0 };
  function grass(o) {
    var n = Q.high ? o.n : Math.round(o.n * 0.5), r = rng(o.seed || 5);
    var g = new T.ConeGeometry(0.05, 1, 3, 2); g.translate(0, 0.5, 0);
    var mat = new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 });
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uWind = windTime;
      sh.vertexShader = "uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", [
        "#include <begin_vertex>",
        "#ifdef USE_INSTANCING",
        "  vec4 ip = instanceMatrix[3]; float hh = max(position.y, 0.0);",
        "  transformed.x += sin(uWind*1.7 + ip.x*0.35 + ip.z*0.27) * 0.16 * hh * hh;",
        "  transformed.z += cos(uWind*1.3 + ip.x*0.21 - ip.z*0.3) * 0.08 * hh * hh;",
        "#endif",
      ].join("\n"));
    };
    var im = new T.InstancedMesh(g, mat, n), dm = new T.Object3D(), col = new T.Color(), k = 0, tries = 0;
    while (k < n && tries < n * 8) {
      tries++;
      var x = lerp(o.x0, o.x1, r()), z = lerp(o.z0, o.z1, r());
      if (o.inside && !o.inside(x, z)) continue;
      dm.position.set(x, o.heightAt ? o.heightAt(x, z) : 0, z);
      dm.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3);
      var hh = (o.h || 0.55) * (0.6 + r() * 0.8); dm.scale.set(1 + r() * 0.6, hh, 1 + r() * 0.6);
      dm.updateMatrix(); im.setMatrixAt(k, dm.matrix);
      col.set(o.colors[Math.floor(r() * o.colors.length)]); im.setColorAt(k, col);
      k++;
    }
    im.count = k; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false;
    return im;
  }
  function tickWind(t) { windTime.value = t; }

  // ---------------------------------------------------------------- glowing threads (new)
  // A thread of light along a curve: a bright core and a soft glow around it.
  function thread(points, color, o) {
    o = o || {};
    var curve = new T.CatmullRomCurve3(points, !!o.closed, "catmullrom", 0.4);
    var segs = o.segs || Math.max(20, points.length * 10);
    var g = new T.Group();
    var core = new T.Mesh(new T.TubeGeometry(curve, segs, o.r || 0.03, 6, !!o.closed), new T.MeshBasicMaterial({ color: o.core || "#ffffff", transparent: true, opacity: o.op != null ? o.op : 0.95, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    var glow = new T.Mesh(new T.TubeGeometry(curve, segs, (o.r || 0.03) * 3.2, 6, !!o.closed), new T.MeshBasicMaterial({ color: color, transparent: true, opacity: (o.op != null ? o.op : 0.95) * 0.35, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    g.add(core); g.add(glow); g.userData = { core: core, glow: glow, curve: curve };
    g.userData.setOp = function (v) { core.material.opacity = v; glow.material.opacity = v * 0.35; };
    return g;
  }

  return {
    T: T, renderer: renderer, camera: camera, Q: Q, setQuality: setQuality, resize: resize, render: render, setLook: setLook,
    grass: grass, tickWind: tickWind, thread: thread,
    std: std, mesh: mesh, put: put, group: group, sphere: sphere, capsule: capsule,
    lerp: lerp, clamp: clamp, ease: ease, easeOut: easeOut, rand: rand, rng: rng, noise: noise, fbm: fbm,
    canvasTex: canvasTex, glowTex: glowTex, sparkTex: sparkTex, smokeTex: smokeTex, letterTex: letterTex,
    glowSprite: glowSprite, letterSprite: letterSprite, envFrom: envFrom,
    sky: sky, detail: detail, repaint: repaint, detailMat: detailMat, terrain: terrain, field: field, burst: burst, tickBursts: tickBursts, Vivid: Vivid,
    tween: tween, tickTweens: tickTweens, bolt: bolt, textTex: textTex, wait: wait, clearTweens: clearTweens, lights: lights,
  };
})();
