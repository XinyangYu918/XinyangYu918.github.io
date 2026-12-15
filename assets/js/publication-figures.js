(() => {
  const viewer = document.getElementById('figure-viewer');
  const links = [...document.querySelectorAll('#publications .paper-figure')];
  if (!viewer || !viewer.showModal || !links.length) return;

  const get = selector => viewer.querySelector(selector);
  const stage = get('.figure-stage');
  const frame = get('.figure-crop');
  const image = frame.querySelector('img');
  let index = 0;
  let full = false;

  // Show one panel or the complete figure using the same source image.
  function fitFigure() {
    if (!viewer.open) return;
    const link = links[index];
    const original = link.querySelector('img');
    const width = Number(original.getAttribute('width'));
    const height = Number(original.getAttribute('height'));
    const [x, y, w, h] = full ? [0, 0, width, height] : link.dataset.panel.split(' ').map(Number);
    const overhead = get('.figure-content').offsetHeight - stage.offsetHeight;
    const limit = Math.max(110, Math.min(innerHeight * .61, innerHeight * .94 - overhead - 4));
    frame.style.width = Math.min(stage.clientWidth, w, limit * w / h) + 'px';
    frame.style.aspectRatio = w + ' / ' + h;
    image.style.width = (100 * width / w) + '%';
    image.style.left = (-100 * x / w) + '%';
    image.style.top = (-100 * y / h) + '%';
  }

  function showFigure(position, complete) {
    index = (position + links.length) % links.length;
    full = complete;
    const link = links[index];
    const data = link.dataset;
    const number = full ? data.figure.replace(/[a-z]$/i, '') : data.figure;
    image.src = link.href;
    image.alt = full ? data.full : link.querySelector('img').alt;
    get('#figure-title').textContent = image.alt;
    get('#figure-reference').textContent = data.reference + ' · ' + number;
    get('#figure-count').textContent = (index + 1) + ' / ' + links.length;
    get('#figure-source').href = data.source;
    get('#figure-detail').setAttribute('aria-pressed', String(!full));
    get('#figure-complete').setAttribute('aria-pressed', String(full));
    get('#figure-owner').textContent = data.credit;
    get('#figure-crop-note').hidden = full;
    if (!viewer.open) viewer.showModal();
    fitFigure();
  }

  links.forEach((link, i) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showFigure(i, false);
    });
  });
  get('#figure-close').addEventListener('click', () => viewer.close());
  get('#figure-detail').addEventListener('click', () => showFigure(index, false));
  get('#figure-complete').addEventListener('click', () => showFigure(index, true));
  get('#figure-prev').addEventListener('click', () => showFigure(index - 1, full));
  get('#figure-next').addEventListener('click', () => showFigure(index + 1, full));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showFigure(index + (event.key === 'ArrowLeft' ? -1 : 1), full);
  });
  window.addEventListener('resize', fitFigure);
})();
