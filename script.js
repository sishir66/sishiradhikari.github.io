(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Typewriter rotator
  const phrases = [
    'simulation engines',
    'quant & statistics',
    'fast C under Python',
    'shipping ideas',
  ];
  const el = document.getElementById('rotator');
  if (el && !reduce) {
    let p = 0, i = phrases[0].length, deleting = true;
    const tick = () => {
      const word = phrases[p];
      el.textContent = word.slice(0, i);
      if (!deleting && i === word.length) { deleting = true; return setTimeout(tick, 1600); }
      if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; return setTimeout(tick, 250); }
      i += deleting ? -1 : 1;
      setTimeout(tick, deleting ? 35 : 70);
    };
    setTimeout(tick, 1800);
  }

  // Scroll reveal + count-up
  const countUp = (node) => {
    const target = parseFloat(node.dataset.count);
    const decimals = parseInt(node.dataset.decimals || '0', 10);
    if (reduce) return;
    const start = performance.now(), dur = 1200;
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((n) => io.observe(n));

  // Cursor trail: fading, color-shifting particles (fine pointers only)
  const canvas = document.getElementById('trail');
  const fine = window.matchMedia('(pointer: fine)').matches;
  if (canvas && fine && !reduce) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);

    const parts = [];
    let hue = 255, lastX = null, lastY = null, running = false;

    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (lastX !== null) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        const steps = Math.min(Math.ceil(Math.hypot(dx, dy) / 8), 8);
        for (let i = 0; i < steps; i++) {
          hue = hue >= 315 ? 255 : hue + 1.5;
          parts.push({
            x: lastX + (dx * i) / steps, y: lastY + (dy * i) / steps,
            vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6 - 0.15,
            r: 3 + Math.random() * 3, life: 1, hue,
          });
        }
      }
      lastX = e.clientX; lastY = e.clientY;
      if (!running) { running = true; requestAnimationFrame(frame); }
    });
    document.addEventListener('pointerleave', () => { lastX = lastY = null; });

    function frame() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life -= 0.025; p.x += p.vx; p.y += p.vy;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.fillStyle = `oklch(0.75 0.16 ${p.hue} / ${p.life * 0.55})`;
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      if (parts.length) requestAnimationFrame(frame); else running = false;
    }
  }
})();
