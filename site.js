// No libraries and no network: the privacy policy promises no third-party code.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Split headings into masked words for the rise-in reveal.
  document.querySelectorAll('.split').forEach(el => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part; w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
    el.querySelectorAll('.w > span').forEach((s, i) => { s.style.transitionDelay = `${i * 70}ms`; });
  });

  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  document.querySelectorAll('.split, .fade').forEach((el, i) => {
    if (el.classList.contains('fade')) el.style.transitionDelay = `${(i % 4) * 90}ms`;
    io.observe(el);
  });

  if (reduce) return;

  // Pinned story: scroll position picks the chapter and screenshot.
  const story = document.getElementById('story');
  const chapters = story.querySelectorAll('.chapter');
  const shots = story.querySelectorAll('.phone img');
  const bars = story.querySelectorAll('.progress b');
  const phone = story.querySelector('.phone');
  let current = 0, ticking = false;

  function update() {
    ticking = false;
    const r = story.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const n = chapters.length;
    const idx = Math.min(n - 1, Math.floor(p * n));
    bars.forEach((b, i) => { b.style.transform = `scaleX(${Math.min(1, Math.max(0, p * n - i))})`; });
    phone.style.setProperty('--tilt', `${(p - 0.5) * -6}deg`);
    if (idx !== current) {
      chapters[current].classList.remove('on'); shots[current].classList.remove('on');
      chapters[idx].classList.add('on'); shots[idx].classList.add('on');
      current = idx;
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // Magnetic call-to-action on pointer devices.
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-magnet]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const b = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.25}px, ${(e.clientY - b.top - b.height / 2) * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }
})();
