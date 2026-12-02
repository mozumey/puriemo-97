(function (global) {
  'use strict';

  const Purikura = (global.Purikura = global.Purikura || {});

  Purikura.FILTER_PRESETS = [
    {
      id: 'flash95',
      name: "初代フラッシュ '95",
      desc: 'ストロボ白飛び＋ほのかに青緑＋微粒子',
      flash: 44,
      soft: 36,
      fade: 38,
      grain: 32,
      tint: -10,
      warmth: 8,
      vignette: 0.22
    },
    {
      id: 'sunset97',
      name: "放課後セピア '97",
      desc: '夕焼けみたいなあたたかい色あせ＆エモ',
      flash: 26,
      soft: 42,
      fade: 62,
      grain: 38,
      tint: 14,
      warmth: 36,
      vignette: 0.34
    },
    {
      id: 'utsurun98',
      name: "写ルンです風 '98",
      desc: '緑シャドウ＋フィルムざらつき＋周辺減光',
      flash: 18,
      soft: 24,
      fade: 48,
      grain: 52,
      tint: -24,
      warmth: 12,
      vignette: 0.42
    },
    {
      id: 'gal99',
      name: "平成白肌ハイキー '99",
      desc: '強めハイキー＆桃色ほわっと美白プリ風',
      flash: 68,
      soft: 60,
      fade: 30,
      grain: 20,
      tint: 26,
      warmth: 6,
      vignette: 0.14
    },
    {
      id: 'cyber00',
      name: "ミレニアム夜景 '00",
      desc: 'クールな青みとネオン滲みの夜プリ質感',
      flash: 34,
      soft: 48,
      fade: 28,
      grain: 26,
      tint: -16,
      warmth: -24,
      vignette: 0.28
    },
    {
      id: 'natural',
      name: '原画そのまま',
      desc: '画質フィルターなし（枠と文字だけ適用）',
      flash: 0,
      soft: 0,
      fade: 0,
      grain: 0,
      tint: 0,
      warmth: 0,
      vignette: 0
    }
  ];

  // Pre-generate tileable organic film/thermal grain texture once
  let grainTile = null;
  function getGrainTile() {
    if (grainTile) return grainTile;
    const size = 180;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    // Deterministic PRNG for clean repeatable grain
    let seed = 19970815;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor((rand() + rand()) * 0.5 * 255);
      // Slight RGB chroma speckle like 90s CCD sensor
      d[i] = Math.min(255, v + (rand() > 0.7 ? 18 : -8));
      d[i + 1] = Math.min(255, v + (rand() > 0.7 ? 10 : -6));
      d[i + 2] = Math.min(255, v + (rand() > 0.7 ? 20 : -8));
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    grainTile = c;
    return grainTile;
  }

  // Reusable small offscreen canvas for halation / soft bloom pass
  let bloomCanvas = null;
  function getBloomCanvas(w, h) {
    if (!bloomCanvas) bloomCanvas = document.createElement('canvas');
    const bw = Math.max(64, Math.round(w * 0.22));
    const bh = Math.max(64, Math.round(h * 0.22));
    if (bloomCanvas.width !== bw || bloomCanvas.height !== bh) {
      bloomCanvas.width = bw;
      bloomCanvas.height = bh;
    }
    return bloomCanvas;
  }

  /**
   * Renders the user's photo inside a target bounding rectangle with
   * authentic 1995-1999 purikura optical flash, milky fade, soft bloom, CCD cast, and grain.
   */
  Purikura.drawFilteredPhoto = function (ctx, img, box, photoTransform, flt, bypass) {
    const { x, y, w, h } = box;

    // 1. Compute base cover-fit draw dimensions
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    const scaleCover = Math.max(w / imgW, h / imgH);
    const drawW = imgW * scaleCover * photoTransform.zoom;
    const drawH = imgH * scaleCover * photoTransform.zoom;
    const cx = x + w / 2 + photoTransform.offsetX;
    const cy = y + h / 2 + photoTransform.offsetY;

    // Base fill inside photo window
    ctx.fillStyle = '#f8eef4';
    ctx.fillRect(x, y, w, h);

    // 2. Apply base tonal adjustment using canvas filter if supported
    const flash = bypass ? 0 : (flt.flash || 0) / 100;
    const soft = bypass ? 0 : (flt.soft || 0) / 100;
    const fade = bypass ? 0 : (flt.fade || 0) / 100;
    const grain = bypass ? 0 : (flt.grain || 0) / 100;
    const tint = bypass ? 0 : (flt.tint || 0) / 50; // -1..1
    const warmth = bypass ? 0 : (flt.warmth || 0) / 50; // -1..1
    const vignette = bypass ? 0 : (flt.vignette != null ? flt.vignette : 0.22);

    ctx.save();
    if (!bypass) {
      const brightness = 1 + flash * 0.26 + fade * 0.05;
      const contrast = 1 - fade * 0.18 + flash * 0.06;
      const saturate = 1 - fade * 0.22 + flash * 0.08;
      const sepia = fade * 0.22 + Math.max(0, warmth) * 0.16;
      ctx.filter = `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturate.toFixed(3)}) sepia(${sepia.toFixed(3)})`;
    }
    ctx.translate(cx, cy);
    ctx.rotate((photoTransform.rotation || 0) * (Math.PI / 180));
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    if (bypass) return;

    // 3. Soft focus / dreamy halation bloom pass (authentic 90s booth strobe lens!)
    if (soft > 0.02 || flash > 0.08) {
      const bc = getBloomCanvas(w, h);
      const bctx = bc.getContext('2d');
      bctx.clearRect(0, 0, bc.width, bc.height);
      bctx.save();
      bctx.filter = `blur(${(2.5 + soft * 5.5).toFixed(1)}px) brightness(${(1.08 + flash * 0.25).toFixed(2)})`;
      const rx = bc.width / w;
      const ry = bc.height / h;
      bctx.translate((cx - x) * rx, (cy - y) * ry);
      bctx.rotate((photoTransform.rotation || 0) * (Math.PI / 180));
      bctx.drawImage(img, (-drawW / 2) * rx, (-drawH / 2) * ry, drawW * rx, drawH * ry);
      bctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = Math.min(0.56, soft * 0.36 + flash * 0.22);
      ctx.drawImage(bc, x, y, w, h);
      ctx.restore();
    }

    // 4. Strobe center highlight glow (flash right above the camera lens!)
    if (flash > 0.04) {
      ctx.save();
      const strobe = ctx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.36,
        w * 0.05,
        x + w * 0.5,
        y + h * 0.42,
        w * 0.85
      );
      strobe.addColorStop(0, `rgba(255, 253, 248, ${(flash * 0.28).toFixed(3)})`);
      strobe.addColorStop(0.55, `rgba(255, 244, 248, ${(flash * 0.09).toFixed(3)})`);
      strobe.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = strobe;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // 5. Milky lifted blacks (vintage sublimation sticker paper look)
    if (fade > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighten';
      const liftR = Math.round(30 + Math.max(0, warmth) * 28 + Math.max(0, tint) * 18);
      const liftG = Math.round(28 + Math.max(0, -tint) * 22 + Math.max(0, warmth) * 12);
      const liftB = Math.round(38 + Math.max(0, -warmth) * 32);
      ctx.fillStyle = `rgba(${liftR}, ${liftG}, ${liftB}, ${(fade * 0.42).toFixed(3)})`;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // 6. 90s CCD color cast (green-cyan shadow or rosy-pink highlight)
    if (Math.abs(tint) > 0.03 || Math.abs(warmth) > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      let r = 138;
      let g = 132;
      let b = 135;
      if (tint < 0) {
        g += Math.round(-tint * 68);
        b += Math.round(-tint * 42);
      } else {
        r += Math.round(tint * 72);
        b += Math.round(tint * 34);
      }
      if (warmth > 0) {
        r += Math.round(warmth * 55);
        g += Math.round(warmth * 24);
        b -= Math.round(warmth * 35);
      } else if (warmth < 0) {
        b += Math.round(-warmth * 64);
        g += Math.round(-warmth * 20);
      }
      r = Math.max(0, Math.min(255, r));
      g = Math.max(0, Math.min(255, g));
      b = Math.max(0, Math.min(255, b));
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.28)`;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // 7. Subtle vignette (compact booth wide-angle plastic lens)
    if (vignette > 0.01 || fade > 0.15) {
      ctx.save();
      const vig = ctx.createRadialGradient(
        x + w * 0.5,
        y + h * 0.5,
        Math.min(w, h) * 0.32,
        x + w * 0.5,
        y + h * 0.5,
        Math.max(w, h) * 0.78
      );
      const strength = Math.min(0.5, vignette + fade * 0.12);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, `rgba(38, 18, 42, ${strength.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // 8. Thermal print grain & subtle horizontal micro-scan texture
    if (grain > 0.02) {
      ctx.save();
      const pat = ctx.createPattern(getGrainTile(), 'repeat');
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = grain * 0.36;
      ctx.fillStyle = pat;
      ctx.fillRect(x, y, w, h);

      // Ultra-subtle thermal head horizontal pass lines
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = grain * 0.07;
      ctx.fillStyle = '#ffffff';
      for (let sy = y; sy < y + h; sy += 4) {
        ctx.fillRect(x, sy, w, 1);
      }
      ctx.restore();
    }
  };

  /**
   * Formats and draws the iconic 90s quartz LED date stamp inside the photo window.
   */
  Purikura.getDateStampString = function (dateOpts) {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    switch (dateOpts.format) {
      case 'heisei97':
        return "'97 08 15";
      case 'heisei-kanji':
        return '平成9年8月15日';
      case 'today-90s':
        return `'${yy} ${mm} ${dd}`;
      case 'today-jp':
        return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
      case 'custom':
        return (dateOpts.customText || "'98 07 24").trim();
      default:
        return "'97 08 15";
    }
  };

  Purikura.drawDateStamp = function (ctx, box, dateOpts) {
    if (!dateOpts || !dateOpts.enabled) return;
    const text = Purikura.getDateStampString(dateOpts);
    if (!text) return;

    const padX = box.w * 0.055;
    const padY = box.h * 0.05;
    const isKanji = /[年月日平成令和]/.test(text);
    const fontSize = Math.round(box.w * (isKanji ? 0.044 : 0.052));

    let tx = box.x + box.w - padX;
    let ty = box.y + box.h - padY;
    let align = 'right';
    let baseline = 'bottom';

    if (dateOpts.position === 'bl') {
      tx = box.x + padX;
      ty = box.y + box.h - padY;
      align = 'left';
    } else if (dateOpts.position === 'tr') {
      tx = box.x + box.w - padX;
      ty = box.y + padY + fontSize * 0.15;
      align = 'right';
      baseline = 'top';
    }

    ctx.save();
    ctx.font = isKanji
      ? `700 ${fontSize}px "DotGothic16", "M PLUS Rounded 1c", monospace`
      : `700 ${fontSize}px "DotGothic16", "Courier New", monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;

    const color = dateOpts.color || '#ff7b29';
    // Glowing quartz LED phosphor aura
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    ctx.fillText(text, tx, ty);

    // Core crisp bright LED digits
    ctx.shadowBlur = 4;
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = color === '#ffffff' ? '#ffffff' : '#ffe9c4';
    ctx.fillText(text, tx, ty);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = color;
    ctx.fillText(text, tx, ty);
    ctx.restore();
  };
})(window);
