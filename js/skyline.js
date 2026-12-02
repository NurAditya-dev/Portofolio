/* Manhattan waterfront. All scenery lives behind the portfolio's existing UI. */
(() => {
  'use strict';

  // The reference bridge uses two stone towers, parabolic main cables and vertical
  // suspenders. Draw that geometry once per theme/size, in an oblique perspective.
  function paintBridge(canvas, daylight) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = Math.min(1400, Math.ceil(canvas.clientWidth * (window.devicePixelRatio || 1)));
    if (!width) return;
    const palette = daylight ? 'day' : 'night';
    if (canvas.width === width && canvas.dataset.palette === palette) return;
    canvas.dataset.palette = palette;
    canvas.width = width;
    canvas.height = Math.round(width * 236 / 700);
    ctx.setTransform(width / 700, 0, 0, canvas.height / 236, 0, 0);

    const stone = daylight ? '#a8977f' : '#454853';
    const shadow = daylight ? '#736c65' : '#242e40';
    const trim = daylight ? '#cfbd9e' : '#777069';
    const steel = daylight ? '#4e5b60' : '#303949';
    const glint = daylight ? '#a6a49b' : '#bea47d';
    function line(x1, y1, x2, y2, color, thickness) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }
    const deck = x => 101 + x * .067;
    const far = 156, near = 532;
    function cable(x) {
      if (x < far) return 64 + 36 * ((far - x) / far) ** 1.45;
      if (x > near) return 18 + 112 * ((x - near) / (750 - near)) ** .85;
      const t = (x - far) / (near - far);
      return 64 * (1 - t) + 18 * t + 4 * t * (1 - t) * 66;
    }
    function suspension(offset, color) {
      ctx.beginPath();
      for (let x = -4; x <= 706; x += 2) {
        const y = cable(x) + offset;
        if (x === -4) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      for (let x = 2; x < 704; x += 6 + x / 100) {
        line(x, cable(x) + offset, x, deck(x) + offset, color, .55);
      }
    }
    function tower(x, top, scale) {
      ctx.save();
      ctx.translate(x, top);
      ctx.scale(scale, scale);
      const outline = new Path2D();
      outline.moveTo(-19, 4);
      outline.lineTo(19, 0);
      outline.lineTo(20, 138);
      outline.lineTo(-21, 136);
      outline.closePath();
      // Paired pointed Gothic portals. The skyline shows through the openings.
      for (const mid of [-9, 8]) {
        outline.moveTo(mid - 5.5, 102);
        outline.lineTo(mid - 5.5, 47);
        outline.quadraticCurveTo(mid - 5.5, 38, mid, 29);
        outline.quadraticCurveTo(mid + 5.5, 36, mid + 5.5, 46);
        outline.lineTo(mid + 5.5, 102);
        outline.closePath();
      }
      const face = ctx.createLinearGradient(-21, 0, 22, 8);
      face.addColorStop(0, trim);
      face.addColorStop(.24, stone);
      face.addColorStop(.78, stone);
      face.addColorStop(1, shadow);
      ctx.fillStyle = face;
      ctx.fill(outline, 'evenodd');
      ctx.save();
      ctx.clip(outline, 'evenodd');
      for (let y = 5; y < 139; y += 3.5) {
        line(-22, y + 3, 21, y - 1, shadow, .4);
        for (let joint = -19 + (Math.round(y / 3.5) % 2) * 3; joint < 23; joint += 7) {
          const row = y + 1 - joint * .09;
          line(joint, row, joint, row + 3, shadow, .35);
          ctx.fillStyle = Math.sin(y * 17 + joint * 11) > 0 ? '#ffffff12' : '#17203315';
          ctx.fillRect(joint + .5, row + .4, 6.2, 2.6);
        }
      }
      ctx.restore();
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.lineTo(26, 4);
      ctx.lineTo(27, 135);
      ctx.lineTo(20, 138);
      ctx.fill();
      // Raised archivolts and narrow pilasters catch the light above the deck.
      for (const mid of [-9, 8]) {
        ctx.beginPath();
        ctx.moveTo(mid - 6.6, 100);
        ctx.lineTo(mid - 6.6, 46);
        ctx.quadraticCurveTo(mid - 6.6, 36, mid, 26);
        ctx.quadraticCurveTo(mid + 6.6, 35, mid + 6.6, 45);
        ctx.lineTo(mid + 6.6, 99);
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = trim;
        ctx.stroke();
      }
      for (const pier of [-19, -.5, 17]) {
        line(pier, 9, pier - .8, 101, trim, 1);
        ctx.fillStyle = stone;
        ctx.fillRect(pier - 1, 1 - pier * .1, 3, 6);
      }
      for (const y of [3, 9, 19, 105, 125]) {
        line(-20, y + 4, 20, y, trim, 1.6);
        line(20, y, 26, y + 4, shadow, 1.8);
      }
      ctx.fillStyle = shadow;
      ctx.fillRect(-24, 135, 53, 4);
      ctx.restore();
    }

    suspension(-2.5, steel);
    tower(far, 64, .54);
    tower(near, 18, 1.18);
    // The radiating stays are characteristic of the Brooklyn Bridge.
    for (const [x, top, reach] of [[far, 66, 72], [near, 20, 155]]) {
      for (let step = 1; step <= 5; step++) {
        for (const side of [-1, 1]) {
          const end = x + side * reach * step / 5;
          line(x, top, end, deck(end), steel, .65);
        }
      }
    }
    suspension(0, glint);
    for (let x = -4; x < 705; x += 8) {
      line(x, deck(x), x + 4, deck(x + 4) + 4, steel, .9);
      line(x + 4, deck(x + 4) + 4, x + 8, deck(x + 8), steel, .9);
    }
    line(0, deck(0) + 5, 700, deck(700) + 5, steel, 2.4);
    line(0, deck(0), 700, deck(700), shadow, 2);
    line(0, deck(0) - 1, 700, deck(700) - 1, glint, .9);
    if (!daylight) {
      ctx.fillStyle = '#f3cc91';
      for (let x = 4; x < 700; x += 13) {
        ctx.beginPath();
        ctx.arc(x, cable(x), .75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Reflect the piers and deck about their receding waterline. Gaps between
    // bands let the photographed river texture break up the reflection.
    const reflected = document.createElement('canvas');
    reflected.width = canvas.width;
    reflected.height = canvas.height;
    const mirror = reflected.getContext('2d');
    mirror.setTransform(width / 700, .201 * canvas.height / 236, 0,
      -.72 * canvas.height / 236, 0, 206 * canvas.height / 236);
    mirror.drawImage(canvas, 0, 0, 700, 236);
    for (let row = 123; row < 236; row += 2.8) {
      const band = Math.min(1.8, 236 - row);
      ctx.globalAlpha = (daylight ? .26 : .20) * (1 - (row - 123) / 160);
      ctx.drawImage(reflected, 0, row * canvas.height / 236, width, band * canvas.height / 236,
        Math.sin(row * .87) * 1.6, row, 700, band);
    }
    ctx.globalAlpha = 1;
  }

  function initWaterfront() {
    const scene = document.querySelector('.nyc-scene');
    if (!scene) return;
    const view = scene.querySelector('.nyc-view');
    const river = scene.querySelector('.nyc-river');
    const water = scene.querySelector('.nyc-water');
    const bridge = scene.querySelector('.nyc-bridge');
    const ctx = water.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = matchMedia('(orientation: portrait)');
    let width, height, shore, photoWidth, photoLeft, photoHeight, bankY;
    let scrollRange, photo, daylight;
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let frame = 0, lastPaint = 0, lastInput = -Infinity;
    const ripples = [];

    function positionBank() {
      const progress = motion.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / scrollRange));
      const start = portrait.matches ? .65 : .77;
      const end = portrait.matches ? .43 : .53;
      bankY = Math.round(height * (start + (end - start) * progress));
      view.style.setProperty('--bank-y', bankY + 'px');
      view.style.setProperty('--bank-offset', (bankY - photoHeight * shore) + 'px');
      view.style.setProperty('--river-photo-height', (height - bankY) / (1 - shore) + 'px');
    }

    function measure() {
      width = view.clientWidth;
      height = view.clientHeight;
      if (!width || !height) return;
      shore = portrait.matches ? .642 : .817;
      const aspect = portrait.matches ? 9 / 16 : 16 / 9;
      photoHeight = Math.max(width / aspect, height * (portrait.matches ? 1.04 : 1));
      photoWidth = photoHeight * aspect;
      photoLeft = (width - photoWidth) * .72;
      view.style.setProperty('--photo-width', photoWidth + 'px');
      view.style.setProperty('--photo-height', photoHeight + 'px');
      view.style.setProperty('--photo-left', photoLeft + 'px');
      scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      positionBank();
      if (ctx) {
        // Only the water gets a moving bitmap, at a bounded resolution.
        water.width = Math.min(1280, width);
        water.height = Math.min(420, Math.ceil(height * .55 * water.width / width));
      }
      scene.dataset.ready = '';
      daylight = document.documentElement.dataset.theme === 'light';
      paintBridge(bridge, daylight);
      const url = getComputedStyle(river).backgroundImage.slice(4, -1).replace(/^["']|["']$/g, '');
      if (!photo || photo.src !== url) {
        photo = new Image();
        photo.src = url;
      }
    }

    function drawWater(now) {
      const depth = height - bankY;
      if (!ctx || !photo.complete || !photo.naturalWidth || depth <= 0) return;
      const iw = photo.naturalWidth, ih = photo.naturalHeight;
      const sx = -photoLeft / photoWidth * iw;
      const sw = width / photoWidth * iw;
      const sy = shore * ih, sh = (1 - shore) * ih;
      const phase = now / 1000;
      const strength = Math.max(0, Math.min(1, (lastInput + 1500 - now) / 700));
      ctx.setTransform(water.width / width, 0, 0, water.height / depth, 0, 0);
      ctx.clearRect(0, 0, width, depth);
      // Two wave frequencies break the reflected windows into shifting ribbons.
      const strips = 48;
      for (let row = 0; row < strips; row++) {
        const f = row / strips;
        const drift = strength * f * (Math.sin(row * .62 + phase * 1.8) * 2.8 +
          Math.sin(row * .31 - phase * 1.1) * 1.6);
        ctx.drawImage(photo, sx, sy + f * sh, sw, sh / strips,
          drift, f * depth, width, depth / strips + .5);
      }
      for (const pulse of ripples) {
        const age = (now - pulse.time) / 1600;
        if (age < 0 || age >= 1) continue;
        const cx = pulse.x * width, cy = pulse.y * depth;
        for (let ring = 0; ring < 3; ring++) {
          const radius = age * 130 - ring * 12;
          if (radius < 3) continue;
          ctx.save();
          const path = new Path2D();
          path.ellipse(cx, cy, radius, radius * .27, 0, 0, Math.PI * 2);
          path.ellipse(cx, cy, radius - 2, (radius - 2) * .27, 0, 0, Math.PI * 2);
          ctx.clip(path, 'evenodd');
          ctx.globalAlpha = (1 - age) * (1 - ring * .19);
          ctx.drawImage(photo, sx, sy, sw, sh, 0, -3, width, depth);
          ctx.fillStyle = daylight ? 'rgba(233,250,255,.36)' : 'rgba(252,218,162,.46)';
          ctx.fillRect(0, 0, width, depth);
          ctx.restore();
        }
      }
    }

    function animate(now) {
      frame = 0;
      if (document.hidden || motion.matches) return;
      if (now - lastPaint >= 32) {
        lastPaint = now;
        x += (targetX - x) * .23;
        y += (targetY - y) * .23;
        view.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
        bridge.style.setProperty('--bridge-x', (x * 1.7).toFixed(2) + 'px');
        bridge.style.setProperty('--bridge-y', (y * .7).toFixed(2) + 'px');
        while (ripples.length && now - ripples[0].time >= 1600) ripples.shift();
        if (now - lastInput < 1500 || ripples.length) {
          drawWater(now);
        } else if (ctx) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, water.width, water.height);
        }
      }
      if (now - lastInput < 1650 || ripples.length ||
          Math.abs(targetX - x) + Math.abs(targetY - y) > .05) wake();
    }

    function wake() {
      if (!frame && !motion.matches && !document.hidden) frame = requestAnimationFrame(animate);
    }

    function pointer(event) {
      if (motion.matches || !event.isPrimary || !width) return;
      targetX = (0.5 - event.clientX / window.innerWidth) * 12;
      targetY = (0.5 - event.clientY / window.innerHeight) * 8;
      lastInput = performance.now();
      if (event.type === 'pointerdown' && event.button === 0) {
        const waterBox = water.getBoundingClientRect();
        const f = (event.clientY - waterBox.top) / waterBox.height;
        // A tap above the river sends a ripple out from the far bank.
        if (ripples.length >= 4) ripples.shift();
        ripples.push({ x: (event.clientX - waterBox.left) / waterBox.width,
          y: Math.max(.12, Math.min(.99, f)), time: lastInput });
      }
      wake();
    }
    function recenter() {
      targetX = targetY = 0;
      wake();
    }
    function resetMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      targetX = targetY = x = y = 0;
      lastInput = -Infinity;
      ripples.length = 0;
      view.style.removeProperty('transform');
      bridge.style.removeProperty('--bridge-x');
      bridge.style.removeProperty('--bridge-y');
      measure();
    }

    measure();
    new ResizeObserver(measure).observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    new MutationObserver(measure).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
    window.addEventListener('scroll', positionBank, { passive: true });
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('pointerdown', pointer, { passive: true });
    window.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') recenter(); }, { passive: true });
    window.addEventListener('pointercancel', recenter, { passive: true });
    document.documentElement.addEventListener('pointerleave', recenter, { passive: true });
    document.addEventListener('visibilitychange', resetMotion);
    motion.addEventListener('change', resetMotion);
  }

  document.addEventListener('DOMContentLoaded', initWaterfront, { once: true });
})();
