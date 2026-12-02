(function (global) {
  'use strict';

  const Purikura = (global.Purikura = global.Purikura || {});

  Purikura.CANVAS_W = 900;
  Purikura.CANVAS_H = 1140;

  Purikura.FRAME_PALETTES = [
    { id: 'original', name: 'オリジナル', swatch: 'linear-gradient(135deg,#ff75b5,#ffe066,#5ce1ff)', primary: null, secondary: null, accent: null },
    { id: 'pink', name: 'いちごミルク', swatch: '#ff69b4', primary: '#ff74b8', secondary: '#ffd6ea', accent: '#ff2f82' },
    { id: 'sky', name: 'ラムネソーダ', swatch: '#3ec7f5', primary: '#49ccf7', secondary: '#d8f5ff', accent: '#ff70b8' },
    { id: 'lemon', name: 'ハニーレモン', swatch: '#ffd447', primary: '#ffd64d', secondary: '#fff6c2', accent: '#ff6f91' },
    { id: 'lavender', name: 'ゆめラベンダー', swatch: '#a987ff', primary: '#aa88ff', secondary: '#ece4ff', accent: '#ff79c6' },
    { id: 'mint', name: 'チョコミント', swatch: '#47dfb3', primary: '#4adcb2', secondary: '#dcfff3', accent: '#ff78a8' }
  ];

  // =========================================================================
  // Reusable Vector Drawing Primitives for 90s Purikura Graphics
  // =========================================================================

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function traceHeartPath(ctx, cx, cy, w, h) {
    const topY = cy - h * 0.34;
    ctx.beginPath();
    ctx.moveTo(cx, cy + h * 0.50);
    ctx.bezierCurveTo(
      cx - w * 0.56, cy + h * 0.16,
      cx - w * 0.62, cy - h * 0.36,
      cx - w * 0.25, cy - h * 0.48
    );
    ctx.bezierCurveTo(
      cx - w * 0.08, cy - h * 0.53,
      cx, cy - h * 0.42,
      cx, topY
    );
    ctx.bezierCurveTo(
      cx, cy - h * 0.42,
      cx + w * 0.08, cy - h * 0.53,
      cx + w * 0.25, cy - h * 0.48
    );
    ctx.bezierCurveTo(
      cx + w * 0.62, cy - h * 0.36,
      cx + w * 0.56, cy + h * 0.16,
      cx, cy + h * 0.50
    );
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, outerR, innerR, pts, fill, stroke, strokeW, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && strokeW) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSparkle4(ctx, cx, cy, size, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    const k = size * 0.24;
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(k * 0.6, -k * 0.6, size, 0);
    ctx.quadraticCurveTo(k * 0.6, k * 0.6, 0, size);
    ctx.quadraticCurveTo(-k * 0.6, k * 0.6, -size, 0);
    ctx.quadraticCurveTo(-k * 0.6, -k * 0.6, 0, -size);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMiniHeart(ctx, cx, cy, size, fill, stroke, strokeW, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    traceHeartPath(ctx, 0, 0, size, size * 0.92);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke && strokeW) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeW;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    // Glossy 90s highlight dot
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.17, -size * 0.16, size * 0.08, size * 0.05, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGingham(ctx, W, H, baseCol, stripeCol, cell) {
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.fillStyle = stripeCol;
    ctx.globalAlpha = 0.42;
    for (let x = 0; x < W; x += cell * 2) {
      ctx.fillRect(x, 0, cell, H);
    }
    for (let y = 0; y < H; y += cell * 2) {
      ctx.fillRect(0, y, W, cell);
    }
    ctx.restore();
  }

  function drawPolkaDots(ctx, W, H, bgCol, dotCol, spacing, radius) {
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = dotCol;
    for (let row = 0, y = spacing * 0.5; y < H + spacing; row++, y += spacing) {
      const xOff = row % 2 === 0 ? 0 : spacing * 0.5;
      for (let x = xOff; x < W + spacing; x += spacing) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawCloud(ctx, cx, cy, s, col) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = col || '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.arc(-30, 8, 24, 0, Math.PI * 2);
    ctx.arc(32, 6, 26, 0, Math.PI * 2);
    ctx.arc(54, 15, 18, 0, Math.PI * 2);
    ctx.arc(-50, 16, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStrawberry(ctx, cx, cy, size, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    // White sticker outline
    ctx.save();
    ctx.scale(1.13, 1.13);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.58);
    ctx.bezierCurveTo(-size * 0.55, size * 0.18, -size * 0.52, -size * 0.45, 0, -size * 0.42);
    ctx.bezierCurveTo(size * 0.52, -size * 0.45, size * 0.55, size * 0.18, 0, size * 0.58);
    ctx.fill();
    ctx.restore();

    // Red berry
    const g = ctx.createRadialGradient(-size * 0.14, -size * 0.1, 2, 0, 0, size * 0.6);
    g.addColorStop(0, '#ff7b9c');
    g.addColorStop(0.5, '#ff3562');
    g.addColorStop(1, '#cf1846');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.56);
    ctx.bezierCurveTo(-size * 0.52, size * 0.18, -size * 0.48, -size * 0.42, 0, -size * 0.38);
    ctx.bezierCurveTo(size * 0.48, -size * 0.42, size * 0.52, size * 0.18, 0, size * 0.56);
    ctx.fill();

    // Seeds
    ctx.fillStyle = '#ffe58f';
    const seeds = [[-0.18, -0.08], [0, -0.02], [0.18, -0.08], [-0.14, 0.16], [0.12, 0.18], [0, 0.33]];
    seeds.forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.ellipse(sx * size, sy * size, size * 0.035, size * 0.055, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Green leaves
    ctx.fillStyle = '#47c96b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(0, -size * 0.38);
      ctx.rotate(i * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.12, size * 0.08, size * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRibbonBow(ctx, cx, cy, size, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.fillStyle = fill || '#ff5ca8';
    ctx.strokeStyle = stroke || '#ffffff';
    ctx.lineWidth = 4;

    // Tails
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, size * 0.08);
    ctx.lineTo(-size * 0.36, size * 0.55);
    ctx.lineTo(-size * 0.18, size * 0.42);
    ctx.lineTo(-size * 0.08, size * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(size * 0.1, size * 0.08);
    ctx.lineTo(size * 0.36, size * 0.55);
    ctx.lineTo(size * 0.18, size * 0.42);
    ctx.lineTo(size * 0.08, size * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left & right loops
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-size * 0.55, -size * 0.48, -size * 0.72, size * 0.32, 0, size * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(size * 0.55, -size * 0.48, size * 0.72, size * 0.32, 0, size * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Knot
    ctx.beginPath();
    ctx.arc(0, size * 0.05, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHibiscus(ctx, cx, cy, size, colOuter, colInner, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    // Leaves behind
    ctx.fillStyle = '#2dc474';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    [-0.9, 1.4].forEach((ang) => {
      ctx.save();
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(size * 0.68, 0, size * 0.42, size * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 5 lush overlapping petals
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      const pg = ctx.createRadialGradient(0, -size * 0.15, 2, 0, -size * 0.45, size * 0.58);
      pg.addColorStop(0, colInner);
      pg.addColorStop(0.65, colOuter);
      pg.addColorStop(1, colOuter);
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-size * 0.42, -size * 0.35, -size * 0.34, -size * 0.88, 0, -size * 0.84);
      ctx.bezierCurveTo(size * 0.34, -size * 0.88, size * 0.42, -size * 0.35, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Center stamen
    ctx.strokeStyle = '#fff59d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.22, -size * 0.36);
    ctx.stroke();
    ctx.fillStyle = '#ffeb3b';
    for (let j = 0; j < 4; j++) {
      const a = j * 1.4;
      ctx.beginPath();
      ctx.arc(size * 0.22 + Math.cos(a) * 8, -size * 0.36 + Math.sin(a) * 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSakuraFlower(ctx, cx, cy, size, col, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.fillStyle = col || '#ffb7d5';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-size * 0.34, -size * 0.25, -size * 0.28, -size * 0.78, -size * 0.06, -size * 0.82);
      ctx.lineTo(0, -size * 0.66);
      ctx.lineTo(size * 0.06, -size * 0.82);
      ctx.bezierCurveTo(size * 0.28, -size * 0.78, size * 0.34, -size * 0.25, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#ffe07d';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSakuraPetal(ctx, cx, cy, size, rot, col) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.fillStyle = col || '#ffc4de';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.5);
    ctx.bezierCurveTo(-size * 0.55, 0, -size * 0.45, -size * 0.65, -size * 0.1, -size * 0.58);
    ctx.lineTo(0, -size * 0.38);
    ctx.lineTo(size * 0.1, -size * 0.58);
    ctx.bezierCurveTo(size * 0.45, -size * 0.65, size * 0.55, 0, 0, size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSunflower(ctx, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    // Leaves
    ctx.fillStyle = '#3cb857';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    [-0.6, 2.5].forEach((a) => {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(size * 0.72, 0, size * 0.36, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // Outer petals
    const petals = 14;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / petals);
      ctx.fillStyle = i % 2 === 0 ? '#ffd629' : '#ffbb1c';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.6, size * 0.17, size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Brown center
    ctx.fillStyle = '#6c3f1c';
    ctx.strokeStyle = '#ffec8b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#995c2d';
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * size * 0.16, Math.sin(a) * size * 0.16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAngelWing(ctx, cx, cy, size, flip) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.strokeStyle = '#b9d8ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(130, 175, 255, 0.45)';
    ctx.shadowBlur = 12;

    // 4 layered feathers
    const feathers = [
      { rx: 0.72, ry: 0.24, ang: -0.45, ox: -0.42, oy: -0.26 },
      { rx: 0.64, ry: 0.22, ang: -0.18, ox: -0.44, oy: 0.02 },
      { rx: 0.54, ry: 0.20, ang: 0.1, ox: -0.36, oy: 0.26 },
      { rx: 0.42, ry: 0.17, ang: 0.38, ox: -0.24, oy: 0.46 }
    ];
    feathers.forEach((f) => {
      ctx.save();
      ctx.translate(f.ox * size, f.oy * size);
      ctx.rotate(f.ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.rx * size, f.ry * size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawPixelHeart(ctx, x, y, px, fill) {
    const map = [
      '01100110',
      '11111111',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000'
    ];
    ctx.save();
    ctx.translate(x, y);
    // White border pass
    ctx.fillStyle = '#ffffff';
    map.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          ctx.fillRect((c - 4) * px - 2, (r - 3.5) * px - 2, px + 4, px + 4);
        }
      }
    });
    ctx.fillStyle = fill;
    map.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          ctx.fillRect((c - 4) * px, (r - 3.5) * px, px, px);
        }
      }
    });
    ctx.restore();
  }

  function drawCaptionBadge(ctx, cx, cy, text, opts) {
    if (!text) return;
    ctx.save();
    const fontSize = opts.fontSize || 38;
    const font = opts.font || `900 ${fontSize}px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif`;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (opts.pillBg) {
      const m = ctx.measureText(text);
      const pw = Math.min(760, m.width + 64);
      const ph = fontSize + 28;
      if (opts.shadow) {
        ctx.shadowColor = opts.shadow;
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
      }
      roundedRectPath(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
      ctx.fillStyle = opts.pillBg;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      if (opts.pillStroke) {
        ctx.strokeStyle = opts.pillStroke;
        ctx.lineWidth = opts.pillStrokeW || 5;
        ctx.stroke();
      }
    }

    if (opts.textStroke) {
      ctx.strokeStyle = opts.textStroke;
      ctx.lineWidth = opts.textStrokeW || 10;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, cx, cy + 1);
    }
    ctx.fillStyle = opts.textColor || '#ffffff';
    ctx.fillText(text, cx, cy + 1);
    ctx.restore();
  }

  function drawScallopBorder(ctx, x, y, w, h, step, radius, fill) {
    ctx.save();
    ctx.fillStyle = fill;
    for (let px = x; px <= x + w; px += step) {
      ctx.beginPath();
      ctx.arc(px, y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, y + h, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let py = y; py <= y + h; py += step) {
      ctx.beginPath();
      ctx.arc(x, py, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + w, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Helper to resolve theme palette override cleanly
  function col(pal, key, fallback) {
    return pal && pal[key] ? pal[key] : fallback;
  }

  // =========================================================================
  // 12 Authentic Early-Purikura Frames
  // =========================================================================

  Purikura.FRAMES = [
    // 1. 初代プリント倶楽部 ('95 Classic Print Club)
    {
      id: 'classic-club',
      name: '初代プリント倶楽部',
      defaultCaption: "★ プリント倶楽部 '95 ★",
      photoBox: { x: 82, y: 126, w: 736, h: 842 },
      clipPath(ctx) {
        roundedRectPath(ctx, 82, 126, 736, 842, 30);
      },
      drawBg(ctx, W, H, pal) {
        const bg1 = col(pal, 'secondary', '#fff3b8');
        const bg2 = col(pal, 'primary', '#ff8ac4');
        drawGingham(ctx, W, H, bg1, bg2, 42);
        // Scattered retro confetti dots on frame margin
        const dots = ['#ff4b91', '#38c5e5', '#ffcb2b', '#ffffff', '#9c7dff'];
        for (let i = 0; i < 42; i++) {
          ctx.fillStyle = dots[i % dots.length];
          const dx = (i * 197) % W;
          const dy = (i * 131) % H;
          ctx.beginPath();
          ctx.arc(dx, dy, 6 + (i % 6), 0, Math.PI * 2);
          ctx.fill();
        }
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const mainC = col(pal, 'accent', '#ff4796');
        // Double chunky sticker border
        ctx.save();
        roundedRectPath(ctx, 82, 126, 736, 842, 30);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 22;
        ctx.stroke();
        ctx.strokeStyle = mainC;
        ctx.lineWidth = 7;
        ctx.stroke();

        // Inner dashed fun stitch
        roundedRectPath(ctx, 94, 138, 712, 818, 22);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.restore();

        // Corner chunky 90s stars & hearts
        drawStar(ctx, 92, 132, 46, 22, 5, '#ffe03d', '#ffffff', 6, -0.2);
        drawMiniHeart(ctx, 812, 140, 62, '#ff4f9a', '#ffffff', 5, 0.25);
        drawMiniHeart(ctx, 88, 958, 56, '#47d4ff', '#ffffff', 5, -0.22);
        drawStar(ctx, 806, 956, 48, 22, 5, '#ff73b9', '#ffffff', 6, 0.18);
        drawSparkle4(ctx, 148, 96, 22, '#ffffff', mainC);
        drawSparkle4(ctx, 745, 988, 24, '#fff275', mainC);

        // Top classic banner caption
        drawCaptionBadge(ctx, W / 2, 66, caption, {
          fontSize: 34,
          pillBg: mainC,
          pillStroke: '#ffffff',
          pillStrokeW: 6,
          textColor: '#ffffff',
          textStroke: '#b81d66',
          textStrokeW: 6,
          shadow: 'rgba(180,30,100,0.32)'
        });

        // Bottom authentic mini booth imprint
        drawCaptionBadge(ctx, W / 2, H - 78, '♥ PHOTO STICKER COLLECTION ♥', {
          fontSize: 22,
          font: '900 22px "M PLUS Rounded 1c", sans-serif',
          pillBg: '#ffffff',
          pillStroke: mainC,
          pillStrokeW: 4,
          textColor: mainC
        });
      }
    },

    // 2. 放課後いちごギンガム (Gingham Lace & Strawberries)
    {
      id: 'gingham-ichigo',
      name: 'いちごギンガム',
      defaultCaption: '♡ なかよしメモリー ♡',
      photoBox: { x: 86, y: 112, w: 728, h: 830 },
      clipPath(ctx) {
        roundedRectPath(ctx, 86, 112, 728, 830, 36);
      },
      drawBg(ctx, W, H, pal) {
        drawGingham(ctx, W, H, '#fff6f9', col(pal, 'primary', '#ff7aa8'), 38);
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const accent = col(pal, 'accent', '#ef3872');
        // Scalloped cream lace around photo window
        drawScallopBorder(ctx, 86, 112, 728, 830, 32, 18, '#ffffff');
        ctx.save();
        roundedRectPath(ctx, 86, 112, 728, 830, 36);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 8]);
        ctx.stroke();
        ctx.restore();

        // Corner strawberries & ribbons
        drawStrawberry(ctx, 98, 122, 68, -0.3);
        drawStrawberry(ctx, 804, 926, 72, 0.25);
        drawRibbonBow(ctx, 804, 128, 66, accent, '#ffffff');
        drawRibbonBow(ctx, 98, 930, 62, '#ff85b3', '#ffffff');
        drawMiniHeart(ctx, 182, 82, 34, '#ffffff', accent, 3, -0.15);
        drawMiniHeart(ctx, 720, 82, 34, '#ffffff', accent, 3, 0.15);

        drawCaptionBadge(ctx, W / 2, H - 94, caption, {
          fontSize: 36,
          font: '700 36px "Hachi Maru Pop", "M PLUS Rounded 1c", sans-serif',
          pillBg: '#fffdf7',
          pillStroke: accent,
          pillStrokeW: 5,
          textColor: accent,
          shadow: 'rgba(180,40,80,0.2)'
        });
      }
    },

    // 3. 平成レインボー＆雲 (90s Pastel Rainbow & Clouds)
    {
      id: 'rainbow-dream',
      name: '平成レインボー',
      defaultCaption: '☆ ハッピーデイズ ☆',
      photoBox: { x: 84, y: 146, w: 732, h: 808 },
      clipPath(ctx) {
        roundedRectPath(ctx, 84, 146, 732, 808, 42);
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        if (pal && pal.primary) {
          g.addColorStop(0, pal.primary);
          g.addColorStop(0.5, pal.secondary);
          g.addColorStop(1, pal.accent);
        } else {
          g.addColorStop(0.0, '#ff84c1');
          g.addColorStop(0.22, '#ffb677');
          g.addColorStop(0.45, '#fff078');
          g.addColorStop(0.68, '#7af0c5');
          g.addColorStop(0.86, '#75d8ff');
          g.addColorStop(1.0, '#c299ff');
        }
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      },
      drawOverlay(ctx, W, H, pal, caption) {
        // Glossy rainbow arch peeking at top-left
        ctx.save();
        const rCols = ['#ff5f9e', '#ffab5e', '#ffe95c', '#5ce6a0', '#5cd6ff'];
        rCols.forEach((rc, i) => {
          ctx.strokeStyle = rc;
          ctx.lineWidth = 11;
          ctx.beginPath();
          ctx.arc(165, 165, 118 - i * 11, Math.PI, Math.PI * 1.95);
          ctx.stroke();
        });
        ctx.restore();

        // Bubbly white window frame
        ctx.save();
        roundedRectPath(ctx, 84, 146, 732, 808, 42);
        ctx.shadowColor = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.restore();

        // Fluffy clouds along corners & bottom
        drawCloud(ctx, 98, 178, 1.15, '#ffffff');
        drawCloud(ctx, 800, 152, 1.05, '#ffffff');
        drawCloud(ctx, 130, 960, 1.3, '#ffffff');
        drawCloud(ctx, 775, 955, 1.35, '#ffffff');
        drawCloud(ctx, 450, 1020, 1.45, 'rgba(255,255,255,0.85)');

        // Twinkling 4-point sparkles
        drawSparkle4(ctx, 765, 225, 28, '#fff799', '#ff69b4');
        drawSparkle4(ctx, 124, 520, 24, '#ffffff', '#47c9ff');
        drawSparkle4(ctx, 785, 680, 26, '#ffffff', '#ff80c0');
        drawStar(ctx, 805, 895, 32, 15, 5, '#ffe652', '#ffffff', 4, 0.3);

        drawCaptionBadge(ctx, W / 2, 76, caption, {
          fontSize: 40,
          font: '900 40px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif',
          textColor: '#ffffff',
          textStroke: col(pal, 'accent', '#ff4f9a'),
          textStrokeW: 12,
          shadow: 'rgba(130,60,150,0.28)'
        });
      }
    },

    // 4. ラブリーハート窓 (Iconic Heart Cutout Purikura!)
    {
      id: 'heart-cutout',
      name: 'ラブリーハート窓',
      defaultCaption: 'ずっとだいすき♡',
      photoBox: { x: 85, y: 128, w: 730, h: 740 },
      dateBox: { x: 245, y: 240, w: 410, h: 475 },
      clipPath(ctx, W) {
        traceHeartPath(ctx, W / 2, 505, 756, 748);
      },
      drawBg(ctx, W, H, pal) {
        const bg = col(pal, 'secondary', '#ffd9ec');
        const dot = col(pal, 'primary', '#ff9ecc');
        drawPolkaDots(ctx, W, H, bg, dot, 44, 11);

        // Soft luminous aura behind heart
        const aura = ctx.createRadialGradient(W / 2, 500, 120, W / 2, 500, 440);
        aura.addColorStop(0, 'rgba(255,255,255,0.9)');
        aura.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, W, H);
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const accent = col(pal, 'accent', '#ff428e');
        // Double lace-like border tracing the heart cutout
        ctx.save();
        traceHeartPath(ctx, W / 2, 505, 756, 748);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 24;
        ctx.stroke();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 6;
        ctx.stroke();

        // Outer dotted heart halo
        traceHeartPath(ctx, W / 2, 505, 796, 788);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 8;
        ctx.setLineDash([2, 18]);
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();

        // Floating hearts around bottom and top
        const hearts = [
          [112, 118, 56, accent, -0.3],
          [790, 120, 52, '#ff7ec0', 0.3],
          [110, 770, 54, '#ff7ec0', -0.22],
          [795, 760, 58, accent, 0.2],
          [190, 885, 40, '#ffffff', -0.15],
          [715, 885, 42, '#ffffff', 0.18]
        ];
        hearts.forEach(([hx, hy, hs, hc, hr]) => {
          drawMiniHeart(ctx, hx, hy, hs, hc, '#ffffff', 4, hr);
        });
        drawRibbonBow(ctx, W / 2, 232, 68, accent, '#ffffff');
        drawSparkle4(ctx, 175, 190, 22, '#ffffff', accent);
        drawSparkle4(ctx, 730, 200, 24, '#fff280', accent);

        drawCaptionBadge(ctx, W / 2, H - 115, caption, {
          fontSize: 40,
          font: '900 40px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif',
          pillBg: '#ffffff',
          pillStroke: accent,
          pillStrokeW: 6,
          textColor: accent,
          shadow: 'rgba(215,60,130,0.22)'
        });
      }
    },

    // 5. 夏休みハイビスカス (90s Tropical Hibiscus)
    {
      id: 'hibiscus-summer',
      name: 'ハイビスカス夏',
      defaultCaption: '夏休みさいこーっ♪',
      photoBox: { x: 82, y: 120, w: 736, h: 834 },
      clipPath(ctx) {
        roundedRectPath(ctx, 82, 120, 736, 834, 34);
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, col(pal, 'primary', '#ff6e91'));
        g.addColorStop(0.45, '#ffbe55');
        g.addColorStop(0.75, '#4ae0e8');
        g.addColorStop(1, col(pal, 'accent', '#19a7e0'));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Shimmering summer bubbles
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 3;
        const bubbles = [[65, 290, 22], [842, 340, 26], [52, 620, 18], [855, 670, 20], [210, 62, 16], [710, 78, 22]];
        bubbles.forEach(([bx, by, br]) => {
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.stroke();
        });
      },
      drawOverlay(ctx, W, H, pal, caption) {
        ctx.save();
        roundedRectPath(ctx, 82, 120, 736, 834, 34);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.strokeStyle = '#ffdf4d';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();

        // Lush 90s Hibiscus flowers!
        drawHibiscus(ctx, 110, 136, 84, '#ff3f8e', '#ffeb69', -0.2);
        drawHibiscus(ctx, 202, 102, 54, '#ffae2b', '#ff477e', 0.35);
        drawHibiscus(ctx, 796, 930, 88, '#ff4593', '#fff073', 0.25);
        drawHibiscus(ctx, 700, 968, 56, '#39d8e6', '#ffffff', -0.4);
        drawHibiscus(ctx, 796, 134, 58, '#ffd43b', '#ff5487', 0.4);

        drawSparkle4(ctx, 118, 924, 28, '#ffffff', '#19a7e0');
        drawSparkle4(ctx, 785, 520, 22, '#fff899', '#ff4593');

        drawCaptionBadge(ctx, W / 2, H - 86, caption, {
          fontSize: 38,
          font: '900 38px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif',
          textColor: '#ffffff',
          textStroke: '#e62e7a',
          textStrokeW: 11,
          shadow: 'rgba(14,90,130,0.35)'
        });
      }
    },

    // 6. 花鳥風月・さくら (Japanese Sakura & Gold Flecks)
    {
      id: 'sakura-kacho',
      name: '花鳥風月さくら',
      defaultCaption: '春の思い出・さくら',
      photoBox: { x: 84, y: 118, w: 732, h: 834 },
      clipPath(ctx) {
        roundedRectPath(ctx, 84, 118, 732, 834, 24);
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, col(pal, 'secondary', '#ffe5f0'));
        g.addColorStop(0.5, '#fff7f9');
        g.addColorStop(1, col(pal, 'primary', '#ffc3dc'));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Subtle gold leaf flecks (金箔)
        ctx.fillStyle = 'rgba(232, 185, 76, 0.55)';
        for (let i = 0; i < 48; i++) {
          const gx = (i * 173) % W;
          const gy = (i * 97) % H;
          ctx.fillRect(gx, gy, 5 + (i % 7), 4 + (i % 5));
        }
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const gold = '#dfa63c';
        // Traditional double gold-and-white Japanese frame
        ctx.save();
        roundedRectPath(ctx, 84, 118, 732, 834, 24);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 16;
        ctx.stroke();
        ctx.strokeStyle = gold;
        ctx.lineWidth = 4;
        ctx.stroke();

        roundedRectPath(ctx, 68, 102, 764, 866, 30);
        ctx.strokeStyle = 'rgba(223, 166, 60, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();

        // Blooming sakura clusters
        drawSakuraFlower(ctx, 108, 126, 64, '#ff9ec7', -0.2);
        drawSakuraFlower(ctx, 178, 92, 42, '#ffc9e0', 0.4);
        drawSakuraFlower(ctx, 800, 146, 56, '#ffb2d3', 0.2);
        drawSakuraFlower(ctx, 788, 932, 68, '#ff9ec7', -0.35);
        drawSakuraFlower(ctx, 712, 962, 44, '#ffd4e7', 0.3);
        drawSakuraFlower(ctx, 102, 926, 52, '#ffb8d8', 0.5);

        // Drifting petals
        const petals = [[310, 74, 26, 0.6], [620, 82, 24, -0.5], [64, 490, 26, 0.8], [842, 560, 28, -0.7], [250, 975, 22, 0.4]];
        petals.forEach(([px, py, ps, pr]) => drawSakuraPetal(ctx, px, py, ps, pr, '#ff9ec7'));

        drawCaptionBadge(ctx, W / 2, H - 90, caption, {
          fontSize: 36,
          font: '800 36px "Shippori Mincho", "Hiragino Mincho ProN", serif',
          pillBg: 'rgba(255, 250, 252, 0.94)',
          pillStroke: gold,
          pillStrokeW: 3.5,
          textColor: '#a63363'
        });
      }
    },

    // 7. ゲーセン8bitドット (90s Game Center Pixel Frame)
    {
      id: 'arcade-pixel',
      name: 'ゲーセン8bitドット',
      defaultCaption: 'プリクラ1UP★',
      photoBox: { x: 86, y: 130, w: 728, h: 822 },
      clipPath(ctx) {
        const x = 86, y = 130, w = 728, h = 822, c = 20;
        ctx.beginPath();
        ctx.moveTo(x + c, y);
        ctx.lineTo(x + w - c, y);
        ctx.lineTo(x + w - c, y + c);
        ctx.lineTo(x + w, y + c);
        ctx.lineTo(x + w, y + h - c);
        ctx.lineTo(x + w - c, y + h - c);
        ctx.lineTo(x + w - c, y + h);
        ctx.lineTo(x + c, y + h);
        ctx.lineTo(x + c, y + h - c);
        ctx.lineTo(x, y + h - c);
        ctx.lineTo(x, y + c);
        ctx.lineTo(x + c, y + c);
        ctx.closePath();
      },
      drawBg(ctx, W, H, pal) {
        const c1 = col(pal, 'primary', '#242254');
        const c2 = col(pal, 'accent', '#353175');
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, W, H);
        // Pixel checker pattern
        const cell = 24;
        ctx.fillStyle = c2;
        for (let y = 0; y < H; y += cell) {
          for (let x = 0; x < W; x += cell) {
            if (((x / cell) + (y / cell)) % 2 === 0) {
              ctx.fillRect(x, y, cell, cell);
            }
          }
        }
        // Neon arcade border line
        ctx.strokeStyle = '#53f3ff';
        ctx.lineWidth = 8;
        ctx.strokeRect(20, 20, W - 40, H - 40);
      },
      drawOverlay(ctx, W, H, pal, caption) {
        // Chunky pixel border
        ctx.save();
        this.clipPath(ctx);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = '#ff54b0';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();

        // Pixel hearts & arcade HUD text
        drawPixelHeart(ctx, 108, 72, 7, '#ff4d94');
        drawPixelHeart(ctx, 178, 72, 7, '#ff4d94');
        drawPixelHeart(ctx, 248, 72, 7, '#ff4d94');

        ctx.save();
        ctx.font = '700 26px "DotGothic16", monospace';
        ctx.fillStyle = '#ffe94d';
        ctx.textAlign = 'right';
        ctx.fillText('1P HI-SCORE 19970', W - 56, 82);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#6cf7ff';
        ctx.fillText('CREDIT 01', 56, H - 54);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ff87c9';
        ctx.fillText('STAGE CLEAR!', W - 56, H - 54);
        ctx.restore();

        // Pixel corner stars
        drawStar(ctx, 94, 944, 34, 15, 5, '#ffe847', '#ffffff', 4, 0);
        drawStar(ctx, 804, 138, 34, 15, 5, '#59f2ff', '#ffffff', 4, 0.2);

        drawCaptionBadge(ctx, W / 2, H - 118, caption, {
          fontSize: 38,
          font: '700 38px "DotGothic16", monospace',
          pillBg: '#ff4298',
          pillStroke: '#ffffff',
          pillStrokeW: 5,
          textColor: '#fffc9e'
        });
      }
    },

    // 8. プリ帳・落書きノート (School Notebook & Masking Tape)
    {
      id: 'puricho-note',
      name: 'プリ帳ノート風',
      defaultCaption: '☆ わたしのプリ帳 ☆',
      photoBox: { x: 112, y: 122, w: 696, h: 806 },
      clipPath(ctx) {
        roundedRectPath(ctx, 112, 122, 696, 806, 12);
      },
      drawBg(ctx, W, H, pal) {
        ctx.fillStyle = '#fffdf3';
        ctx.fillRect(0, 0, W, H);
        // 5mm graph notebook grid
        ctx.strokeStyle = 'rgba(140, 185, 225, 0.28)';
        ctx.lineWidth = 1.5;
        for (let x = 0; x < W; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }
        for (let y = 0; y < H; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }
        // Pink vertical margin rule
        ctx.strokeStyle = 'rgba(255, 110, 165, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(76, 0);
        ctx.lineTo(76, H);
        ctx.stroke();

        // Binder ring holes on left
        for (let y = 96; y < H - 60; y += 118) {
          ctx.fillStyle = '#f2e0eb';
          ctx.strokeStyle = '#d8b4cb';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(38, y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Subtle paper shadow behind photo
        ctx.save();
        ctx.shadowColor = 'rgba(90, 58, 82, 0.22)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#ffffff';
        roundedRectPath(ctx, 98, 108, 724, 834, 14);
        ctx.fill();
        ctx.restore();
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const tape1 = col(pal, 'primary', 'rgba(255, 140, 195, 0.78)');
        const tape2 = col(pal, 'accent', 'rgba(110, 220, 245, 0.78)');

        // White instant-photo border
        ctx.save();
        roundedRectPath(ctx, 112, 122, 696, 806, 12);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.restore();

        // Translucent masking tapes holding corners
        function drawTape(tx, ty, rot, fill) {
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(rot);
          ctx.fillStyle = fill;
          ctx.fillRect(-72, -22, 144, 44);
          // Cute polka dots on tape
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          for (let x = -54; x <= 54; x += 26) {
            ctx.beginPath();
            ctx.arc(x, 0, 5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        drawTape(134, 132, -0.58, tape1);
        drawTape(790, 134, 0.56, tape2);
        drawTape(134, 916, 0.52, tape2);
        drawTape(788, 916, -0.55, tape1);

        // Notebook pen doodles
        drawStar(ctx, 155, 64, 22, 10, 5, '#ffd747', '#ff69a8', 3, -0.2);
        drawMiniHeart(ctx, 760, 62, 36, '#ff69a8', '#ffffff', 3, 0.2);
        ctx.save();
        ctx.strokeStyle = '#ff7eb8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(220, H - 56);
        ctx.lineTo(700, H - 56);
        ctx.stroke();
        ctx.restore();

        drawCaptionBadge(ctx, W / 2 + 12, H - 96, caption, {
          fontSize: 40,
          font: '700 40px "Yomogi", "Hachi Maru Pop", cursive',
          textColor: '#d9367f',
          textStroke: '#ffffff',
          textStrokeW: 8
        });
      }
    },

    // 9. 夜空のネオン＆流星 (Millennium Starry Neon Night)
    {
      id: 'neon-starry',
      name: '夜空ネオン＆流星',
      defaultCaption: '★ ミレニアム・ナイト ★',
      photoBox: { x: 84, y: 122, w: 732, h: 830 },
      clipPath(ctx) {
        roundedRectPath(ctx, 84, 122, 732, 830, 32);
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#10143d');
        g.addColorStop(0.5, '#2b1e63');
        g.addColorStop(1, '#4a1d6e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Starry sparkles
        for (let i = 0; i < 65; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#8cf7ff' : i % 3 === 1 ? '#ff9be0' : '#fff8a8';
          ctx.globalAlpha = 0.45 + (i % 5) * 0.11;
          ctx.beginPath();
          ctx.arc((i * 157) % W, (i * 109) % H, 2 + (i % 4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const neon1 = col(pal, 'primary', '#5bf4ff');
        const neon2 = col(pal, 'accent', '#ff64c8');

        // Glowing double neon tube frame
        ctx.save();
        roundedRectPath(ctx, 84, 122, 732, 830, 32);
        ctx.shadowColor = neon1;
        ctx.shadowBlur = 26;
        ctx.strokeStyle = neon1;
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.shadowBlur = 8;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        roundedRectPath(ctx, 64, 102, 772, 870, 40);
        ctx.shadowColor = neon2;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = neon2;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();

        // Crescent moon top-left
        ctx.save();
        ctx.shadowColor = '#ffe978';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#fff18a';
        ctx.beginPath();
        ctx.arc(104, 114, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#181847';
        ctx.beginPath();
        ctx.arc(122, 102, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Shooting star arcs
        ctx.save();
        ctx.strokeStyle = '#fff599';
        ctx.shadowColor = '#ffe45e';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(640, 74);
        ctx.quadraticCurveTo(735, 76, 808, 126);
        ctx.stroke();
        ctx.restore();
        drawStar(ctx, 808, 128, 36, 15, 5, '#fff58c', '#ffffff', 3, 0.25);
        drawSparkle4(ctx, 102, 938, 32, '#7ef7ff', '#ffffff');
        drawSparkle4(ctx, 796, 942, 30, '#ff8ee0', '#ffffff');

        drawCaptionBadge(ctx, W / 2, H - 88, caption, {
          fontSize: 36,
          font: '900 36px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif',
          textColor: '#ffffff',
          textStroke: neon2,
          textStrokeW: 10,
          shadow: neon2
        });
      }
    },

    // 10. 青空とひまわり (Summer Sky & Polaroid Sunflowers)
    {
      id: 'sunflower-sky',
      name: '青空とひまわり',
      defaultCaption: '青春の夏メモリー♪',
      photoBox: { x: 78, y: 92, w: 744, h: 804 },
      clipPath(ctx) {
        roundedRectPath(ctx, 78, 92, 744, 804, 18);
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, col(pal, 'primary', '#3fb8ff'));
        g.addColorStop(0.55, '#9ce2ff');
        g.addColorStop(1, '#fff9db');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Clouds in border
        drawCloud(ctx, 120, 62, 1.0, 'rgba(255,255,255,0.88)');
        drawCloud(ctx, 780, 68, 1.05, 'rgba(255,255,255,0.88)');

        // Polaroid-style white card backing
        ctx.save();
        ctx.shadowColor = 'rgba(30, 90, 145, 0.22)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = '#ffffff';
        roundedRectPath(ctx, 48, 62, W - 96, H - 110, 22);
        ctx.fill();
        ctx.restore();
      },
      drawOverlay(ctx, W, H, pal, caption) {
        ctx.save();
        roundedRectPath(ctx, 78, 92, 744, 804, 18);
        ctx.strokeStyle = '#ffdc4d';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();

        // Cheerful sunflowers!
        drawSunflower(ctx, 92, 108, 72);
        drawSunflower(ctx, 810, 896, 78);
        drawSunflower(ctx, 726, 940, 48);
        drawSunflower(ctx, 106, 916, 56);
        drawSparkle4(ctx, 806, 108, 28, '#ffe03d', '#ff9800');

        drawCaptionBadge(ctx, W / 2, H - 134, caption, {
          fontSize: 40,
          font: '700 40px "Hachi Maru Pop", "M PLUS Rounded 1c", sans-serif',
          textColor: '#ff7b00',
          textStroke: '#fff6cc',
          textStrokeW: 8
        });
      }
    },

    // 11. 天使のはね＆パール (Angel Wings & Pearl Oval)
    {
      id: 'angel-dream',
      name: '天使のはね＆パール',
      defaultCaption: '♡ 天使のプリクラ ♡',
      photoBox: { x: 112, y: 128, w: 676, h: 804 },
      dateBox: { x: 220, y: 235, w: 460, h: 590 },
      clipPath(ctx, W) {
        ctx.beginPath();
        ctx.ellipse(W / 2, 530, 338, 402, 0, 0, Math.PI * 2);
        ctx.closePath();
      },
      drawBg(ctx, W, H, pal) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, col(pal, 'secondary', '#cbeeff'));
        g.addColorStop(0.55, '#ffe8f5');
        g.addColorStop(1, col(pal, 'primary', '#ffd1eb'));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Soft clouds
        drawCloud(ctx, 150, 960, 1.6, 'rgba(255,255,255,0.82)');
        drawCloud(ctx, 750, 975, 1.5, 'rgba(255,255,255,0.82)');
        drawCloud(ctx, 450, 1040, 1.8, 'rgba(255,255,255,0.9)');

        // Symmetrical fluffy angel wings behind oval
        drawAngelWing(ctx, 162, 470, 190, false);
        drawAngelWing(ctx, W - 162, 470, 190, true);
      },
      drawOverlay(ctx, W, H, pal, caption) {
        // Golden angel halo above the oval
        ctx.save();
        ctx.strokeStyle = '#ffdf6b';
        ctx.shadowColor = '#ffe985';
        ctx.shadowBlur = 16;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.ellipse(W / 2, 82, 92, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        // Pearl bead ring around oval!
        const cx = W / 2, cy = 530, rx = 342, ry = 406;
        const pearls = 64;
        for (let i = 0; i < pearls; i++) {
          const a = (i / pearls) * Math.PI * 2;
          const px = cx + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * ry;
          const pg = ctx.createRadialGradient(px - 4, py - 4, 2, px, py, 14);
          pg.addColorStop(0, '#ffffff');
          pg.addColorStop(0.7, '#fff3f9');
          pg.addColorStop(1, '#e6c3d8');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(px, py, 12.5, 0, Math.PI * 2);
          ctx.fill();
        }

        drawSparkle4(ctx, 140, 170, 26, '#ffffff', '#8cc9ff');
        drawSparkle4(ctx, 760, 178, 24, '#ffffff', '#ff8ec8');
        drawMiniHeart(ctx, 146, 854, 42, '#ff99cc', '#ffffff', 4, -0.2);
        drawMiniHeart(ctx, 756, 854, 42, '#8ed8ff', '#ffffff', 4, 0.2);

        drawCaptionBadge(ctx, W / 2, H - 92, caption, {
          fontSize: 36,
          font: '900 36px "Mochiy Pop One", "M PLUS Rounded 1c", sans-serif',
          pillBg: 'rgba(255,255,255,0.92)',
          pillStroke: '#ff96cc',
          pillStrokeW: 4,
          textColor: '#e0589c'
        });
      }
    },

    // 12. 原宿チェッカー＆ポップ (Harajuku 90s Street Pop)
    {
      id: 'harajuku-checker',
      name: '原宿チェッカー',
      defaultCaption: 'チョベリグ☆原宿',
      photoBox: { x: 84, y: 128, w: 732, h: 818 },
      clipPath(ctx) {
        roundedRectPath(ctx, 84, 128, 732, 818, 20);
      },
      drawBg(ctx, W, H, pal) {
        const c1 = col(pal, 'primary', '#38e6c5');
        const c2 = col(pal, 'secondary', '#fff35e');
        const cell = 45;
        for (let y = 0; y < H; y += cell) {
          for (let x = 0; x < W; x += cell) {
            ctx.fillStyle = ((x / cell + y / cell) % 2 === 0) ? c1 : c2;
            ctx.fillRect(x, y, cell, cell);
          }
        }
      },
      drawOverlay(ctx, W, H, pal, caption) {
        const popPink = col(pal, 'accent', '#ff3b9a');
        // Bold comic-pop black + white + pink border
        ctx.save();
        roundedRectPath(ctx, 84, 128, 732, 818, 20);
        ctx.strokeStyle = '#251a2e';
        ctx.lineWidth = 22;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.restore();

        // Retro 90s smiley pin badge top-left
        ctx.save();
        ctx.translate(106, 130);
        ctx.rotate(-0.18);
        ctx.fillStyle = '#ffe135';
        ctx.strokeStyle = '#251a2e';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#251a2e';
        ctx.beginPath();
        ctx.ellipse(-14, -10, 5, 9, 0, 0, Math.PI * 2);
        ctx.ellipse(14, -10, 5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 2, 22, 0.25, Math.PI - 0.25);
        ctx.stroke();
        ctx.restore();

        // Pop stars & stickers
        drawStar(ctx, 796, 134, 48, 22, 5, popPink, '#251a2e', 5, 0.2);
        drawStar(ctx, 98, 938, 44, 20, 5, '#47d4ff', '#251a2e', 5, -0.3);
        drawStar(ctx, 804, 944, 46, 20, 5, '#ffe03d', '#251a2e', 5, 0.15);

        drawCaptionBadge(ctx, W / 2, H - 94, caption, {
          fontSize: 40,
          font: '900 40px "Dela Gothic One", "Mochiy Pop One", sans-serif',
          pillBg: popPink,
          pillStroke: '#251a2e',
          pillStrokeW: 6,
          textColor: '#fff66b',
          textStroke: '#251a2e',
          textStrokeW: 8
        });
      }
    }
  ];

  // Glossy thermal sticker sheen & subtle outer cut-edge border
  Purikura.drawStickerSheen = function (ctx, W, H) {
    ctx.save();
    // Subtle diagonal glossy plastic highlight
    const sheen = ctx.createLinearGradient(0, 0, W * 0.9, H * 0.7);
    sheen.addColorStop(0.0, 'rgba(255,255,255,0.14)');
    sheen.addColorStop(0.28, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(0.49, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(1.0, 'rgba(255,245,252,0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // Classic glossy sticker inner highlight edge
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.restore();
  };

  /**
   * Composes a single sticker canvas into an authentic 4-cut or 16-cut purikura seal sheet!
   */
  Purikura.renderStickerSheet = function (singleCanvas, count, frameName) {
    const is16 = count === 16;
    const cols = is16 ? 4 : 2;
    const rows = is16 ? 4 : 2;
    const outW = is16 ? 1080 : 1020;
    const outH = is16 ? 1390 : 1310;

    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');

    // Glossy white sticker mount backing
    const bg = ctx.createLinearGradient(0, 0, 0, outH);
    bg.addColorStop(0, '#fffcfe');
    bg.addColorStop(1, '#f7eff5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, outW, outH);

    // Top sheet header strip
    ctx.fillStyle = '#ff6bb2';
    ctx.fillRect(0, 0, outW, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "M PLUS Rounded 1c", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `★ ぷりえも '97  ${is16 ? '16分割プリントシール' : '4分割プリントシール'}  —  ${frameName} ★`,
      outW / 2,
      25
    );

    const padX = is16 ? 40 : 48;
    const padTop = 76;
    const padBottom = 78;
    const gap = is16 ? 18 : 26;

    const cellW = (outW - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = (outH - padTop - padBottom - gap * (rows - 1)) / rows;

    // Fit sticker preserving exact aspect ratio
    const aspect = singleCanvas.width / singleCanvas.height;
    let drawW = cellW;
    let drawH = drawW / aspect;
    if (drawH > cellH) {
      drawH = cellH;
      drawW = drawH * aspect;
    }

    const totalGridW = cols * drawW + (cols - 1) * gap;
    const totalGridH = rows * drawH + (rows - 1) * gap;
    const startX = (outW - totalGridW) / 2;
    const startY = padTop + (outH - padTop - padBottom - totalGridH) / 2;

    // Subtle scissor cut lines between stickers
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 125, 160, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    for (let colIdx = 1; colIdx < cols; colIdx++) {
      const lx = startX + colIdx * drawW + (colIdx - 0.5) * gap;
      ctx.beginPath();
      ctx.moveTo(lx, startY - 12);
      ctx.lineTo(lx, startY + totalGridH + 12);
      ctx.stroke();
    }
    for (let rowIdx = 1; rowIdx < rows; rowIdx++) {
      const ly = startY + rowIdx * drawH + (rowIdx - 0.5) * gap;
      ctx.beginPath();
      ctx.moveTo(startX - 12, ly);
      ctx.lineTo(startX + totalGridW + 12, ly);
      ctx.stroke();
    }
    ctx.restore();

    // Draw each die-cut sticker tile
    for (let r = 0; r < rows; r++) {
      for (let colIdx = 0; colIdx < cols; colIdx++) {
        const dx = startX + colIdx * (drawW + gap);
        const dy = startY + r * (drawH + gap);

        ctx.save();
        ctx.shadowColor = 'rgba(120, 65, 100, 0.16)';
        ctx.shadowBlur = is16 ? 5 : 10;
        ctx.shadowOffsetY = 2;
        roundedRectPath(ctx, dx, dy, drawW, drawH, is16 ? 7 : 12);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        ctx.save();
        roundedRectPath(ctx, dx, dy, drawW, drawH, is16 ? 7 : 12);
        ctx.clip();
        ctx.drawImage(singleCanvas, dx, dy, drawW, drawH);
        ctx.restore();
      }
    }

    // Bottom authentic thermal mount serial footer
    ctx.fillStyle = '#b48aa6';
    ctx.font = '700 18px "DotGothic16", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('✂ ハサミで切ってプリ帳に貼ってね♡', startX, outH - 32);
    ctx.textAlign = 'right';
    ctx.fillText("PURI-EMO '97  NO.0815-A", startX + totalGridW, outH - 32);

    return c;
  };
})(window);
