// The game's boxes, buttons and icons, drawn pixel by pixel in the game's palette.
// They're kept plain on purpose: flat cloth, a thin edge, and on the bigger boxes one quiet line
// of hand stitching. One UI pixel is the same size as one game pixel.
var UI = (function () {
  "use strict";
  var INK = PAL.ink, DARK = PAL.black;
  var u = 0; // CSS pixels per UI pixel

  // --- Colors ---
  // fill = the cloth, rim = the thin edge just inside the ink outline,
  // stitch = the running stitch on bigger boxes (small boxes have none), down = a pressed D-pad arm
  var THEMES = {
    talk:  { fill: PAL.cream, rim: PAL.cream2, stitch: PAL.cream2 },        // someone talking
    cloth: { fill: PAL.indigo0, rim: PAL.indigo1, stitch: PAL.indigo2 },    // narrator, menus, cards
    paper: { fill: PAL.cream, rim: PAL.cream2, stitch: PAL.cream2 },        // What really happened
    label: { fill: PAL.indigo1, rim: PAL.indigo2 },                         // the speaker's name
    tag:   { fill: PAL.indigo0, rim: PAL.indigo1 },                         // the goal
    chip:  { fill: PAL.cream, rim: PAL.cream2 },                            // the big idea on a chapter card
    face:  { fill: PAL.indigo1, rim: PAL.indigo2 },
    btn:   { fill: PAL.indigo1, rim: PAL.indigo2, down: PAL.indigo0 },
    btnOn: { fill: PAL.indigo0, rim: PAL.indigo1 },
    btnA:  { fill: PAL.red1, rim: PAL.red2 },
    btnAOn:{ fill: PAL.red0, rim: PAL.red1 }
  };

  function rng(seed) { var s = (seed >>> 0) || 7; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1000) / 1000; }; }
  function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  // --- Frames ---
  // A box, from the outside in: an ink outline with the corners cut, a 1px rim, flat cloth.
  // Bigger boxes also get one line of running stitch just inside the edge, with dashes that
  // aren't all quite the same length, like it was sewn by hand. Every box casts a 1px shadow.
  function paint(w, h, t, thin, seed) {
    var c = canvas(w, h), g = c.getContext("2d"), r = rng(seed);
    function px(x, y, col, ww, hh) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); }
    var W = w - 1, H = h - 1;               // the last row and column are the shadow
    px(2, 2, DARK, W - 1, H - 1);
    px(1, 0, INK, W - 2, H); px(0, 1, INK, W, H - 2);
    px(1, 1, t.rim, W - 2, H - 2);
    px(2, 2, t.fill, W - 4, H - 4);
    if (t.stitch && !thin) {
      var k = 4;
      var run = function (x0, y0, len, horiz) {
        var i = 0;
        while (i < len) {
          var d = 2 + (r() < 0.3 ? 1 : 0), gap = 2 + (r() < 0.25 ? 1 : 0);
          for (var j = 0; j < d && i + j < len; j++) px(horiz ? x0 + i + j : x0, horiz ? y0 : y0 + i + j, t.stitch);
          i += d + gap;
        }
      };
      if (W - k * 2 > 6 && H - k * 2 > 3) {
        run(k + 1, k, W - k * 2 - 2, true); run(k + 1, H - 1 - k, W - k * 2 - 2, true);
        if (H - k * 2 > 8) { run(k, k + 2, H - k * 2 - 4, false); run(W - 1 - k, k + 2, H - k * 2 - 4, false); }
      }
    }
    return c;
  }

  // A round button (A and B on phones)
  function paintRound(d, t) {
    var c = canvas(d + 1, d + 1), g = c.getContext("2d"), cx = d / 2, cy = d / 2, R = d / 2;
    function dist(x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy; return Math.sqrt(dx * dx + dy * dy); }
    for (var y = 0; y <= d; y++) for (var x = 0; x <= d; x++) {
      var e = dist(x, y), col = null;
      if (e <= R) col = e > R - 1 ? INK : e > R - 2 ? t.rim : t.fill;
      else if (dist(x - 1, y - 1) <= R) col = DARK;
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
    return c;
  }

  // Any shape (used for the D-pad cross): ink edge, a 1px rim, flat cloth. One arm can be
  // drawn pushed in.
  function paintShape(w, h, t, inside, pushed) {
    var c = canvas(w, h), g = c.getContext("2d"), W = w - 1, H = h - 1;
    function inS(x, y) { return x >= 0 && y >= 0 && x < W && y < H && inside(x, y, W, H); }
    function nearEdge(x, y, d) {
      for (var dy = -d; dy <= d; dy++) for (var dx = -d; dx <= d; dx++) if (!inS(x + dx, y + dy)) return true;
      return false;
    }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var col = null;
      if (!inS(x, y)) { if (inS(x - 1, y - 1)) col = DARK; }
      else if (nearEdge(x, y, 1)) col = INK;
      else if (nearEdge(x, y, 2)) col = t.rim;
      else col = pushed && pushed(x, y, W, H) ? t.down : t.fill;
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
    return c;
  }
  function crossArm(dir) {
    return function (x, y, W, H) {
      var a = W / 3, b = H / 3;
      if (dir === "up") return y < b && x >= a && x < W - a;
      if (dir === "down") return y >= H - b && x >= a && x < W - a;
      if (dir === "left") return x < a && y >= b && y < H - b;
      if (dir === "right") return x >= W - a && y >= b && y < H - b;
      return false;
    };
  }
  function crossShape(x, y, W, H) { var a = W / 3, b = H / 3; return (x >= a && x < W - a) || (y >= b && y < H - b); }

  // The plain band around the game screen. Only the border is drawn.
  function paintBezel(w, h) {
    var c = canvas(w, h), g = c.getContext("2d");
    function ring(d, col) { g.fillStyle = col; g.fillRect(d, d, w - 2 * d, 1); g.fillRect(d, h - 1 - d, w - 2 * d, 1); g.fillRect(d, d, 1, h - 2 * d); g.fillRect(w - 1 - d, d, 1, h - 2 * d); }
    ring(0, INK); ring(1, PAL.indigo1); ring(2, PAL.indigo1); ring(3, INK);
    [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]].forEach(function (p) { g.clearRect(p[0], p[1], 1, 1); });
    return c;
  }

  // --- Small sprites, drawn from strings ---
  function sprite(rows, colors) {
    var c = canvas(rows[0].length, rows.length), g = c.getContext("2d");
    rows.forEach(function (row, y) { for (var x = 0; x < row.length; x++) { var col = colors[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } });
    return c;
  }
  var SPR = {
    // the "next line" arrow
    next: ["ooooooooo", "oaaaaaaao", "ooaaaaaoo", ".ooaaaoo.", "..ooaoo..", "...ooo...", "....o...."],
    // menu cursor
    cursor: ["oo.....", "obo....", "oaao...", "oaaao..", "oaaaao.", "oaaao..", "oaao...", "obo....", "oo....."],
    // settings checkboxes
    boxOff: ["ooooooooo", "ollllllll", "olcccccco", "olcccccco", "olcccccco", "olcccccco", "olcccccco", "olcccccco", "ooooooooo"],
    boxOn:  ["ooooooooo", "ollllllll", "olccccxco", "olcccxxco", "oxccxxcco", "oxxxxccco", "olxxcccco", "olcccccco", "ooooooooo"],
    // HUD icons
    info: [".ooo.", ".oao.", ".ooo.", "ooao.", "oaao.", "ooao.", ".oao.", "ooaoo", "oaaao", "ooooo"],
    lines: ["ooooooooo", "oaaaaaaao", "ooooooooo", "oaaaaaaao", "ooooooooo", "oaaaaaaao", "ooooooooo"],
    // D-pad arrows
    up:    ["....o....", "...oao...", "..oaaao..", ".oaaaaao.", "ooooooooo"],
    // A and B (outlined below)
    A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#"],
    B: ["####.", "#...#", "####.", "#...#", "#...#", "####."]
  };
  // put a 1px ink outline around a letter shape
  function outlined(rows) {
    var h = rows.length, w = rows[0].length, out = [];
    function on(x, y) { return y >= 0 && y < h && x >= 0 && x < w && rows[y][x] === "#"; }
    for (var y = -1; y <= h; y++) {
      var line = "";
      for (var x = -1; x <= w; x++) {
        var near = false;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) near = true;
        line += on(x, y) ? "a" : near ? "o" : ".";
      }
      out.push(line);
    }
    return out;
  }
  SPR.A = outlined(SPR.A); SPR.B = outlined(SPR.B);
  SPR.down = SPR.up.slice().reverse();
  SPR.left = SPR.up[0].split("").map(function (_, x) { return SPR.up.map(function (row) { return row[x]; }).join(""); });
  SPR.right = SPR.left.map(function (row) { return row.split("").reverse().join(""); });
  SPR.cursorDown = SPR.cursor[0].split("").map(function (_, x) { return SPR.cursor.map(function (row) { return row[x]; }).join(""); });

  function url(c) { return "url(" + c.toDataURL() + ")"; }

  // --- Title lettering ---
  // Each letter is hand-drawn on an 11x14 grid with 3px strokes (M is 13 wide).
  var GLYPH = {
    A: ["...#####...", "..#######..", ".###...###.", "###.....###", "###.....###", "###.....###", "###.....###", "###########", "###########", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###"],
    C: ["..########.", ".##########", "###......##", "###........", "###........", "###........", "###........", "###........", "###........", "###........", "###......##", "###.....###", ".#########.", "..#######.."],
    R: ["#########..", "##########.", "###.....###", "###.....###", "###.....###", "###.....###", "##########.", "#########..", "###...###..", "###....###.", "###....###.", "###.....###", "###.....###", "###.....###"],
    O: ["..#######..", ".#########.", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", "###.....###", ".#########.", "..#######.."],
    S: ["..#######..", ".#########.", "###.....###", "###........", "###........", ".########..", "..########.", "........###", "........###", "........###", "###.....###", "###.....###", ".#########.", "..#######.."],
    M: ["###.......###", "####.....####", "####.....####", "#####...#####", "#####...#####", "######.######", "######.######", "###.#####.###", "###.#####.###", "###..###..###", "###...#...###", "###.......###", "###.......###", "###.......###"],
    E: ["##########", "##########", "###.......", "###.......", "###.......", "#########.", "#########.", "###.......", "###.......", "###.......", "###.......", "###.......", "##########", "##########"],
    K: ["###.....###", "###....###.", "###...###..", "###..###...", "###.###....", "######.....", "#####......", "######.....", "###.###....", "###..###...", "###...###..", "###....###.", "###.....###", "###.....###"],
    N: ["###.....###", "####....###", "####....###", "#####...###", "#####...###", "######..###", "###.###.###", "###.###.###", "###..######", "###...#####", "###...#####", "###....####", "###....####", "###.....###"],
    G: ["..#######..", ".#########.", "###.....###", "###........", "###........", "###........", "###...#####", "###...#####", "###.....###", "###.....###", "###.....###", "###.....###", ".#########.", "..#######.."]
  };
  // small letters for "THE", 2px strokes
  var SMALL = {
    T: ["######", "######", "..##..", "..##..", "..##..", "..##..", "..##.."],
    H: ["##..##", "##..##", "##..##", "######", "##..##", "##..##", "##..##"],
    E: ["#####", "##...", "##...", "####.", "##...", "##...", "#####"]
  };
  function mask(text, set, scale, gap) {
    var widths = text.split("").map(function (ch) { return set[ch][0].length * scale; });
    var w = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (text.length - 1), h = set[text[0]].length * scale;
    var m = []; for (var y = 0; y < h; y++) m.push(new Uint8Array(w));
    var ox = 0;
    text.split("").forEach(function (ch, i) {
      set[ch].forEach(function (row, ly) {
        for (var lx = 0; lx < row.length; lx++) if (row[lx] === "#")
          for (var sy = 0; sy < scale; sy++) for (var sx = 0; sx < scale; sx++) m[ly * scale + sy][ox + lx * scale + sx] = 1;
      });
      ox += widths[i] + gap;
    });
    return m;
  }
  function grow(m, n) {
    var h = m.length, w = m[0].length, out = [];
    for (var y = 0; y < h + n * 2; y++) out.push(new Uint8Array(w + n * 2));
    for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) if (m[y2][x2])
      for (var dy = -n; dy <= n; dy++) for (var dx = -n; dx <= n; dx++) if (Math.abs(dx) + Math.abs(dy) <= n + (n > 1 ? 1 : 0)) out[y2 + n + dy][x2 + n + dx] = 1;
    return out;
  }
  function blit(g, m, ox, oy, col) {
    g.fillStyle = col;
    for (var y = 0; y < m.length; y++) for (var x = 0; x < m[0].length; x++) if (m[y][x]) g.fillRect(ox + x, oy + y, 1, 1);
  }
  // plain cream letters, outlined in ink, with a shadow down-right
  function word(g, text, cx, y, scale) {
    var m = mask(text, GLYPH, scale, 2 * scale), w = m[0].length, h = m.length, x = Math.round(cx - w / 2);
    var out = grow(m, 1);
    blit(g, out, x - 1 + scale, y - 1 + scale, DARK);
    blit(g, out, x - 1, y - 1, INK);
    blit(g, m, x, y, PAL.cream);
    return h;
  }
  // "THE" in small letters between the two words
  function smallWord(g, cx, y) {
    var m = mask("THE", SMALL, 1, 2), tw = m[0].length, th = m.length, x = Math.round(cx - tw / 2);
    blit(g, grow(m, 1), x - 1, y, INK);
    blit(g, m, x, y + 1, PAL.cream2);
    return th + 2;
  }
  // the river along the bottom in running stitch, with the family crossing in a boat
  function river(g, x0, x1, y) {
    var r = rng(11), bx = Math.round((x0 + x1) / 2) - 16;
    function px(x, yy, col) { g.fillStyle = col; g.fillRect(x, yy, 1, 1); }
    for (var x = x0; x < x1; x++) {
      var wave = [0, 0, 1, 1, 1, 0, 0, -1, -1, -1][(x - x0) % 10];
      if ((x - x0) % 4 !== 3 && (x < bx - 3 || x > bx + 34)) px(x, y + wave, PAL.water3);
      var w2 = [1, 1, 0, 0, 0, 1, 1, 2, 2, 2][(x - x0 + 3) % 10];
      if ((x - x0) % 5 < 3 && r() < 0.9) px(x, y + 4 + w2, PAL.water2);
    }
    // the boat: a long wooden boat with its ends turned up, dark underneath, lit along the top
    var hull = ["o..............................o", "oo............................oo", "oHoooooooooooooooooooooooooooHo.", ".ohhhhhhhhhhhhhhhhhhhhhhhhhhhho.", "..oddddddddddddddddddddddddddo..", "...oooooooooooooooooooooooooo..."];
    var HC = { o: INK, h: PAL.earth2, H: PAL.earth3, d: PAL.earth1 };
    // the family sitting in a row, heads and shoulders above the side of the boat:
    // Dad, Mom, the two kids, then Grandma in her head wrap
    var ADULT = ["..ooo..", ".ohhho.", ".ohsso.", "..oso..", ".occco.", "occccco"];
    var KID = ["..ooo..", ".ohhho.", ".ohsso.", ".occco."];
    var GRAN = ["..ooo..", ".owwwo.", ".owsso.", "..oso..", ".occco.", "occccco"];
    var fam = [[3, ADULT, PAL.indigo3], [9, ADULT, PAL.red1], [15, KID, PAL.pink], [20, KID, PAL.green3], [25, GRAN, PAL.olive2]];
    var top = y - 4;
    fam.forEach(function (f) {
      var rows = f[1], fx = bx + f[0], t0 = top + 2 - rows.length;
      var col = { o: INK, h: PAL.ink2, s: PAL.skin3, c: f[2], w: PAL.cream2 };
      rows.forEach(function (row, yy) { for (var xx = 0; xx < row.length; xx++) if (col[row[xx]]) px(fx + xx, t0 + yy, col[row[xx]]); });
    });
    hull.forEach(function (row, yy) { for (var xx = 0; xx < row.length; xx++) if (HC[row[xx]]) px(bx + xx, top + yy, HC[row[xx]]); });
    // Dad's pole goes down into the water at the back of the boat
    for (var p = 0; p < 13; p++) px(bx + 6 - Math.floor(p / 1.6), top - 6 + p, p > 9 ? PAL.water3 : PAL.earth3);
    // a few stitches of water in front of the hull so it sits in the river
    for (var wx = bx + 2; wx < bx + 30; wx += 4) { px(wx + 1, top + 5, PAL.water3); px(wx + 2, top + 5, PAL.water3); }
  }
  function logo(big) {
    var s = big ? 2 : 1;
    var W = (big ? 168 : 86), H = big ? 96 : 62;
    var c = canvas(W, H), g = c.getContext("2d"), cx = W / 2, y = 2;
    y += word(g, "ACROSS", cx, y, s) + 2 * s;
    y += smallWord(g, cx, y) + 2 * s;
    y += word(g, "MEKONG", cx, y, s) + 3 + 9;   // the shadow, then room for the family in the boat
    river(g, 4, W - 4, y);
    return c;
  }

  // --- Putting frames on elements ---
  var framed = [];
  function themeOf(el) { var i = el.__ui; return typeof i.theme === "function" ? i.theme(el) : i.theme; }
  function fit(el) {
    var info = el.__ui;
    if (!info || !u) return;
    var cw = el.offsetWidth, ch = el.offsetHeight;
    if (!cw || !ch) return;
    var w = Math.max(8, Math.round(cw / u)), h = Math.max(8, Math.round(ch / u)), theme = themeOf(el), T = THEMES[theme] || THEMES.cloth;
    var key = w + "x" + h + ":" + theme + ":" + (el.dataset.down || "");
    if (info.key === key) return;
    info.key = key;
    var seed = seedOf(el.id || el.className || "x") + w;
    var art = info.kind === "round" ? paintRound(Math.min(w, h) - 1, T)
      : info.kind === "bezel" ? paintBezel(w, h)
      : info.kind === "cross" ? paintShape(w, h, T, crossShape, el.dataset.down ? crossArm(el.dataset.down) : null)
      : paint(w, h, T, info.kind === "thin", seed);
    el.style.backgroundImage = url(art);
  }
  var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function (list) { list.forEach(function (e) { fit(e.target); }); }) : null;
  // kind: "full" (default), "thin", "round", "cross" or "bezel"
  function frame(el, theme, kind) {
    if (!el) return;
    el.__ui = { theme: theme, kind: kind || "full", key: null };
    el.classList.add("cloth");
    // let go of tags from old chapter cards and ending screens
    framed = framed.filter(function (e) { if (e.isConnected) return true; if (ro) ro.unobserve(e); return false; });
    framed.push(el);
    if (ro) ro.observe(el);
    fit(el);
  }
  // Redraw a frame now. If it's hidden at this moment (a box that closes and reopens in the
  // same frame), try again on the next frame; after that the ResizeObserver catches it.
  var later = [], raf = 0;
  function refit(el) {
    if (!el || !el.__ui) return;
    el.__ui.key = null;
    fit(el);
    if (!el.__ui.key && later.indexOf(el) < 0) {
      later.push(el);
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; var list = later; later = []; list.forEach(fit); });
    }
  }

  // set the UI pixel size (call it whenever the game scale changes)
  function setScale(gameScale) {
    var dpr = window.devicePixelRatio || 1, nu = Math.max(1, Math.round(gameScale * dpr)) / dpr;
    if (nu === u) { drawLogo(); return u; }
    u = nu;
    var root = document.documentElement.style;
    root.setProperty("--u", u + "px");
    // faces and touch-button icons use whole multiples of the UI pixel, big enough to read on a phone
    root.setProperty("--iu", (u * Math.max(1, Math.ceil(3 / u))) + "px");
    var C = { o: INK, a: PAL.gold, b: PAL.gold2, s: PAL.grey3, r: PAL.red2, l: PAL.cream2, c: PAL.cream, x: PAL.red1 };
    root.setProperty("--spr-next", url(sprite(SPR.next, { o: INK, a: PAL.red1 })));
    root.setProperty("--spr-next-gold", url(sprite(SPR.next, { o: INK, a: PAL.gold })));
    root.setProperty("--spr-cursor", url(sprite(SPR.cursor, { o: INK, a: PAL.red1, b: PAL.red2 })));
    root.setProperty("--spr-cursor-gold", url(sprite(SPR.cursor, { o: INK, a: PAL.gold, b: PAL.gold2 })));
    root.setProperty("--spr-box-off", url(sprite(SPR.boxOff, C)));
    root.setProperty("--spr-box-on", url(sprite(SPR.boxOn, C)));
    root.setProperty("--spr-info", url(sprite(SPR.info, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-lines", url(sprite(SPR.lines, { o: INK, a: PAL.cream })));
    ["up", "down", "left", "right"].forEach(function (d) { root.setProperty("--spr-" + d, url(sprite(SPR[d], { o: INK, a: PAL.cream }))); });
    root.setProperty("--spr-a", url(sprite(SPR.A, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-b", url(sprite(SPR.B, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-cursor-down-gold", url(sprite(SPR.cursorDown, { o: INK, a: PAL.gold, b: PAL.gold2 })));
    framed.forEach(refit);
    drawLogo();
    return u;
  }
  var logoBig = null, compact = false;
  function logoMode(c) { compact = !!c; drawLogo(); }
  function drawLogo() {
    var lg = document.getElementById("logoArt");
    if (!lg || !u) return;
    // the big logo on the PRESS START screen if it fits, the small one with the menu
    // (both use the same pixel size; the small one just has fewer pixels)
    // (phones held upright have room for the big one under the game screen either way)
    var tall = document.body.classList.contains("portrait");
    var big = (!compact || tall) && 170 * u <= window.innerWidth - 32 && 100 * u + 120 <= window.innerHeight - 32;
    if (big === logoBig && lg.width > 1) { lg.style.width = (lg.width * u) + "px"; lg.style.height = (lg.height * u) + "px"; return; }
    logoBig = big;
    var art = logo(big);
    lg.width = art.width; lg.height = art.height;
    var g = lg.getContext("2d"); g.clearRect(0, 0, art.width, art.height); g.drawImage(art, 0, 0);
    lg.style.width = (art.width * u) + "px"; lg.style.height = (art.height * u) + "px";
  }

  return { frame: frame, refit: refit, setScale: setScale, logoMode: logoMode, unit: function () { return u; } };
})();
