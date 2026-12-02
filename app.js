(function (global) {
  'use strict';

  const P = global.Purikura;
  const W = P.CANVAS_W;
  const H = P.CANVAS_H;

  // Offscreen single-sticker master canvas (always 900x1140)
  const masterCanvas = document.createElement('canvas');
  masterCanvas.width = W;
  masterCanvas.height = H;
  const masterCtx = masterCanvas.getContext('2d');

  // Application state
  const state = {
    photo: null,
    sampleId: 'sunset',
    isUserPhoto: false,
    photoTransform: { offsetX: 0, offsetY: 0, zoom: 1, rotation: 0 },

    frameId: 'classic-club',
    frameCatId: 'all',
    paletteId: 'original',
    stickerSheen: true,
    showFrameCaption: true,
    frameCaption: '',

    filterPresetId: 'flash95',
    filter: { ...P.FILTER_PRESETS[0] },

    dateStamp: {
      enabled: true,
      format: 'heisei97',
      customText: "'98 07 24",
      position: 'br',
      color: '#ff7b29'
    },

    // Overlay items (type: 'text' | 'deco')
    items: [],
    selectedId: null,

    // Rakugaki freehand strokes
    strokes: [],
    penMode: false,
    penType: 'outline',
    penColor: '#ff4796',
    penSize: 12,

    // Text builder defaults
    textFont: 'pop',
    textStyle: 'white-outline',
    textColor: '#ff3f95',
    textDirection: 'horizontal',
    phraseCatId: 'friends',

    // Deco builder defaults
    decoColor: '#ff4796',

    // Output layout: 1, 4, or 16
    sheetMode: 1,

    // Before/After compare hold
    compareRaw: false,

    // Undo snapshots
    undoStack: []
  };

  let nextId = 1;
  let toastTimer = null;

  // DOM References
  const $ = (id) => document.getElementById(id);
  const mainCanvas = $('main-canvas');
  const mainCtx = mainCanvas.getContext('2d');

  // =========================================================================
  // Helpers & Undo Stack
  // =========================================================================

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
  }

  function cloneSnapshot() {
    return {
      items: JSON.parse(JSON.stringify(state.items)),
      strokes: JSON.parse(JSON.stringify(state.strokes)),
      selectedId: state.selectedId
    };
  }

  function pushUndo() {
    state.undoStack.push(cloneSnapshot());
    if (state.undoStack.length > 35) state.undoStack.shift();
    $('btn-undo').disabled = state.undoStack.length === 0;
  }

  function performUndo() {
    if (!state.undoStack.length) return;
    const snap = state.undoStack.pop();
    state.items = snap.items;
    state.strokes = snap.strokes;
    state.selectedId = snap.selectedId;
    $('btn-undo').disabled = state.undoStack.length === 0;
    syncSelectedBar();
    render();
    showToast('ひとつ前に戻したよ↩');
  }

  function getCurrentFrame() {
    return P.FRAMES.find((f) => f.id === state.frameId) || P.FRAMES[0];
  }

  function getCurrentPalette() {
    return P.FRAME_PALETTES.find((p) => p.id === state.paletteId) || P.FRAME_PALETTES[0];
  }

  function getSelectedItem() {
    return state.items.find((it) => it.id === state.selectedId) || null;
  }

  // =========================================================================
  // Core Rendering Pipeline
  // =========================================================================

  function renderSingleSticker(ctx, includeSelection) {
    const frame = getCurrentFrame();
    const pal = getCurrentPalette();
    const photo = state.photo || P.getSampleImage(state.sampleId);

    ctx.clearRect(0, 0, W, H);

    // Hold-to-compare shows original photo unframed/unfiltered
    if (state.compareRaw) {
      P.drawFilteredPhoto(ctx, photo, { x: 0, y: 0, w: W, h: H }, state.photoTransform, state.filter, true);
      return;
    }

    // 1. Frame decorative background
    frame.drawBg(ctx, W, H, pal);

    // 2. Clipped photo window + 90s filter + quartz LED date stamp
    ctx.save();
    frame.clipPath(ctx, W, H);
    ctx.clip();
    P.drawFilteredPhoto(ctx, photo, frame.photoBox, state.photoTransform, state.filter, false);
    P.drawDateStamp(ctx, frame.dateBox || frame.photoBox, state.dateStamp);
    ctx.restore();

    // 3. Frame foreground motifs, border, and optional banner caption
    const captionText = state.showFrameCaption ? state.frameCaption : '';
    frame.drawOverlay(ctx, W, H, pal, captionText);

    // 4. Rakugaki pen strokes
    for (const stroke of state.strokes) {
      P.drawPenStroke(ctx, stroke);
    }

    // 5. Placed Japanese text stamps & vector deco stamps
    for (const item of state.items) {
      if (item.type === 'text') P.drawTextItem(ctx, item);
      else P.drawDecoItem(ctx, item);
    }

    // 6. Glossy thermal sticker finish
    if (state.stickerSheen) {
      P.drawStickerSheen(ctx, W, H);
    }

    // 7. Interactive selection gizmo (never drawn in export or sheet mode)
    if (includeSelection && !state.penMode && state.selectedId) {
      const sel = getSelectedItem();
      if (sel) drawSelectionGizmo(ctx, sel);
    }
  }

  function getItemBox(ctx, item) {
    if (item.type === 'text') {
      const m = P.measureTextItem(ctx, item);
      return { w: m.w, h: m.h };
    }
    const s = item.size || 104;
    return { w: s * 1.12, h: s * 1.12 };
  }

  function drawSelectionGizmo(ctx, item) {
    const box = getItemBox(ctx, item);
    const s = item.scale || 1;
    const hw = (box.w * s) / 2 + 12;
    const hh = (box.h * s) / 2 + 12;

    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rotation || 0) * (Math.PI / 180));

    // Dashed pink outline
    ctx.strokeStyle = '#ff3f95';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(-hw, -hh, hw * 2, hh * 2);
    ctx.setLineDash([]);

    // Top-right Delete handle (×)
    ctx.fillStyle = '#ff446e';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(hw, -hh, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hw - 6, -hh - 6);
    ctx.lineTo(hw + 6, -hh + 6);
    ctx.moveTo(hw + 6, -hh - 6);
    ctx.lineTo(hw - 6, -hh + 6);
    ctx.stroke();

    // Bottom-right Scale+Rotate handle (⤢)
    ctx.fillStyle = '#25b8f5';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(hw, hh, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⤢', hw, hh + 1);

    ctx.restore();
  }

  function render() {
    if (state.sheetMode === 1 || state.compareRaw) {
      if (mainCanvas.width !== W || mainCanvas.height !== H) {
        mainCanvas.width = W;
        mainCanvas.height = H;
      }
      renderSingleSticker(mainCtx, true);
    } else {
      renderSingleSticker(masterCtx, false);
      const frame = getCurrentFrame();
      const sheet = P.renderStickerSheet(masterCanvas, state.sheetMode, frame.name);
      if (mainCanvas.width !== sheet.width || mainCanvas.height !== sheet.height) {
        mainCanvas.width = sheet.width;
        mainCanvas.height = sheet.height;
      }
      mainCtx.clearRect(0, 0, sheet.width, sheet.height);
      mainCtx.drawImage(sheet, 0, 0);
    }
  }

  // =========================================================================
  // Canvas Coordinate & Hit Testing
  // =========================================================================

  function getCanvasPoint(evt) {
    const rect = mainCanvas.getBoundingClientRect();
    const scaleX = mainCanvas.width / rect.width;
    const scaleY = mainCanvas.height / rect.height;
    return {
      x: (evt.clientX - rect.left) * scaleX,
      y: (evt.clientY - rect.top) * scaleY
    };
  }

  function toItemLocal(item, pt) {
    const dx = pt.x - item.x;
    const dy = pt.y - item.y;
    const rad = -((item.rotation || 0) * Math.PI) / 180;
    return {
      x: dx * Math.cos(rad) - dy * Math.sin(rad),
      y: dx * Math.sin(rad) + dy * Math.cos(rad)
    };
  }

  function hitTestGizmo(pt) {
    const sel = getSelectedItem();
    if (!sel) return null;
    const box = getItemBox(mainCtx, sel);
    const s = sel.scale || 1;
    const hw = (box.w * s) / 2 + 12;
    const hh = (box.h * s) / 2 + 12;
    const local = toItemLocal(sel, pt);

    if (Math.hypot(local.x - hw, local.y + hh) <= 26) return { kind: 'delete', item: sel };
    if (Math.hypot(local.x - hw, local.y - hh) <= 28) return { kind: 'transform', item: sel };
    return null;
  }

  function hitTestItems(pt) {
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      const box = getItemBox(mainCtx, it);
      const s = it.scale || 1;
      const hw = (box.w * s) / 2 + 10;
      const hh = (box.h * s) / 2 + 10;
      const local = toItemLocal(it, pt);
      if (Math.abs(local.x) <= hw && Math.abs(local.y) <= hh) {
        return it;
      }
    }
    return null;
  }

  // =========================================================================
  // Pointer Interaction (Drag Photo, Move/Scale/Rotate Items, Rakugaki Draw)
  // =========================================================================

  let dragAction = null;

  mainCanvas.addEventListener('pointerdown', (e) => {
    if (state.sheetMode !== 1) {
      showToast('写真やスタンプの調整は「1枚」モードにしてね♪');
      return;
    }

    mainCanvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);

    // 1. Rakugaki pen drawing mode
    if (state.penMode) {
      pushUndo();
      const stroke = {
        penType: state.penType,
        color: state.penColor,
        size: state.penSize,
        points: [pt]
      };
      state.strokes.push(stroke);
      dragAction = { kind: 'draw', stroke };
      render();
      return;
    }

    // 2. Check selected item gizmo handles first
    const gizmo = hitTestGizmo(pt);
    if (gizmo) {
      if (gizmo.kind === 'delete') {
        deleteSelectedItem();
        return;
      }
      if (gizmo.kind === 'transform') {
        pushUndo();
        const it = gizmo.item;
        const startDist = Math.max(20, Math.hypot(pt.x - it.x, pt.y - it.y));
        const startAngle = Math.atan2(pt.y - it.y, pt.x - it.x);
        dragAction = {
          kind: 'transform',
          item: it,
          startDist,
          startAngle,
          origScale: it.scale || 1,
          origRot: it.rotation || 0
        };
        mainCanvas.classList.add('is-dragging');
        return;
      }
    }

    // 3. Hit test text/deco overlay items
    const hit = hitTestItems(pt);
    if (hit) {
      pushUndo();
      state.selectedId = hit.id;
      // Bring to front on pick? Keep layer order unless clicked explicitly; just select & drag
      dragAction = {
        kind: 'move-item',
        item: hit,
        startX: pt.x,
        startY: pt.y,
        origX: hit.x,
        origY: hit.y
      };
      syncSelectedBar();
      syncTextControlsFromSelection();
      mainCanvas.classList.add('is-dragging');
      render();
      return;
    }

    // 4. Otherwise deselect and pan the underlying photo!
    if (state.selectedId) {
      state.selectedId = null;
      syncSelectedBar();
    }
    dragAction = {
      kind: 'pan-photo',
      startX: pt.x,
      startY: pt.y,
      origOffX: state.photoTransform.offsetX,
      origOffY: state.photoTransform.offsetY
    };
    mainCanvas.classList.add('is-dragging');
    render();
  });

  mainCanvas.addEventListener('pointermove', (e) => {
    if (!dragAction) return;
    const pt = getCanvasPoint(e);

    if (dragAction.kind === 'draw') {
      const pts = dragAction.stroke.points;
      const last = pts[pts.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
        pts.push(pt);
        render();
      }
    } else if (dragAction.kind === 'move-item') {
      dragAction.item.x = Math.max(30, Math.min(W - 30, dragAction.origX + (pt.x - dragAction.startX)));
      dragAction.item.y = Math.max(30, Math.min(H - 30, dragAction.origY + (pt.y - dragAction.startY)));
      render();
    } else if (dragAction.kind === 'transform') {
      const it = dragAction.item;
      const curDist = Math.max(20, Math.hypot(pt.x - it.x, pt.y - it.y));
      const curAngle = Math.atan2(pt.y - it.y, pt.x - it.x);
      it.scale = Math.max(0.35, Math.min(2.6, dragAction.origScale * (curDist / dragAction.startDist)));
      let deg = dragAction.origRot + ((curAngle - dragAction.startAngle) * 180) / Math.PI;
      // Snap gently near 0 deg
      if (Math.abs(deg) < 3) deg = 0;
      it.rotation = Math.max(-90, Math.min(90, Math.round(deg)));
      syncSelectedBar();
      render();
    } else if (dragAction.kind === 'pan-photo') {
      state.photoTransform.offsetX = dragAction.origOffX + (pt.x - dragAction.startX);
      state.photoTransform.offsetY = dragAction.origOffY + (pt.y - dragAction.startY);
      render();
    }
  });

  function endDrag() {
    if (!dragAction) return;
    dragAction = null;
    mainCanvas.classList.remove('is-dragging');
  }
  mainCanvas.addEventListener('pointerup', endDrag);
  mainCanvas.addEventListener('pointercancel', endDrag);

  // Wheel zoom over photo
  mainCanvas.addEventListener('wheel', (e) => {
    if (state.sheetMode !== 1 || state.penMode) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.06 : -0.06;
    state.photoTransform.zoom = Math.max(0.5, Math.min(2.8, +(state.photoTransform.zoom + delta).toFixed(2)));
    $('photo-zoom').value = state.photoTransform.zoom;
    render();
  }, { passive: false });

  // Double-click text item to edit text quickly
  mainCanvas.addEventListener('dblclick', (e) => {
    if (state.sheetMode !== 1 || state.penMode) return;
    const pt = getCanvasPoint(e);
    const hit = hitTestItems(pt);
    if (hit && hit.type === 'text') {
      const updated = window.prompt('日本語テキストを編集してね♪', hit.text);
      if (updated !== null && updated.trim()) {
        pushUndo();
        hit.text = updated.trim().slice(0, 24);
        render();
      }
    }
  });

  // =========================================================================
  // Item Creation & Manipulation
  // =========================================================================

  function ensureSingleModeForEdit() {
    if (state.sheetMode !== 1) {
      setSheetMode(1);
    }
  }

  function addTextStamp(cfg) {
    ensureSingleModeForEdit();
    setPenMode(false);
    pushUndo();
    const jitterX = Math.round((Math.random() - 0.5) * 160);
    const jitterY = Math.round((Math.random() - 0.5) * 180);
    const item = {
      id: 'it-' + nextId++,
      type: 'text',
      text: cfg.text,
      font: cfg.font || state.textFont,
      style: cfg.style || state.textStyle,
      color: cfg.color || state.textColor,
      direction: cfg.direction || state.textDirection,
      fontSize: cfg.fontSize || 58,
      x: cfg.x != null ? cfg.x : W / 2 + jitterX,
      y: cfg.y != null ? cfg.y : 310 + jitterY,
      scale: cfg.scale || 1,
      rotation: cfg.rotation != null ? cfg.rotation : Math.round((Math.random() - 0.5) * 14)
    };
    state.items.push(item);
    state.selectedId = item.id;
    syncSelectedBar();
    syncTextControlsFromSelection();
    render();
    showToast(`「${item.text}」を置いたよ♪ ドラッグで動かせるよ`);
  }

  function addDecoStamp(stampId, opts) {
    ensureSingleModeForEdit();
    setPenMode(false);
    pushUndo();
    const o = opts || {};
    const item = {
      id: 'it-' + nextId++,
      type: 'deco',
      stampId,
      color: o.color || state.decoColor,
      size: o.size || 104,
      x: o.x != null ? o.x : W / 2 + Math.round((Math.random() - 0.5) * 340),
      y: o.y != null ? o.y : H / 2 + Math.round((Math.random() - 0.5) * 380),
      scale: o.scale || 1,
      rotation: o.rotation != null ? o.rotation : Math.round((Math.random() - 0.5) * 26)
    };
    state.items.push(item);
    state.selectedId = item.id;
    syncSelectedBar();
    render();
  }

  function deleteSelectedItem() {
    if (!state.selectedId) return;
    pushUndo();
    state.items = state.items.filter((it) => it.id !== state.selectedId);
    state.selectedId = null;
    syncSelectedBar();
    render();
  }

  function scatterDeco(kind) {
    ensureSingleModeForEdit();
    setPenMode(false);
    pushUndo();
    const spots = [
      [165, 215, 0.78, -14],
      [735, 235, 0.85, 16],
      [155, 790, 0.72, -18],
      [740, 770, 0.82, 12],
      [250, 175, 0.56, 8],
      [655, 845, 0.62, -10]
    ];
    const map = {
      sparkle: { ids: ['sparkle', 'star', 'sparkle'], cols: ['#ffd93d', '#ff85be', '#43d5ff'] },
      heart: { ids: ['heart', 'twin-heart', 'heart'], cols: ['#ff4796', '#ff85be', '#ffd93d'] },
      sakura: { ids: ['sakura', 'sakura', 'sparkle'], cols: ['#ff9ec7', '#ffc4de', '#fff275'] }
    };
    const preset = map[kind] || map.sparkle;
    spots.forEach(([x, y, sc, rot], idx) => {
      state.items.push({
        id: 'it-' + nextId++,
        type: 'deco',
        stampId: preset.ids[idx % preset.ids.length],
        color: preset.cols[idx % preset.cols.length],
        size: 96,
        x: x + Math.round((Math.random() - 0.5) * 30),
        y: y + Math.round((Math.random() - 0.5) * 30),
        scale: sc,
        rotation: rot
      });
    });
    render();
    showToast('キラキラ散らしたよ✨');
  }

  // =========================================================================
  // Photo Upload (File Picker, Drag & Drop, Paste)
  // =========================================================================

  function loadImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('画像ファイル（JPEG / PNG / WebP）をえらんでね！');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.photo = img;
        state.isUserPhoto = true;
        state.photoTransform = { offsetX: 0, offsetY: 0, zoom: 1, rotation: 0 };
        $('photo-zoom').value = 1;
        render();
        showToast('写真をセットしたよ！枠や日本語スタンプでエモくしてね✨');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  $('photo-input').addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      loadImageFile(e.target.files[0]);
      e.target.value = '';
    }
  });

  // Drag & drop onto booth bezel
  const dropZone = $('drop-zone');
  ['dragenter', 'dragover'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.remove('is-dragover');
    });
  });
  dropZone.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) loadImageFile(file);
  });

  // Clipboard paste image support (Cmd+V)
  window.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        loadImageFile(item.getAsFile());
        break;
      }
    }
  });

  // =========================================================================
  // UI Builders & Event Wiring
  // =========================================================================

  const frameThumbCache = new Map();

  function buildFrameCategories() {
    const wrap = $('frame-cats');
    if (!wrap || !P.FRAME_CATEGORIES) return;
    wrap.innerHTML = '';
    P.FRAME_CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-btn' + (cat.id === state.frameCatId ? ' is-active' : '');
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        state.frameCatId = cat.id;
        buildFrameCategories();
        renderFrameGrid();
      });
      wrap.appendChild(btn);
    });
  }

  function renderFrameGrid() {
    const grid = $('frame-grid');
    grid.innerHTML = '';
    const filtered = state.frameCatId === 'all'
      ? P.FRAMES
      : P.FRAMES.filter((f) => f.category === state.frameCatId);

    $('frame-count-pill').textContent = `${filtered.length}種類`;

    filtered.forEach((frame) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'frame-card' + (frame.id === state.frameId ? ' is-active' : '');
      btn.dataset.frameId = frame.id;

      const tc = frameThumbCache.get(frame.id);
      if (tc) btn.appendChild(tc);

      const label = document.createElement('span');
      label.className = 'frame-card-name';
      label.textContent = frame.name;

      btn.appendChild(label);
      btn.addEventListener('click', () => selectFrame(frame.id));
      grid.appendChild(btn);
    });
  }

  function buildFrameThumbnails() {
    const thumbPhoto = P.getSampleImage('sunset');

    P.FRAMES.forEach((frame) => {
      const tc = document.createElement('canvas');
      tc.width = 225;
      tc.height = 285;
      tc.className = 'frame-thumb';
      const tctx = tc.getContext('2d');
      tctx.scale(0.25, 0.25);

      frame.drawBg(tctx, W, H, null);
      tctx.save();
      frame.clipPath(tctx, W, H);
      tctx.clip();
      P.drawFilteredPhoto(tctx, thumbPhoto, frame.photoBox, { offsetX: 0, offsetY: 0, zoom: 1, rotation: 0 }, P.FILTER_PRESETS[0], false);
      tctx.restore();
      frame.drawOverlay(tctx, W, H, null, frame.defaultCaption);

      frameThumbCache.set(frame.id, tc);
    });

    buildFrameCategories();
    renderFrameGrid();
  }

  function selectFrame(frameId) {
    state.frameId = frameId;
    const frame = getCurrentFrame();
    state.frameCaption = frame.defaultCaption;
    $('frame-caption-input').value = frame.defaultCaption;
    $('current-frame-label').textContent = frame.name;
    document.querySelectorAll('.frame-card').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.frameId === frameId);
    });
    render();
  }

  function buildSwatches(containerId, colors, activeVal, onSelect) {
    const wrap = $(containerId);
    wrap.innerHTML = '';
    colors.forEach((c) => {
      const id = typeof c === 'string' ? c : c.id;
      const bg = typeof c === 'string' ? c : c.swatch;
      const title = typeof c === 'string' ? c : c.name;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch' + (id === activeVal ? ' is-active' : '');
      btn.style.background = bg;
      btn.title = title;
      btn.dataset.val = id;
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('is-active', s === btn));
        onSelect(id);
      });
      wrap.appendChild(btn);
    });
  }

  function buildFilterPresets() {
    const grid = $('filter-preset-grid');
    grid.innerHTML = '';
    P.FILTER_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-card' + (preset.id === state.filterPresetId ? ' is-active' : '');
      btn.dataset.presetId = preset.id;
      btn.innerHTML = `<strong>${preset.name}</strong><span>${preset.desc}</span>`;
      btn.addEventListener('click', () => applyFilterPreset(preset.id));
      grid.appendChild(btn);
    });
  }

  function applyFilterPreset(presetId) {
    const preset = P.FILTER_PRESETS.find((f) => f.id === presetId) || P.FILTER_PRESETS[0];
    state.filterPresetId = preset.id;
    state.filter = { ...preset };
    syncFilterSliders();
    document.querySelectorAll('.filter-card').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.presetId === preset.id);
    });
    render();
  }

  function syncFilterSliders() {
    const pairs = [
      ['flt-flash', 'flash'],
      ['flt-soft', 'soft'],
      ['flt-fade', 'fade'],
      ['flt-grain', 'grain'],
      ['flt-tint', 'tint']
    ];
    pairs.forEach(([id, key]) => {
      $(id).value = state.filter[key];
      $(id + '-val').textContent = state.filter[key];
    });
  }

  function buildPhraseLibrary() {
    const catsWrap = $('phrase-cats');
    catsWrap.innerHTML = '';
    P.PHRASE_CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-btn' + (cat.id === state.phraseCatId ? ' is-active' : '');
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        state.phraseCatId = cat.id;
        buildPhraseLibrary();
      });
      catsWrap.appendChild(btn);
    });

    const grid = $('phrase-grid');
    grid.innerHTML = '';
    const activeCat = P.PHRASE_CATEGORIES.find((c) => c.id === state.phraseCatId) || P.PHRASE_CATEGORIES[0];
    activeCat.items.forEach((p) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'phrase-chip';
      chip.textContent = p.text;
      chip.style.color = p.color === '#ffffff' ? '#ff3f95' : p.color;
      chip.addEventListener('click', () => {
        addTextStamp({
          text: p.text,
          font: p.font,
          style: p.style,
          color: p.color,
          direction: state.textDirection
        });
      });
      grid.appendChild(chip);
    });
  }

  function buildDecoGrid() {
    const grid = $('deco-grid');
    grid.innerHTML = '';
    P.DECO_STAMPS.forEach((stamp) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'deco-btn';
      const iconCanvas = document.createElement('canvas');
      iconCanvas.width = 80;
      iconCanvas.height = 80;
      const ictx = iconCanvas.getContext('2d');
      ictx.translate(40, 40);
      stamp.draw(ictx, 58, state.decoColor === '#ffffff' ? '#ff5ca8' : state.decoColor);
      const span = document.createElement('span');
      span.textContent = stamp.label;
      btn.appendChild(iconCanvas);
      btn.appendChild(span);
      btn.addEventListener('click', () => addDecoStamp(stamp.id));
      grid.appendChild(btn);
    });
  }

  function syncSelectedBar() {
    const sel = getSelectedItem();
    const bar = $('selected-bar');
    if (!sel) {
      bar.classList.add('is-hidden');
      return;
    }
    bar.classList.remove('is-hidden');
    $('selected-label').textContent = sel.type === 'text' ? `選択中:「${sel.text}」` : '選択中: デコスタンプ';
    $('sel-scale').value = +(sel.scale || 1).toFixed(2);
    $('sel-rotate').value = Math.round(sel.rotation || 0);
  }

  function syncTextControlsFromSelection() {
    const sel = getSelectedItem();
    if (!sel || sel.type !== 'text') return;
    $('text-font-select').value = sel.font;
    $('text-style-select').value = sel.style;
    document.querySelectorAll('[data-dir]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.dir === sel.direction);
    });
    document.querySelectorAll('#text-color-swatches .swatch').forEach((s) => {
      s.classList.toggle('is-active', s.dataset.val === sel.color);
    });
  }

  function setSheetMode(mode) {
    state.sheetMode = mode;
    if (mode !== 1) {
      setPenMode(false);
    }
    document.querySelectorAll('.sheet-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.sheet) === mode);
    });
    const badge = $('stage-mode-badge');
    if (mode === 1) {
      badge.textContent = state.penMode ? '✏️ 落書きペンON（なぞって描いてね）' : 'ドラッグで写真・スタンプを移動';
    } else {
      badge.textContent = `✂ ${mode}分割シールシートプレビュー中`;
    }
    render();
  }

  function setPenMode(on) {
    state.penMode = Boolean(on);
    if (state.penMode && state.sheetMode !== 1) {
      state.sheetMode = 1;
      document.querySelectorAll('.sheet-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.sheet === '1');
      });
    }
    if (state.penMode) {
      state.selectedId = null;
      syncSelectedBar();
    }
    $('opt-pen-mode').checked = state.penMode;
    $('pen-status-pill').textContent = state.penMode ? 'ON（描画中）' : 'OFF';
    mainCanvas.classList.toggle('is-pen-mode', state.penMode);
    const badge = $('stage-mode-badge');
    badge.classList.toggle('is-pen', state.penMode);
    badge.textContent = state.penMode
      ? '✏️ 落書きペンON（なぞって描いてね）'
      : state.sheetMode === 1
        ? 'ドラッグで写真・スタンプを移動'
        : `✂ ${state.sheetMode}分割シールシートプレビュー中`;
    render();
  }

  // =========================================================================
  // "おまかせエモ" Curated Randomizer
  // =========================================================================

  const OMAKASE_COMBOS = [
    { frameId: 'classic-club', filterId: 'flash95', text: 'ずっと友達♡', style: 'double-outline', font: 'pop', color: '#ff3f95', deco: 'sparkle' },
    { frameId: 'gingham-ichigo', filterId: 'gal99', text: '放課後メモリー', style: 'white-outline', font: 'cute', color: '#ff4f8b', deco: 'heart' },
    { frameId: 'rainbow-dream', filterId: 'flash95', text: 'チョベリグ！', style: 'rainbow', font: 'pop', color: '#ff4796', deco: 'star' },
    { frameId: 'heart-cutout', filterId: 'gal99', text: 'だいすき♡', style: 'double-outline', font: 'pop', color: '#ff3f95', deco: 'twin-heart' },
    { frameId: 'hibiscus-summer', filterId: 'sunset97', text: '夏休みの思い出', style: 'rainbow', font: 'pop', color: '#25b8f5', deco: 'sparkle' },
    { frameId: 'sakura-kacho', filterId: 'sunset97', text: 'たいせつな日', style: 'white-outline', font: 'mincho', color: '#ff5ca8', deco: 'sakura' },
    { frameId: 'arcade-pixel', filterId: 'cyber00', text: '平成メモリー', style: 'neon', font: 'pixel', color: '#52e3ff', deco: 'pixel-heart' },
    { frameId: 'puricho-note', filterId: 'utsurun98', text: 'また遊ぼーね♪', style: 'bubble', font: 'hand', color: '#ff5ca8', deco: 'ribbon' },
    { frameId: 'neon-starry', filterId: 'cyber00', text: 'エモい瞬間', style: 'neon', font: 'cute', color: '#ff64c8', deco: 'sparkle' },
    { frameId: 'sunflower-sky', filterId: 'utsurun98', text: '青春だーっ！', style: 'double-outline', font: 'pop', color: '#ff8c2b', deco: 'star' },
    { frameId: 'angel-dream', filterId: 'gal99', text: '天使すぎる♡', style: 'white-outline', font: 'cute', color: '#ff6fa8', deco: 'wings' },
    { frameId: 'harajuku-checker', filterId: 'flash95', text: '超サイコー★', style: 'ribbon', font: 'pop', color: '#ff3f95', deco: 'smiley' },
    { frameId: 'leopard-gal', filterId: 'gal99', text: 'チョベリグ！', style: 'double-outline', font: 'pop', color: '#ff3f95', deco: 'twin-heart' },
    { frameId: 'film-35mm', filterId: 'utsurun98', text: '忘れないよ', style: 'white-outline', font: 'mincho', color: '#3b2042', deco: 'sparkle' },
    { frameId: 'win95-desktop', filterId: 'flash95', text: '平成メモリー', style: 'neon', font: 'pixel', color: '#25b8f5', deco: 'pixel-heart' },
    { frameId: 'star-cutout', filterId: 'flash95', text: 'キメ顔☆', style: 'rainbow', font: 'pop', color: '#ff4796', deco: 'star' },
    { frameId: 'tartan-school', filterId: 'sunset97', text: '放課後メモリー', style: 'ribbon', font: 'cute', color: '#ff4757', deco: 'ribbon' },
    { frameId: 'cherry-cream', filterId: 'utsurun98', text: 'お気に入り♪', style: 'bubble', font: 'cute', color: '#ff4757', deco: 'cherry' },
    { frameId: 'bubble-mermaid', filterId: 'gal99', text: 'キュン♡', style: 'white-outline', font: 'cute', color: '#8b6bff', deco: 'sparkle' },
    { frameId: 'wanted-poster', filterId: 'sunset97', text: '超かわいい☆', style: 'double-outline', font: 'pop', color: '#ff4757', deco: 'star' },
    { frameId: 'magazine-cover', filterId: 'gal99', text: '写りよすぎ！', style: 'bubble', font: 'pop', color: '#ff3f95', deco: 'crown' },
    { frameId: 'hanabi-yukata', filterId: 'cyber00', text: '花火きれいだったね', style: 'neon', font: 'mincho', color: '#ffd22b', deco: 'sparkle' },
    { frameId: 'pastel-bear', filterId: 'gal99', text: 'なかよし♡', style: 'white-outline', font: 'cute', color: '#ff6fa8', deco: 'heart' },
    { frameId: 'snow-xmas', filterId: 'cyber00', text: 'たいせつな日', style: 'neon', font: 'mincho', color: '#52e3ff', deco: 'sparkle' }
  ];
  let lastOmakaseIdx = -1;

  function runOmakase() {
    let idx = Math.floor(Math.random() * OMAKASE_COMBOS.length);
    if (idx === lastOmakaseIdx) idx = (idx + 1) % OMAKASE_COMBOS.length;
    lastOmakaseIdx = idx;
    const combo = OMAKASE_COMBOS[idx];

    pushUndo();
    selectFrame(combo.frameId);
    state.paletteId = 'original';
    document.querySelectorAll('#frame-palette-swatches .swatch').forEach((s) => {
      s.classList.toggle('is-active', s.dataset.val === 'original');
    });
    applyFilterPreset(combo.filterId);

    state.items = [
      {
        id: 'it-' + nextId++,
        type: 'text',
        text: combo.text,
        font: combo.font,
        style: combo.style,
        color: combo.color,
        direction: 'horizontal',
        fontSize: 60,
        x: W / 2,
        y: 235,
        scale: 1,
        rotation: -4
      },
      {
        id: 'it-' + nextId++,
        type: 'deco',
        stampId: combo.deco,
        color: combo.color,
        size: 98,
        x: 175,
        y: 250,
        scale: 0.85,
        rotation: -14
      },
      {
        id: 'it-' + nextId++,
        type: 'deco',
        stampId: 'sparkle',
        color: '#ffd93d',
        size: 86,
        x: 730,
        y: 280,
        scale: 0.85,
        rotation: 12
      }
    ];
    state.selectedId = null;
    syncSelectedBar();
    render();
    showToast(`おまかせ「${getCurrentFrame().name} × ${combo.text}」にしたよ✨`);
  }

  // =========================================================================
  // PNG Export (Desktop direct download / iPhone & Mobile Photos library!)
  // =========================================================================

  let pendingExport = null;

  function isMobileDevice() {
    const ua = navigator.userAgent || '';
    const isIOS = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    return isIOS || isAndroid;
  }

  function canvasToPngBundle(canvas, filename) {
    const dataUrl = canvas.toDataURL('image/png');
    const b64 = dataUrl.split(',')[1];
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'image/png' });
    const file = typeof File === 'function' ? new File([blob], filename, { type: 'image/png' }) : null;
    return { dataUrl, blob, file, filename };
  }

  function triggerFileDownload(bundle) {
    const url = URL.createObjectURL(bundle.blob);
    const link = document.createElement('a');
    link.download = bundle.filename;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`保存したよ💾（${state.sheetMode === 1 ? '1枚高画質' : state.sheetMode + '分割シート'}）`);
  }

  function openSaveModal(bundle, canShareFile) {
    $('save-preview-img').src = bundle.dataUrl;
    $('btn-native-share').style.display = canShareFile ? '' : 'none';
    $('save-modal-guide').innerHTML = canShareFile
      ? '下の<strong>「写真に保存する」</strong>→<strong>「画像を保存」</strong>、または<strong>上の画像を長押し →「"写真"に保存」</strong>でiPhoneの写真フォルダに入ります♪'
      : '<strong>上の画像を長押し →「"写真"に保存」</strong>を選ぶと、iPhoneの写真フォルダ（カメラロール）に保存できます♪';
    $('save-modal').classList.remove('is-hidden');
  }

  function closeSaveModal() {
    $('save-modal').classList.add('is-hidden');
  }

  function shareBundleToPhotos(bundle, openModalOnDismiss) {
    if (!bundle || !bundle.file || !navigator.share) {
      openSaveModal(bundle, false);
      return;
    }
    showToast('共有メニューの「画像を保存」で写真フォルダに入るよ📸');
    // IMPORTANT: Pass ONLY { files } (no title/text/url) so iOS Share Sheet always shows "画像を保存" (Save Image)!
    navigator
      .share({ files: [bundle.file] })
      .then(() => {
        closeSaveModal();
        showToast('写真フォルダに保存できたよ📸');
      })
      .catch((err) => {
        if (err && err.name === 'AbortError') {
          if (openModalOnDismiss) openSaveModal(bundle, true);
        } else {
          openSaveModal(bundle, false);
        }
      });
  }

  function exportPNG() {
    renderSingleSticker(masterCtx, false);
    const frame = getCurrentFrame();
    const outCanvas =
      state.sheetMode === 1
        ? masterCanvas
        : P.renderStickerSheet(masterCanvas, state.sheetMode, frame.name);

    const ts = new Date();
    const stamp = `${ts.getFullYear()}${String(ts.getMonth() + 1).padStart(2, '0')}${String(ts.getDate()).padStart(2, '0')}_${String(ts.getHours()).padStart(2, '0')}${String(ts.getMinutes()).padStart(2, '0')}`;
    const filename = `puriemo97_${frame.id}_${state.sheetMode}cut_${stamp}.png`;
    const bundle = canvasToPngBundle(outCanvas, filename);
    pendingExport = bundle;

    if (isMobileDevice()) {
      const canShareFile = Boolean(
        bundle.file &&
          navigator.share &&
          navigator.canShare &&
          navigator.canShare({ files: [bundle.file] })
      );
      if (canShareFile) {
        shareBundleToPhotos(bundle, true);
      } else {
        openSaveModal(bundle, false);
      }
      return;
    }

    triggerFileDownload(bundle);
  }

  // =========================================================================
  // Bind All DOM Controls
  // =========================================================================

  function bindControls() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-pane').forEach((p) => {
          p.classList.toggle('is-active', p.dataset.pane === tab);
        });
        if (tab !== 'pen' && state.penMode) {
          setPenMode(false);
        }
      });
    });

    // Header actions
    $('btn-random').addEventListener('click', runOmakase);
    $('btn-export').addEventListener('click', exportPNG);

    // Save modal actions (iPhone / mobile save to Photos)
    $('btn-save-modal-close').addEventListener('click', closeSaveModal);
    $('save-modal-backdrop').addEventListener('click', closeSaveModal);
    $('btn-native-share').addEventListener('click', () => {
      if (pendingExport) shareBundleToPhotos(pendingExport, false);
    });
    $('btn-file-download').addEventListener('click', () => {
      if (pendingExport) {
        triggerFileDownload(pendingExport);
        closeSaveModal();
      }
    });
    document.querySelectorAll('.sheet-btn').forEach((btn) => {
      btn.addEventListener('click', () => setSheetMode(Number(btn.dataset.sheet)));
    });

    // Photo controls
    $('photo-zoom').addEventListener('input', (e) => {
      state.photoTransform.zoom = parseFloat(e.target.value);
      render();
    });
    $('btn-zoom-in').addEventListener('click', () => {
      state.photoTransform.zoom = Math.min(2.8, +(state.photoTransform.zoom + 0.12).toFixed(2));
      $('photo-zoom').value = state.photoTransform.zoom;
      render();
    });
    $('btn-zoom-out').addEventListener('click', () => {
      state.photoTransform.zoom = Math.max(0.5, +(state.photoTransform.zoom - 0.12).toFixed(2));
      $('photo-zoom').value = state.photoTransform.zoom;
      render();
    });
    $('btn-photo-rot-l').addEventListener('click', () => {
      state.photoTransform.rotation -= 5;
      render();
    });
    $('btn-photo-rot-r').addEventListener('click', () => {
      state.photoTransform.rotation += 5;
      render();
    });
    $('btn-photo-reset').addEventListener('click', () => {
      state.photoTransform = { offsetX: 0, offsetY: 0, zoom: 1, rotation: 0 };
      $('photo-zoom').value = 1;
      render();
    });

    // Utility toolbar
    $('btn-undo').addEventListener('click', performUndo);
    $('btn-clear-deco').addEventListener('click', () => {
      if (!state.items.length && !state.strokes.length) return;
      pushUndo();
      state.items = [];
      state.strokes = [];
      state.selectedId = null;
      syncSelectedBar();
      render();
      showToast('文字・デコ・落書きをクリアしたよ');
    });

    // Hold-to-compare raw photo
    const cmpBtn = $('btn-compare');
    const startCompare = () => {
      state.compareRaw = true;
      render();
    };
    const endCompare = () => {
      if (!state.compareRaw) return;
      state.compareRaw = false;
      render();
    };
    cmpBtn.addEventListener('pointerdown', startCompare);
    cmpBtn.addEventListener('pointerup', endCompare);
    cmpBtn.addEventListener('pointerleave', endCompare);
    cmpBtn.addEventListener('pointercancel', endCompare);

    // Selected item inspector
    $('sel-scale').addEventListener('input', (e) => {
      const sel = getSelectedItem();
      if (!sel) return;
      sel.scale = parseFloat(e.target.value);
      render();
    });
    $('sel-rotate').addEventListener('input', (e) => {
      const sel = getSelectedItem();
      if (!sel) return;
      sel.rotation = parseFloat(e.target.value);
      render();
    });
    $('btn-sel-front').addEventListener('click', () => {
      const idx = state.items.findIndex((it) => it.id === state.selectedId);
      if (idx < 0) return;
      pushUndo();
      const [it] = state.items.splice(idx, 1);
      state.items.push(it);
      render();
    });
    $('btn-sel-dup').addEventListener('click', () => {
      const sel = getSelectedItem();
      if (!sel) return;
      pushUndo();
      const copy = JSON.parse(JSON.stringify(sel));
      copy.id = 'it-' + nextId++;
      copy.x = Math.min(W - 60, copy.x + 34);
      copy.y = Math.min(H - 60, copy.y + 34);
      state.items.push(copy);
      state.selectedId = copy.id;
      syncSelectedBar();
      render();
    });
    $('btn-sel-delete').addEventListener('click', deleteSelectedItem);

    // Frame options
    buildSwatches('frame-palette-swatches', P.FRAME_PALETTES, state.paletteId, (val) => {
      state.paletteId = val;
      render();
    });
    $('opt-sticker-sheen').addEventListener('change', (e) => {
      state.stickerSheen = e.target.checked;
      render();
    });
    $('opt-frame-caption').addEventListener('change', (e) => {
      state.showFrameCaption = e.target.checked;
      $('frame-caption-input-row').classList.toggle('is-hidden', !state.showFrameCaption);
      render();
    });
    $('frame-caption-input').addEventListener('input', (e) => {
      state.frameCaption = e.target.value;
      render();
    });

    // Custom Japanese Text Builder
    const addCustom = () => {
      const val = $('custom-text-input').value.trim();
      if (!val) {
        showToast('入れたい日本語の文字を入力してね♪');
        $('custom-text-input').focus();
        return;
      }
      addTextStamp({
        text: val,
        font: state.textFont,
        style: state.textStyle,
        color: state.textColor,
        direction: state.textDirection
      });
      $('custom-text-input').value = '';
    };
    $('btn-add-custom-text').addEventListener('click', addCustom);
    $('custom-text-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        addCustom();
      }
    });

    $('text-font-select').addEventListener('change', (e) => {
      state.textFont = e.target.value;
      const sel = getSelectedItem();
      if (sel && sel.type === 'text') {
        sel.font = state.textFont;
        render();
      }
    });
    $('text-style-select').addEventListener('change', (e) => {
      state.textStyle = e.target.value;
      const sel = getSelectedItem();
      if (sel && sel.type === 'text') {
        sel.style = state.textStyle;
        render();
      }
    });
    buildSwatches('text-color-swatches', P.TEXT_COLORS, state.textColor, (val) => {
      state.textColor = val;
      const sel = getSelectedItem();
      if (sel && sel.type === 'text') {
        sel.color = val;
        render();
      }
    });
    document.querySelectorAll('[data-dir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.textDirection = btn.dataset.dir;
        document.querySelectorAll('[data-dir]').forEach((b) => b.classList.toggle('is-active', b === btn));
        const sel = getSelectedItem();
        if (sel && sel.type === 'text') {
          sel.direction = state.textDirection;
          render();
        }
      });
    });

    // Filter sliders
    [
      ['flt-flash', 'flash'],
      ['flt-soft', 'soft'],
      ['flt-fade', 'fade'],
      ['flt-grain', 'grain'],
      ['flt-tint', 'tint']
    ].forEach(([id, key]) => {
      $(id).addEventListener('input', (e) => {
        state.filter[key] = parseFloat(e.target.value);
        $(id + '-val').textContent = e.target.value;
        render();
      });
    });

    // Date stamp options
    $('opt-date-enabled').addEventListener('change', (e) => {
      state.dateStamp.enabled = e.target.checked;
      render();
    });
    $('date-format-select').addEventListener('change', (e) => {
      state.dateStamp.format = e.target.value;
      $('custom-date-row').classList.toggle('is-hidden', e.target.value !== 'custom');
      render();
    });
    $('custom-date-input').addEventListener('input', (e) => {
      state.dateStamp.customText = e.target.value;
      render();
    });
    document.querySelectorAll('[data-datepos]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dateStamp.position = btn.dataset.datepos;
        document.querySelectorAll('[data-datepos]').forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });
    buildSwatches('date-color-swatches', P.DATE_COLORS, state.dateStamp.color, (val) => {
      state.dateStamp.color = val;
      render();
    });

    // Deco controls
    buildSwatches('deco-color-swatches', P.DECO_COLORS, state.decoColor, (val) => {
      state.decoColor = val;
      buildDecoGrid();
      const sel = getSelectedItem();
      if (sel && sel.type === 'deco') {
        sel.color = val;
        render();
      }
    });
    document.querySelectorAll('[data-scatter]').forEach((btn) => {
      btn.addEventListener('click', () => scatterDeco(btn.dataset.scatter));
    });

    // Pen controls
    $('opt-pen-mode').addEventListener('change', (e) => setPenMode(e.target.checked));
    document.querySelectorAll('.pen-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.penType = btn.dataset.pentype;
        document.querySelectorAll('.pen-type-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        if (!state.penMode) setPenMode(true);
      });
    });
    buildSwatches('pen-color-swatches', P.DECO_COLORS, state.penColor, (val) => {
      state.penColor = val;
      if (!state.penMode) setPenMode(true);
    });
    $('pen-size').addEventListener('input', (e) => {
      state.penSize = parseFloat(e.target.value);
      $('pen-size-val').textContent = e.target.value;
    });
    $('btn-pen-undo').addEventListener('click', () => {
      if (!state.strokes.length) return;
      pushUndo();
      state.strokes.pop();
      render();
    });
    $('btn-pen-clear').addEventListener('click', () => {
      if (!state.strokes.length) return;
      pushUndo();
      state.strokes = [];
      render();
      showToast('落書きペンを消したよ');
    });

    // Keyboard shortcuts (Delete selected item, Cmd/Ctrl+Z undo)
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.key === 'Backspace' || e.key === 'Delete') && state.selectedId) {
        e.preventDefault();
        deleteSelectedItem();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        performUndo();
      }
    });
  }

  // =========================================================================
  // Initialization
  // =========================================================================

  function init() {
    buildFrameThumbnails();
    buildFilterPresets();
    buildPhraseLibrary();
    buildDecoGrid();
    bindControls();

    // Charming default starter composition so the booth feels alive immediately
    const initialFrame = getCurrentFrame();
    state.frameCaption = initialFrame.defaultCaption;
    $('frame-caption-input').value = initialFrame.defaultCaption;
    $('current-frame-label').textContent = initialFrame.name;
    syncFilterSliders();

    state.items = [
      {
        id: 'it-' + nextId++,
        type: 'text',
        text: '放課後メモリー♡',
        font: 'pop',
        style: 'double-outline',
        color: '#ff3f95',
        direction: 'horizontal',
        fontSize: 58,
        x: 450,
        y: 230,
        scale: 1,
        rotation: -4
      },
      {
        id: 'it-' + nextId++,
        type: 'deco',
        stampId: 'sparkle',
        color: '#ffd93d',
        size: 92,
        x: 720,
        y: 270,
        scale: 0.9,
        rotation: 12
      }
    ];

    render();

    // Re-render thumbnails & main canvas once Japanese Google Fonts finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        buildFrameThumbnails();
        render();
      });
    }

    // Register lightweight PWA Service Worker when hosted over HTTPS / localhost
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
