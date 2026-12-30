(() => {
  const envelope = document.querySelector('#envelope');
  const hint = document.querySelector('#hint');
  function toggleEnvelope() {
    const isOpen = envelope.classList.toggle('open');
    envelope.setAttribute('aria-expanded', String(isOpen));
    hint.textContent = isOpen ? 'ещё одно маленькое чудо ✨' : 'нажми, чтобы открыть →';
  }
  envelope.addEventListener('click', toggleEnvelope);
  envelope.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleEnvelope();
    }
  });

  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d');
  const flakes = [];
  const sparks = [];
  let width = 0, height = 0, lastFirework = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes.length = 0;
    const count = Math.min(150, Math.max(70, Math.round(width * height / 7200)));
    for (let i = 0; i < count; i++) flakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.1 + Math.random() * 2,
      vy: .45 + Math.random() * .8,
      vx: -.2 + Math.random() * .4,
      phase: Math.random() * Math.PI * 2,
      alpha: .48 + Math.random() * .42
    });
  }

  function burst(x, y) {
    const colors = ['#f5d89f', '#fff1d6', '#d4e8df', '#efb7a0'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 44 + Math.floor(Math.random() * 17);
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .1;
      const speed = 1 + Math.random() * 2.2;
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 75 + Math.random() * 35,
        age: 0,
        color,
        size: 1.2 + Math.random() * 1.5
      });
    }
  }

  function frame(time) {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.phase += .012;
      f.x += f.vx + Math.sin(f.phase) * .22;
      f.y += f.vy;
      if (f.y > height + 5) { f.y = -6; f.x = Math.random() * width; }
      if (f.x < -6) f.x = width + 5;
      if (f.x > width + 6) f.x = -5;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255, 250, 239, ' + f.alpha + ')';
      ctx.shadowColor = 'rgba(255, 250, 239, .5)';
      ctx.shadowBlur = 5;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;

    // Start with a burst right away, then send another every few seconds.
    if (!lastFirework || time - lastFirework > 2600) {
      burst(width * (.16 + Math.random() * .68), height * (.1 + Math.random() * .3));
      lastFirework = time;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age++;
      s.x += s.vx;
      s.y += s.vy;
      s.vy += .012;
      s.vx *= .994;
      const alpha = Math.max(0, 1 - s.age / s.life);
      ctx.globalAlpha = alpha * .9;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 9 * alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (s.age >= s.life) sparks.splice(i, 1);
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
})();
