// Story-cloth UI. Every frame, label, cursor and icon is drawn pixel by pixel here,
// in the game's palette. One UI pixel is the same size as one game pixel.
var UI = (function () {
  "use strict";
  var INK = PAL.ink, DARK = PAL.black;
  var u = 0; // CSS pixels per UI pixel

  // --- Cloth colors ---
  // fill = the cloth, band = the trim around it, zig = the little mountains on the trim,
  // stitch = the running stitch just inside, cross = the cross-stitch in each corner
  var THEMES = {
    talk:  { fill: PAL.cream, weave: "#e9dfc7", band: PAL.indigo1, hi: PAL.indigo2, lo: PAL.indigo0, zig: PAL.cream2, stitch: PAL.indigo2, cross: PAL.red2, dot: PAL.gold },
    cloth: { fill: PAL.indigo0, weave: "#1c214c", band: PAL.indigo1, hi: PAL.indigo2, lo: "#11142f", zig: PAL.gold, stitch: PAL.gold, cross: PAL.red2, dot: PAL.cream },
    warn:  { fill: PAL.indigo0, weave: "#1c214c", band: PAL.red1, hi: PAL.red2, lo: PAL.red0, zig: PAL.gold2, stitch: PAL.gold, cross: PAL.gold2, dot: PAL.red0 },
    paper: { fill: PAL.cream, weave: "#e9dfc7", band: PAL.red1, hi: PAL.red2, lo: PAL.red0, zig: PAL.cream, stitch: PAL.red1, cross: PAL.gold, dot: PAL.indigo1 },
    patch: { fill: PAL.indigo1, weave: "#283376", band: PAL.green1, hi: PAL.green2, lo: PAL.green0, zig: PAL.cream, stitch: PAL.gold, cross: PAL.red2, dot: PAL.cream },
    // thin frames
    label: { fill: PAL.indigo2, weave: "#3a4ca4", band: PAL.indigo1, hi: PAL.indigo3, lo: PAL.indigo0, stitch: PAL.cream },
    tag:   { fill: PAL.cream, weave: "#e9dfc7", band: PAL.red1, hi: PAL.red2, lo: PAL.red0, stitch: PAL.red1 },
    face:  { fill: PAL.indigo1, weave: "#283376", band: PAL.gold, hi: PAL.gold2, lo: "#b88a2a", stitch: null },
    btn:   { fill: PAL.indigo1, weave: "#283376", band: PAL.indigo2, hi: PAL.indigo3, lo: PAL.indigo0, stitch: PAL.gold },
    btnOn: { fill: PAL.indigo2, weave: "#3a4ca4", band: PAL.indigo3, hi: "#8597e6", lo: PAL.indigo1, stitch: PAL.gold2 },
    btnA:  { fill: PAL.red1, weave: "#bd3434", band: PAL.red2, hi: "#f07a5e", lo: PAL.red0, stitch: PAL.gold2 },
    btnAOn:{ fill: PAL.red2, weave: "#e86048", band: "#f07a5e", hi: "#f8a080", lo: PAL.red1, stitch: PAL.gold2 },
    labelRed: { fill: PAL.red1, weave: "#bd3434", band: PAL.red0, hi: PAL.red2, lo: PAL.red0, stitch: PAL.cream },
    // topic tags on the chapter card, one thread color for each big idea
    chipRefugee:  { fill: PAL.cream, weave: "#e9dfc7", band: PAL.indigo2, hi: PAL.indigo3, lo: PAL.indigo1, stitch: PAL.indigo2 },
    chipSettlers: { fill: PAL.cream, weave: "#e9dfc7", band: PAL.red1, hi: PAL.red2, lo: PAL.red0, stitch: PAL.red1 },
    chipYellow:   { fill: PAL.cream, weave: "#e9dfc7", band: PAL.gold, hi: PAL.gold2, lo: "#b88a2a", stitch: "#b88a2a" },
    // the second border sewn inside the first on the ending screen
    storyIn: { fill: PAL.indigo0, weave: "#1c214c", band: PAL.red1, hi: PAL.red2, lo: PAL.red0, zig: PAL.gold2, stitch: PAL.cream2, cross: PAL.gold, dot: PAL.cream }
  };

  function rng(seed) { var s = (seed >>> 0) || 7; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1000) / 1000; }; }
  function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  // --- Frames ---
  // A full frame, from the outside in: ink outline, a trim band with little zigzag mountains,
  // cross-stitch corners, an inner ink line, woven cloth, then a hand-sewn running stitch.
  // A thin frame is just ink, a 1px rim and the stitch. Both cast a 1px shadow down-right.
  function paint(w, h, t, thin, seed) {
    var c = canvas(w, h), g = c.getContext("2d"), r = rng(seed);
    function px(x, y, col, ww, hh) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); }
    var W = w - 1, H = h - 1;               // the last row and column are the shadow
    function box(x, y, ww, hh, col) { px(x + 1, y, col, ww - 2, 1); px(x + 1, y + hh - 1, col, ww - 2, 1); px(x, y + 1, col, 1, hh - 2); px(x + ww - 1, y + 1, col, 1, hh - 2); }
    // shadow, then the cloth shape with the outer corners clipped
    px(2, 1 + 1, DARK, W - 1, H - 1); px(1 + 1, H, DARK, W - 2, 1);
    px(1, 0, INK, W - 2, H); px(0, 1, INK, W, H - 2);
    var D = thin ? 2 : 7;                   // where the cloth starts
    if (thin) {
      px(1, 1, t.band, W - 2, H - 2);
      px(1, 1, t.hi, W - 2, 1); px(1, 1, t.hi, 1, H - 2);
      px(1, H - 2, t.lo, W - 2, 1); px(W - 2, 1, t.lo, 1, H - 2);
    } else {
      px(1, 1, t.band, W - 2, H - 2);
      px(1, 1, t.hi, W - 2, 1); px(1, 1, t.hi, 1, H - 2);
      px(1, H - 2, t.lo, W - 2, 1); px(W - 2, 1, t.lo, 1, H - 2);
      // little mountains pointing in toward the cloth
      var tri = [1, 2, 3, 2, 1, 0];
      for (var x = 7; x < W - 7; x++) {
        var a = tri[(x - 7) % 6];
        if (a) { px(x, 2, t.zig, 1, a); px(x, H - 2 - a, t.zig, 1, a); }
      }
      for (var y = 7; y < H - 7; y++) {
        var b = tri[(y - 7) % 6];
        if (b) { px(2, y, t.zig, b, 1); px(W - 2 - b, y, t.zig, b, 1); }
      }
      box(6, 6, W - 12, H - 12, INK);
      px(6, 6, INK); px(W - 7, 6, INK); px(6, H - 7, INK); px(W - 7, H - 7, INK);
      // cross-stitch corners
      [[1, 1], [W - 6, 1], [1, H - 6], [W - 6, H - 6]].forEach(function (p) {
        px(p[0], p[1], t.band, 5, 5);
        for (var i = 0; i < 5; i++) { px(p[0] + i, p[1] + i, t.cross); px(p[0] + 4 - i, p[1] + i, t.cross); }
        px(p[0] + 2, p[1] + 2, t.dot);
      });
    }
    px(D, D, t.fill, W - D * 2, H - D * 2);
    if (thin) { px(D - 1, D, t.fill, 1, H - D * 2); }
    // a faint weave so it reads as cloth
    for (var wy = D + 1; wy < H - D - 1; wy += 2)
      for (var wx = D + 1 + ((wy - D) % 4 ? 2 : 0); wx < W - D - 1; wx += 4) px(wx, wy, t.weave);
    // the running stitch: dashes that aren't all quite the same
    if (t.stitch) {
      var k = thin ? 2 : D + 1;
      var run = function (x0, y0, len, horiz) {
        var i = 0;
        while (i < len) {
          var d = 2 + (r() < 0.3 ? 1 : 0), gap = 2 - (r() < 0.25 ? 1 : 0);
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

  // A round button sewn on with a ring of stitches (A and B on phones)
  function paintRound(d, t) {
    var c = canvas(d + 1, d + 1), g = c.getContext("2d"), cx = d / 2, cy = d / 2, R = d / 2;
    function dist(x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy; return Math.sqrt(dx * dx + dy * dy); }
    for (var y = 0; y <= d; y++) for (var x = 0; x <= d; x++) {
      var e = dist(x, y), col = null;
      if (e <= R) {
        if (e > R - 1) col = INK;
        else if (e > R - 2) col = (x - cx) + (y - cy) < 0 ? t.hi : t.lo;
        else {
          col = t.fill;
          var a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), n = Math.round(2 * Math.PI * (R - 3.5) / 2.5);
          if (e > R - 4 && e <= R - 3 && Math.floor((a + Math.PI) / (2 * Math.PI) * n) % 2 === 0) col = t.stitch;
          else if ((x + y * 2) % 4 === 0 && (y % 2 === 0)) col = t.weave;
        }
      } else if (dist(x - 1, y - 1) <= R) col = DARK;
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    }
    return c;
  }

  // Any shape (used for the D-pad cross): ink edge, a rim lit from the top-left, cloth, and a
  // running stitch that follows the edge. One arm can be drawn pushed in.
  function paintShape(w, h, t, inside, pushed) {
    var c = canvas(w, h), g = c.getContext("2d"), W = w - 1, H = h - 1;
    function inS(x, y) { return x >= 0 && y >= 0 && x < W && y < H && inside(x, y, W, H); }
    function depth(x, y) {
      for (var d = 1; d < 5; d++) for (var dy = -d; dy <= d; dy++) for (var dx = -d; dx <= d; dx++) if (!inS(x + dx, y + dy)) return d;
      return 5;
    }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var col = null;
      if (!inS(x, y)) { if (inS(x - 1, y - 1)) col = DARK; }
      else {
        var d = depth(x, y), down = pushed && pushed(x, y, W, H);
        if (d === 1) col = INK;
        else if (d === 2) col = (!inS(x, y - 2) || !inS(x - 2, y)) ? (down ? t.lo : t.hi) : (down ? t.hi : t.lo);
        else if (d === 4 && (x + y) % 5 < 3) col = t.stitch;
        else col = down ? t.lo : ((x + y * 2) % 4 === 0 && y % 2 === 0 ? t.weave : t.fill);
      }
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

  // The ending is a finished story cloth: a red border sewn inside the indigo one
  function paintStory(w, h, seed) {
    var c = paint(w, h, THEMES.cloth, false, seed);
    if (w > 48 && h > 48) c.getContext("2d").drawImage(paint(w - 22, h - 22, THEMES.storyIn, false, seed + 1), 11, 11);
    return c;
  }

  // The stitched band around the game screen. Only the border is drawn.
  function paintBezel(w, h) {
    var c = canvas(w, h), g = c.getContext("2d"), r = rng(5);
    function px(x, y, col, ww, hh) { g.fillStyle = col; g.fillRect(x, y, ww || 1, hh || 1); }
    function ring(d, col) { px(d, d, col, w - 2 * d, 1); px(d, h - 1 - d, col, w - 2 * d, 1); px(d, d, col, 1, h - 2 * d); px(w - 1 - d, d, col, 1, h - 2 * d); }
    ring(0, INK); ring(1, PAL.indigo1); ring(2, PAL.indigo1); ring(3, INK);
    px(1, 1, PAL.indigo2, w - 2, 1); px(1, 1, PAL.indigo2, 1, h - 2);
    px(1, h - 2, PAL.indigo0, w - 3, 1); px(w - 2, 2, PAL.indigo0, 1, h - 3);
    var along = function (len, put) { var i = 3; while (i < len - 3) { var d = 2 + (r() < 0.3 ? 1 : 0); for (var j = 0; j < d && i + j < len - 3; j++) put(i + j); i += d + 2 - (r() < 0.25 ? 1 : 0); } };
    g.fillStyle = PAL.gold;
    along(w, function (i) { g.fillRect(i, 2, 1, 1); }); along(w, function (i) { g.fillRect(i, h - 3, 1, 1); });
    along(h, function (i) { g.fillRect(2, i, 1, 1); }); along(h, function (i) { g.fillRect(w - 3, i, 1, 1); });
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
    // the needle at the end of the timer thread
    needle: ["..........ooo.", "oooooooooossso", "osssssssss.oso", "oooooooooossso", "..........ooo."],
    // the timer thread (a twisted strand that repeats)
    thread: ["rr..", "orrr", "..rr", "...."],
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
    B: ["####.", "#...#", "####.", "#...#", "#...#", "####."],
    // a dash of running stitch with its shadow, repeated to make a line
    rule: ["aaa...", ".ooo.."],
    // little mountains on a red thread, for the ending
    trim: ["..a...", ".aab..", "aaabb.", "rrrrrr", "oooooo"],
    // a cross-stitch, for the big ideas
    cross: ["a...a", ".a.a.", "..b..", ".a.a.", "a...a"],
    // one stitch, for the sources list
    dot: ["aa.", "aao", ".oo"]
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
  // letters cut from cream cloth, sewn on red, outlined in ink, with a shadow down-right
  function word(g, text, cx, y, scale) {
    var m = mask(text, GLYPH, scale, 2 * scale), w = m[0].length, h = m.length, x = Math.round(cx - w / 2);
    var red = grow(m, 1), out = grow(m, 2);
    blit(g, out, x - 2 + scale, y - 2 + scale, DARK);
    blit(g, out, x - 2, y - 2, INK);
    blit(g, red, x - 1, y - 1, PAL.red1);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) if (m[yy][xx]) {
      var band = yy / h, col = band < 0.45 ? PAL.cream : band < 0.75 ? PAL.gold2 : PAL.gold;
      if (yy === 0 || !m[yy - 1][xx]) col = "#fffbee";
      else if (yy === h - 1 || !m[yy + 1][xx]) col = "#c99a2e";
      g.fillStyle = col; g.fillRect(x + xx, y + yy, 1, 1);
    }
    // the red rim catches the light on its top-left edges
    g.fillStyle = PAL.red2;
    for (var y2 = 0; y2 < red.length; y2++) for (var x2 = 0; x2 < red[0].length; x2++)
      if (red[y2][x2] && !(m[y2 - 1] && m[y2 - 1][x2 - 1]) && (y2 === 0 || !red[y2 - 1][x2])) g.fillRect(x - 1 + x2, y - 1 + y2, 1, 1);
    return h;
  }
  // a little ribbon with notched ends, for "THE"
  function ribbon(g, cx, y, scale) {
    var m = mask("THE", SMALL, scale, scale * 2), tw = m[0].length, th = m.length;
    var w = tw + 18 * scale, h = th + 6 * scale, x = Math.round(cx - w / 2);
    g.fillStyle = INK; g.fillRect(x, y, w, h);
    g.fillStyle = PAL.red1; g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = PAL.red2; g.fillRect(x + 1, y + 1, w - 2, 1);
    g.fillStyle = PAL.red0; g.fillRect(x + 1, y + h - 2, w - 2, 1);
    // notches cut into both ends
    for (var yy = 0; yy < h; yy++) {
      var depth = Math.max(0, 3 * scale - Math.abs(yy - (h - 1) / 2) * (3 * scale) / ((h - 1) / 2)) | 0;
      g.clearRect(x, y + yy, depth, 1); g.clearRect(x + w - depth, y + yy, depth, 1);
      if (depth) { g.fillStyle = INK; g.fillRect(x + depth, y + yy, 1, 1); g.fillRect(x + w - depth - 1, y + yy, 1, 1); }
    }
    // gold running stitch along the top and bottom
    for (var sx = x + 4 * scale; sx < x + w - 4 * scale; sx += 3) { g.fillStyle = PAL.gold; g.fillRect(sx, y + 2, 2, 1); g.fillRect(sx + 1, y + h - 3, 2, 1); }
    blit(g, grow(m, 1), Math.round(cx - tw / 2) - 1, y + 3 * scale - 1, INK);
    blit(g, m, Math.round(cx - tw / 2), y + 3 * scale, PAL.cream);
    return h;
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
    var W = (big ? 168 : 86), H = big ? 100 : 62;
    var c = canvas(W, H), g = c.getContext("2d"), cx = W / 2, y = 2;
    y += word(g, "ACROSS", cx, y, s) + 2 * s;
    y += ribbon(g, cx, y, s === 2 ? 1 : 1) + 2 * s;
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
      : info.kind === "story" ? paintStory(w, h, seed)
      : paint(w, h, T, info.kind === "thin", seed);
    el.style.backgroundImage = url(art);
  }
  var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(function (list) { list.forEach(function (e) { fit(e.target); }); }) : null;
  // kind: "full" (default), "thin", "round", "cross", "story" or "bezel"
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
    root.setProperty("--spr-needle", url(sprite(SPR.needle, C)));
    root.setProperty("--spr-thread", url(sprite(SPR.thread, { r: PAL.red2, o: PAL.red0 })));
    root.setProperty("--spr-box-off", url(sprite(SPR.boxOff, C)));
    root.setProperty("--spr-box-on", url(sprite(SPR.boxOn, C)));
    root.setProperty("--spr-info", url(sprite(SPR.info, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-lines", url(sprite(SPR.lines, { o: INK, a: PAL.cream })));
    ["up", "down", "left", "right"].forEach(function (d) { root.setProperty("--spr-" + d, url(sprite(SPR[d], { o: INK, a: PAL.cream }))); });
    root.setProperty("--spr-a", url(sprite(SPR.A, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-b", url(sprite(SPR.B, { o: INK, a: PAL.cream })));
    root.setProperty("--spr-cursor-down-gold", url(sprite(SPR.cursorDown, { o: INK, a: PAL.gold, b: PAL.gold2 })));
    root.setProperty("--spr-rule", url(sprite(SPR.rule, { a: PAL.gold, o: DARK })));
    root.setProperty("--spr-trim", url(sprite(SPR.trim, { a: PAL.gold2, b: PAL.gold, r: PAL.red1, o: DARK })));
    root.setProperty("--spr-cross", url(sprite(SPR.cross, { a: PAL.red2, b: PAL.gold })));
    root.setProperty("--spr-dot", url(sprite(SPR.dot, { a: PAL.gold, o: DARK })));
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
