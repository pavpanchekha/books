(() => {
  const hitsToggle = document.getElementById('greatest-hits-toggle');
  if (hitsToggle) {
    hitsToggle.hidden = false;
    hitsToggle.addEventListener('click', () => {
      const active = hitsToggle.getAttribute('aria-pressed') !== 'true';
      hitsToggle.setAttribute('aria-pressed', String(active));
      document.querySelectorAll('.book-list > li').forEach(item => {
        item.hidden = active && item.dataset.greatestHit !== 'true';
      });
    });
  }
  if (!document.querySelector('.book')) return;
  const pages = [...document.querySelectorAll('.page')];
  const dots = document.querySelector('.dots');
  const book = document.querySelector('.book');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const fullscreenButton = document.getElementById('fullscreen');
  const swipeThreshold = Number(book.dataset.swipeThreshold || 110);
  let current = 0;

  function showPage(index) {
    current = Math.max(0, Math.min(index, pages.length - 1));
    pages.forEach((page, pageIndex) => {
      const active = pageIndex === current;
      page.classList.toggle('active', active);
      page.setAttribute('aria-hidden', String(!active));
    });
    [...dots.children].forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === current));
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
  }

  function updateFullscreenButton() {
    const active = document.fullscreenElement === book || document.webkitFullscreenElement === book;
    fullscreenButton.textContent = active ? '×' : '⛶';
    fullscreenButton.setAttribute('aria-label', active ? 'Exit full screen' : 'Enter full screen');
    fullscreenButton.title = active ? 'Exit full screen' : 'Enter full screen';
  }

  pages.forEach((_, index) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (index === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Page ${index + 1}`);
    dots.append(dot);
  });

  showPage(0);
  prev.addEventListener('click', () => showPage(current - 1));
  next.addEventListener('click', () => showPage(current + 1));
  document.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showPage(current - 1);
    if (event.key === 'ArrowRight' || event.key === ' ') showPage(current + 1);
  });
  fullscreenButton.addEventListener('click', async () => {
    const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement;
    const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen;
    const requestFullscreen = book.requestFullscreen || book.webkitRequestFullscreen;
    if (fullscreenElement && exitFullscreen) await exitFullscreen.call(document);
    else if (requestFullscreen) await requestFullscreen.call(book);
  });
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

  let touchStartX = null;
  book.addEventListener('touchstart', event => {
    if (event.target.closest('button')) { touchStartX = null; return; }
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  book.addEventListener('touchend', event => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(distance) > swipeThreshold) showPage(current + (distance < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });
  updateFullscreenButton();
})();
