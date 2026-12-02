/* Manhattan waterfront. All scenery lives behind the portfolio's existing UI. */
(() => {
  'use strict';

  function initWaterfront() {
    const scene = document.querySelector('.nyc-scene');
    if (!scene) return;
    const view = scene.querySelector('.nyc-view');
    const river = scene.querySelector('.nyc-river');
    const water = scene.querySelector('.nyc-water');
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
      if (event.buttons && document.activeElement?.id === 'contact-message') return;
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
      measure();
    }

    measure();
    // Content height affects scroll progress, not the viewport-sized water bitmap.
    new ResizeObserver(() => {
      scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      positionBank();
    }).observe(document.body);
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
