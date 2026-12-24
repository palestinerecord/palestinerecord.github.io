/* Reading aids: progress bar, section menu, back to top, long-intro folding.
   Progressive enhancement only: nothing here is needed to read the record. */
(function () {
  if (/(^|[?&])prerender=1(&|$)/.test(location.search) || /^#\/embed/.test(location.hash)) return;
  const app = document.getElementById('app');
  if (!app) return;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const bar = el('div', 'ux-bar'); bar.setAttribute('aria-hidden', 'true');
  const fab = el('div', 'ux-fab');
  const toc = el('nav', 'ux-toc'); toc.hidden = true; toc.setAttribute('aria-label', 'On this page');
  const menu = el('button', '', 'On this page'); menu.type = 'button'; menu.setAttribute('aria-expanded', 'false');
  const top = el('button', '', '↑'); top.type = 'button'; top.setAttribute('aria-label', 'Back to top');
  fab.append(toc, menu, top); document.body.append(bar, fab);
  const shut = () => { toc.hidden = true; menu.setAttribute('aria-expanded', 'false'); };
  const headings = () => [...app.querySelectorAll('.section-head h1, .section-head h2, .src-group h3, h3.tl-period')];

  menu.addEventListener('click', () => {
    if (!toc.hidden) return shut();
    toc.textContent = '';
    headings().forEach((h) => {
      const b = el('button', '', h.textContent.trim()); b.type = 'button';
      b.addEventListener('click', () => { shut(); window.scrollTo({ top: h.getBoundingClientRect().top + scrollY - 140, behavior: 'instant' }); });
      toc.append(b);
    });
    toc.hidden = false; menu.setAttribute('aria-expanded', 'true');
  });
  top.addEventListener('click', () => { shut(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  function progress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    fab.hidden = scrollY < innerHeight * 0.8;
    if (fab.hidden) shut();
  }
  addEventListener('scroll', progress, { passive: true });

  function enhance() {
    // Every page needs one first-level heading for screen readers and search.
    if (!app.querySelector('h1')) {
      const h = app.querySelector('.section-head h2');
      if (h) { const one = el('h1'); one.innerHTML = h.innerHTML; h.replaceWith(one); }
    }
    app.querySelectorAll('.section-head p:not([data-ux])').forEach((p) => {
      p.dataset.ux = '1';
      if (p.textContent.length < 260 || !matchMedia('(max-width: 600px)').matches) return;
      p.classList.add('clamped');
      const b = el('button', 'read-more', 'Read more'); b.type = 'button';
      b.addEventListener('click', () => { const open = p.classList.toggle('clamped'); b.textContent = open ? 'Read more' : 'Show less'; });
      p.after(b);
    });
    menu.hidden = headings().length < 3;
    shut(); progress();
  }
  new MutationObserver(enhance).observe(app, { childList: true });
  enhance();

  // One open share menu at a time; a click elsewhere or Escape closes it.
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.chart-more[open]').forEach((d) => {
      if (!d.contains(e.target) || e.target.closest('[data-tool]')) d.open = false;
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    shut(); document.querySelectorAll('details.chart-more[open]').forEach((d) => { d.open = false; });
  });
})();
