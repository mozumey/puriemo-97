(function (global) {
  'use strict';

  const Purikura = (global.Purikura = global.Purikura || {});

  function createCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Sample 1: 放課後の夕焼け (After-school Sunset & Powerlines)
  function buildSunsetSample() {
    const w = 840;
    const h = 1000;
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    // Dreamy twilight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0.0, '#4a5fa8');
    sky.addColorStop(0.28, '#9370b5');
    sky.addColorStop(0.55, '#eb869b');
    sky.addColorStop(0.76, '#ffb87d');
    sky.addColorStop(1.0, '#ffe4a8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Setting sun glow
    const sunX = w * 0.52;
    const sunY = h * 0.67;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 340);
    sunGlow.addColorStop(0, 'rgba(255, 252, 230, 0.95)');
    sunGlow.addColorStop(0.25, 'rgba(255, 224, 150, 0.65)');
    sunGlow.addColorStop(0.6, 'rgba(255, 140, 150, 0.25)');
    sunGlow.addColorStop(1, 'rgba(255, 140, 150, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h);

    // Puffy summer clouds illuminated by sunset
    function drawCloud(cx, cy, scale, color) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.arc(48, -14, 44, 0, Math.PI * 2);
      ctx.arc(96, 2, 38, 0, Math.PI * 2);
      ctx.arc(-48, 8, 40, 0, Math.PI * 2);
      ctx.arc(-84, 18, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCloud(190, 290, 1.4, 'rgba(255, 200, 200, 0.42)');
    drawCloud(640, 240, 1.2, 'rgba(255, 215, 210, 0.38)');
    drawCloud(320, 440, 1.55, 'rgba(255, 220, 180, 0.5)');
    drawCloud(610, 490, 1.15, 'rgba(255, 232, 188, 0.52)');

    // Faint stars near top
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    const stars = [[120, 90, 2.2], [240, 140, 1.8], [520, 80, 2.5], [700, 120, 2.0], [390, 110, 1.5], [760, 190, 1.8]];
    stars.forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant mountain ridge
    ctx.fillStyle = '#5d3f67';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.quadraticCurveTo(w * 0.22, h * 0.70, w * 0.45, h * 0.75);
    ctx.quadraticCurveTo(w * 0.72, h * 0.69, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Town / school roof silhouettes
    ctx.fillStyle = '#33203d';
    ctx.fillRect(0, h * 0.81, w, h * 0.2);
    const buildings = [
      [20, 0.74, 110, 0.14],
      [150, 0.77, 85, 0.10],
      [255, 0.75, 160, 0.11],
      [485, 0.76, 125, 0.12],
      [630, 0.73, 190, 0.15]
    ];
    buildings.forEach(([bx, by, bw, bh]) => {
      ctx.fillRect(bx, h * by, bw, h * bh);
    });
    // Lit school windows
    ctx.fillStyle = 'rgba(255, 224, 130, 0.75)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(272 + i * 28, h * 0.775, 16, 18);
      ctx.fillRect(652 + i * 31, h * 0.755, 18, 20);
    }

    // Iconic Japanese utility pole & sagging powerlines
    ctx.strokeStyle = '#251730';
    ctx.fillStyle = '#251730';
    ctx.fillRect(142, 160, 18, 720);
    ctx.fillRect(88, 220, 128, 10);
    ctx.fillRect(98, 275, 108, 9);
    // Transformer box
    ctx.fillRect(156, 330, 34, 48);

    ctx.lineWidth = 3;
    const wireYs = [225, 232, 280, 287];
    wireYs.forEach((wy, idx) => {
      ctx.beginPath();
      ctx.moveTo(0, wy - 20 + idx * 4);
      ctx.quadraticCurveTo(75, wy + 18, 150, wy);
      ctx.quadraticCurveTo(w * 0.56, wy + 78 + idx * 6, w, wy + 22);
      ctx.stroke();
    });

    // Two best friends silhouettes (making peace sign / looking at sunset)
    function drawPerson(px, py, scale, tilt, armWave) {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(scale, scale);
      ctx.rotate(tilt);
      ctx.fillStyle = '#24142d';
      // Head
      ctx.beginPath();
      ctx.arc(0, -110, 44, 0, Math.PI * 2);
      ctx.fill();
      // Bob hair / ponytail
      ctx.beginPath();
      ctx.arc(-28, -98, 28, 0, Math.PI * 2);
      ctx.arc(26, -98, 24, 0, Math.PI * 2);
      ctx.fill();
      // Shoulders & sailor uniform torso
      ctx.beginPath();
      ctx.moveTo(-64, 90);
      ctx.quadraticCurveTo(-56, -45, -24, -60);
      ctx.lineTo(24, -60);
      ctx.quadraticCurveTo(56, -45, 64, 90);
      ctx.closePath();
      ctx.fill();
      // Raised peace-sign arm
      if (armWave) {
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#24142d';
        ctx.beginPath();
        ctx.moveTo(42, -32);
        ctx.quadraticCurveTo(85, -82, 74, -142);
        ctx.stroke();
        // V fingers
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(74, -142);
        ctx.lineTo(62, -172);
        ctx.moveTo(74, -142);
        ctx.lineTo(88, -170);
        ctx.stroke();
      }
      // Rim sunset light highlight
      ctx.strokeStyle = 'rgba(255, 220, 160, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -110, 45, -Math.PI * 0.7, Math.PI * 0.1);
      ctx.stroke();
      ctx.restore();
    }
    drawPerson(365, 865, 1.38, -0.04, false);
    drawPerson(515, 880, 1.32, 0.05, true);

    // Soft lens flare circles
    const flares = [
      [sunX - 110, sunY - 120, 38, 'rgba(255, 236, 175, 0.2)'],
      [sunX + 90, sunY + 80, 56, 'rgba(255, 190, 210, 0.16)'],
      [sunX - 180, sunY - 210, 20, 'rgba(255, 255, 255, 0.24)']
    ];
    flares.forEach(([fx, fy, fr, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    });

    return c;
  }

  // Sample 2: 喫茶クリームソーダ＆夏空 (Retro Cafe Cream Soda)
  function buildCreamSodaSample() {
    const w = 840;
    const h = 1000;
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    // Bright summer sky background
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#44b4f5');
    sky.addColorStop(0.6, '#90dcff');
    sky.addColorStop(1, '#dcf6ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Big white cumulonimbus cloud
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const puffs = [[180, 270, 90], [275, 230, 105], [385, 265, 85], [640, 210, 95], [730, 260, 80], [560, 260, 70]];
    puffs.forEach(([px, py, pr]) => {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Shimmering ocean strip
    const sea = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.72);
    sea.addColorStop(0, '#1e96d4');
    sea.addColorStop(1, '#4cd3e8');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.56, w, h * 0.16);

    // Ocean sparkles
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 73) % w;
      const sy = h * 0.58 + ((i * 29) % 90);
      ctx.fillRect(sx, sy, 18 + (i % 24), 3);
    }

    // Cafe table
    const table = ctx.createLinearGradient(0, h * 0.70, 0, h);
    table.addColorStop(0, '#ffe8d6');
    table.addColorStop(1, '#f3c6a8');
    ctx.fillStyle = table;
    ctx.fillRect(0, h * 0.70, w, h * 0.30);

    // Striped tablecloth accent
    ctx.fillStyle = 'rgba(255, 130, 175, 0.18)';
    for (let x = 0; x < w; x += 64) {
      ctx.fillRect(x, h * 0.70, 28, h * 0.30);
    }

    // Shadow under glass
    ctx.fillStyle = 'rgba(82, 48, 66, 0.2)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.87, 132, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Retro Melon Cream Soda Glass!
    const gx = w * 0.5;
    const gy = h * 0.54;

    // Glass base
    ctx.fillStyle = 'rgba(235, 250, 255, 0.88)';
    ctx.beginPath();
    ctx.ellipse(gx, gy + 315, 92, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(gx - 22, gy + 245, 44, 70);

    // Striped red/white straw
    ctx.save();
    ctx.translate(gx + 55, gy - 140);
    ctx.rotate(0.24);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-10, 0, 20, 380);
    ctx.fillStyle = '#ff4b7d';
    for (let y = 0; y < 380; y += 28) {
      ctx.fillRect(-10, y, 20, 12);
    }
    ctx.restore();

    // Glass body
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(gx - 125, gy - 110);
    ctx.lineTo(gx + 125, gy - 110);
    ctx.lineTo(gx + 92, gy + 245);
    ctx.quadraticCurveTo(gx, gy + 275, gx - 92, gy + 245);
    ctx.closePath();
    ctx.clip();

    // Emerald melon soda gradient
    const soda = ctx.createLinearGradient(0, gy - 90, 0, gy + 260);
    soda.addColorStop(0, '#5ff5b2');
    soda.addColorStop(0.45, '#19cf7c');
    soda.addColorStop(1, '#097e53');
    ctx.fillStyle = soda;
    ctx.fillRect(gx - 140, gy - 70, 280, 350);

    // Ice cubes
    ctx.fillStyle = 'rgba(220, 255, 240, 0.42)';
    const cubes = [[gx - 55, gy + 10, 62, 0.2], [gx + 15, gy + 38, 58, -0.25], [gx - 35, gy + 110, 60, -0.1], [gx + 22, gy + 155, 52, 0.3]];
    cubes.forEach(([cx, cy, s, rot]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    });

    // Soda bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    for (let i = 0; i < 42; i++) {
      const bx = gx - 95 + ((i * 47) % 190);
      const by = gy - 45 + ((i * 61) % 280);
      const br = 2 + (i % 6);
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Creamy foam layer
    ctx.fillStyle = 'rgba(240, 255, 244, 0.85)';
    for (let x = gx - 115; x <= gx + 115; x += 26) {
      ctx.beginPath();
      ctx.arc(x, gy - 72, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Glass rim highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(gx - 125, gy - 110);
    ctx.lineTo(gx - 92, gy + 245);
    ctx.quadraticCurveTo(gx, gy + 275, gx + 92, gy + 245);
    ctx.lineTo(gx + 125, gy - 110);
    ctx.stroke();

    // Specular shine
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.beginPath();
    ctx.moveTo(gx - 96, gy - 90);
    ctx.lineTo(gx - 72, gy - 90);
    ctx.lineTo(gx - 54, gy + 225);
    ctx.lineTo(gx - 74, gy + 225);
    ctx.closePath();
    ctx.fill();

    // Vanilla ice cream scoop!
    const scoopGrad = ctx.createRadialGradient(gx - 24, gy - 155, 10, gx, gy - 125, 92);
    scoopGrad.addColorStop(0, '#fffef7');
    scoopGrad.addColorStop(0.7, '#fff2cf');
    scoopGrad.addColorStop(1, '#f3d8a3');
    ctx.fillStyle = scoopGrad;
    ctx.beginPath();
    ctx.arc(gx, gy - 128, 78, 0, Math.PI * 2);
    ctx.fill();
    // Scoop ruffled bottom
    for (let a = -64; a <= 64; a += 32) {
      ctx.beginPath();
      ctx.arc(gx + a, gy - 84, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Maraschino cherry on top
    ctx.strokeStyle = '#538a3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(gx - 2, gy - 208);
    ctx.quadraticCurveTo(gx + 18, gy - 265, gx + 48, gy - 255);
    ctx.stroke();

    const cherryGrad = ctx.createRadialGradient(gx - 10, gy - 216, 4, gx, gy - 206, 26);
    cherryGrad.addColorStop(0, '#ff90ad');
    cherryGrad.addColorStop(0.45, '#e81c4f');
    cherryGrad.addColorStop(1, '#990c30');
    ctx.fillStyle = cherryGrad;
    ctx.beginPath();
    ctx.arc(gx, gy - 205, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(gx - 9, gy - 213, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  // Sample 3: 夜の観覧車 (Twilight Neon Ferris Wheel)
  function buildFerrisSample() {
    const w = 840;
    const h = 1000;
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#13163b');
    sky.addColorStop(0.45, '#332869');
    sky.addColorStop(0.74, '#7d448a');
    sky.addColorStop(0.86, '#d97a98');
    sky.addColorStop(1, '#191b42');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars & crescent moon
    ctx.fillStyle = '#fff9d6';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 139) % w;
      const sy = (i * 83) % (h * 0.65);
      const sr = 1 + (i % 3) * 0.7;
      ctx.globalAlpha = 0.4 + (i % 5) * 0.12;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Glowing moon
    ctx.save();
    ctx.fillStyle = '#fff5b8';
    ctx.shadowColor = '#ffe484';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(165, 180, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#201e50';
    ctx.beginPath();
    ctx.arc(182, 170, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ferris wheel
    const cx = w * 0.52;
    const cy = h * 0.46;
    const R = 250;

    // Support legs
    ctx.strokeStyle = '#281d4f';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 140, h * 0.84);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 140, h * 0.84);
    ctx.stroke();

    // Neon glow rings
    ctx.save();
    ctx.shadowColor = '#ff72c6';
    ctx.shadowBlur = 28;
    ctx.strokeStyle = '#ff96d5';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowColor = '#5ceeff';
    ctx.strokeStyle = '#8ef5ff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowColor = '#ffe56e';
    ctx.strokeStyle = '#fff199';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes & colorful gondolas
    const gondolaColors = ['#ff66b2', '#64e6ff', '#ffe26a', '#b68cff', '#7dffb3'];
    const spokes = 16;
    for (let i = 0; i < spokes; i++) {
      const ang = (i / spokes) * Math.PI * 2;
      const gx = cx + Math.cos(ang) * R;
      const gy = cy + Math.sin(ang) * R;
      ctx.strokeStyle = 'rgba(255, 225, 250, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      const col = gondolaColors[i % gondolaColors.length];
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.roundRect(gx - 14, gy - 6, 28, 26, 8);
      ctx.fill();
    }

    // Center hub
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#ff80cc';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bay water & shimmering neon reflections
    const water = ctx.createLinearGradient(0, h * 0.82, 0, h);
    water.addColorStop(0, '#221c4c');
    water.addColorStop(1, '#10122e');
    ctx.fillStyle = water;
    ctx.fillRect(0, h * 0.82, w, h * 0.18);

    const refCols = ['rgba(255,114,198,0.45)', 'rgba(100,230,255,0.45)', 'rgba(255,226,106,0.45)'];
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = refCols[i % refCols.length];
      const rx = cx - 220 + ((i * 59) % 440);
      const ry = h * 0.835 + ((i * 19) % 140);
      ctx.fillRect(rx, ry, 28 + (i % 40), 4);
    }

    // Soft dreamy bokeh orbs
    const bokeh = [
      [130, 740, 34, 'rgba(255,150,210,0.22)'],
      [710, 690, 44, 'rgba(110,235,255,0.2)'],
      [210, 620, 22, 'rgba(255,235,140,0.24)'],
      [650, 790, 28, 'rgba(255,140,200,0.22)']
    ];
    bokeh.forEach(([bx, by, br, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });

    return c;
  }

  Purikura.SAMPLES = [
    { id: 'sunset', label: '🌆 放課後の夕焼け', build: buildSunsetSample },
    { id: 'soda', label: '🍈 クリームソーダ', build: buildCreamSodaSample },
    { id: 'ferris', label: '🎡 夜の観覧車', build: buildFerrisSample }
  ];

  const sampleCache = {};
  Purikura.getSampleImage = function (id) {
    if (!sampleCache[id]) {
      const def = Purikura.SAMPLES.find((s) => s.id === id) || Purikura.SAMPLES[0];
      sampleCache[id] = def.build();
    }
    return sampleCache[id];
  };
})(window);
