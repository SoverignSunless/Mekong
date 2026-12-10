// Game engine: input, walking, camera, cutscenes, dialogue, menus and sound.
// Story is in story.js, maps in js/maps.js, art in js/sprites.js.
(function () {
  "use strict";
  var W = 240, H = 160, TS = 16;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "atm3-";
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(KEY + k)); return v == null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SET = Object.assign({ timer: true, sound: true, shake: !reduced, touch: "auto", fx: true }, load("settings", {}));
  function saveSettings() { store("settings", SET); }

  // --- Canvas ---
  var screen = $("screen"), sctx = screen.getContext("2d");
  var buf = mk(W, H), ctx = buf.getContext("2d");
  var lbuf = mk(W, H), lctx = lbuf.getContext("2d");
  var blitScale = 1;

  // --- Input ---
  var KEYMAP = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
    KeyZ: "a", Enter: "a", Space: "a", NumpadEnter: "a", KeyX: "b", Escape: "b", Backspace: "b", KeyH: "hist", KeyM: "menu",
    Digit1: "n1", Digit2: "n2", Digit3: "n3", Numpad1: "n1", Numpad2: "n2", Numpad3: "n3"
  };
  var held = {}, hits = {}, lastDir = null;
  function press(k) { if (!held[k]) hits[k] = true; held[k] = true; if (k === "up" || k === "down" || k === "left" || k === "right") lastDir = k; audioInit(); }
  function release(k) { held[k] = false; }
  function hit(k) { var v = hits[k]; hits[k] = false; return !!v; }
  window.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = KEYMAP[e.code]; if (!k) return;
    e.preventDefault();
    if (e.repeat) { held[k] = true; return; }
    press(k);
  });
  window.addEventListener("keyup", function (e) { var k = KEYMAP[e.code]; if (k) release(k); });
  window.addEventListener("blur", function () { held = {}; });
  // touch buttons look pushed in while held (the D-pad is one cross, so it redraws one arm)
  function pressLook(b, k, down) {
    var pad = b.closest(".dpad");
    if (pad) { if (down) pad.dataset.down = k; else if (pad.dataset.down === k) delete pad.dataset.down; UI.refit(pad); }
    else UI.refit(b);
  }
  [].forEach.call(document.querySelectorAll("[data-k]"), function (b) {
    var k = b.getAttribute("data-k");
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("down"); pressLook(b, k, true); press(k); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove("down"); pressLook(b, k, false); release(k); }); });
  });

  // --- Sound ---
  var AC = null;
  function audioInit() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume();
    if (AC) refreshAmbience();
  }
  function tone(freq, dur, type, vol, slide) {
    if (!SET.sound || !AC) return;
    var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type || "square"; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.linearRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(vol || 0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  var SFX = {
    move: function () { tone(660, 0.04, "square", 0.02); },
    select: function () { tone(880, 0.05, "square", 0.03); setTimeout(function () { tone(1320, 0.07, "square", 0.025); }, 45); },
    back: function () { tone(440, 0.07, "square", 0.025, 0.7); },
    bump: function () { tone(110, 0.06, "triangle", 0.05); },
    shot: function () { tone(160, 0.18, "sawtooth", 0.06, 0.3); }
  };
  var PITCH = { father: 300, mother: 520 };
  function blip(who) {
    if (who === "narrator") tone(260, 0.035, "triangle", 0.03);
    else tone(PITCH[who] || 400, 0.03, "square", 0.018);
  }
  // background sound for each place, made from filtered noise plus small chirps and ticks
  var amb = { want: null, kind: null, out: null, stops: [] }, noiseBuf = null;
  function noiseSource() {
    if (!noiseBuf) {
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s;
  }
  function hiss(type, freq, q, vol) {
    var s = noiseSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(amb.out); s.start();
    amb.stops.push(function () { try { s.stop(); } catch (e) {} });
    return g;
  }
  function swell(param, rate, depth) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start();
    amb.stops.push(function () { try { o.stop(); } catch (e) {} });
  }
  function every(ms, chance, fn) {
    var id = setInterval(function () { if (amb.out && mode !== "pause" && Math.random() < chance) fn(); }, ms);
    amb.stops.push(function () { clearInterval(id); });
  }
  function chirp(f1, f2, dur, vol, type, delay) {
    var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f1, t); o.frequency.linearRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(amb.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function cricket() { for (var i = 0; i < 3; i++) chirp(4300, 4200, 0.04, 0.012, "triangle", i * 0.07); }
  function bird() { var f = 1800 + Math.random() * 1400; chirp(f, f * 1.3, 0.09, 0.02); chirp(f * 1.2, f, 0.1, 0.018, "sine", 0.14); }
  function clockTick() { chirp(2200, 2000, 0.015, 0.012, "square"); }
  var AMBIENCE = {
    night: function () { hiss("lowpass", 380, 0.5, 0.012); every(700, 0.6, cricket); },
    wind: function () { swell(hiss("bandpass", 420, 0.9, 0.035).gain, 0.09, 0.025); },
    rain: function () { swell(hiss("bandpass", 1900, 0.4, 0.045).gain, 0.13, 0.01); hiss("lowpass", 260, 0.6, 0.02); },
    river: function () { swell(hiss("lowpass", 520, 0.8, 0.05).gain, 0.21, 0.02); every(900, 0.4, cricket); },
    camp: function () { hiss("lowpass", 650, 0.6, 0.014); hiss("highpass", 5200, 0.7, 0.003); every(1600, 0.5, bird); },
    city: function () { hiss("lowpass", 160, 0.7, 0.03); every(2200, 0.4, bird); },
    birds: function () { swell(hiss("bandpass", 600, 0.7, 0.012).gain, 0.12, 0.008); every(1300, 0.6, bird); },
    room: function () { hiss("lowpass", 200, 0.5, 0.01); every(1000, 1, clockTick); }
  };
  function setAmbience(kind) { amb.want = kind || null; refreshAmbience(); }
  function refreshAmbience() {
    var kind = SET.sound && AC ? amb.want : null;
    if (kind === amb.kind) return;
    stopAmbience();
    amb.kind = kind;
    if (!kind || !AMBIENCE[kind]) return;
    amb.out = AC.createGain();
    amb.out.gain.setValueAtTime(0.0001, AC.currentTime);
    amb.out.gain.linearRampToValueAtTime(1, AC.currentTime + 1.5);
    amb.out.connect(AC.destination);
    AMBIENCE[kind]();
  }
  function stopAmbience() {
    var out = amb.out, stops = amb.stops;
    amb.out = null; amb.stops = []; amb.kind = null;
    if (!out) { stops.forEach(function (f) { f(); }); return; }
    var t = AC.currentTime;
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), t); out.gain.linearRampToValueAtTime(0.0001, t + 0.8);
    setTimeout(function () { stops.forEach(function (f) { f(); }); out.disconnect(); }, 900);
  }
  function placeAmbience() {
    var sc = currentScene(), m = world.map;
    if (!m) return setAmbience(null);
    var kind = (sc && sc.ambience) || m.ambience;
    if (kind === "night" && world.light === "day") kind = "birds";
    setAmbience(kind);
  }
  var voice = null;
  // only speakers listed in AUDIO.voices have recordings, so nobody else's files are asked for
  function playVoice(scene, n, who) {
    stopVoice();
    if (!AUDIO || !AUDIO.enabled || !SET.sound || (AUDIO.voices && AUDIO.voices.indexOf(who) < 0)) return;
    try {
      var v = new Audio(AUDIO.folder + scene + "-" + n + AUDIO.ext);
      // if the file can't play, forget it so the typing blips come back
      v.addEventListener("error", function () { if (voice === v) voice = null; });
      voice = v;
      v.play().catch(function (e) { if (voice === v && e && e.name === "NotAllowedError") voice = null; });
    } catch (e) { voice = null; }
  }
  function stopVoice() { if (voice) { try { voice.pause(); } catch (e) {} voice = null; } }
  // pause the voice while a menu or the history panel is open, and carry on after (unless the sound was turned off)
  function holdVoice(hold) {
    if (!voice) return;
    try { if (hold) voice.pause(); else if (SET.sound && !voice.ended) voice.play().catch(function () {}); } catch (e) {}
  }

  // --- World ---
  var world = {
    id: null, map: null, w: 0, h: 0, ground: null, tiles: null, objs: [], lights: [], actors: {},
    cam: { x: 0, y: 0, mode: "follow", target: "player", pan: null }, light: "day", weather: "none",
    parts: [], fade: 1, fadeTo: null, shake: 0, t: 0, timers: [], goal: null
  };
  var SOLID = TILE_INFO.solid;
  var GRASSY = ".,TbFxfe";

  function tileAt(x, y) { if (x < 0 || y < 0 || x >= world.w || y >= world.h) return "^"; return world.tiles[y][x]; }

  function loadMap(id) {
    var m = MAPS[id];
    world.id = id; world.map = m; world.tiles = m.tiles; world.h = m.tiles.length; world.w = m.tiles[0].length;
    world.objs = []; world.lights = []; world.parts = []; world.actors = {};
    world.planeGone = false; world.searchlight = false;
    world.props = (m.props || []).map(function (p) { return { kind: p.kind, x: p.x, y: p.y, dx: 0 }; });
    (m.lamps || []).forEach(function (l) { world.lights.push({ x: l[0] * TS + 8, y: l[1] * TS + 4, r: 22, lamp: true }); });
    world.ground = buildGround(m);
    for (var y = 0; y < world.h; y++) for (var x = 0; x < world.w; x++) {
      var ch = m.tiles[y][x], o = TILE_INFO.objects[ch];
      if (o) world.objs.push({ kind: o, x: x, y: y });
      if (ch === "F") world.lights.push({ x: x * TS + 8, y: y * TS + 6, r: 52, fire: true });
      if (ch === "n") world.lights.push({ x: x * TS + 8, y: y * TS + 8, r: 18 });
    }
  }

  function buildGround(m) {
    var c = mk(m.tiles[0].length * TS, m.tiles.length * TS), g = c.getContext("2d");
    var T = m.tiles, RP = SPRITES.RAMPS, GR = RP.grass, DI = RP.dirt, WA = RP.water, ST = RP.straw, WO = RP.wood;
    function at(x, y) { return (y < 0 || y >= T.length || x < 0 || x >= T[0].length) ? "^" : T[y][x]; }
    function px(x, y, col, w, h) { g.fillStyle = col; g.fillRect(x, y, w || 1, h || 1); }
    function hash2(x, y) { var v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); }
    var SN = RP.snow, LI = RP.limestone, CO = RP.concrete;
    var ROOFS = "rtm", WALLS = "wdnMkKoEHWijuI", BUILD = "rwdntMkKmoEHWV";
    var FRINGE = { "=": DI[2], "#": DI[2], p: CO[2], q: RP.stone[0], D: RP.laterite[2], G: RP.stone[0], L: LI[1] };
    for (var y = 0; y < T.length; y++) for (var x = 0; x < T[0].length; x++) g.drawImage(SPRITES.tile(T[y][x], x, y), x * TS, y * TS);

    for (var y2 = 0; y2 < T.length; y2++) for (var x2 = 0; x2 < T[0].length; x2++) {
      var ch = T[y2][x2], X = x2 * TS, Y = y2 * TS;
      // paths: grass hangs over the edges
      if (ch === "R") {
        if (at(x2, y2 - 1) !== "R" && at(x2, y2 - 1) !== "B") { px(X, Y, DI[2], 16, 1); px(X, Y + 1, "#9cc2c4", 16, 1); px(X, Y + 2, "#4f7c86", 16, 1); }
        if (at(x2, y2 + 1) !== "R" && at(x2, y2 + 1) !== "B") { px(X, Y + 14, "#9cc2c4", 16, 1); px(X, Y + 15, DI[3], 16, 1); }
        if (at(x2 - 1, y2) !== "R" && at(x2 - 1, y2) !== "B") { px(X, Y, "#4f7c86", 1, 16); }
        if (at(x2 + 1, y2) !== "R" && at(x2 + 1, y2) !== "B") { px(X + 15, Y, "#4f7c86", 1, 16); }
      }
      if (ch === "B") {
        px(X, Y, WO[0], 16, 1); px(X, Y + 1, WO[4], 16, 1); px(X, Y + 15, WO[0], 16, 1); px(X, Y + 14, WO[2], 16, 1);
      }
      // grass or snow hangs over the edges of paths, sidewalks, dirt and cliffs
      if (FRINGE[ch]) {
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) {
          var n = at(x2 + d[0], y2 + d[1]), snowy = n === "s" || n === "Y";
          if (!snowy && GRASSY.indexOf(n) < 0) return;
          var hi = snowy ? SN[4] : GR[3], lo = snowy ? SN[3] : GR[2], tip = snowy ? SN[5] : GR[4], edge = snowy ? SN[2] : FRINGE[ch];
          for (var i = 0; i < 16; i++) {
            var len = 1 + Math.floor(hash2(X + i, Y + d[0] * 7 + d[1] * 3) * 3);
            if (d[1] === -1) { px(X + i, Y, hi, 1, len); px(X + i, Y + len, edge); }
            if (d[1] === 1) { px(X + i, Y + 16 - len, lo, 1, len); px(X + i, Y + 16 - len, tip); }
            if (d[0] === -1) { px(X, Y + i, hi, len, 1); px(X + len, Y + i, edge); }
            if (d[0] === 1) { px(X + 16 - len, Y + i, lo, len, 1); }
          }
        });
      }
      // paddies sit lower than the ground, with banks around them
      if (ch === "~") {
        if (at(x2, y2 - 1) !== "~") { px(X, Y, DI[4], 16, 1); px(X, Y + 1, DI[3], 16, 1); px(X, Y + 2, DI[1], 16, 2); px(X, Y + 4, WA[1], 16, 1); }
        if (at(x2, y2 + 1) !== "~") { px(X, Y + 13, DI[3], 16, 1); px(X, Y + 14, DI[4], 16, 1); px(X, Y + 15, DI[2], 16, 1); }
        if (at(x2 - 1, y2) !== "~") { px(X, Y, DI[3], 2, 16); px(X, Y, DI[4], 1, 16); px(X + 2, Y, WA[1], 1, 16); }
        if (at(x2 + 1, y2) !== "~") { px(X + 14, Y, DI[2], 2, 16); px(X + 15, Y, DI[1], 1, 16); }
        // small banks split the paddy into plots
        if (at(x2 - 1, y2) === "~" && x2 % 3 === 0) { px(X, Y, DI[3], 2, 16); px(X, Y, DI[4], 1, 16); px(X + 2, Y, WA[1], 1, 16); }
        if (at(x2, y2 - 1) === "~" && y2 % 2 === 0) { px(X, Y, DI[4], 16, 1); px(X, Y + 1, DI[2], 16, 1); px(X, Y + 2, WA[1], 16, 1); }
      }
      // roofs: ridge on top, eaves hanging over the wall
      if (ch === "r") {
        var top = at(x2, y2 - 1) !== "r", bottom = at(x2, y2 + 1) !== "r";
        if (top) { px(X, Y, ST[0], 16, 1); px(X, Y + 1, ST[1], 16, 2); px(X, Y + 1, ST[5], 16, 1); }
        else { g.fillStyle = "rgba(20,10,20,0.16)"; g.fillRect(X, Y, 16, 16); }
        if (at(x2 - 1, y2) !== "r") { px(X, Y, ST[0], 1, 16); px(X + 1, Y, ST[5], 1, 16); }
        if (at(x2 + 1, y2) !== "r") { px(X + 15, Y, ST[0], 1, 16); px(X + 13, Y, ST[1], 2, 16); }
        if (bottom) {
          px(X, Y + 13, ST[1], 16, 3);
          for (var e = 0; e < 16; e++) { var hang = Math.floor(hash2(X + e, Y) * 3); px(X + e, Y + 15, ST[2]); if (hang) px(X + e, Y + 16, ST[1], 1, hang); }
        }
      }
      // tin roofs and snowy flat roofs get the same outline and eave treatment
      if (ch === "t" || ch === "m") {
        var tc = ch === "m" ? CO : RP.stone;
        if (at(x2, y2 - 1) !== ch) { px(X, Y, "#15101e", 16, 1); px(X, Y + 1, tc[5], 16, 1); }
        if (at(x2 - 1, y2) !== ch) { px(X, Y, "#15101e", 1, 16); px(X + 1, Y, tc[5], 1, 16); }
        if (at(x2 + 1, y2) !== ch) { px(X + 15, Y, "#15101e", 1, 16); px(X + 13, Y, tc[1], 2, 16); }
        if (at(x2, y2 + 1) !== ch) {
          px(X, Y + 13, tc[2], 16, 2); px(X, Y + 15, "#15101e", 16, 1);
          if (ch === "m") for (var ic = 0; ic < 16; ic += 3) { var drip = Math.floor(hash2(X + ic, Y) * 3); if (drip) px(X + ic, Y + 16, SN[4], 1, drip); }
        }
      }
      if (WALLS.indexOf(ch) >= 0 && "ijuI".indexOf(ch) < 0) {
        if (ROOFS.indexOf(at(x2, y2 - 1)) >= 0) { g.fillStyle = "rgba(15,8,20,0.5)"; g.fillRect(X, Y + 1, 16, 4); }
        if (WALLS.indexOf(at(x2 - 1, y2)) < 0) { px(X, Y, "#15101e", 1, 16); g.fillStyle = "rgba(255,240,210,0.18)"; g.fillRect(X + 1, Y, 1, 13); }
        if (WALLS.indexOf(at(x2 + 1, y2)) < 0) { px(X + 15, Y, "#15101e", 1, 16); g.fillStyle = "rgba(10,6,20,0.3)"; g.fillRect(X + 13, Y, 2, 13); }
      }
      if (ch === "L") {
        if (at(x2, y2 - 1) !== "L") px(X, Y + 3, RP.limestone[4], 16, 1);
        if (at(x2, y2 + 1) !== "L") { px(X, Y + 14, RP.limestone[0], 16, 2); }
        if (at(x2 + 1, y2) !== "L") { g.fillStyle = "rgba(10,14,24,0.3)"; g.fillRect(X + 12, Y, 4, 16); }
      }
      if (ch === "j") {
        if (at(x2 - 1, y2) !== "j") px(X, Y + 2, WO[1], 2, 10);
        if (at(x2 + 1, y2) !== "j") px(X + 14, Y + 2, WO[1], 2, 10);
      }
      if (ch === "g") {
        if (at(x2 - 1, y2) !== "g") px(X, Y + 2, "#15101e", 1, 12);
        if (at(x2 + 1, y2) !== "g") px(X + 15, Y + 2, "#15101e", 1, 12);
      }
      // shadows fall down and to the right (light is top-left)
      if (BUILD.indexOf(ch) < 0 && ch !== "^") {
        g.fillStyle = "rgba(14,22,40,0.42)";
        if (WALLS.indexOf(at(x2, y2 - 1)) >= 0 || at(x2, y2 - 1) === "g") { g.fillRect(X + 3, Y, 13, 5); g.fillRect(X + 3, Y + 5, 10, 1); }
        if (at(x2, y2 - 1) === "L") { g.fillRect(X, Y, 16, 4); }
        if (BUILD.indexOf(at(x2 - 1, y2)) >= 0) { var sh = at(x2 - 1, y2) === "r" ? 6 : 4; g.fillRect(X, Y + (at(x2 - 1, y2 - 1) === "r" || BUILD.indexOf(at(x2 - 1, y2 - 1)) >= 0 ? 0 : 4), sh, 16); }
        if (BUILD.indexOf(at(x2 - 1, y2 - 1)) >= 0 && WALLS.indexOf(at(x2, y2 - 1)) < 0 && BUILD.indexOf(at(x2 - 1, y2)) < 0) g.fillRect(X, Y, 5, 5);
      }
      if (ch === "T" || ch === "b" || ch === "Y" || ch === "U") {
        g.fillStyle = "rgba(12,24,34,0.4)";
        g.beginPath(); g.ellipse(X + 11, Y + 14, ch === "T" || ch === "Y" ? 14 : 7, ch === "T" || ch === "Y" ? 5 : 3, 0, 0, 7); g.fill();
      }
      if (ch !== "^" && at(x2, y2 - 1) === "^") { g.fillStyle = "rgba(8,18,26,0.5)"; g.fillRect(X, Y, 16, 5); g.fillRect(X, Y + 5, 16, 2); }
      if (ch !== "^" && at(x2 - 1, y2) === "^") { g.fillStyle = "rgba(8,18,26,0.35)"; g.fillRect(X, Y, 4, 16); }
    }

    // forest edge: overlapping treetops, trunks where it meets the clearing
    function disc(cx, cy, rad, col) { g.fillStyle = col; for (var yy = -rad; yy <= rad; yy++) { var hw = Math.floor(Math.sqrt(rad * rad - yy * yy) + 0.3); g.fillRect(cx - hw, cy + yy, hw * 2 + 1, 1); } }
    var F = [];
    for (var fy = 0; fy < T.length; fy++) for (var fx = 0; fx < T[0].length; fx++) {
      if (T[fy][fx] !== "^") continue;
      var edge = fy + 1 < T.length && T[fy + 1][fx] !== "^";
      if (edge) {
        var tx = fx * TS + 5 + Math.floor(hash2(fx, fy) * 6);
        px(tx, fy * TS + 8, WO[1], 5, 9); px(tx + 1, fy * TS + 8, WO[3], 2, 9); px(tx + 1, fy * TS + 8, WO[4], 1, 9);
      }
      for (var k = 0; k < 2; k++) F.push({ x: fx * TS + 4 + Math.floor(hash2(fx * 3 + k, fy) * 9), y: fy * TS + 3 + k * 7 + Math.floor(hash2(fx, fy * 5 + k) * 4) - (edge ? 2 : 0), r: 8 + Math.floor(hash2(fx + k, fy + 9) * 4) });
    }
    F.sort(function (a, b) { return a.y - b.y; });
    F.forEach(function (f) { disc(f.x, f.y, f.r + 1, GR[0]); });
    F.forEach(function (f) { disc(f.x, f.y, f.r, GR[1]); disc(f.x - 1, f.y - 1, f.r - 2, GR[2]); disc(f.x - 2, f.y - 3, f.r - 5, GR[3]); if (f.r > 9) disc(f.x - 3, f.y - 4, f.r - 8, GR[4]); });
    F.forEach(function (f) { for (var s = 0; s < 4; s++) { px(f.x - f.r + 2 + Math.floor(hash2(f.x, f.y + s) * (f.r * 2 - 4)), f.y - f.r + 2 + Math.floor(hash2(f.y, f.x + s) * f.r), s % 2 ? GR[4] : GR[2]); } });
    return c;
  }

  // --- Actors ---
  function lookFor(id) {
    var base = id.replace(/\d+$/, ""), sc = currentScene();
    if (sc && sc.chapter >= 5 && SPRITES.LOOKS[base + "US"]) return base + "US";
    return base;
  }
  function addActor(id, x, y, dir, look) {
    world.actors[id] = { id: id, look: look || lookFor(id), lookFixed: !!look, x: x, y: y, fx: x, fy: y, t: 0, moving: false, dir: dir || "down", path: [], speed: id === "player" ? 5 : 3.6, steps: 0, done: null };
    return world.actors[id];
  }
  function actorAt(x, y, except) {
    for (var k in world.actors) {
      var a = world.actors[k]; if (a === except) continue;
      if ((a.x === x && a.y === y) || (a.moving && a.fx === x && a.fy === y)) return a;
    }
    return null;
  }
  function walkable(x, y, self) {
    var t = tileAt(x, y);
    if (t === "P" && world.planeGone) t = "a";
    return SOLID.indexOf(t) < 0 && !actorAt(x, y, self);
  }
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function dirTo(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : (dy < 0 ? "up" : "down"); }

  function stepActor(a, nx, ny) {
    a.dir = dirTo(nx - a.x, ny - a.y);
    a.fx = a.x; a.fy = a.y; a.x = nx; a.y = ny; a.t = 0; a.moving = true;
  }
  function findPath(a, tx, ty) {
    if (a.x === tx && a.y === ty) return [];
    var key = function (x, y) { return x + "," + y; };
    var prev = {}, q = [[a.x, a.y]]; prev[key(a.x, a.y)] = null;
    while (q.length) {
      var c = q.shift();
      if (c[0] === tx && c[1] === ty) break;
      for (var d in DIRS) {
        var nx = c[0] + DIRS[d][0], ny = c[1] + DIRS[d][1], k = key(nx, ny);
        if (k in prev) continue;
        if (!(nx === tx && ny === ty) && !walkable(nx, ny, a)) continue;
        if (nx < 0 || ny < 0 || nx >= world.w || ny >= world.h) continue;
        prev[k] = c; q.push([nx, ny]);
      }
    }
    if (!(key(tx, ty) in prev)) {
      // no clear path, so walk straight there instead of getting stuck
      var p = [], x = a.x, y = a.y;
      while (x !== tx) { x += tx > x ? 1 : -1; p.push([x, y]); }
      while (y !== ty) { y += ty > y ? 1 : -1; p.push([x, y]); }
      return p;
    }
    var path = [], cur = [tx, ty];
    while (cur && !(cur[0] === a.x && cur[1] === a.y)) { path.unshift(cur); cur = prev[key(cur[0], cur[1])]; }
    return path;
  }
  function walkTo(a, tx, ty) {
    return new Promise(function (res) {
      a.path = findPath(a, tx, ty);
      if (!a.path.length) return res();
      a.done = res;
      if (!a.moving) { var n = a.path.shift(); stepActor(a, n[0], n[1]); }
    });
  }

  function updateActors(dt) {
    for (var k in world.actors) {
      var a = world.actors[k];
      if (!a.moving) {
        if (!a.path.length) continue;
        var nx = a.path[0];
        if (!actorAt(nx[0], nx[1], a)) { a.blocked = 0; a.path.shift(); stepActor(a, nx[0], nx[1]); continue; }
        // blocked: look for a way around, and squeeze past if that takes too long
        a.blocked = (a.blocked || 0) + dt;
        var goal = a.path[a.path.length - 1];
        if (a.blocked > 0.5 && !a.rerouted) { a.rerouted = true; a.path = findPath(a, goal[0], goal[1]); }
        if (a.blocked > 2) { a.blocked = 0; a.rerouted = false; var sq = a.path.shift(); stepActor(a, sq[0], sq[1]); }
        continue;
      }
      a.t += dt * a.speed;
      if (a.t >= 1) {
        a.t = 0; a.moving = false; a.steps++; a.fx = a.x; a.fy = a.y;
        if (a.path.length) {
          var n = a.path[0];
          if (!actorAt(n[0], n[1], a)) { a.rerouted = false; a.path.shift(); stepActor(a, n[0], n[1]); }
        } else if (a.done) { var d = a.done; a.done = null; d(); }
        if (a.id === "player" && control) onPlayerStep();
      }
    }
  }
  function actorPx(a) {
    var t = a.moving ? a.t : 0;
    return { x: (a.fx + (a.x - a.fx) * t) * TS, y: (a.fy + (a.y - a.fy) * t) * TS };
  }
  function actorFrame(a) {
    if (!a.moving) return 0;
    var seq = [1, 0, 2, 0];
    return seq[(a.steps * 2 + (a.t < 0.5 ? 0 : 1)) % 4];
  }

  // --- Camera ---
  function clampCam(x, y) {
    return { x: Math.max(0, Math.min(world.w * TS - W, x)), y: Math.max(0, Math.min(world.h * TS - H, y)) };
  }
  function camTargetFor(px, py) { return clampCam(px + 8 - W / 2, py + 8 - H / 2); }
  function updateCamera(dt) {
    var c = world.cam;
    if (c.pan) {
      var p = c.pan; p.t += dt / p.dur;
      var e = p.t >= 1 ? 1 : (p.t < 0.5 ? 2 * p.t * p.t : 1 - Math.pow(-2 * p.t + 2, 2) / 2);
      c.x = p.fx + (p.tx - p.fx) * e; c.y = p.fy + (p.ty - p.fy) * e;
      if (p.t >= 1) { c.pan = null; if (p.then) c.mode = "follow", c.target = p.then; else c.mode = "fixed"; p.res(); }
      return;
    }
    if (c.mode === "follow" && world.actors[c.target]) {
      var ap = actorPx(world.actors[c.target]), tg = camTargetFor(ap.x, ap.y);
      c.x = tg.x; c.y = tg.y;
    }
  }
  function panTo(tx, ty, follow) {
    return new Promise(function (res) {
      var c = world.cam, to = follow ? (function () { var ap = actorPx(world.actors[follow]); return camTargetFor(ap.x, ap.y); })() : camTargetFor(tx * TS, ty * TS);
      var dist = Math.hypot(to.x - c.x, to.y - c.y);
      if (dist < 1) { c.x = to.x; c.y = to.y; if (follow) { c.mode = "follow"; c.target = follow; } else c.mode = "fixed"; return res(); }
      c.pan = { fx: c.x, fy: c.y, tx: to.x, ty: to.y, t: 0, dur: Math.max(0.5, dist / 110), res: res, then: follow };
    });
  }

  // --- Effects ---
  function fade(to, dur) {
    return new Promise(function (res) {
      if (Math.abs(world.fade - to) < 0.01) { world.fade = to; return res(); }
      world.fadeTo = { from: world.fade, to: to, t: 0, dur: dur || 0.6, res: res };
    });
  }
  function wait(s) { return new Promise(function (res) { world.timers.push({ t: s, res: res }); }); }
  // everyone in the crowd heads for the same spot without waiting on each other
  function crowdTo(tx, ty) {
    var ids = Object.keys(world.actors).filter(function (k) { return /^crowd/.test(k); });
    ids.forEach(function (k, i) {
      var a = world.actors[k], ox = (i % 5) - 2, oy = Math.floor(i / 5);
      var x = tx + ox, y = ty + oy;
      a.speed = 4.2;
      a.path = findPath(a, x, y); a.done = null;
    });
    return wait(1.4);
  }
  function takeOff() {
    var p = world.props.filter(function (q) { return q.kind === "plane"; })[0];
    if (!p) return Promise.resolve();
    tone(70, 2.6, "sawtooth", 0.035, 2.2);
    return new Promise(function (res) {
      p.v = 0;
      p.anim = function (dt) {
        p.v += dt * 70; p.dx += p.v * dt;
        if (SET.shake && p.dx < 60) world.shake = Math.max(world.shake, 0.05);
        if (p.dx > world.w * TS) { world.props.splice(world.props.indexOf(p), 1); world.planeGone = true; res(); }
      };
    });
  }
  function shake() { SFX.shot(); if (SET.shake) world.shake = 0.35; return wait(0.35); }

  function updateParticles(dt) {
    var P = world.parts;
    if (world.weather === "embers") {
      world.objs.forEach(function (o) {
        if (o.kind === "fire" && Math.random() < dt * 14) P.push({ k: "ember", x: o.x * TS + 6 + Math.random() * 4, y: o.y * TS + 4, vx: (Math.random() - 0.5) * 6, vy: -14 - Math.random() * 14, life: 1.2 + Math.random() * 1.4, c: Math.random() < 0.5 ? PAL.gold : PAL.red2 });
      });
    }
    if (world.weather === "rain") for (var i = 0; i < 6; i++) P.push({ k: "rain", sx: Math.random() * (W + 40), sy: -10, vx: -40, vy: 260, life: 0.8 });
    if (world.weather === "dust" && Math.random() < dt * 14) P.push({ k: "dust", sx: -4, sy: Math.random() * H, vx: 6 + Math.random() * 8, vy: 0, life: 40, ph: Math.random() * 6 });
    if (world.weather === "snow" && Math.random() < dt * 40) P.push({ k: "snow", sx: Math.random() * W, sy: -4, vx: (Math.random() - 0.5) * 8, vy: 12 + Math.random() * 14, life: 14, ph: Math.random() * 6 });
    if (SET.fx && world.light !== "day" && world.weather !== "rain" && world.weather !== "snow") {
      var flies = 0; for (var q = 0; q < P.length; q++) if (P[q].k === "fly") flies++;
      if (flies < 16 && Math.random() < dt * 6) P.push({ k: "fly", x: world.cam.x + Math.random() * W, y: world.cam.y + 20 + Math.random() * (H - 30), ph: Math.random() * 6, life: 5 + Math.random() * 6, max: 0 });
    }
    for (var j = P.length - 1; j >= 0; j--) {
      var p = P[j]; p.life -= dt;
      if (p.k === "ember") { p.x += p.vx * dt + Math.sin(world.t * 3 + j) * 0.2; p.y += p.vy * dt; }
      else if (p.k === "fly") { p.max = Math.max(p.max, p.life); p.x += Math.sin(world.t * 0.9 + p.ph) * 6 * dt; p.y += Math.cos(world.t * 0.7 + p.ph * 2) * 4 * dt; }
      else {
        p.sx += (p.vx + (p.k === "snow" ? Math.sin(world.t + p.ph) * 6 : 0)) * dt;
        p.sy += (p.vy + (p.k === "dust" ? Math.sin(world.t * 0.8 + p.ph) * 3 : 0)) * dt;
        if (p.sy > H || p.sx > W + 4) p.life = 0;
      }
      if (p.life <= 0) P.splice(j, 1);
    }
  }

  // --- Rendering ---
  var fireFrame = 0;
  function render() {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.black; ctx.fillRect(0, 0, W, H);
    if (!world.map) { blit(); return; }
    var sx = 0, sy = 0;
    if (world.shake > 0) { sx = Math.round((Math.random() - 0.5) * 4); sy = Math.round((Math.random() - 0.5) * 4); }
    var cx = Math.round(world.cam.x) + sx, cy = Math.round(world.cam.y) + sy;
    ctx.drawImage(world.ground, -cx, -cy);

    // water sparkles on the paddies
    if (world.t % 1 < 0.5) {
      ctx.fillStyle = PAL.water3;
      for (var gy = 0; gy < world.h; gy++) for (var gx = 0; gx < world.w; gx++) {
        var wt = world.tiles[gy][gx];
        if (wt !== "~" && wt !== "R") continue;
        if (((gx * 7 + gy * 13 + Math.floor(world.t * 2)) % 9) === 0) ctx.fillRect(gx * TS + 4 - cx, gy * TS + 9 - cy, 3, 1);
      }
    }

    var draw = [];
    world.objs.forEach(function (o) { draw.push({ y: o.y * TS + 15, o: o }); });
    world.props.forEach(function (p) { var P = SPRITES.PROPS[p.kind]; draw.push({ y: (p.y + (P ? P.rows : 1)) * TS, prop: p }); });
    for (var k in world.actors) { var a = world.actors[k], p = actorPx(a); draw.push({ y: p.y + 14, a: a, p: p }); }
    draw.sort(function (m, n) { return m.y - n.y; });
    fireFrame = Math.floor(world.t * 8) % 3;
    draw.forEach(function (d) {
      if (d.prop) {
        var pr = d.prop, P = SPRITES.PROPS[pr.kind];
        if (P) ctx.drawImage(P.img, Math.round(pr.x * TS + P.ox + pr.dx) - cx, pr.y * TS + P.oy - cy + (P.bob ? Math.round(Math.sin(world.t * 2)) : 0));
      } else if (d.o) {
        var o = d.o, X = o.x * TS - cx, Y = o.y * TS - cy, OB = SPRITES.OBJ;
        if (o.kind === "tree") ctx.drawImage(OB.trees[(o.x * 7 + o.y * 3) % 2], X - 10, Y - 25);
        else if (o.kind === "bamboo") ctx.drawImage(OB.bamboo, X - 1, Y - 22);
        else if (o.kind === "fire") ctx.drawImage(OB.fire[fireFrame], X, Y - 8);
        else if (o.kind === "bareTree") ctx.drawImage(OB.bareTree, X - 8, Y - 26);
        else if (o.kind === "mailbox") ctx.drawImage(OB.mailbox, X, Y - 6);
      } else {
        var a2 = d.a, spr = SPRITES.character(a2.look), fr = actorFrame(a2);
        var ax = Math.round(d.p.x) - cx, ay = Math.round(d.p.y) - cy - 3 - (fr ? 1 : 0);
        ctx.fillStyle = "rgba(10,6,20,0.38)"; ctx.fillRect(ax + 4, ay + 16, 8, 2); ctx.fillRect(ax + 3, ay + 17 - 1, 10, 1);
        ctx.drawImage(spr[a2.dir][fr], ax, ay);
      }
    });

    // particles
    world.parts.forEach(function (p) {
      if (p.k === "ember") { ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), 1, 1); ctx.globalAlpha = 1; }
      else if (p.k === "rain") { ctx.fillStyle = "rgba(170,200,230,0.45)"; ctx.fillRect(Math.round(p.sx), Math.round(p.sy), 1, 4); }
      else if (p.k === "snow") { ctx.fillStyle = PAL.cream; ctx.fillRect(Math.round(p.sx), Math.round(p.sy), 1, 1); }
      else if (p.k === "dust") { ctx.fillStyle = "rgba(240,200,150,0.55)"; ctx.fillRect(Math.round(p.sx), Math.round(p.sy), 1, 1); }
    });

    world.lights.forEach(function (l) {
      if (!l.lamp) return;
      var lx = l.x - cx, ly = l.y - cy;
      ctx.fillStyle = PAL.ink; ctx.fillRect(lx, ly + 1, 1, 6);
      ctx.fillStyle = PAL.gold2; ctx.fillRect(lx - 1, ly - 1, 3, 2);
    });
    if (SET.fx) haze(cx, cy);
    lighting(cx, cy);
    world.parts.forEach(function (p) {
      if (p.k !== "fly") return;
      var a = Math.min(1, p.life, (p.max - p.life) * 2) * (0.55 + 0.45 * Math.sin(world.t * 4 + p.ph));
      if (a <= 0) return;
      var fx = Math.round(p.x - cx), fy = Math.round(p.y - cy);
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = "#d9f06a"; ctx.fillRect(fx - 1, fy, 3, 1); ctx.fillRect(fx, fy - 1, 1, 3);
      ctx.globalAlpha = a; ctx.fillStyle = "#f4ffb8"; ctx.fillRect(fx, fy, 1, 1); ctx.globalAlpha = 1;
    });
    lastCam.x = cx; lastCam.y = cy;

    // arrow over the goal
    if (world.goal && world.goal.x != null && control) {
      var mx = world.goal.x * TS - cx + 5, my = world.goal.y * TS - cy - 6 + Math.round(Math.sin(world.t * 5) * 2);
      ctx.fillStyle = PAL.ink; ctx.fillRect(mx - 1, my - 1, 8, 5); ctx.fillRect(mx + 1, my + 4, 4, 2);
      ctx.fillStyle = PAL.gold; ctx.fillRect(mx, my, 6, 3); ctx.fillRect(mx + 1, my + 3, 4, 1); ctx.fillRect(mx + 2, my + 4, 2, 1);
    }

    if (world.fade > 0) { ctx.fillStyle = "rgba(11,9,18," + world.fade + ")"; ctx.fillRect(0, 0, W, H); }
    blit();
  }
  var lastCam = { x: 0, y: 0 };
  // slow drifting haze
  function haze(cx, cy) {
    var tint = world.light === "night" ? "150,170,235" : world.light === "dusk" ? "205,160,215" : "255,250,235";
    var amt = world.light === "day" ? 0.05 : 0.08;
    for (var i = 0; i < 4; i++) {
      var hx = ((i * 157 + world.t * (4 + i * 1.5) - cx * 0.4) % (W + 160) + W + 160) % (W + 160) - 80;
      var hy = 30 + i * 34 - cy * 0.15 % 40;
      var g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 90);
      g.addColorStop(0, "rgba(" + tint + "," + amt + ")"); g.addColorStop(1, "rgba(" + tint + ",0)");
      ctx.fillStyle = g; ctx.fillRect(hx - 90, hy - 90, 180, 180);
    }
  }
  // searchlight from the Laos side, sweeping back and forth over the river
  function searchSpot() {
    if (!world.searchlight) return null;
    return { x: world.w * TS / 2 + Math.sin(world.t * 0.7) * world.w * TS * 0.4, y: 9 * TS, fx: world.w * TS * 0.8, fy: (world.h - 1) * TS };
  }
  function lighting(cx, cy) {
    var L = world.light; if (L === "day") return;
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, W, H);
    lctx.fillStyle = L === "night" ? "rgba(6,8,30,0.8)" : L === "dawn" ? "rgba(70,50,95,0.38)" : L === "cold" ? "rgba(28,48,105,0.32)" : "rgba(46,24,78,0.5)";
    lctx.fillRect(0, 0, W, H);
    lctx.globalCompositeOperation = "destination-out";
    var flick = Math.sin(world.t * 9) * 2 + Math.sin(world.t * 23) * 1.5;
    var lights = world.lights.slice();
    var pl = world.actors.player;
    if (pl) { var pp = actorPx(pl); lights.push({ x: pp.x + 8, y: pp.y + 8, r: 26, soft: true }); }
    world.parts.forEach(function (p) { if (p.k === "fly") lights.push({ x: p.x, y: p.y, r: 9, soft: true }); });
    var beam = searchSpot();
    if (beam) lights.push({ x: beam.x, y: beam.y, r: 30 });
    lights.forEach(function (l) {
      var r = l.r + (l.fire ? flick : 0), x = l.x - cx, y = l.y - cy;
      if (x < -r || y < -r || x > W + r || y > H + r) return;
      var g = lctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, l.soft ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,1)");
      g.addColorStop(0.55, l.soft ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.75)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      lctx.fillStyle = g; lctx.beginPath(); lctx.arc(x, y, r, 0, 7); lctx.fill();
    });
    ctx.drawImage(lbuf, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    if (beam) {
      ctx.fillStyle = "rgba(230,240,255,0.07)";
      ctx.beginPath(); ctx.moveTo(beam.fx - cx, beam.fy - cy); ctx.lineTo(beam.x - 26 - cx, beam.y - cy); ctx.lineTo(beam.x + 26 - cx, beam.y - cy); ctx.closePath(); ctx.fill();
      var sg = ctx.createRadialGradient(beam.x - cx, beam.y - cy, 0, beam.x - cx, beam.y - cy, 30);
      sg.addColorStop(0, "rgba(235,245,255,0.35)"); sg.addColorStop(1, "rgba(235,245,255,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(beam.x - cx, beam.y - cy, 30, 0, 7); ctx.fill();
    }
    world.lights.forEach(function (l) {
      if (!l.fire) return;
      var x = l.x - cx, y = l.y - cy, r = 40 + flick;
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,140,50,0.28)"); g.addColorStop(1, "rgba(255,140,50,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
  }
  var dof = mk(1, 1), dctx = dof.getContext("2d");
  function blit() {
    var S = blitScale, SW = W * S, SH = H * S;
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(buf, 0, 0, W, H, 0, 0, SW, SH);
    if (!SET.fx || !world.map) return;
    // tilt-shift blur at the top and bottom
    if (dof.width !== SW || dof.height !== SH) { dof.width = SW; dof.height = SH; }
    dctx.globalCompositeOperation = "source-over";
    dctx.clearRect(0, 0, SW, SH);
    dctx.filter = "blur(" + (1.6 * S) + "px)";
    dctx.imageSmoothingEnabled = true;
    dctx.drawImage(buf, 0, 0, W, H, 0, 0, SW, SH);
    dctx.filter = "none";
    dctx.globalCompositeOperation = "destination-in";
    var m = dctx.createLinearGradient(0, 0, 0, SH);
    m.addColorStop(0, "rgba(0,0,0,0.95)"); m.addColorStop(0.2, "rgba(0,0,0,0)");
    m.addColorStop(0.8, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,0.85)");
    dctx.fillStyle = m; dctx.fillRect(0, 0, SW, SH);
    sctx.drawImage(dof, 0, 0);
    // glow around lights
    sctx.globalCompositeOperation = "lighter";
    world.lights.forEach(function (l) {
      var x = (l.x - lastCam.x) * S, y = (l.y - lastCam.y) * S, r = (l.fire ? 34 : 14) * S;
      if (x < -r || y < -r || x > SW + r || y > SH + r) return;
      var g = sctx.createRadialGradient(x, y, 0, x, y, r);
      var a = (l.fire ? 0.22 : 0.16) * (world.light === "day" ? 0.4 : 1) * (1 - world.fade);
      g.addColorStop(0, "rgba(255,190,110," + a + ")"); g.addColorStop(1, "rgba(255,190,110,0)");
      sctx.fillStyle = g; sctx.fillRect(x - r, y - r, r * 2, r * 2);
    });
    sctx.globalCompositeOperation = "source-over";
  }

  // --- Layout ---
  var frame = $("frame");
  function touchOn() {
    if (SET.touch === "on") return true; if (SET.touch === "off") return false;
    return (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || ("ontouchstart" in window && navigator.maxTouchPoints > 0);
  }
  function layout() {
    var vw = window.innerWidth, vh = window.innerHeight, touch = touchOn(), portrait = vh > vw * 1.1;
    document.body.classList.toggle("touch", touch);
    document.body.classList.toggle("portrait", portrait);
    var ctrlH = touch && portrait ? 180 : 0, below = portrait ? 140 : 0;
    var aw = vw - 16, ah = vh - 16 - ctrlH - below;
    var raw = Math.min(aw / W, ah / H);
    var s = raw >= 2 ? Math.floor(raw) : Math.max(1, Math.floor(raw * 4) / 4);
    if (raw < 1) s = raw;
    var u = UI.setScale(s);
    var fw = W * s, fh = H * s, fx = Math.round((vw - fw) / 2);
    var fy = portrait ? Math.round(u * 4 + 6) : Math.round((vh - fh) / 2);
    frame.style.left = fx + "px"; frame.style.top = fy + "px"; frame.style.width = fw + "px"; frame.style.height = fh + "px";
    var dpr = window.devicePixelRatio || 1;
    blitScale = Math.max(1, Math.round(s * dpr));
    screen.width = W * blitScale; screen.height = H * blitScale;
    var root = document.documentElement.style;
    // the font is drawn on a 10px grid, so text sizes stay multiples of 10
    var fs = (!portrait && s >= 4) ? 30 : 20;
    root.setProperty("--fs", fs + "px");
    root.setProperty("--fsL", (fs + 10) + "px");
    root.setProperty("--s", s);
    root.setProperty("--below", Math.round(fy + fh + 4 * u) + "px"); // bottom of the game screen and the band around it
    var dlg = $("dlg"), lineH = Math.round(fs * 1.4), dlgH = lineH * 3 + Math.round(u * 16);
    var dlgTop = Math.round(fy + fh + u * 5 + fs + 4);
    if (portrait) {
      dlg.style.left = "8px"; dlg.style.width = (vw - 16) + "px"; dlg.style.top = dlgTop + "px"; dlg.style.bottom = "auto";
    } else {
      var pad = Math.round(4 * s);
      dlg.style.left = (fx + pad) + "px"; dlg.style.width = (fw - pad * 2) + "px"; dlg.style.top = "auto"; dlg.style.bottom = (vh - fy - fh + pad) + "px";
    }
    root.setProperty("--lineh", lineH + "px");
    // choices sit inside the game screen: bottom-right on phones held upright, just above the dialogue otherwise
    var ch = $("choice"), inset = Math.round(3 * u), chBottom = portrait ? (vh - (fy + fh) + inset) : (vh - fy - fh + Math.round(4 * s) + dlgH + 6);
    ch.style.right = (portrait ? (vw - fx - fw + inset) : (vw - fx - fw + Math.round(4 * s))) + "px"; ch.style.bottom = chBottom + "px";
    ch.style.maxWidth = (portrait ? fw - inset * 2 : Math.round(vw * 0.92)) + "px";
    var gl = $("goal"); gl.style.left = (fx + Math.round(4 * s)) + "px"; gl.style.top = (fy + Math.round(4 * s)) + "px";
    var cd = $("card"), hudBottom = 6 + Math.max(44, Math.round(u * 13));
    if (portrait) { cd.style.left = "8px"; cd.style.top = (dlgTop + dlgH + 18) + "px"; cd.style.maxWidth = (vw - 16) + "px"; }
    else {
      // below the two buttons in the top corner, so a long place name can't run under them
      cd.style.left = (fx + Math.round(6 * s)) + "px"; cd.style.top = (fy + Math.max(Math.round(18 * s), hudBottom + Math.round(2 * u))) + "px";
      cd.style.maxWidth = (fw - Math.round(12 * s)) + "px";
    }
    // on a small game screen (a phone held sideways) the place name uses the normal text size so the card fits
    root.setProperty("--fsCard", (!portrait && s <= 2 ? fs : fs + 10) + "px");
    var hud = $("hud"); hud.style.right = (vw - fx - fw + 6) + "px"; hud.style.top = (fy + 6) + "px";
    render();
  }
  window.addEventListener("resize", layout);
  window.addEventListener("orientationchange", function () { setTimeout(layout, 200); });

  // --- Dialogue ---
  var dlg = { active: false, pages: [], page: 0, shown: 0, res: null, who: null, cps: 48, acc: 0 };
  var dlgEl = $("dlg"), dlgText = $("dlgText"), dlgName = $("dlgName"), dlgFace = $("dlgFace"), dlgNext = $("dlgNext"), dlgInner = dlgEl.querySelector(".inner");
  function paginate(text) {
    var words = text.split(/\s+/), pages = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var trial = cur ? cur + " " + words[i] : words[i];
      dlgText.textContent = trial;
      if (dlgText.scrollHeight > dlgText.clientHeight + 2 && cur) { pages.push(cur); cur = words[i]; }
      else cur = trial;
    }
    if (cur) pages.push(cur);
    return pages;
  }
  function setSpeaker(who) {
    var c = CAST[who] || { name: "" };
    var narr = who === "narrator" || !c.name;
    dlgEl.classList.toggle("narr", narr);
    dlgName.textContent = narr ? "" : c.name;
    dlgName.hidden = narr;
    $("dlgFaceBox").hidden = narr;
    UI.refit(dlgInner);
    if (!narr) {
      var f = dlgFace.getContext("2d"); f.imageSmoothingEnabled = false;
      f.clearRect(0, 0, 16, 14);
      var onMap = world.actors[who];
      f.drawImage(SPRITES.character(onMap ? onMap.look : lookFor(who)).face, 0, 0, 16, 14, 0, 0, 16, 14);
    }
  }
  function say(line, n) {
    return new Promise(function (res) {
      dlg.active = true; dlg.who = line.who; dlg.res = res;
      setSpeaker(line.who);
      dlgEl.hidden = false;
      dlg.pages = paginate(line.text);
      dlg.page = 0; dlg.shown = 0; dlg.acc = 0;
      showPage();
      if (n) { if ((CAST[line.who] || {}).actor) playVoice(S.scene, n, line.who); else stopVoice(); }
    });
  }
  function showStatic(text) {
    dlg.active = false;
    setSpeaker("narrator"); dlgEl.hidden = false;
    dlgText.innerHTML = esc(text); dlgNext.hidden = true;
  }
  function closeDialog() { dlgEl.hidden = true; dlg.active = false; stopVoice(); }
  function showPage() {
    var p = dlg.pages[dlg.page], n = Math.floor(dlg.shown);
    dlgText.innerHTML = esc(p.slice(0, n)) + '<span class="ghost">' + esc(p.slice(n)) + "</span>";
    dlgNext.hidden = n < p.length;
  }
  function updateDialog(dt) {
    if (!dlg.active) return;
    var p = dlg.pages[dlg.page];
    if (dlg.shown < p.length) {
      var before = Math.floor(dlg.shown);
      dlg.shown = Math.min(p.length, dlg.shown + dt * dlg.cps);
      var now = Math.floor(dlg.shown);
      if (now !== before) { dlg.acc += now - before; if (dlg.acc >= 2) { dlg.acc = 0; if (!voice && /\S/.test(p[now - 1] || "")) blip(dlg.who); } showPage(); }
      if (hit("a")) { dlg.shown = p.length; showPage(); }
      return;
    }
    if (hit("a")) {
      if (dlg.page < dlg.pages.length - 1) { dlg.page++; dlg.shown = 0; showPage(); tone(520, 0.03, "square", 0.015); }
      else { closeDialog(); var r = dlg.res; dlg.res = null; r(); }
    }
  }
  dlgEl.addEventListener("pointerdown", function (e) { e.preventDefault(); press("a"); setTimeout(function () { release("a"); }, 30); });

  // --- Menus ---
  var menu = null; // the menu that currently receives input
  function makeMenu(listEl, items, opts) {
    opts = opts || {};
    var m = { el: listEl, items: items, i: 0, onBack: opts.onBack, onMove: opts.onMove, readyAt: performance.now() + (opts.wait || 0) * 1000 };
    while (m.items[m.i] && m.items[m.i].disabled) m.i++;
    m.render = function () {
      listEl.innerHTML = "";
      m.items.forEach(function (it, idx) {
        var li = document.createElement("li");
        var b = document.createElement("button"); b.type = "button";
        b.className = "mi" + (idx === m.i ? " sel" : "") + (it.disabled ? " off" : "");
        b.disabled = !!it.disabled;
        var extra = it.check ? '<span class="sprite chk' + (it.check() ? " on" : "") + '" aria-hidden="true"></span>' : it.value ? '<span class="val">' + esc(it.value()) + "</span>" : "";
        b.innerHTML = '<span class="sprite cur" aria-hidden="true"></span><span class="lbl">' + esc(typeof it.label === "function" ? it.label() : it.label) + "</span>" + extra + (it.note ? '<span class="mnote">' + esc(it.note) + "</span>" : "");
        if (it.check) b.setAttribute("aria-pressed", it.check() ? "true" : "false");
        b.addEventListener("pointerenter", function () { if (!it.disabled && m.i !== idx) { m.i = idx; m.render(); } });
        b.addEventListener("click", function () { audioInit(); if (!it.disabled) { m.i = idx; m.select(); } });
        li.appendChild(b); listEl.appendChild(li);
      });
    };
    m.move = function (d) {
      var n = m.i;
      for (var k = 0; k < m.items.length; k++) { n = (n + d + m.items.length) % m.items.length; if (!m.items[n].disabled) break; }
      if (n !== m.i) {
        m.i = n; SFX.move(); m.render();
        // on a screen taller than the window (a long ending), keep the cursor in view
        var sel = listEl.querySelector(".sel"), r = sel && sel.getBoundingClientRect();
        if (r && (r.top < 0 || r.bottom > window.innerHeight)) sel.scrollIntoView({ block: "nearest" });
      }
    };
    m.select = function () { var it = m.items[m.i]; if (!it || it.disabled) return; SFX.select(); it.fn(); if (menu === m) m.render(); };
    m.input = function () {
      if (hit("up")) m.move(-1);
      if (hit("down")) m.move(1);
      for (var q = 1; q <= 3; q++) if (hit("n" + q) && m.items[q - 1] && !m.items[q - 1].disabled) { m.i = q - 1; m.select(); return; }
      // A is ignored for a moment after a menu opens, so mashing through the last line can't pick for you
      if (hit("a")) { if (performance.now() >= m.readyAt) m.select(); }
      else if (hit("b") && m.onBack) { SFX.back(); m.onBack(); }
    };
    m.render();
    return m;
  }

  // --- Overlays ---
  var mode = "title"; // title | game | pause | hist | end
  function show(id) { $(id).hidden = false; }
  function hide(id) { $(id).hidden = true; }

  function openPause() {
    holdVoice(true);
    mode = "pause"; show("pause");
    menu = makeMenu($("pauseList"), [
      { label: "Resume", fn: closePause },
      { label: "What really happened", fn: function () { leavePause(); openHist(); } },
      { label: "Settings", fn: function () { openSettings(function () { openPause(); }); } },
      { label: "Quit to title", fn: function () { leavePause(); toTitle(); } }
    ], { onBack: closePause });
  }
  // leavePause keeps the voice paused (for the history panel or the title screen); closePause carries on with it
  function leavePause() { hide("pause"); hide("settings"); mode = "game"; menu = gameMenu; }
  function closePause() { leavePause(); holdVoice(false); }

  function openSettings(back) {
    hide("pause"); show("settings");
    mode = "pause";
    var close = function () { hide("settings"); layout(); back(); };
    menu = makeMenu($("settingsList"), [
      { label: "Choice timer", check: function () { return SET.timer; }, fn: function () { SET.timer = !SET.timer; saveSettings(); } },
      { label: "Sound", check: function () { return SET.sound; }, fn: function () { SET.sound = !SET.sound; saveSettings(); refreshAmbience(); } },
      { label: "Screen shake", check: function () { return SET.shake; }, fn: function () { SET.shake = !SET.shake; saveSettings(); } },
      { label: "Visual effects", check: function () { return SET.fx; }, fn: function () { SET.fx = !SET.fx; saveSettings(); document.body.classList.toggle("nofx", !SET.fx); } },
      { label: "Touch buttons", value: function () { return ({ auto: "Auto", on: "On", off: "Off" })[SET.touch]; }, fn: function () { SET.touch = ({ auto: "on", on: "off", off: "auto" })[SET.touch]; saveSettings(); layout(); } },
      { label: "Back", fn: close }
    ], { onBack: close });
  }

  var histReturn = "game";
  function openHist() {
    holdVoice(true);
    var sc = currentScene() || SCENES[START];
    $("histTitle").textContent = sc.note.title;
    $("histBody").innerHTML = sc.note.text.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    histReturn = mode === "end" ? "end" : "game";
    mode = "hist"; show("hist");
    menu = makeMenu($("histList"), [{ label: "Back to the story", fn: closeHist }], { onBack: closeHist });
  }
  function closeHist() { hide("hist"); mode = histReturn; menu = histReturn === "end" ? endMenu : gameMenu; holdVoice(false); }
  $("histBtn").addEventListener("click", function () { audioInit(); if (mode === "game") openHist(); });
  $("menuBtn").addEventListener("click", function () { audioInit(); if (mode === "game") openPause(); });

  // --- Title ---
  var titleMenu = null;
  function foundCount() { var f = load("found", {}); return ENDINGS.filter(function (k) { return f[k]; }).length; }
  function toTitle() {
    runId++; control = false; closeDialog(); hideChoices(); setGoal(null); hide("card"); hide("end"); hide("hist"); hide("pause"); hide("settings");
    document.body.classList.remove("ingame");
    mode = "title"; show("title");
    S = fresh();
    loadMap(START_MAP());
    var sc = SCENES[START];
    placeCast(sc.cast); world.light = sc.time || world.map.light; world.weather = sc.weather || world.map.weather || "none";
    placeAmbience();
    world.cam.mode = "fixed"; world.cam.pan = null; world.cam.x = 0; world.cam.y = 40; world.fade = 0;
    titlePanDir = 1;
    titleState = "press"; menu = null;
    $("titleMenuBox").hidden = true; $("pressStart").hidden = false; UI.logoMode(false);
    hide("advisory"); hide("creditsScr");
  }
  var titleState = "press";
  function openTitleMenu() {
    titleState = "menu";
    show("title"); $("pressStart").hidden = true; $("titleMenuBox").hidden = false; UI.logoMode(true);
    var saved = load("save", null);
    titleMenu = makeMenu($("titleList"), [
      { label: "New game", fn: openAdvisory },
      { label: "Continue", fn: continueGame, disabled: !(saved && SCENES[saved.scene]) },
      { label: "Settings", fn: function () { hide("title"); openSettings(function () { mode = "title"; openTitleMenu(); }); } },
      { label: "Credits", fn: openCredits }
    ], { onBack: function () { titleState = "press"; menu = null; $("titleMenuBox").hidden = true; $("pressStart").hidden = false; UI.logoMode(false); } });
    menu = titleMenu;
  }
  function openAdvisory() {
    hide("title"); show("advisory");
    var touch = document.body.classList.contains("touch");
    var keys = touch
      ? [["D-pad", "Walk"], ["A", "Talk, look, next line"], ["B", "Menu"], ["i", "The real history"]]
      : [["Arrows / WASD", "Walk"], ["Z / Enter", "Talk, look, next line"], ["X / Esc", "Menu"], ["H", "The real history"]];
    $("keys").innerHTML = keys.map(function (k) { return "<dt>" + esc(k[0]) + "</dt><dd>" + esc(k[1]) + "</dd>"; }).join("");
    var back = function () { hide("advisory"); openTitleMenu(); };
    menu = makeMenu($("advList"), [
      { label: "Start", fn: function () { hide("advisory"); newGame(); } },
      { label: "Back", fn: back }
    ], { onBack: back });
  }
  function openCredits() {
    hide("title"); show("creditsScr");
    var n = foundCount();
    $("titleFound").textContent = n ? "Endings found: " + n + " of " + ENDINGS.length : "";
    var back = function () { hide("creditsScr"); openTitleMenu(); };
    menu = makeMenu($("creditsList"), [{ label: "Back", fn: back }], { onBack: back });
  }
  $("title").addEventListener("click", function () { audioInit(); if (mode === "title" && titleState === "press") { SFX.select(); openTitleMenu(); } });
  var titlePanDir = 1;
  function START_MAP() { return SCENES[START].map; }

  // --- End screens ---
  var endMenu = null;
  function showEnd(sc) {
    mode = "end"; control = false; closeDialog(); hideChoices(); setGoal(null); hide("card");
    var found = load("found", {}); found[S.scene] = true; store("found", found);
    store("save", null);
    $("endKicker").textContent = "Ending";
    $("endTitle").textContent = sc.ending;
    $("endMeta").textContent = "Endings found: " + foundCount() + " of " + ENDINGS.length;
    $("endTrail").innerHTML = S.trail.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") || "<li>No choices</li>";
    $("endExtra").hidden = false;
    show("end");
    endMenu = makeMenu($("endList"), [
      { label: "Play again", fn: newGame },
      { label: "What really happened", fn: openHist },
      { label: "Title screen", fn: toTitle }
    ], { wait: 1 });
    menu = endMenu;
  }
  function showTBC(sc) {
    mode = "end"; control = false; closeDialog(); hideChoices(); setGoal(null); hide("card");
    $("endKicker").textContent = "To be continued";
    $("endTitle").textContent = sc.where;
    $("endMeta").textContent = "Chapter " + sc.chapter + ": " + CHAPTERS[sc.chapter] + ", " + sc.when + ". We haven't built this part yet. To reach an ending in this version, pick “Stay and wait” in the village.";
    $("endTrail").innerHTML = S.trail.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    $("endExtra").hidden = true;
    show("end");
    endMenu = makeMenu($("endList"), [
      { label: "Play again", fn: newGame },
      { label: "Title screen", fn: toTitle }
    ], { wait: 1 });
    menu = endMenu;
  }
  function buildStatic() {
    $("credits").innerHTML = CREDITS.map(function (c) { return "<dt>" + esc(c.role) + "</dt><dd>" + esc(c.name) + "</dd>"; }).join("");
    var names = CREDITS.map(function (c) { return c.name; });
    $("byline").textContent = "Made by " + names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    var ideas = CONCEPTS.map(function (c) { return "<li>" + esc(c.name) + "</li>"; }).join("");
    $("ideasStart").innerHTML = ideas; $("ideasEnd").innerHTML = ideas;
    $("sources").innerHTML = SOURCES.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
  }

  // --- Story runner ---
  var ENDINGS = Object.keys(SCENES).filter(function (k) { return SCENES[k].ending; });
  function fresh() { return { scene: null, flags: {}, trail: [] }; }
  var S = fresh();
  var runId = 0, control = false, gameMenu = null, lastCard = "";
  function currentScene() { return S.scene ? SCENES[S.scene] : null; }
  function cond(c) { if (!c) return true; var neg = c[0] === "!", f = neg ? c.slice(1) : c; return neg ? !S.flags[f] : !!S.flags[f]; }

  function newGame() { audioInit(); S = fresh(); lastCard = ""; startGame(START); }
  function continueGame() { var sv = load("save", null); if (!sv) return; S = { scene: sv.scene, flags: sv.flags || {}, trail: sv.trail || [] }; lastCard = ""; startGame(sv.scene); }
  function startGame(id) {
    hide("title"); hide("end"); mode = "game"; menu = null; gameMenu = null;
    document.body.classList.add("ingame");
    world.fade = 1; world.id = null;
    runId++;
    runScene(id, runId);
  }

  function placeCast(cast) {
    world.actors = {};
    if (!cast) return;
    Object.keys(cast).forEach(function (k) {
      var c = cast[k];
      if (c[4] && !cond(c[4])) return; // e.g. Uncle Tou only shows up if he made it across
      addActor(k, c[0], c[1], c[2], c[3]);
    });
  }

  async function runScene(id, run) {
    var sc = SCENES[id];
    if (!sc) { console.warn("Unknown scene", id); return; }
    S.scene = id;
    (sc.set || []).forEach(function (f) { S.flags[f] = true; });
    if (!sc.ending) store("save", { scene: id, flags: S.flags, trail: S.trail });
    control = false; setGoal(null);

    if (!MAPS[sc.map]) { await fade(1, 0.5); if (run !== runId) return; showTBC(sc); return; }

    if (world.id !== sc.map || sc.cast) {
      if (world.fade < 1) { await fade(1, 0.5); if (run !== runId) return; }
      if (world.id !== sc.map) loadMap(sc.map);
      placeCast(sc.cast || {});
      if (!world.actors.player) addActor("player", Math.floor(world.w / 2), Math.floor(world.h / 2), "down");
      world.cam.pan = null; world.cam.mode = "follow"; world.cam.target = "player"; updateCamera(0);
    }
    for (var k in world.actors) if (!world.actors[k].lookFixed) world.actors[k].look = lookFor(k);
    world.light = sc.time || world.map.light || "day";
    world.weather = sc.weather || world.map.weather || "none";
    placeAmbience();

    var cardKey = sc.chapter + "|" + sc.map + "|" + sc.when;
    if (cardKey !== lastCard && !sc.ending) { lastCard = cardKey; showCard(sc); }

    var steps = sc.steps || ["fade in", "say all"];
    var ctxRun = { sc: sc, cursor: 0 };
    for (var i = 0; i < steps.length; i++) {
      await exec(steps[i], ctxRun);
      if (run !== runId) return;
    }
    if (world.fade > 0.5 && !sc.ending) { await fade(0, 0.5); if (run !== runId) return; }

    if (sc.ending) {
      if (world.fade < 1) await fade(1, 0.8);
      if (run !== runId) return;
      showEnd(sc); return;
    }
    if (sc.next) return runScene(sc.next, run);
    var choice = await choose(sc);
    if (run !== runId) return;
    (choice.set || []).forEach(function (f) { S.flags[f] = true; });
    S.trail.push(choice.label);
    return runScene(choice.to, run);
  }

  async function sayRange(c, from, to) {
    var sc = c.sc;
    for (var n = from; n <= to; n++) {
      var l = sc.lines[n - 1];
      if (!l || l.talk || !cond(l.if)) continue;
      await say(l, n);
    }
    c.cursor = Math.max(c.cursor, to);
  }

  var NAME_FIX = { "grandmother": "grandma", "uncle tou": "tou", "you": "player", "the player": "player" };
  function who(name) { name = name.trim().toLowerCase(); return NAME_FIX[name] || name.replace(/\s+/g, ""); }

  function exec(step, c) {
    var s = String(step).trim(), m;
    if (/^fade in$/i.test(s)) return fade(0, 0.8);
    if (/^fade out$/i.test(s)) return fade(1, 0.8);
    if ((m = /^wait ([\d.]+)/i.exec(s))) return wait(parseFloat(m[1]));
    if (/^say all$/i.test(s)) return sayRange(c, c.cursor + 1, c.sc.lines.length);
    if ((m = /^say (\d+)(?:\s*-\s*(\d+))?$/i.exec(s))) return sayRange(c, +m[1], +(m[2] || m[1]));
    if ((m = /^camera (?:pans|moves|goes) to (\d+)\s*,\s*(\d+)$/i.exec(s))) return panTo(+m[1], +m[2]);
    if ((m = /^camera follows ([\w ]+)$/i.exec(s))) return panTo(0, 0, who(m[1]));
    if ((m = /^free walk until (?:the )?player reaches (\d+)\s*,\s*(\d+)\s*(?::\s*(.*))?$/i.exec(s))) return freeWalk({ x: +m[1], y: +m[2], text: m[3] || "" });
    if ((m = /^free walk until (?:the )?player talks to ([\w ]+?)\s*(?::\s*(.*))?$/i.exec(s))) return freeWalk({ talk: who(m[1]), text: m[2] || "" });
    if (/^shake$/i.test(s)) return shake();
    if (/^plane takes off$/i.test(s)) return takeOff();
    if ((m = /^searchlight (on|off)$/i.exec(s))) { world.searchlight = m[1].toLowerCase() === "on"; return Promise.resolve(); }
    if ((m = /^crowd (?:rushes|runs|walks|moves) to (\d+)\s*,\s*(\d+)$/i.exec(s))) return crowdTo(+m[1], +m[2]);
    if (/^crowd leaves$/i.test(s)) { Object.keys(world.actors).forEach(function (k) { if (/^crowd/.test(k)) delete world.actors[k]; }); return Promise.resolve(); }
    if ((m = /^weather (\w+)$/i.exec(s))) { world.weather = m[1].toLowerCase(); return Promise.resolve(); }
    if ((m = /^light (\w+)$/i.exec(s))) { world.light = m[1].toLowerCase(); return Promise.resolve(); }
    if ((m = /^([\w ]+?) (walks|walk|runs|run) to (\d+)\s*,\s*(\d+)$/i.exec(s))) {
      var a = world.actors[who(m[1])]; if (!a) return warn(s);
      a.speed = /run/i.test(m[2]) ? 5.5 : a.id === "player" ? 5 : 3.6;
      return walkTo(a, +m[3], +m[4]);
    }
    if ((m = /^([\w ]+?) (?:walks|walk|runs|run) (up|down|left|right) (\d+)$/i.exec(s))) {
      var b = world.actors[who(m[1])]; if (!b) return warn(s);
      var d = DIRS[m[2].toLowerCase()];
      return walkTo(b, b.x + d[0] * +m[3], b.y + d[1] * +m[3]);
    }
    if ((m = /^([\w ]+?) appears at (\d+)\s*,\s*(\d+)(?: facing (\w+))?$/i.exec(s))) {
      addActor(who(m[1]), +m[2], +m[3], (m[4] || "down").toLowerCase()); return Promise.resolve();
    }
    if ((m = /^([\w ]+?) (?:faces|face|turns to|looks at) ([\w ]+)$/i.exec(s))) {
      var e = world.actors[who(m[1])]; if (!e) return warn(s);
      var t = m[2].toLowerCase();
      if (DIRS[t]) e.dir = t;
      else { var o = world.actors[who(t)]; if (o) e.dir = dirTo(o.x - e.x, o.y - e.y); }
      return wait(0.15);
    }
    if ((m = /^([\w ]+?) (?:leaves|disappears|exits)$/i.exec(s))) { delete world.actors[who(m[1])]; return Promise.resolve(); }
    return warn(s);
  }
  function warn(s) { console.warn("Story step not understood:", s); return Promise.resolve(); }

  // --- Title cards ---
  var cardTimer = null, cardHide = null;
  function showCard(sc) {
    $("cardChap").textContent = "Chapter " + sc.chapter + " · " + CHAPTERS[sc.chapter];
    $("cardWhere").textContent = sc.where;
    $("cardWhen").textContent = sc.when;
    $("cardTopic").innerHTML = sc.topic ? '<span class="chip t-' + sc.topic.split(" ")[0] + '">' + esc(sc.topic) + "</span>" : "";
    if (sc.topic) UI.frame($("cardTopic").firstElementChild, "chip", "thin");
    var c = $("card"); c.hidden = false; c.classList.remove("out"); void c.offsetWidth; c.classList.add("in");
    clearTimeout(cardTimer); clearTimeout(cardHide);
    cardTimer = setTimeout(function () { c.classList.add("out"); cardHide = setTimeout(function () { c.hidden = true; }, 500); }, 3800);
  }

  // --- Free walk ---
  var freeRes = null;
  function setGoal(g) {
    world.goal = g;
    var el = $("goal");
    if (g && g.text) { $("goalText").textContent = g.text; el.hidden = false; } else el.hidden = true;
  }
  function freeWalk(g) {
    return new Promise(function (res) {
      setGoal(g); freeRes = res; control = true;
      var p = world.actors.player;
      world.cam.pan = null; world.cam.mode = "follow"; world.cam.target = "player";
      if (p && g.x != null && p.x === g.x && p.y === g.y) finishFree();
    });
  }
  function finishFree() { control = false; setGoal(null); var r = freeRes; freeRes = null; if (r) r(); }
  function onPlayerStep() {
    var g = world.goal, p = world.actors.player;
    if (g && g.x != null && p.x === g.x && p.y === g.y && !p.moving && !p.path.length) finishFree();
  }
  var turnT = 0, talking = false;
  function updatePlayer(dt) {
    var p = world.actors.player; if (!p || !control || talking) return;
    turnT -= dt;
    if (hit("a")) { interact(p); return; }
    if (p.moving) return;
    var d = (lastDir && held[lastDir]) ? lastDir : (held.up ? "up" : held.down ? "down" : held.left ? "left" : held.right ? "right" : null);
    if (!d) { p._chain = false; return; }
    // a quick tap turns in place, holding walks
    if (p.dir !== d && !p._chain) { p.dir = d; turnT = 0.1; p._chain = true; return; }
    if (turnT > 0) return;
    p.dir = d; p._chain = true;
    var nx = p.x + DIRS[d][0], ny = p.y + DIRS[d][1];
    if (walkable(nx, ny, p)) { stepActor(p, nx, ny); }
    else if (!p._bumped) { SFX.bump(); p._bumped = 0.3; }
  }
  var SPOT_TILES = { "~": "rice", v: "garden", F: "fire", b: "bamboo", d: "home", T: "tree", x: "rock", "^": "forest", r: "home", w: "home", n: "home" };
  async function interact(p) {
    var tx = p.x + DIRS[p.dir][0], ty = p.y + DIRS[p.dir][1];
    var sc = currentScene(), target = null, a = actorAt(tx, ty, p);
    if (a) { a.dir = dirTo(p.x - a.x, p.y - a.y); target = a.id.replace(/\d+$/, ""); }
    else {
      var spots = world.map.spots || {};
      for (var name in spots) spots[name].forEach(function (sp) { if (sp[0] === tx && sp[1] === ty) target = name; });
      if (!target) target = SPOT_TILES[tileAt(tx, ty)] || null;
    }
    if (!target) return;
    var lines = sc.lines.map(function (l, i) { return { l: l, n: i + 1 }; }).filter(function (o) { return o.l.talk === target && cond(o.l.if); });
    if (!lines.length) return;
    talking = true;
    var run = runId;
    for (var i = 0; i < lines.length; i++) { await say(lines[i].l, lines[i].n); if (run !== runId) return; }
    talking = false;
    if (world.goal && world.goal.talk === target) finishFree();
  }

  // --- Choices ---
  var choiceState = null;
  function choose(sc) {
    return new Promise(function (res) {
      var items = sc.choices.map(function (c) {
        var locked = c.needs && !S.flags[c.needs];
        return { label: c.label, disabled: locked, note: locked ? c.locked : "", fn: function () { pick(c); } };
      });
      function pick(c) { if (!choiceState) return; choiceState = null; hideChoices(); closeDialog(); res(c); }
      showStatic("What do you do?");
      show("choice");
      var def = sc.choices.findIndex(function (c) { return c.default && !(c.needs && !S.flags[c.needs]); });
      if (def < 0) def = sc.choices.findIndex(function (c) { return !(c.needs && !S.flags[c.needs]); });
      choiceState = { t: 0, dur: 15, def: def, pick: pick, sc: sc };
      $("choiceTimer").hidden = !SET.timer;
      UI.refit($("choice"));
      gameMenu = makeMenu($("choiceList"), items, { wait: 0.4 });
      menu = gameMenu;
    });
  }
  function hideChoices() { hide("choice"); choiceState = null; if (menu === gameMenu) menu = null; gameMenu = null; }
  function updateChoice(dt) {
    if (!choiceState) return;
    $("choiceTimer").hidden = !SET.timer;
    if (!SET.timer) return;
    choiceState.t += dt;
    var left = Math.max(0, 1 - choiceState.t / choiceState.dur);
    var track = $("choiceTimer").clientWidth, px = UI.unit(), steps = Math.floor(track / px);
    $("choiceBar").style.width = (Math.round(left * steps) * px) + "px";
    if (left <= 0) { var c = choiceState.sc.choices[choiceState.def]; SFX.select(); choiceState.pick(c); }
  }

  // --- Main loop ---
  var last = performance.now();
  var reported = false;
  function reportOnce(err) { if (!reported) { reported = true; console.error("Render error:", err); } }
  function frameLoop(now) {
    try { tick(now); } catch (err) { reportOnce(err); }
    requestAnimationFrame(frameLoop);
  }
  function tick(now) {
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
    // menu and history keys
    if (mode === "game") {
      if (hit("b") || hit("menu")) openPause();
      else if (hit("hist")) openHist();
    } else if (mode === "hist" && hit("hist")) closeHist();
    else if (mode === "title" && titleState === "press" && hit("a")) { SFX.select(); openTitleMenu(); }

    if (menu) menu.input();

    var running = mode === "game" || mode === "title" || mode === "end";
    if (running) {
      world.t += dt;
      if (mode === "game") {
        updateDialog(dt);
        updateChoice(dt);
        updatePlayer(dt);
        var p = world.actors.player; if (p && p._bumped) { p._bumped -= dt; if (p._bumped <= 0) p._bumped = 0; }
        updateActors(dt);
        world.props.slice().forEach(function (p) { if (p.anim) p.anim(dt); });
        for (var i = world.timers.length - 1; i >= 0; i--) { var tm = world.timers[i]; tm.t -= dt; if (tm.t <= 0) { world.timers.splice(i, 1); tm.res(); } }
        if (world.fadeTo) {
          var f = world.fadeTo; f.t += dt / f.dur; world.fade = f.from + (f.to - f.from) * Math.min(1, f.t);
          if (f.t >= 1) { world.fadeTo = null; world.fade = f.to; f.res(); }
        }
        if (world.shake > 0) world.shake -= dt;
        updateCamera(dt);
      }
      if (mode === "title" && world.map) {
        world.cam.x += titlePanDir * dt * 8;
        var maxX = world.w * TS - W;
        if (world.cam.x > maxX) { world.cam.x = maxX; titlePanDir = -1; } if (world.cam.x < 0) { world.cam.x = 0; titlePanDir = 1; }
      }
      updateParticles(dt);
    }
    hits = {};
    render();
  }

  // --- Boot ---
  function dress() {
    UI.frame($("bezel"), "cloth", "bezel");
    UI.frame(dlgInner, function () { return dlgEl.classList.contains("narr") ? "cloth" : "talk"; });
    UI.frame($("dlgName"), "label", "thin");
    UI.frame($("dlgFaceBox"), "face", "thin");
    UI.frame($("choice"), "cloth");
    UI.frame($("goal"), "tag", "thin");
    UI.frame($("card"), "cloth");
    UI.frame($("titleMenuBox"), "cloth");
    document.querySelectorAll(".panel").forEach(function (el) { UI.frame(el, el.classList.contains("dark") ? "cloth" : "paper"); });
    document.querySelectorAll(".hudbtn").forEach(function (el) { UI.frame(el, "btn", "thin"); });
    UI.frame(document.querySelector(".dpad"), "btn", "cross");
    document.querySelectorAll(".ab .pbtn").forEach(function (el) {
      var a = el.classList.contains("a");
      UI.frame(el, function () { return el.classList.contains("down") ? (a ? "btnAOn" : "btnOn") : (a ? "btnA" : "btn"); }, "round");
    });
  }
  dress();
  buildStatic();
  document.body.classList.toggle("nofx", !SET.fx);
  layout();
  toTitle();
  requestAnimationFrame(frameLoop);
})();
