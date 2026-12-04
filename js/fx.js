/*
 * אפקטים ואינטראקציה (עיצוב דצמבר 2026). בלי ספריות.
 * הכול כבוי כשהמשתמש ביקש פחות תנועה (prefers-reduced-motion) או בחר "עצירת אנימציות" בתפריט הנגישות.
 */
(() => {
  const root = document.documentElement;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a11y-nomotion');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('fx');

  // סרגל עליון שמתכווץ בגלילה
  const top = document.getElementById('top');
  const onScroll = () => top && top.classList.toggle('top--scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // הופעה בגלילה
  const SEL = '.section__head, .rail__item, .grid > .card, .mc__head, .mc__card, .ings, .step, .rcard, .contact-card, .prose > *, .page-head, .toolbar';
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function reveal(scope) {
    const els = [...scope.querySelectorAll(SEL)].filter(el => !el.classList.contains('rv'));
    els.forEach((el, i) => {
      if (calm() || !io) return el.classList.add('rv', 'in');
      const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', Math.min(sib, 8) * 60 + 'ms');
      el.classList.add('rv'); io.observe(el);
    });
  }

  // הטיה תלת-ממדית והשתקפות אור על כרטיסים
  function tilt(scope) {
    if (!fine) return;
    scope.querySelectorAll('.card, .mc__card, .plate, .rail__item img').forEach(el => {
      if (el.dataset.tilt) return; el.dataset.tilt = '1';
      el.addEventListener('pointermove', e => {
        if (calm()) return;
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
        el.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
        el.classList.add('tilting');
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
    });
  }

  // הצלחות בדף הבית זזות עם העכבר
  let plates = null;
  addEventListener('pointermove', e => {
    if (!fine || calm() || !plates || !plates.isConnected) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    plates.style.setProperty('--px', (x * 22).toFixed(1) + 'px'); plates.style.setProperty('--py', (y * 22).toFixed(1) + 'px');
  }, { passive: true });

  // אדווה בלחיצה על כפתור
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .chip, .fmenu__btn');
    if (!b || calm()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
    b.appendChild(s); setTimeout(() => s.remove(), 600);
  });

  // מעבר רך בין עמודים
  const main = document.getElementById('main');
  function refresh() {
    reveal(main); tilt(main); plates = main.querySelector('.plates');
    if (!calm()) { main.classList.remove('page-in'); void main.offsetWidth; main.classList.add('page-in'); }
  }
  if (main) { new MutationObserver(refresh).observe(main, { childList: true }); refresh(); }
})();
