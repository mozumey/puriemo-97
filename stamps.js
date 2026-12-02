(function (global) {
  'use strict';

  const Purikura = (global.Purikura = global.Purikura || {});

  Purikura.FONTS = {
    pop: '"Mochiy Pop One", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif',
    round: '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif',
    hand: '"Yomogi", "Hachi Maru Pop", cursive',
    cute: '"Hachi Maru Pop", "M PLUS Rounded 1c", cursive',
    pixel: '"DotGothic16", monospace',
    mincho: '"Shippori Mincho", "Hiragino Mincho ProN", serif'
  };

  Purikura.TEXT_COLORS = [
    '#ff3f95',
    '#ff6fa8',
    '#ff4757',
    '#ff8c2b',
    '#ffd22b',
    '#24c98d',
    '#25b8f5',
    '#8b6bff',
    '#ffffff',
    '#3b2042'
  ];

  Purikura.DECO_COLORS = [
    '#ff4796',
    '#ff85be',
    '#ffd93d',
    '#43d5ff',
    '#7cf0bd',
    '#b18cff',
    '#ff6b6b',
    '#ffffff'
  ];

  Purikura.DATE_COLORS = [
    '#ff7b29',
    '#ff3b5c',
    '#ffd84d',
    '#52e3ff',
    '#ffffff'
  ];

  // Rich curated library of nostalgic 90s/Heisei Japanese purikura phrases
  Purikura.PHRASE_CATEGORIES = [
    {
      id: 'friends',
      label: '定番・友情',
      items: [
        { text: 'ずっと友達♡', style: 'double-outline', font: 'pop', color: '#ff3f95' },
        { text: 'ズッ友だよ☆', style: 'rainbow', font: 'pop', color: '#ff4796' },
        { text: 'なかよし♡', style: 'white-outline', font: 'cute', color: '#ff5ca8' },
        { text: '親友宣言！', style: 'ribbon', font: 'pop', color: '#ff4f8b' },
        { text: '放課後メモリー', style: 'white-outline', font: 'hand', color: '#ff70a6' },
        { text: 'いつまでも一緒', style: 'white-outline', font: 'round', color: '#8b6bff' },
        { text: 'また遊ぼーね♪', style: 'bubble', font: 'cute', color: '#25b8f5' },
        { text: '青春だーっ！', style: 'double-outline', font: 'pop', color: '#ff8c2b' },
        { text: '記念にパチリ☆', style: 'white-outline', font: 'round', color: '#24c98d' },
        { text: 'プリ交換しよ♡', style: 'ribbon', font: 'cute', color: '#ff5ca8' }
      ]
    },
    {
      id: 'love',
      label: 'ラブ・きゅん',
      items: [
        { text: 'だいすき♡', style: 'double-outline', font: 'pop', color: '#ff3f95' },
        { text: 'ラブラブ♥', style: 'rainbow', font: 'pop', color: '#ff3f95' },
        { text: 'ずっと一緒♡', style: 'white-outline', font: 'cute', color: '#ff5ca8' },
        { text: '初デート記念', style: 'ribbon', font: 'round', color: '#ff6fa8' },
        { text: 'キュン♡', style: 'neon', font: 'cute', color: '#ff5ca8' },
        { text: '超かわいい☆', style: 'double-outline', font: 'pop', color: '#ff4f9a' },
        { text: '天使すぎる♡', style: 'white-outline', font: 'cute', color: '#25b8f5' },
        { text: 'お気に入り♪', style: 'bubble', font: 'hand', color: '#ff6fa8' },
        { text: 'しあわせ♡', style: 'white-outline', font: 'hand', color: '#ff8c2b' },
        { text: '秘密のふたり', style: 'white-outline', font: 'mincho', color: '#8b6bff' }
      ]
    },
    {
      id: 'retro90s',
      label: '90sレトロ',
      items: [
        { text: 'チョベリグ！', style: 'rainbow', font: 'pop', color: '#ff3f95' },
        { text: '超サイコー★', style: 'double-outline', font: 'pop', color: '#ff8c2b' },
        { text: 'プリント倶楽部', style: 'ribbon', font: 'pop', color: '#ff3f95' },
        { text: 'イェイ♪', style: 'white-outline', font: 'cute', color: '#25b8f5' },
        { text: 'ピース！', style: 'bubble', font: 'pop', color: '#ff4757' },
        { text: 'キメ顔☆', style: 'neon', font: 'pop', color: '#ffd22b' },
        { text: '写りよすぎ！', style: 'bubble', font: 'hand', color: '#ff3f95' },
        { text: '平成メモリー', style: 'white-outline', font: 'pixel', color: '#25b8f5' },
        { text: 'プリ帳行き決定★', style: 'ribbon', font: 'round', color: '#8b6bff' },
        { text: 'やっほー♪', style: 'white-outline', font: 'cute', color: '#24c98d' }
      ]
    },
    {
      id: 'events',
      label: '季節・行事',
      items: [
        { text: '夏休みの思い出', style: 'rainbow', font: 'pop', color: '#25b8f5' },
        { text: '文化祭さいこー！', style: 'double-outline', font: 'pop', color: '#ff4757' },
        { text: '修学旅行☆', style: 'ribbon', font: 'pop', color: '#ff8c2b' },
        { text: '海きたよー！', style: 'double-outline', font: 'cute', color: '#25b8f5' },
        { text: '卒業おめでとう', style: 'white-outline', font: 'mincho', color: '#ff5ca8' },
        { text: 'ハッピーバースデー♪', style: 'rainbow', font: 'pop', color: '#ff3f95' },
        { text: 'メリークリスマス☆', style: 'neon', font: 'cute', color: '#ff4757' },
        { text: 'お花見日和🌸', style: 'white-outline', font: 'hand', color: '#ff6fa8' },
        { text: '花火きれいだったね', style: 'neon', font: 'mincho', color: '#ffd22b' },
        { text: 'あけおめ！', style: 'double-outline', font: 'pop', color: '#ff4757' }
      ]
    },
    {
      id: 'emo',
      label: 'エモ・ひとこと',
      items: [
        { text: 'たいせつな日', style: 'white-outline', font: 'mincho', color: '#3b2042' },
        { text: '忘れないよ', style: 'white-outline', font: 'hand', color: '#8b6bff' },
        { text: 'ありがとう♡', style: 'white-outline', font: 'hand', color: '#ff5ca8' },
        { text: 'きょうも最高！', style: 'bubble', font: 'round', color: '#ff8c2b' },
        { text: 'おつかれさま♡', style: 'white-outline', font: 'cute', color: '#24c98d' },
        { text: 'おそろい♪', style: 'ribbon', font: 'cute', color: '#ff6fa8' },
        { text: 'エモい瞬間', style: 'neon', font: 'mincho', color: '#25b8f5' },
        { text: 'またあの場所で', style: 'white-outline', font: 'mincho', color: '#3b2042' },
        { text: 'がんばろー！', style: 'double-outline', font: 'pop', color: '#ff8c2b' },
        { text: '宝物☆', style: 'white-outline', font: 'cute', color: '#ffd22b' }
      ]
    }
  ];

  // =========================================================================
  // Japanese WordArt Renderer & Exact Metric Measurement
  // =========================================================================

  const VERTICAL_ROTATE_CHARS = new Set(['ー', '〜', '～', '－', '-', '—', '…', '(', ')', '（', '）', '「', '」']);

  Purikura.measureTextItem = function (ctx, item) {
    const baseSize = item.fontSize || 58;
    const fontFamily = Purikura.FONTS[item.font] || Purikura.FONTS.pop;
    ctx.save();
    ctx.font = `900 ${baseSize}px ${fontFamily}`;

    const chars = Array.from(item.text || '');
    let w, h;
    if (item.direction === 'vertical') {
      const lineStep = baseSize * 1.06;
      w = baseSize * 1.35;
      h = Math.max(baseSize, chars.length * lineStep);
    } else {
      const m = ctx.measureText(item.text || 'あ');
      w = Math.max(baseSize, m.width);
      h = baseSize * 1.25;
    }

    // Extra padding for ribbon / bubble backgrounds
    if (item.style === 'ribbon') {
      w += item.direction === 'vertical' ? 36 : 86;
      h += item.direction === 'vertical' ? 68 : 34;
    } else if (item.style === 'bubble') {
      w += 54;
      h += 44;
    } else {
      w += 26;
      h += 24;
    }
    ctx.restore();
    return { w, h, baseSize, fontFamily };
  };

  function drawVerticalTextPass(ctx, chars, baseSize, mode) {
    const step = baseSize * 1.06;
    const totalH = (chars.length - 1) * step;
    const startY = -totalH / 2;
    chars.forEach((ch, idx) => {
      const cy = startY + idx * step;
      ctx.save();
      ctx.translate(0, cy);
      if (VERTICAL_ROTATE_CHARS.has(ch)) {
        ctx.rotate(Math.PI / 2);
      }
      if (mode === 'stroke') ctx.strokeText(ch, 0, 0);
      else ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
  }

  Purikura.drawTextItem = function (ctx, item) {
    const { w, h, baseSize, fontFamily } = Purikura.measureTextItem(ctx, item);
    const chars = Array.from(item.text || '');
    const isVert = item.direction === 'vertical';

    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rotation || 0) * (Math.PI / 180));
    ctx.scale(item.scale || 1, item.scale || 1);

    // Optional decorative backing (ribbon or comic speech bubble)
    if (item.style === 'ribbon') {
      const rw = w - 12;
      const rh = h - 12;
      ctx.save();
      ctx.shadowColor = 'rgba(130, 30, 80, 0.28)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = item.color || '#ff4796';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      if (!isVert) {
        ctx.beginPath();
        ctx.moveTo(-rw / 2, -rh / 2);
        ctx.lineTo(rw / 2, -rh / 2);
        ctx.lineTo(rw / 2 - 18, 0);
        ctx.lineTo(rw / 2, rh / 2);
        ctx.lineTo(-rw / 2, rh / 2);
        ctx.lineTo(-rw / 2 + 18, 0);
        ctx.closePath();
      } else {
        ctx.beginPath();
        ctx.moveTo(-rw / 2, -rh / 2);
        ctx.lineTo(rw / 2, -rh / 2);
        ctx.lineTo(rw / 2, rh / 2);
        ctx.lineTo(0, rh / 2 - 18);
        ctx.lineTo(-rw / 2, rh / 2);
        ctx.closePath();
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      ctx.restore();
    } else if (item.style === 'bubble') {
      const bw = w - 8;
      const bh = h - 16;
      const r = Math.min(28, bh / 2);
      ctx.save();
      ctx.shadowColor = 'rgba(90, 35, 75, 0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = item.color || '#ff4796';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2 - 4, bw, bh, r);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.stroke();
      // Little speech bubble tail
      ctx.beginPath();
      ctx.moveTo(-14, bh / 2 - 7);
      ctx.lineTo(-26, bh / 2 + 14);
      ctx.lineTo(8, bh / 2 - 7);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-14, bh / 2 - 4);
      ctx.lineTo(-26, bh / 2 + 14);
      ctx.lineTo(8, bh / 2 - 4);
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = `900 ${baseSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawPass = (mode) => {
      if (isVert) drawVerticalTextPass(ctx, chars, baseSize, mode);
      else if (mode === 'stroke') ctx.strokeText(item.text, 0, 0);
      else ctx.fillText(item.text, 0, 0);
    };

    const mainCol = item.color || '#ff3f95';

    if (item.style === 'double-outline') {
      // 3D drop shadow + colored outer outline + white inner outline + vivid fill
      ctx.save();
      ctx.shadowColor = 'rgba(70, 20, 60, 0.34)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 5;
      ctx.strokeStyle = mainCol;
      ctx.lineWidth = 22;
      drawPass('stroke');
      ctx.restore();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 13;
      drawPass('stroke');

      ctx.fillStyle = mainCol;
      drawPass('fill');
    } else if (item.style === 'rainbow') {
      const grad = isVert
        ? ctx.createLinearGradient(0, -h / 2, 0, h / 2)
        : ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      grad.addColorStop(0.0, '#ff4d94');
      grad.addColorStop(0.24, '#ff9c38');
      grad.addColorStop(0.48, '#ffe238');
      grad.addColorStop(0.72, '#35e09e');
      grad.addColorStop(0.88, '#3ec7ff');
      grad.addColorStop(1.0, '#a875ff');

      ctx.save();
      ctx.shadowColor = 'rgba(130, 35, 110, 0.32)';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 16;
      drawPass('stroke');
      ctx.restore();

      ctx.strokeStyle = '#4f2459';
      ctx.lineWidth = 5;
      drawPass('stroke');

      ctx.fillStyle = grad;
      drawPass('fill');
    } else if (item.style === 'neon') {
      ctx.save();
      ctx.shadowColor = mainCol;
      ctx.shadowBlur = 26;
      ctx.strokeStyle = mainCol;
      ctx.lineWidth = 12;
      drawPass('stroke');
      ctx.shadowBlur = 12;
      ctx.strokeStyle = mainCol;
      ctx.lineWidth = 6;
      drawPass('stroke');
      ctx.fillStyle = '#ffffff';
      drawPass('fill');
      ctx.restore();
    } else if (item.style === 'ribbon') {
      ctx.strokeStyle = 'rgba(90, 15, 55, 0.35)';
      ctx.lineWidth = 7;
      drawPass('stroke');
      ctx.fillStyle = '#ffffff';
      drawPass('fill');
    } else if (item.style === 'bubble') {
      ctx.fillStyle = mainCol;
      if (!isVert) ctx.translate(0, -3);
      drawPass('fill');
    } else {
      // Classic crisp white-bordered purikura pop text
      ctx.save();
      ctx.shadowColor = 'rgba(90, 28, 74, 0.28)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 14;
      drawPass('stroke');
      ctx.restore();

      ctx.fillStyle = mainCol;
      drawPass('fill');
    }

    ctx.restore();
  };

  // =========================================================================
  // 16 Crisp Vector 90s Deco Stamps
  // =========================================================================

  function traceStampHeart(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.44);
    ctx.bezierCurveTo(-s * 0.56, s * 0.1, -s * 0.58, -s * 0.38, -s * 0.24, -s * 0.46);
    ctx.bezierCurveTo(-s * 0.06, -s * 0.5, 0, -s * 0.35, 0, -s * 0.24);
    ctx.bezierCurveTo(0, -s * 0.35, s * 0.06, -s * 0.5, s * 0.24, -s * 0.46);
    ctx.bezierCurveTo(s * 0.58, -s * 0.38, s * 0.56, s * 0.1, 0, s * 0.44);
    ctx.closePath();
  }

  Purikura.DECO_STAMPS = [
    {
      id: 'heart',
      label: 'ぷっくりハート',
      draw(ctx, s, col) {
        traceStampHeart(ctx, s);
        ctx.fillStyle = col;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.11;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.18, -s * 0.16, s * 0.09, s * 0.055, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'twin-heart',
      label: 'ダブルハート',
      draw(ctx, s, col) {
        ctx.save();
        ctx.translate(-s * 0.16, s * 0.08);
        ctx.rotate(-0.25);
        traceStampHeart(ctx, s * 0.72);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.09;
        ctx.fillStyle = col;
        ctx.stroke();
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.translate(s * 0.22, -s * 0.12);
        ctx.rotate(0.28);
        traceStampHeart(ctx, s * 0.54);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.08;
        ctx.fillStyle = '#ffe066';
        ctx.stroke();
        ctx.fill();
        ctx.restore();
      }
    },
    {
      id: 'sparkle',
      label: 'キラキラ星',
      draw(ctx, s, col) {
        const draw4 = (ox, oy, r, fill) => {
          ctx.save();
          ctx.translate(ox, oy);
          ctx.beginPath();
          const k = r * 0.23;
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(k * 0.6, -k * 0.6, r, 0);
          ctx.quadraticCurveTo(k * 0.6, k * 0.6, 0, r);
          ctx.quadraticCurveTo(-k * 0.6, k * 0.6, -r, 0);
          ctx.quadraticCurveTo(-k * 0.6, -k * 0.6, 0, -r);
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = r * 0.2;
          ctx.stroke();
          ctx.fillStyle = fill;
          ctx.fill();
          ctx.restore();
        };
        draw4(-s * 0.06, 0, s * 0.44, col);
        draw4(s * 0.32, -s * 0.28, s * 0.19, '#fff275');
        draw4(s * 0.26, s * 0.30, s * 0.14, '#ffffff');
      }
    },
    {
      id: 'star',
      label: 'ポップスター',
      draw(ctx, s, col) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? s * 0.48 : s * 0.22;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.11;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fill();
      }
    },
    {
      id: 'ribbon',
      label: 'リボン',
      draw(ctx, s, col) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.09;
        ctx.lineJoin = 'round';
        ctx.fillStyle = col;
        // Left loop
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-s * 0.52, -s * 0.44, -s * 0.62, s * 0.3, 0, s * 0.1);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        // Right loop
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(s * 0.52, -s * 0.44, s * 0.62, s * 0.3, 0, s * 0.1);
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        // Knot
        ctx.beginPath();
        ctx.arc(0, s * 0.04, s * 0.14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fill();
      }
    },
    {
      id: 'crown',
      label: 'おうかん',
      draw(ctx, s, col) {
        ctx.beginPath();
        ctx.moveTo(-s * 0.42, s * 0.28);
        ctx.lineTo(-s * 0.48, -s * 0.18);
        ctx.lineTo(-s * 0.18, s * 0.02);
        ctx.lineTo(0, -s * 0.34);
        ctx.lineTo(s * 0.18, s * 0.02);
        ctx.lineTo(s * 0.48, -s * 0.18);
        ctx.lineTo(s * 0.42, s * 0.28);
        ctx.closePath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.1;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fill();
        // Gems
        ctx.fillStyle = '#ffffff';
        [-0.24, 0, 0.24].forEach((gx) => {
          ctx.beginPath();
          ctx.arc(gx * s, s * 0.14, s * 0.055, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
    {
      id: 'sakura',
      label: 'さくら',
      draw(ctx, s, col) {
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-s * 0.2, -s * 0.16, -s * 0.18, -s * 0.46, -s * 0.04, -s * 0.48);
          ctx.lineTo(0, -s * 0.38);
          ctx.lineTo(s * 0.04, -s * 0.48);
          ctx.bezierCurveTo(s * 0.18, -s * 0.46, s * 0.2, -s * 0.16, 0, 0);
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s * 0.07;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffe56e';
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.09, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'flower',
      label: 'お花のマーク',
      draw(ctx, s, col) {
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 6);
          ctx.beginPath();
          ctx.arc(0, -s * 0.26, s * 0.19, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s * 0.07;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffe03d';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.05;
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    },
    {
      id: 'cherry',
      label: 'さくらんぼ',
      draw(ctx, s, col) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, s * 0.12);
        ctx.quadraticCurveTo(-s * 0.1, -s * 0.28, s * 0.06, -s * 0.42);
        ctx.quadraticCurveTo(s * 0.16, -s * 0.18, s * 0.24, s * 0.16);
        ctx.stroke();
        ctx.strokeStyle = '#3dc468';
        ctx.lineWidth = s * 0.05;
        ctx.stroke();

        // Cherries
        [[-0.22, 0.2], [0.22, 0.24]].forEach(([cx, cy]) => {
          ctx.beginPath();
          ctx.arc(cx * s, cy * s, s * 0.2, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s * 0.08;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.arc((cx - 0.06) * s, (cy - 0.06) * s, s * 0.05, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    },
    {
      id: 'wings',
      label: '天使のはね',
      draw(ctx, s, col) {
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = col;
          ctx.lineWidth = s * 0.055;
          [[-0.24, -0.1, -0.4, 0.28, 0.11], [-0.26, 0.06, -0.1, 0.24, 0.095], [-0.2, 0.2, 0.2, 0.18, 0.08]].forEach(
            ([ox, oy, ang, rx, ry]) => {
              ctx.save();
              ctx.translate(ox * s, oy * s);
              ctx.rotate(ang);
              ctx.beginPath();
              ctx.ellipse(0, 0, rx * s, ry * s, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          );
          ctx.restore();
        });
      }
    },
    {
      id: 'note',
      label: 'おんぷ♪',
      draw(ctx, s, col) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.12;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const trace = () => {
          ctx.beginPath();
          ctx.moveTo(-s * 0.16, s * 0.22);
          ctx.lineTo(-s * 0.16, -s * 0.3);
          ctx.lineTo(s * 0.24, -s * 0.38);
          ctx.lineTo(s * 0.24, s * 0.12);
        };
        trace();
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = s * 0.07;
        trace();
        ctx.stroke();
        [[-0.24, 0.24], [0.16, 0.14]].forEach(([nx, ny]) => {
          ctx.beginPath();
          ctx.ellipse(nx * s, ny * s, s * 0.15, s * 0.11, -0.35, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s * 0.07;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fill();
        });
      }
    },
    {
      id: 'paw',
      label: 'にくきゅう',
      draw(ctx, s, col) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.08;
        ctx.fillStyle = col;
        // Main pad
        ctx.beginPath();
        ctx.ellipse(0, s * 0.16, s * 0.26, s * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fill();
        // Toes
        [[-0.28, -0.1], [-0.1, -0.26], [0.1, -0.26], [0.28, -0.1]].forEach(([tx, ty]) => {
          ctx.beginPath();
          ctx.ellipse(tx * s, ty * s, s * 0.1, s * 0.13, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fill();
        });
      }
    },
    {
      id: 'smiley',
      label: 'スマイル',
      draw(ctx, s, col) {
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s * 0.1;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.fillStyle = '#3b2042';
        ctx.beginPath();
        ctx.ellipse(-s * 0.14, -s * 0.1, s * 0.045, s * 0.08, 0, 0, Math.PI * 2);
        ctx.ellipse(s * 0.14, -s * 0.1, s * 0.045, s * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b2042';
        ctx.lineWidth = s * 0.055;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, s * 0.02, s * 0.21, 0.25, Math.PI - 0.25);
        ctx.stroke();
      }
    },
    {
      id: 'rainbow-mini',
      label: 'ミニにじ',
      draw(ctx, s) {
        const cols = ['#ff5a9d', '#ffb14a', '#ffe84d', '#54e0a0', '#4dd2ff'];
        cols.forEach((rc, i) => {
          ctx.strokeStyle = rc;
          ctx.lineWidth = s * 0.08;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, s * 0.24, s * (0.44 - i * 0.072), Math.PI, 0);
          ctx.stroke();
        });
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-s * 0.36, s * 0.24, s * 0.14, 0, Math.PI * 2);
        ctx.arc(s * 0.36, s * 0.24, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: 'pixel-heart',
      label: 'ドットハート',
      draw(ctx, s, col) {
        const map = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
        const px = s * 0.1;
        ctx.fillStyle = '#ffffff';
        map.forEach((row, r) => {
          for (let c = 0; c < row.length; c++) {
            if (row[c] === '1') ctx.fillRect((c - 4) * px - 2, (r - 3.5) * px - 2, px + 4, px + 4);
          }
        });
        ctx.fillStyle = col;
        map.forEach((row, r) => {
          for (let c = 0; c < row.length; c++) {
            if (row[c] === '1') ctx.fillRect((c - 4) * px, (r - 3.5) * px, px, px);
          }
        });
      }
    },
    {
      id: 'cat-ears',
      label: 'ねこみみ',
      draw(ctx, s, col) {
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.scale(dir, 1);
          ctx.beginPath();
          ctx.moveTo(s * 0.12, s * 0.14);
          ctx.lineTo(s * 0.44, -s * 0.34);
          ctx.lineTo(s * 0.48, s * 0.22);
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = s * 0.08;
          ctx.lineJoin = 'round';
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.fill();
          // Inner pink ear
          ctx.beginPath();
          ctx.moveTo(s * 0.22, s * 0.1);
          ctx.lineTo(s * 0.4, -s * 0.18);
          ctx.lineTo(s * 0.41, s * 0.16);
          ctx.closePath();
          ctx.fillStyle = '#ffd4e8';
          ctx.fill();
          ctx.restore();
        });
      }
    }
  ];

  Purikura.drawDecoItem = function (ctx, item) {
    const def = Purikura.DECO_STAMPS.find((d) => d.id === item.stampId);
    if (!def) return;
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rotation || 0) * (Math.PI / 180));
    ctx.scale(item.scale || 1, item.scale || 1);
    ctx.shadowColor = 'rgba(110, 40, 88, 0.22)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    def.draw(ctx, item.size || 104, item.color || '#ff4796');
    ctx.restore();
  };

  // =========================================================================
  // Authentic Purikura Rakugaki Pen Stroke Renderer
  // =========================================================================

  function traceSmoothPoints(ctx, pts) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  Purikura.drawPenStroke = function (ctx, stroke) {
    const pts = stroke.points;
    if (!pts || pts.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const size = stroke.size || 12;
    const col = stroke.color || '#ff4796';

    if (pts.length === 1) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, size * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, size * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (stroke.penType === 'neon') {
      traceSmoothPoints(ctx, pts);
      ctx.shadowColor = col;
      ctx.shadowBlur = size * 1.9;
      ctx.strokeStyle = col;
      ctx.lineWidth = size * 1.15;
      ctx.stroke();

      ctx.shadowBlur = size * 0.7;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size * 0.45;
      ctx.stroke();
    } else if (stroke.penType === 'rainbow') {
      // Rainbow outline stroke segmented smoothly
      traceSmoothPoints(ctx, pts);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size + 9;
      ctx.stroke();

      for (let i = 1; i < pts.length; i++) {
        const hue = (i * 11) % 360;
        ctx.strokeStyle = `hsl(${hue}, 95%, 62%)`;
        ctx.lineWidth = size;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
    } else if (stroke.penType === 'sparkle') {
      // Soft glowing trail + scattered 4-point sparkles along stroke
      traceSmoothPoints(ctx, pts);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = size * 0.5;
      ctx.stroke();

      let accDist = 0;
      const step = Math.max(22, size * 2.1);
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        accDist += Math.hypot(dx, dy);
        if (accDist >= step) {
          accDist = 0;
          const r = size * (0.9 + ((i * 7) % 5) * 0.14);
          ctx.save();
          ctx.translate(pts[i].x, pts[i].y);
          ctx.beginPath();
          const k = r * 0.22;
          ctx.moveTo(0, -r);
          ctx.quadraticCurveTo(k * 0.6, -k * 0.6, r, 0);
          ctx.quadraticCurveTo(k * 0.6, k * 0.6, 0, r);
          ctx.quadraticCurveTo(-k * 0.6, k * 0.6, -r, 0);
          ctx.quadraticCurveTo(-k * 0.6, -k * 0.6, 0, -r);
          ctx.closePath();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.fillStyle = i % 2 === 0 ? col : '#fff37a';
          ctx.fill();
          ctx.restore();
        }
      }
    } else if (stroke.penType === 'stitch') {
      traceSmoothPoints(ctx, pts);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size + 6;
      ctx.setLineDash([size * 1.1, size * 1.3]);
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = size * 0.72;
      ctx.setLineDash([size * 1.1, size * 1.3]);
      ctx.stroke();
    } else {
      // Classic Purikura White-Bordered Marker Pen!
      traceSmoothPoints(ctx, pts);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = size + 9;
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = size;
      ctx.stroke();
    }

    ctx.restore();
  };
})(window);
