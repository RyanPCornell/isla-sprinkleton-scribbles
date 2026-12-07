// ============================================================================
//  ISLA AND THE GREAT JUMBLE — SOUND AND MUSIC
//  Everything is synthesized with Web Audio (no audio files to download).
//  The sequel has a real little band: written melodies, chord pads, walking
//  bass lines and drums, with a theme for every mood in the story:
//    tangled   the main theme            mischief  Kuromi up to something
//    feast     Thanksgiving at Hogwarts  show      The Kuromi Show (pop!)
//    web       the Tangler's needles     guards    battles with gray guards
//    gobbler   the Homework Gobbler      woven     inside the tapestry
//    snow      Hogwarts in the snow      home      Isla's house and street
//    goodbye   endings and beginnings    bee       December 8th
//    school    BASIS Scottsdale          forest    the cats' forest
//    soup      George, Shoe-mi and the Evil Club
// ============================================================================
window.AUDIO = (function () {
  var ctx = null, master, musicBus, sfxBus, verb, on = { music: true, sfx: true };
  var cur = null;

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.8;
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; master.connect(comp); comp.connect(ctx.destination);
    verb = ctx.createConvolver();
    var len = ctx.sampleRate * 2.6, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb.buffer = buf;
    var wet = ctx.createGain(); wet.gain.value = 0.3; verb.connect(wet); wet.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = on.music ? 0.34 : 0; musicBus.connect(master); musicBus.connect(verb);
    sfxBus = ctx.createGain(); sfxBus.gain.value = on.sfx ? 0.7 : 0; sfxBus.connect(master); sfxBus.connect(verb);
    if (pending) { var p = pending; pending = null; play(p); }
  }
  function setMusic(v) { on.music = v; if (musicBus) musicBus.gain.setTargetAtTime(v ? 0.34 : 0, ctx.currentTime, 0.3); }
  function setSfx(v) { on.sfx = v; if (sfxBus) sfxBus.gain.setTargetAtTime(v ? 0.7 : 0, ctx.currentTime, 0.05); }

  function note(freq, t, dur, o) {
    o = o || {};
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(freq, t);
    if (o.detune) osc.detune.value = o.detune;
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    if (o.vib) { var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * 0.012, t + Math.min(0.4, dur)); lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.1); }
    var v = o.vol || 0.2, a = o.a || 0.01;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
    if (o.hold) g.gain.setValueAtTime(v, t + Math.max(a, dur - o.hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var out = g;
    if (o.lp) { var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; if (o.q) f.Q.value = o.q; g.connect(f); out = f; }
    osc.connect(g); out.connect(o.bus || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
    return osc;
  }
  function noise(t, dur, o) {
    o = o || {};
    var len = Math.ceil(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(); s.buffer = b;
    var f = ctx.createBiquadFilter(); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    f.Q.value = o.q || 1;
    var g = ctx.createGain(); g.gain.setValueAtTime(o.vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.bus || sfxBus); s.start(t);
  }
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  // ---------------------------------------------------------------- sound effects
  function sfx(name, arg) {
    if (!ctx || !on.sfx) return;
    var t = ctx.currentTime, i;
    switch (name) {
      case "key": note(1800 + Math.random() * 300, t, 0.05, { type: "triangle", vol: 0.05 }); break;
      case "tap": note(900, t, 0.08, { type: "sine", vol: 0.12 }); break;
      case "collect": [76, 81, 84, 88].forEach(function (m, i) { note(hz(m), t + i * 0.07, 0.5, { type: "triangle", vol: 0.16 }); }); break;
      case "correct": [72, 76, 79, 84].forEach(function (m, i) { note(hz(m), t + i * 0.06, 0.6, { type: "sine", vol: 0.2 }); note(hz(m + 12), t + i * 0.06, 0.3, { type: "triangle", vol: 0.05 }); }); break;
      case "wrong": note(hz(52), t, 0.35, { type: "square", vol: 0.07, lp: 800 }); note(hz(47), t + 0.15, 0.45, { type: "square", vol: 0.07, lp: 700 }); break;
      case "cast": noise(t, 0.6, { f: 600, f2: 4000, q: 2, vol: 0.25 }); note(hz(84), t, 0.4, { type: "sine", vol: 0.1, slide: hz(96) }); break;
      case "hit": noise(t, 0.4, { type: "lowpass", f: 1800, f2: 200, vol: 0.5 }); note(hz(43), t, 0.4, { type: "sine", vol: 0.4, slide: 40 }); [79, 83, 86].forEach(function (m, i) { note(hz(m), t + 0.05 * i, 0.5, { type: "triangle", vol: 0.08 }); }); break;
      case "place": note(hz(67), t, 0.2, { type: "triangle", vol: 0.25 }); note(hz(79), t + 0.08, 0.5, { type: "sine", vol: 0.18 }); noise(t, 0.15, { f: 500, vol: 0.2 }); break;
      case "ignite": noise(t, 0.9, { type: "lowpass", f: 300, f2: 3000, vol: 0.35 }); note(hz(74), t + 0.1, 0.7, { type: "sine", vol: 0.12 }); break;
      case "shatter": for (i = 0; i < 7; i++) note(2000 + Math.random() * 3000, t + Math.random() * 0.2, 0.3, { type: "triangle", vol: 0.06 }); noise(t, 0.3, { type: "highpass", f: 3000, vol: 0.3 }); break;
      case "fizzle": noise(t, 0.6, { f: 2500, f2: 400, q: 3, vol: 0.18 }); break;
      case "whoosh": noise(t, 0.7, { f: 300, f2: 1800, q: 1.5, vol: 0.35 }); break;
      case "rumble": noise(t, 2.2, { type: "lowpass", f: 140, vol: 0.7 }); note(38, t, 2.2, { type: "sawtooth", vol: 0.08, lp: 120 }); break;
      case "roar": noise(t, 1.2, { f: 220, f2: 600, q: 4, vol: 0.4 }); note(hz(40), t, 1.1, { type: "sawtooth", vol: 0.1, lp: 500, slide: hz(34) }); break;
      case "portal": noise(t, 2.5, { f: 200, f2: 5000, q: 2, vol: 0.3 }); [60, 67, 72, 76, 79, 84].forEach(function (m, i) { note(hz(m), t + i * 0.18, 1.2, { type: "sine", vol: 0.1 }); }); break;
      case "fanfare": [[72, 0], [76, 0.15], [79, 0.3], [84, 0.5], [79, 0.75], [84, 0.9]].forEach(function (p) { note(hz(p[0]), t + p[1], p[1] > 0.8 ? 1.4 : 0.35, { type: "triangle", vol: 0.18 }); note(hz(p[0] - 12), t + p[1], 0.4, { type: "sine", vol: 0.12 }); }); break;
      case "flash": note(hz(88), t, 0.4, { type: "sine", vol: 0.08 }); note(hz(95), t + 0.05, 0.4, { type: "sine", vol: 0.05 }); break;
      case "hum": var base = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64][((arg || 1) - 1) % 10]; [0, 4, 7, 12, 16].forEach(function (m, i) { note(hz(base + m), t + i * 0.06, 2.4, { type: i ? "sine" : "triangle", vol: 0.08 }); }); break;
      case "splash": noise(t, 0.4, { f: 1600, f2: 300, vol: 0.3 }); break;
      case "splat": noise(t, 0.35, { type: "lowpass", f: 900, f2: 150, vol: 0.55 }); note(hz(40), t, 0.25, { type: "sine", vol: 0.3, slide: 50 }); break;
      case "tick": note(1200, t, 0.04, { type: "sine", vol: 0.04 }); break;
      // new in the sequel
      case "needles": for (i = 0; i < 3; i++) { noise(t + i * 0.16, 0.03, { type: "highpass", f: 5200, vol: 0.18 }); note(3200, t + i * 0.16, 0.03, { type: "square", vol: 0.015 }); } break;
      case "slurp": noise(t, 0.9, { f: 400, f2: 2600, q: 8, vol: 0.4 }); note(hz(50), t, 0.9, { type: "sawtooth", vol: 0.05, lp: 700, slide: hz(70) }); break;
      case "pop": note(hz(84), t, 0.12, { type: "sine", vol: 0.25, slide: hz(96) }); noise(t, 0.06, { f: 3000, vol: 0.2 }); break;
      case "boing": note(hz(55), t, 0.45, { type: "sine", vol: 0.25, slide: hz(79) }); note(hz(67), t + 0.05, 0.3, { type: "triangle", vol: 0.08, slide: hz(84) }); break;
      case "giggle": [88, 86, 89, 86, 90].forEach(function (m, i) { note(hz(m), t + i * 0.07, 0.07, { type: "triangle", vol: 0.07, vib: true }); }); break;
      case "squeak": note(hz(86), t, 0.25, { type: "square", vol: 0.05, lp: 3000, slide: hz(93) }); break;
      case "scribble": for (i = 0; i < 6; i++) noise(t + i * 0.07, 0.06, { f: 2400 + Math.random() * 800, q: 4, vol: 0.12 }); break;
      case "honk": note(hz(57), t, 0.45, { type: "sawtooth", vol: 0.08, lp: 1600, vib: true }); break;
      case "chomp": noise(t, 0.12, { type: "lowpass", f: 1200, vol: 0.5 }); note(hz(45), t, 0.12, { type: "square", vol: 0.06, lp: 600 }); break;
      case "twang": note(hz(52), t, 1.2, { type: "sawtooth", vol: 0.08, lp: 1200, slide: hz(50) }); note(hz(64), t, 1.0, { type: "triangle", vol: 0.06 }); break;
      case "untie": [79, 74, 71, 67].forEach(function (m, i) { note(hz(m), t + i * 0.05, 0.3, { type: "triangle", vol: 0.09 }); }); noise(t, 0.3, { f: 2000, f2: 600, q: 2, vol: 0.12 }); break;
      case "tighten": note(hz(60), t, 0.4, { type: "sawtooth", vol: 0.06, lp: 900, slide: hz(72) }); noise(t, 0.3, { f: 900, f2: 2600, q: 6, vol: 0.12 }); break;
      case "crowd": for (i = 0; i < 18; i++) noise(t + Math.random() * 0.4, 0.4 + Math.random() * 0.6, { f: 700 + Math.random() * 1600, q: 2, vol: 0.05 }); break;
      case "bell": [84, 91].forEach(function (m) { note(hz(m), t, 1.6, { type: "sine", vol: 0.12 }); }); note(hz(103), t, 0.5, { type: "sine", vol: 0.03 }); break;
      case "wave": noise(t, 3, { f: 80, f2: 2400, q: 1, vol: 0.5 }); note(hz(36), t, 3, { type: "sine", vol: 0.25, slide: hz(48) }); break;
      case "star": [84, 88, 91, 96].forEach(function (m, i) { note(hz(m), t + i * 0.09, 0.7, { type: "triangle", vol: 0.1 }); }); break;
      case "choice": note(hz(76), t, 0.2, { type: "triangle", vol: 0.1 }); note(hz(83), t + 0.08, 0.3, { type: "triangle", vol: 0.1 }); break;
      // ---- cutscene sounds
      case "launch": noise(t, 7, { type: "lowpass", f: 90, f2: 260, vol: 0.9 }); noise(t + 0.2, 6.5, { f: 600, f2: 180, q: 0.7, vol: 0.35 }); note(31, t, 7, { type: "sawtooth", vol: 0.12, lp: 110 }); note(46, t + 0.3, 6, { type: "sawtooth", vol: 0.06, lp: 160 }); break;
      case "thunder": noise(t, 0.15, { f: 3000, q: 0.5, vol: 0.5 }); noise(t + 0.05, 3.2, { type: "lowpass", f: 220, f2: 60, vol: 0.9 }); noise(t + 0.4, 2.2, { type: "lowpass", f: 120, vol: 0.5 }); break;
      case "sing": (function (m) { note(hz(m), t, 1.5, { type: "sine", vol: 0.14, vib: true }); note(hz(m + 12), t, 1.2, { type: "triangle", vol: 0.04, vib: true }); note(hz(m + 7), t + 0.05, 1.0, { type: "sine", vol: 0.03 }); })(typeof arg === "number" ? arg : 72); break;
      case "snore": note(110, t, 0.9, { type: "sawtooth", vol: 0.05 }); note(82, t + 0.4, 0.8, { type: "sawtooth", vol: 0.04 }); break;
      case "chord": (Array.isArray(arg) ? arg : [62, 66, 69, 74]).forEach(function (m, i) { note(hz(m), t + i * 0.06, 1.4, { type: "triangle", vol: 0.07, vib: true }); note(hz(m + 12), t + i * 0.06, 0.8, { type: "sine", vol: 0.03 }); }); break;
      case "shutter": noise(t, 0.05, { f: 4000, q: 1, vol: 0.35 }); noise(t + 0.09, 0.06, { f: 2500, q: 1, vol: 0.3 }); note(hz(100), t + 0.12, 0.5, { type: "sine", vol: 0.04, slide: hz(88) }); break;
      case "engine": noise(t, 2.4, { f: 120, f2: 400, q: 3, vol: 0.45 }); note(hz(33), t, 2.4, { type: "sawtooth", vol: 0.12, lp: 400, slide: hz(45) }); break;
      case "rain": noise(t, 6, { type: "highpass", f: 3000, vol: 0.12 }); noise(t, 6, { f: 1200, q: 0.5, vol: 0.06 }); break;
      case "heartbeat": [0, 0.22].forEach(function (d) { note(55, t + d, 0.2, { type: "sine", vol: 0.35, slide: 40 }); }); break;
      case "swell": [57, 64, 69, 73, 76].forEach(function (m, i) { note(hz(m), t + i * 0.25, 4.5 - i * 0.25, { type: "triangle", vol: 0.06, a: 1.4, vib: true }); }); break;
    }
  }

  // ---------------------------------------------------------------- the band
  // A melody is written one eighth note per token: "A4" plays, "-" holds, "." rests.
  // Chords are one per bar ("D", "Bm", "E7", "Fmaj7", "Bdim", "Gsus").
  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(tok) { var m = /^([A-G])([#b]?)(-?\d)$/.exec(tok); if (!m) return null; return (parseInt(m[3], 10) + 1) * 12 + PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); }
  function chord(name) {
    var m = /^([A-G])([#b]?)(.*)$/.exec(name), root = PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), q = m[3];
    var iv = q === "m" ? [0, 3, 7] : q === "m7" ? [0, 3, 7, 10] : q === "7" ? [0, 4, 7, 10] : q === "maj7" ? [0, 4, 7, 11] : q === "dim" ? [0, 3, 6, 9] : q === "sus" ? [0, 5, 7] : q === "aug" ? [0, 4, 8] : [0, 4, 7];
    return { root: root, iv: iv };
  }
  function mel(s) { return s.trim().split(/\s+/); }

  var SONGS = {
    tangled: { bpm: 96, lead: "bell", pad: "warm", bass: "walk", drums: "soft",
      chords: ["D", "Bm", "G", "A", "D", "Bm", "Em", "A"],
      mel: mel("A4 . D5 . F#5 - E5 D5  F#5 - - . E5 D5 B4 .  G4 . B4 D5 G5 - F#5 E5  E5 - - - . . A4 .  A4 . D5 . F#5 - A5 G5  F#5 - D5 . B4 - D5 .  E5 . G5 . B5 - A5 G5  A5 - - - E5 - C#5 .") },
    mischief: { bpm: 138, swing: 0.18, lead: "pluck", pad: "none", bass: "oompah", drums: "tiptoe",
      chords: ["Am", "Am", "E7", "Am", "Dm", "Am", "E7", "Am"],
      mel: mel("A4 . C5 . E5 . D#5 E5  C5 . A4 . . . E4 .  G#4 . B4 . D5 . C5 B4  A4 . E4 . A4 . . .  D5 . F5 . A5 . G#5 A5  E5 . C5 . . . A4 .  B4 . D5 . G#5 . F5 E5  A5 . E5 . A4 . . .") },
    feast: { bpm: 108, lead: "flute", pad: "warm", bass: "root", drums: "soft",
      chords: ["G", "C", "D", "G", "Em", "C", "D7", "G"],
      mel: mel("G4 B4 D5 . B4 D5 G5 .  E5 . C5 . E5 G5 E5 .  D5 . F#5 . A5 . F#5 D5  G5 - - . D5 . B4 .  B4 . E5 . G5 - E5 .  C5 . E5 . G5 . E5 C5  D5 . A4 . C5 . F#5 .  G5 - - - - . . .") },
    show: { bpm: 122, lead: "square", pad: "bright", bass: "pump", drums: "disco",
      chords: ["C", "G", "Am", "F", "C", "G", "F", "G"],
      mel: mel("E5 . E5 G5 . E5 D5 C5  D5 . D5 . B4 . G4 .  C5 . C5 E5 . C5 B4 A4  F5 . E5 . D5 . C5 .  E5 . G5 . C6 - B5 A5  G5 . D5 . G5 - - .  A5 . F5 . C5 . A5 G5  G5 - - - B4 . D5 .") },
    web: { bpm: 62, lead: "glass", pad: "eerie", bass: "drone", drums: "needles",
      chords: ["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Edim", "A"],
      mel: mel("D5 - - - C#5 - - -  F5 - - - E5 - - -  A4 - - - Bb4 - - -  A4 - - - - - . .  D5 - F5 - A5 - - -  G5 - F5 - D5 - - -  E5 - G5 - Bb4 - - -  A4 - - - - - . .") },
    guards: { bpm: 146, lead: "square", pad: "dark", bass: "drive", drums: "rock",
      chords: ["Em", "C", "D", "B7", "Em", "C", "Am", "B7"],
      mel: mel("E4 E4 G4 E4 A4 E4 B4 A4  G4 G4 B4 G4 C5 B4 A4 G4  F#4 F#4 A4 F#4 D5 C5 B4 A4  B4 - D#5 - F#5 - B5 -  E5 . B4 . G4 . E4 .  G4 . C5 . E5 . G5 .  A5 . E5 . C5 . A4 .  B4 - - - D#5 - F#5 -") },
    gobbler: { bpm: 168, lead: "square", pad: "none", bass: "oompah", drums: "rock",
      chords: ["C", "Ab", "C", "G7", "C", "Ab", "F", "G7"],
      mel: mel("C5 . B4 . Bb4 . A4 .  Ab4 . C5 . Eb5 . C5 .  C5 . E5 . G5 . C6 .  B5 . G5 . F5 . D5 .  C5 C5 . C5 E5 . G5 .  Ab5 . Eb5 . C5 . Ab4 .  F5 . A5 . C6 . A5 .  G5 - B5 - D6 - - .") },
    woven: { bpm: 82, lead: "box", pad: "soft", bass: "root", drums: "none",
      chords: ["F", "Bb", "Dm", "C", "F", "Bb", "Gm7", "C"],
      mel: mel("C6 A5 F5 A5 C6 . . .  Bb5 G5 D5 G5 Bb5 . . .  A5 F5 D5 F5 A5 . G5 .  E5 - - - . . . .  C6 A5 F5 A5 C6 . D6 .  Bb5 . F5 . D6 . C6 .  Bb5 A5 G5 F5 E5 . D5 .  C5 - - - - . . .") },
    snow: { bpm: 84, lead: "bell", pad: "soft", bass: "root", drums: "none",
      chords: ["E", "C#m", "A", "B", "E", "G#m", "A", "B"],
      mel: mel("B4 . E5 . G#5 - F#5 E5  E5 - C#5 - - . . .  A4 . C#5 . E5 - D#5 C#5  B4 - - - - . . .  B4 . E5 . B5 - A5 G#5  G#5 - D#5 - - . . .  C#5 . E5 . A5 - G#5 F#5  F#5 - - - D#5 - - .") },
    home: { bpm: 100, swing: 0.12, lead: "pluck", pad: "warm", bass: "walk", drums: "brush",
      chords: ["F", "Dm", "Gm7", "C7", "F", "Dm", "Bb", "C7"],
      mel: mel("A4 . C5 . F5 . E5 F5  D5 - - . A4 . . .  Bb4 . D5 . G5 . F5 E5  C5 - - - . . . .  A4 . C5 . F5 . A5 G5  F5 - D5 - . . A4 .  Bb4 . D5 . F5 - D5 .  E5 - - - G5 - - .") },
    goodbye: { bpm: 70, lead: "flute", pad: "warm", bass: "root", drums: "none",
      chords: ["C", "Am", "F", "G", "C", "Em", "F", "G"],
      mel: mel("E5 - - . D5 C5 D5 -  E5 - - - . . . .  F5 - - . E5 D5 C5 -  D5 - - - . . . .  E5 - G5 - C6 - B5 A5  B5 - - . G5 - - .  A5 - G5 - F5 - E5 -  D5 - - - - . . .") },
    bee: { bpm: 92, lead: "bell", pad: "bright", bass: "walk", drums: "soft",
      chords: ["G", "Em", "C", "D", "G", "Em", "Am", "D"],
      mel: mel("D5 . G5 . B5 - A5 G5  E5 - - . G5 . E5 .  C5 . E5 . G5 - F#5 E5  D5 - - - . . . .  D5 . G5 . B5 - D6 C6  B5 - G5 - E5 - G5 .  A5 . C6 . E5 - F#5 G5  A5 - - - . . . .") },
    school: { bpm: 112, lead: "pluck", pad: "bright", bass: "root", drums: "soft",
      chords: ["C", "Am", "F", "G", "C", "Am", "Dm7", "G"],
      mel: mel("G4 . C5 . E5 . G5 .  A5 . G5 . E5 . C5 .  F5 . A5 . C6 - A5 .  G5 - - . D5 . . .  E5 . G5 . C6 . B5 .  A5 . E5 . A4 . C5 .  D5 . F5 . A5 . G5 F5  G5 - - - B4 . D5 .") },
    forest: { bpm: 88, lead: "flute", pad: "soft", bass: "root", drums: "none",
      chords: ["Am", "F", "C", "G", "Am", "F", "G", "Am"],
      mel: mel("E5 - A5 - G5 E5 D5 -  C5 - - - . . A4 .  G4 - C5 - E5 G5 E5 -  D5 - - - . . . .  E5 - A5 - B5 C6 B5 -  A5 - F5 - . . . .  G5 - B5 - D6 - B5 G5  A5 - - - - . . .") },
    soup: { bpm: 126, swing: 0.2, lead: "pluck", pad: "none", bass: "oompah", drums: "tiptoe",
      chords: ["Bb", "Gm", "Eb", "F7", "Bb", "Gm", "C7", "F7"],
      mel: mel("F4 . Bb4 . D5 . F5 .  G5 . F5 D5 . . Bb4 .  Eb5 . G5 . Bb5 . G5 Eb5  F5 . . . C5 . A4 .  F4 . Bb4 . D5 . F5 .  G5 . Bb5 . G5 . D5 .  E5 . G5 . C6 . Bb5 A5  F5 - - . . . . .") },
    title: { bpm: 80, lead: "bell", pad: "warm", bass: "root", drums: "none",
      chords: ["D", "Bm", "G", "A", "D", "Bm", "Em", "A"],
      mel: mel("A4 - D5 - F#5 - - .  F#5 - E5 - D5 - B4 -  G4 - B4 - D5 - G5 -  E5 - - - - . . .  A4 - D5 - F#5 - A5 -  F#5 - - - D5 - B4 -  E5 - G5 - B5 - A5 G5  A5 - - - - - . .") },
  };
  // the Song of Erid: glassy and slow, five notes that keep coming back (Rocky's song)
  SONGS.erid = { bpm: 72, lead: "glass", pad: "soft", bass: "drone", drums: "none",
    chords: ["D", "E", "Bm", "G", "D", "E", "F#m", "A"],
    mel: mel("A4 - D5 - E5 - F#5 -  E5 - - - . . . .  B4 - D5 - F#5 - E5 D5  D5 - - - . . . .  A4 - D5 - E5 - F#5 -  G#5 - - - E5 - - .  F#5 - E5 - C#5 - A4 -  A4 - - - - - . .") };
  SONGS.space = { bpm: 66, lead: "bell", pad: "soft", bass: "drone", drums: "none",
    chords: ["C", "G", "Am", "F", "C", "G", "F", "G"],
    mel: mel("E5 - - - G5 - - -  D5 - - - - - . .  C5 - E5 - A5 - - -  F5 - - - - - . .  E5 - G5 - C6 - - -  B5 - - - D5 - - .  A5 - G5 - F5 - E5 -  D5 - - - - - . .") };
  // aliases so every name the game uses has music
  SONGS.cine = SONGS.title; SONGS.hopeful = SONGS.goodbye; SONGS.spooky = SONGS.web; SONGS.action = SONGS.guards;
  SONGS.puzzle = SONGS.mischief; SONGS.party = SONGS.show; SONGS.battle = SONGS.guards;

  var timer = null, step = 0, nextT = 0, song = null, pending = null, fadeG = null;
  function play(name) {
    if (!ctx) { pending = name; return; }
    if (cur === name) return;
    cur = name; song = SONGS[name] || SONGS.title; step = 0; nextT = ctx.currentTime + 0.12;
    if (!timer) timer = setInterval(sched, 90);
  }
  function stop() { cur = null; song = null; }

  function lead(kind, f, t, dur) {
    var B = musicBus;
    if (kind === "bell") { note(f, t, dur + 0.8, { type: "sine", vol: 0.1, a: 0.005, bus: B }); note(f * 2, t, 0.5, { type: "sine", vol: 0.025, bus: B }); note(f * 3.01, t, 0.25, { type: "sine", vol: 0.012, bus: B }); }
    else if (kind === "pluck") { note(f, t, Math.min(0.5, dur + 0.15), { type: "triangle", vol: 0.11, a: 0.004, lp: 2600, bus: B }); note(f * 2, t, 0.12, { type: "sine", vol: 0.03, bus: B }); }
    else if (kind === "flute") { note(f, t, dur + 0.1, { type: "sine", vol: 0.1, a: 0.07, hold: 0.1, vib: true, bus: B }); note(f * 2, t, dur, { type: "sine", vol: 0.012, a: 0.08, bus: B }); }
    else if (kind === "square") { note(f, t, dur * 0.85, { type: "square", vol: 0.035, a: 0.005, lp: 3200, hold: 0.04, bus: B }); }
    else if (kind === "glass") { note(f, t, dur + 1.2, { type: "sine", vol: 0.07, a: 0.2, slide: f * 0.985, bus: B }); note(f * 2.76, t, 0.6, { type: "sine", vol: 0.012, bus: B }); }
    else if (kind === "box") { note(f, t, 1.1, { type: "sine", vol: 0.09, a: 0.003, bus: B }); note(f * 4, t, 0.25, { type: "sine", vol: 0.015, bus: B }); }
  }
  function sched() {
    if (!ctx || !song) return;
    var beat = 60 / song.bpm / 2;   // eighth notes
    while (nextT < ctx.currentTime + 0.35) {
      var S = song, bar = Math.floor(step / 8) % S.chords.length, s = step % 8, ch = chord(S.chords[bar]);
      var t = nextT + (s % 2 && S.swing ? S.swing * beat : 0), B = musicBus, R = 48 + ch.root;
      // pad
      if (s === 0 && S.pad !== "none") {
        var pv = S.pad === "eerie" ? 0.018 : S.pad === "dark" ? 0.02 : 0.03;
        ch.iv.forEach(function (iv, k) {
          var f = hz(R + 12 + iv), type = S.pad === "warm" || S.pad === "dark" || S.pad === "eerie" ? "sawtooth" : "triangle";
          note(f, t, beat * 8.6, { type: type, vol: pv, a: 0.5, lp: S.pad === "bright" ? 2200 : S.pad === "eerie" ? 700 : 1100, detune: k % 2 ? 7 : -7, bus: B });
        });
      }
      // bass
      var bassV = 0.13, bt = S.bass;
      if (bt === "root" && s === 0) note(hz(R - 12), t, beat * 7, { type: "sine", vol: bassV, a: 0.03, bus: B });
      if (bt === "drone" && s === 0) { note(hz(R - 12), t, beat * 8.5, { type: "sawtooth", vol: 0.05, a: 0.8, lp: 300, bus: B }); note(hz(R - 24), t, beat * 8.5, { type: "sine", vol: 0.12, a: 0.5, bus: B }); }
      if (bt === "walk" && s % 2 === 0) { var wk = [0, ch.iv[1], ch.iv[2], ch.iv[1] + (ch.iv[1] === 3 ? 2 : 1)][s / 2]; note(hz(R - 12 + wk), t, beat * 1.8, { type: "triangle", vol: 0.15, a: 0.01, lp: 900, bus: B }); }
      if (bt === "oompah") { if (s % 4 === 0) note(hz(R - 12 + (s === 4 ? 7 : 0)), t, beat * 0.9, { type: "triangle", vol: 0.17, a: 0.005, lp: 800, bus: B }); if (s % 4 === 2) ch.iv.slice(0, 3).forEach(function (iv) { note(hz(R + iv), t, beat * 0.6, { type: "triangle", vol: 0.025, a: 0.005, bus: B }); }); }
      if (bt === "pump" && s % 2 === 0) note(hz(R - 12 + (s % 4 ? 12 : 0)), t, beat * 0.9, { type: "sawtooth", vol: 0.06, a: 0.005, lp: 700, bus: B });
      if (bt === "drive") note(hz(R - 12 + (s === 7 ? 7 : 0)), t, beat * 0.8, { type: "sawtooth", vol: 0.055, lp: 600, bus: B });
      // melody
      var tok = S.mel[step % S.mel.length];
      if (tok && tok !== "-" && tok !== ".") {
        var len = 1; while (S.mel[(step + len) % S.mel.length] === "-" && len < 8) len++;
        var mm = midi(tok); if (mm != null) lead(S.lead, hz(mm), t, beat * len);
      }
      // a quiet harmony an octave down in the bright songs
      if (S.lead === "bell" && s === 4 && Math.random() < 0.5) note(hz(R + 12 + ch.iv[2]), t, beat * 3, { type: "sine", vol: 0.03, a: 0.02, bus: B });
      // drums
      var D = S.drums;
      if (D === "soft") { if (s === 0) note(70, t, 0.22, { type: "sine", vol: 0.22, slide: 40, bus: B }); if (s === 4) noise(t, 0.12, { f: 2200, vol: 0.05, bus: B }); if (s % 2 === 1) noise(t, 0.03, { type: "highpass", f: 7000, vol: 0.025, bus: B }); }
      if (D === "disco") { if (s % 2 === 0) note(65, t, 0.2, { type: "sine", vol: 0.32, slide: 38, bus: B }); if (s === 2 || s === 6) noise(t, 0.16, { f: 1800, vol: 0.13, bus: B }); if (s % 2 === 1) noise(t, 0.05, { type: "highpass", f: 6500, vol: 0.06, bus: B }); }
      if (D === "rock") { if (s === 0 || s === 3 || s === 4) note(70, t, 0.2, { type: "sine", vol: 0.34, slide: 40, bus: B }); if (s === 2 || s === 6) noise(t, 0.18, { f: 1600, vol: 0.16, bus: B }); noise(t, 0.03, { type: "highpass", f: 6000, vol: 0.04, bus: B }); }
      if (D === "tiptoe") { if (s % 4 === 0) note(110, t, 0.08, { type: "sine", vol: 0.12, slide: 70, bus: B }); if (s % 4 === 2) noise(t, 0.04, { f: 3000, q: 4, vol: 0.06, bus: B }); }
      if (D === "brush") { noise(t, beat * 0.9, { f: 4000, q: 0.7, vol: s % 2 ? 0.02 : 0.035, bus: B }); if (s === 0 || s === 5) note(80, t, 0.15, { type: "sine", vol: 0.15, slide: 50, bus: B }); }
      if (D === "needles") {   // click, click, click — the Tangler's needles, and a slow heartbeat
        noise(t, 0.025, { type: "highpass", f: 5500, vol: s % 2 ? 0.05 : 0.09, bus: B });
        if (s === 0 || s === 1) note(46, t, 0.3, { type: "sine", vol: s ? 0.14 : 0.2, slide: 36, bus: B });
        if (s === 4 && bar % 2 === 1) noise(t, beat * 6, { f: 300, f2: 900, q: 6, vol: 0.05, bus: B });
      }
      nextT += beat; step++;
    }
  }

  // read a word aloud (optional, in Settings)
  function say(text) {
    try {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.rate = 0.85; u.pitch = 1.05; u.lang = "en-US";
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  return { init: init, sfx: sfx, play: play, stop: stop, setMusic: setMusic, setSfx: setSfx, say: say, on: on, SONGS: SONGS, current: function () { return cur; } };
})();
