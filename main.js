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
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, lastFirework = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes.length = 0;
    const count = Math.min(105, Math.round(width * height / 10500));
    for (let i = 0; i < count; i++) flakes.push({
      x: Math.random() * width, y: Math.random() * height, r: .7 + Math.random() * 1.8,
      vy: .25 + Math.random() * .55, vx: -.18 + Math.random() * .36,
      phase: Math.random() * Math.PI * 2, alpha: .22 + Math.random() * .5
    });
  }
  function burst(x, y) {
    const colors = ['#e6c998','#f2dfbf','#c8d8d0','#dcaa91'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 24 + Math.floor(Math.random() * 14);
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .1;
      const speed = .45 + Math.random() * 1.45;
      sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:55+Math.random()*28,age:0,color,size:.7+Math.random()*1.1});
    }
  }
  function frame(time) {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      f.phase += .012; f.x += f.vx + Math.sin(f.phase) * .18; f.y += f.vy;
      if (f.y > height + 4) { f.y = -5; f.x = Math.random() * width; }
      if (f.x < -5) f.x = width + 4;
      if (f.x > width + 5) f.x = -4;
      ctx.beginPath(); ctx.fillStyle = 'rgba(248,244,232,' + f.alpha + ')';
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
    }
    if (time - lastFirework > 3200 + Math.random() * 1800) {
      burst(width * (.17 + Math.random() * .66), height * (.12 + Math.random() * .27));
      lastFirework = time;
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.age++; s.x += s.vx; s.y += s.vy; s.vy += .008;
      const alpha = Math.max(0, 1 - s.age / s.life);
      ctx.globalAlpha = alpha * .72; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      if (s.age >= s.life) sparks.splice(i, 1);
    }
    requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener('resize', resize);
  if (!reduceMotion) requestAnimationFrame(frame);
})();
