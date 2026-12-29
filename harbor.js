/* Midnight harbor. All dimensions below are logical canvas units. */
(() => {
  'use strict';

  function brushes(g) {
    function trace(points) {
      g.beginPath();
      g.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]);
    }
    function fill(color) {
      g.fillStyle = color;
      g.fill();
    }
    function box(x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    function poly(color, ...points) {
      trace(points);
      g.closePath();
      fill(color);
    }
    function stroke(color, width) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
    function line(color, width, ...points) {
      trace(points);
      stroke(color, width);
    }
    function wire(color, width, x, y, mx, my, tx, ty) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(mx, my, tx, ty);
      stroke(color, width);
    }
    function dot(x, y, r, color) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      fill(color);
    }
    function glow(x, y, rx, ry, color) {
      const light = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      light.addColorStop(0, color);
      light.addColorStop(1, color.slice(0, 7) + '00');
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      box(-1, -1, 2, 2, light);
      g.restore();
    }
    function fade(top, bottom, ...colors) {
      const grad = g.createLinearGradient(0, top, 0, bottom);
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
      return grad;
    }
    return { box, poly, line, wire, dot, glow, fade, stroke, fill };
  }

  window.drawHarbor = function drawHarbor(ctx, w, h, seed = 19) {
    if (!(w > 0 && h > 0)) return;
    const W = 1300, H = 330, shore = 247;
    let state = 1769;
    for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
    function rnd() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    const range = (a, b) => a + (b - a) * rnd();
    const pick = colors => colors[Math.floor(rnd() * colors.length)];
    const { box, poly, line, wire, dot, glow, fade, fill, stroke } = brushes(ctx);
    const ink = '#061325', mint = '#66f0dd', gold = '#ffc878', red = '#ff7766';
    const lights = [];
    function lamp(x, y, c, size = 1) {
      glow(x, y, 8 * size, 7 * size, c + '49');
      dot(x, y, size, c);
      dot(x, y, size * 0.48, '#fff5de');
    }
    function register(x, color, strength = 1) {
      lights.push([x, color, strength]);
    }
    ctx.save();
    try {
      ctx.scale(w / W, h / H);
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.clip();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // The open patch of sky behind the clouds lights the far side of the bay.
      box(0, 0, W, shore, fade(0, shore, '#081628', '#153557', '#286686', '#799694'));
      glow(650, 101, 440, 164, '#629cc44d');
      glow(632, 65, 102, 81, '#9ae4ff60');
      dot(632, 65, 23, '#b3deebad');
      dot(632, 65, 20, '#c3e4ed71');
      for (let i = 0; i < 3; i++) {
        const y = 63 + i * 8;
        poly('#31547b83', 495, y + 3, 589, y - 1, 615, y, 641, y - 1, 697, y + 2, 662, y + 2, 613, y + 4);
      }

      function cloud(x, y, width, depth, color) {
        const path = [x, y];
        for (let i = 1; i < 16; i++) {
          const t = i / 16;
          path.push(x + t * width, y - Math.sin(t * Math.PI) * range(0.4, 1) * depth);
        }
        path.push(x + width, y - 4, x + width * 0.65, y, x + width * 0.7, y + 2,
                  x + width * 0.31, y + 3, x + width * 0.44, y + 5);
        poly(color, ...path);
      }
      for (let i = 0; i < 42; i++) {
        const x = range(-370, W), y = range(0, 100);
        cloud(x, y, range(85, 480), range(4, 20), y < 45 ? '#08162a80' : '#142e5075');
      }
      for (let x = -90; x < W; x += range(145, 295)) {
        cloud(x, range(9, 34), range(316, 595), 50, '#07152acc');
      }
      for (let i = 0; i < 14; i++) {
        const x = range(-90, W), y = range(45, 105);
        poly('#7aa9c623', x, y, x + 45, y - 1.8, x + range(85, 190), y - 2, x + 85, y);
      }

      // Three ridgelines, with isolated hillside homes and radio stations.
      function ridge(points, color, town) {
        const path = [-10, shore];
        for (let i = 0; i < points.length - 2; i += 2) {
          const [sx, sy, ex, ey] = points.slice(i, i + 4);
          for (let x = sx; x < ex; x += range(3, 10)) {
            const y = sy + (ey - sy) * (x - sx) / (ex - sx) + range(-3, 3);
            path.push(x, y);
          }
        }
        path.push(W + 8, points[points.length - 1], W + 8, shore);
        poly(color, ...path);
        if (town) {
          for (let i = 2; i < path.length - 2; i += 2) {
            if (rnd() > 0.34) continue;
            const y = path[i + 1] + range(14, 45);
            for (let k = 0; k < 5; k++) {
              if (rnd() > 0.38) box(path[i] + 3 * k, y + range(-1.2, 1.2), range(1, 2), 0.8, pick(['#e3be8290', '#efc38365', '#79cbcf79']));
            }
          }
        }
      }
      ridge([-6,95,110,79,220,112,311,97,380,126,503,92,565,119,633,104,758,139,843,108,926,131,1084,72,1170,110,1306,69], '#1b4160', true);
      ridge([-6,75,95,108,166,98,282,141,388,110,453,134,560,160,633,147,776,167,867,130,916,152,1003,101,1092,129,1195,92,1307,108], '#143450', true);
      ridge([-6,111,118,146,229,129,347,158,457,143,570,182,674,168,726,188,854,149,941,170,1065,136,1129,155,1229,125,1306,117], '#112b45', false);

      function mast(x, y, tall) {
        line(ink, 1.1, x - 5, y, x, y - tall, x + 5, y, x - 4, y - 9, x + 3, y - 18, x - 2, y - 25);
        for (let j = 1; j <= 3; j++) line(ink, 1.1, x - 5, y - tall + j * 4, x + 5, y - tall + j * 4);
        lamp(x, y - tall, red, 1.25);
      }
      mast(385, 119, 50);
      mast(1069, 87, 41);
      mast(1086, 86, 27);
      box(0, 115, W, 105, fade(115, 220, '#408fb200', '#58aec043'));

      // Rooftops: parapets, corrugated awnings, air conditioners and silver tanks.
      function building(x, y, width, base, layer) {
        const wall = pick([
          ['#1e425d', '#1a3c56', '#244b62'],
          ['#10283e', '#132f48', '#14304a'],
          ['#08192b', '#091d33', '#0d2339']
        ][layer]);
        const dark = ['#15354e', '#0c2038', '#061325'][layer];
        const side = Math.ceil(width * range(0.12, 0.26));
        const front = width - side;
        const color = pick([gold, '#efd9a8', mint, '#89cee9', '#ffa875']);
        const row = [4.8, 6.4, 8][layer], pitch = [3.7, 5.6, 7][layer];
        const gap = range(1.1, pitch * 0.7);
        box(x, y, width, base - y, wall);
        box(x + front, y, side, base - y, dark);
        box(x, y, front, 1.4, '#48768c6b');
        if (rnd() < 0.85) {
          const rw = width * range(0.25, 0.66), rh = range(3, 10);
          box(x + 2, y - rh, rw, rh, dark);
          box(x + 2, y - rh, rw, 1, '#6593ac66');
          if (rnd() < 0.47) {
            const top = y - rh - range(4, 16);
            line(dark, 1, x + 5, y, x + 5, top);
            if (rnd() < 0.24) lamp(x + 5, top, red, 0.9);
          }
        }
        if (layer > 0 && width > 29 && rnd() < 0.68) {
          const tx = x + width - 11;
          box(tx, y - 3, 1, 4, dark);
          box(tx + 5, y - 3, 1, 4, dark);
          box(tx - 1, y - 10, 8, 8, '#1d3c52');
          box(tx, y - 10, 1.5, 8, '#4d6976');
          line(dark, 0.8, tx - 1, y - 5, tx + 7, y - 5);
          poly('#325568', tx - 2, y - 10, tx + 2, y - 12, tx + 7, y - 10);
        }
        for (let yy = y + 4; yy < base - 3; yy += row) {
          const floor = rnd();
          if (floor < 0.13) continue;
          for (let xx = x + 2; xx < x + front - 2; xx += pitch) {
            if (rnd() > 0.52) continue;
            const col = floor > 0.75 ? '#70d1e7' : color;
            box(xx, yy, gap, row * range(0.21, 0.46), col + pick(['36','5b','87','b5','de']));
          }
          if (layer > 0 && floor > 0.87) box(x - 1, yy + row * 0.55, front + 2, 1.8, dark);
          if (rnd() < 0.3) box(x + front + 1, yy, 1.2, row * 0.4, '#96cfdb87');
        }
        if (layer > 0 && rnd() < 0.29) {
          const sign = pick([mint, '#77cce4', red, '#feaa6a']), height = Math.min(25, (base - y) * 0.58);
          glow(x + front, y + 10, 13, height, sign + '3c');
          box(x + front - 1, y + 1, 3.6, height, sign + '78');
          box(x + front, y + 1, 1.2, height, sign);
          box(x + front - 7, y + 1, 7, 1, sign);
          register(x + front, sign, 0.8);
        }
      }
      for (let x = -10; x < W; ) {
        const width = range(10, 25);
        const y = range(153, 197) + Math.sin(x / 61) * 10;
        building(x, y, width, shore, 0);
        x += width - 0.8;
      }
      box(0, 150, W, 85, fade(150, 235, '#2a8dab00', '#2a88a93f'));
      const blocks = [
        [-16,135,56], [27,118,39], [71,148,39], [130,158,47],
        [245,134,31], [282,101,47], [332,122,24], [366,151,48],
        [476,137,30], [538,161,49], [700,143,42], [747,120,27],
        [782,132,37], [824,159,40], [970,142,32], [1015,115,48],
        [1072,134,41], [1213,128,39], [1259,89,37]
      ];
      for (const [x, y, width] of blocks) {
        building(x, y, width, shore, 1);
        if (y < 123) {
          box(x + 1, y + 1, width * 0.67, 1.3, '#78d6e6d2');
          box(x + 1, y + 1, 1.2, 38, '#78d6e68a');
        }
      }
      for (let x = -12; x < W;) {
        const width = range(17, 48);
        const y = range(166, 212) + (x > 461 && x < 686 ? 16 : 0);
        building(x, y, width, shore, 1);
        x += width - 0.5;
      }

      // Lantern tower above the roofs. Ends of the tiled eaves turn upward.
      function tower(x) {
        glow(x, 139, 114, 128, '#feb66d31');
        box(x - 22, 74, 44, 147, '#0b1c31');
        box(x - 26, 184, 52, 44, '#173047');
        line('#071d33', 2.4, x, 31, x, 82);
        line('#c79756', 0.85, x - 0.6, 32, x - 0.6, 65);
        for (let j = 0; j < 4; j++) dot(x, 43 + 4.8 * j, 1.1 + j * 0.7, '#eeb05f');
        lamp(x, 30, red, 1.8);
        for (let j = 5; j >= 0; j--) {
          const y = 77 + j * 23;
          const r = 22 + j * 4;
          const a = r - 11;
          const windows = 5 + 2 * j;
          box(x - a, y - 1, a * 2, 23, '#301f2c');
          box(x - a - 1, y + 2, a * 2 + 2, 14, fade(y + 2, y + 16, '#5f3032', '#a74f37', '#402638'));
          glow(x, y + 9, r + 12, 14, '#f9b34759');
          for (let k = 0; k < windows; k++) {
            const pitch = 2 * a / windows;
            const bx = x - a + k * pitch;
            box(bx + 0.9, y + 4, pitch - 1.7, 10, k % 4 === 2 ? '#fff2ab' : '#ffbd64');
            box(bx + 0.9, y + 9, pitch - 1.7, 0.8, '#c76a41');
          }
          for (const s of [-1, 1]) {
            box(x + s * a - 1, y + 1, 2, 15, '#fc6847');
            lamp(x + s * (r - 6), y + 4, red, 1.45);
          }
          const crest = j === 0 ? 18 : 9;
          ctx.beginPath();
          ctx.moveTo(x - r - 3, y - 5);
          ctx.quadraticCurveTo(x - r + 5, y + 1, x - (j ? a - 5 : 0), y - crest);
          ctx.lineTo(x + (j ? a - 5 : 0), y - crest);
          ctx.quadraticCurveTo(x + r - 5, y + 1, x + r + 3, y - 5);
          ctx.lineTo(x + r - 3, y + 2);
          ctx.lineTo(x, y + 4);
          ctx.lineTo(x - r + 3, y + 2);
          ctx.closePath();
          fill('#092538');
          stroke('#174f5a', 1);
          wire('#56d8c4', 1.2, x - r - 3, y - 5, x - r + 4, y + 2, x - (j ? a - 4 : 0), y - crest);
          wire('#56d8c4', 1.2, x + r + 3, y - 5, x + r - 4, y + 2, x + (j ? a - 4 : 0), y - crest);
          wire('#ffa75f', 1.4, x - r, y - 1, x, y + 4, x + r, y - 1);
          for (const s of [-1, 1]) lamp(x + s * r, y - 3, gold, 0.95);
        }
        register(x, gold, 2.25);
        register(x - 17, red, 1.35);
        register(x + 22, mint, 1.4);
      }
      tower(911);

      // Harbor cranes with angled booms and paired hoist lines.
      function crane(x, y, size, sign) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sign * size, size);
        const c = '#071829', front = '#29526a';
        line(c, 5.2, -24, 0, -10, -59, 9, -59, 25, 0);
        line(c, 2.3, -19, -17, 17, -40, -15, -40, 20, -16);
        line(c, 3, -19, -61, -1, -96, 10, -61);
        line(front, 1, -2, -96, 9, -61);
        line(c, 1.1, -47, -56, -1, -96, 89, -81, -1, -94, 50, -73);
        line(c, 5, -46, -56, 90, -81);
        line(front, 1.2, -47, -59, 90, -84);
        line(c, 1, -42, -61, 88, -85);
        for (let i = -40; i < 84; i += 8) {
          const k = -65 - i * 0.184;
          line(c, 1, i, k + 4, i + 4, k - 0.6, i + 8, k + 2.5);
        }
        box(-42, -58, 18, 11, c);
        box(-19, -62, 30, 9, c);
        box(6, -65, 11, 10, '#152338');
        box(9, -64, 6, 3, gold);
        line(c, 0.9, 62, -76, 62, -39, 65, -39, 65, -76);
        box(60, -40, 7, 3, c);
        lamp(-1, -96, red, 1.7);
        lamp(90, -82, red, 1.3);
        lamp(14, -60, gold, 1.2);
        ctx.restore();
      }
      crane(160, 226, 1.34, 1);
      crane(1169, 222, 1.11, -1);

      // A pair of illuminated cable-stayed bridge pylons over the inner basin.
      for (const x of [471, 639]) {
        poly(ink, x - 10, 239, x - 2.5, 154, x + 2.5, 154, x + 10, 239, x + 3, 239, x, 172, x - 3, 239);
        for (const d of [-1, 1]) {
          line('#8cd9d0', 1.1, x + 1.5 * d, 157, x + 7 * d, 226);
          for (let k = 0; k < 6; k++) {
            line('#6fb3c39c', 0.8, x + d * 2, 160 + k * 6, x + d * (78 - k * 11), 223);
          }
        }
        lamp(x, 153, red, 1.35);
        register(x, mint);
      }
      box(370, 222, 380, 6, '#061727');
      box(370, 223, 380, 1, '#67d8ce');
      for (let x = 374; x < 750; x += 14) dot(x, 221, 0.9, '#ffd69b');
      for (let x = 372; x < 750; x += 47) box(x, 228, 4, 17, ink);

      for (let x = -8; x < W;) {
        const width = range(24, 55);
        const y = x > 372 && x < 712 ? range(235, 240) : range(196, 226);
        building(x, y, width, shore, 2);
        if (y < 220 && rnd() < 0.5) {
          box(x - 2, y + 12, width * 0.68, 3, '#08111d');
          box(x - 2, y + 13, width * 0.68, 1.3, pick([gold, mint, red]));
        }
        x += width - 0.5;
      }
      box(0, shore - 6, W, 8, '#061224');
      for (let x = 2; x < W; x += range(11, 28)) {
        const col = pick([mint, gold, '#83dbff', '#ffd59c', '#ff9376']);
        const y = shore - range(6, 14);
        line(ink, 1.2, x, shore, x, y);
        lamp(x, y, col, range(0.65, 1.7));
        register(x, col, range(0.45, 1.3));
      }
      // Glints form broken columns, wider and darker toward the viewer.
      box(0, shore, W, H - shore, fade(shore, H, '#174057', '#102e46', '#08192e'));
      glow(610, 271, 315, 49, '#3b8d9f4c');
      for (const [x, c, force] of lights) {
        const depth = Math.min(86, force * range(35, 81));
        const spread = 3 * force;
        glow(x, shore + 4, spread * 5, depth * 0.87, c + '29');
        for (let k = 0; k < 24 * force; k++) {
          const t = rnd() ** 1.8;
          const dx = range(-spread, spread) * (1 + 3 * t);
          const width = range(1, 5) * (0.9 + t) * force;
          box(x + dx - width / 2, shore + 1 + depth * t, width, range(0.4, 1.5), c + pick(['4a','6f','8a','3e','36']));
        }
      }
      for (let k = 0; k < 1070; k++) {
        const x = rnd() * W, y = range(shore + 1, H);
        const length = range(2, 29);
        line(pick(['#0615267a','#061526b5','#62adb137','#102a4297']), range(0.38, 1.6), x, y, x + length, y + range(-1, 1));
      }
      function ferry(x, y) {
        ctx.save();
        ctx.translate(x, y);
        for (let i = 0; i < 26; i++) {
          const dx = range(-125, -37);
          box(dx, range(-1, 5), range(4, 37), 0.72, '#67acbf6a');
        }
        glow(0, 4, 75, 8, '#07111eee');
        for (let k = 0; k < 18; k++) box(range(-34, 24), range(3, 14), range(2, 10), 0.8, '#eebb6c75');
        poly(ink, -49, -10, 22, -10, 49, -14, 39, -2, 33, 1, -40, 1);
        line(red, 1.9, -44, -4, 35, -4, 43, -8);
        box(-35, -21, 63, 11, '#d4dfd6');
        box(-36, -17, 66, 6, '#17354b');
        box(-17, -29, 38, 9, '#b3c5bf');
        box(-20, -30, 45, 2, ink);
        box(-38, -22, 70, 2, ink);
        box(-28, -32, 7, 11, '#0a1b2e');
        box(-28, -29, 7, 3, red);
        for (let i = -31; i < 27; i += 6.2) box(i, -16, 4.2, 3.1, pick(['#ffca7b','#fff3be','#84bbc2']));
        for (let i = -14; i < 20; i += 6) box(i, -27, 4.3, 3.9, '#103146');
        line(ink, 1.3, 4, -29, 4, -43, 4, -36, 10, -36);
        lamp(4, -43, '#fffcd9', 1.1);
        lamp(41, -14, mint, 1.6);
        lamp(-46, -11, red, 1.6);
        glow(-3, -15, 47, 8, '#ffd37c35');
        line('#a4d6d9ad', 1.25, -57, 0, -30, 2, 31, 2, 46, -2);
        ctx.restore();
      }
      ferry(708, 293);
      // Near-bank silhouettes and cables frame the scene.
      poly('#050f1e', -5, 299, 111, 306, 221, 329, 221, 335, -5, 335);
      poly('#050f1e', W, 286, 1218, 304, 1120, 334, W, 334);
      for (const [x, y] of [[19, 302], [98, 307], [1242, 302], [1286, 291]]) {
        box(x - 4, y - 12, 8, 14, '#050f1e');
        box(x - 7, y - 13, 14, 4, '#050f1e');
        box(x - 6, y - 13, 10, 1, '#346075');
      }
      wire('#050f1e', 2.2, 19, 293, 58, 315, 98, 298);
      wire('#050f1e', 2.2, 1242, 291, 1262, 300, 1286, 281);
      for (const dy of [0, 6, 12]) {
        wire('#051527c9', 1.4, -12, 39 + dy, 98, 92 + dy * 1.3, 251, -4 + dy * 0.28);
        wire('#051527b8', 1, 1125, -6 + dy * 0.3, 1257, 59 + dy, 1318, 49 + dy);
      }
    } finally {
      ctx.restore();
    }
  };

  window.drawCoach = function drawCoach(ctx, x, y, angle = 0, scale = 1) {
    const { box, poly, line, dot, glow, fade, fill, stroke } = brushes(ctx);
    const black = '#07111e', yellow = '#ffc83d';
    ctx.save();
    try {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      glow(-1, 11, 34, 7, '#030912cc');
      box(-25, 6, 50, 5, black);
      for (const axle of [-18.5, 18]) {
        dot(axle, 10, 5.5, black);
        dot(axle, 10, 3.1, '#526575');
        dot(axle, 10, 2.25, '#d0dbd7');
        dot(axle, 10, 1.35, '#2b4050');
        dot(axle - 0.6, 9, 0.65, '#ffffff');
      }
      box(-20, -15.6, 13, 3.9, '#334457');
      box(-19, -15.6, 11.6, 1, '#d7d9bb');
      box(5, -15, 10, 4, '#53616a');
      ctx.beginPath();
      ctx.moveTo(-29, 10);
      ctx.quadraticCurveTo(-31, 9, -31, 6);
      ctx.lineTo(-31, -9);
      ctx.quadraticCurveTo(-31, -14, -26, -14);
      ctx.lineTo(22, -14);
      ctx.quadraticCurveTo(27, -14, 28, -8);
      ctx.lineTo(30, 1);
      ctx.lineTo(30, 8);
      ctx.quadraticCurveTo(30, 10, 26, 10);
      ctx.lineTo(24, 10);
      ctx.arc(18, 10, 6, 0, -Math.PI, true);
      ctx.lineTo(-12.5, 10);
      ctx.arc(-18.5, 10, 6, 0, -Math.PI, true);
      ctx.closePath();
      fill(fade(-14, 10, '#ffed90', '#ffd349', '#ffb01d', '#d6771d'));
      stroke(black, 1.3);
      line('#fff5a7', 1.3, -27, -12.5, 21, -12.5, 24, -11.7);
      poly(black, -29, -10.8, 25, -10.8, 28.3, 0.8, -29, 0.8);
      for (let k = 0; k < 5; k++) {
        const bx = -27.6 + 8.05 * k;
        box(bx, -9.6, 6.8, 9.1, fade(-10, 0, '#24536b', '#0b293e'));
        poly('#71b1c4a1', bx, -9.5, bx + 4.4, -9.5, bx, -4.9);
        box(bx, -9.4, 6.8, 0.55, '#9fd7db');
      }
      box(12.7, -10, 8.2, 10.2, '#142735');
      for (let i = 0; i < 3; i++) box(13.8 + 2 * i, -8.6, 1.2, 1.5, '#ffd462');
      poly('#245469', 22, -9.7, 24.6, -9.7, 27.3, -0.5, 21.6, -0.5);
      line('#c6f6f2', 0.9, 24.2, -9, 26, -3.7);
      line('#f98122', 1.3, -29, 3, 9, 3, 12, 1.8);
      line('#fff1ac', 0.85, -28, 2, 9, 2);
      box(2, -10, 9.6, 19, '#102336');
      for (const dx of [3.1, 7.3]) {
        box(dx, -8.8, 3.1, 14, '#285263');
        box(dx, -0.5, 3.1, 1, black);
        box(dx, -8.5, 1, 6, '#6aaaae');
      }
      box(2.7, 7.6, 8.3, 0.8, '#c9cdb4');
      box(-29.5, 3, 2.6, 4.5, '#ff4f34');
      box(-29.5, 3.5, 1.8, 1.2, '#ffe7c2');
      for (let j = 0; j < 3; j++) box(-10, 5.1 + j, 5, 0.48, '#603817');
      box(-30.4, 8.4, 5.2, 1.9, '#243144');
      box(24.8, 8, 6.2, 2, '#243144');
      box(26, 3.3, 4.6, 3.2, '#fff9d4');
      glow(30, 4.7, 9, 6, '#ffe595a8');
      line(black, 1.1, 26, -9.5, 30, -9.5, 30, -6);
      box(29, -7.4, 2.6, 3.1, black);
      box(-30.6, -3.3, 1.3, 3.8, yellow);
    } finally {
      ctx.restore();
    }
  };
})();

