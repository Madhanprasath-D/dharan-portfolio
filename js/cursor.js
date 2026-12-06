// Custom "lantern" cursor: a glowing amber dot with a soft trailing ring.
// States: hover (links/buttons), house (3D house under the pointer → "Visit"),
// drag (holding on the map), hidden (over videos / 3D models / outside the window).
// Only for mouse-like pointers; touch devices keep their normal behaviour.

export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  root.classList.add('has-cursor');

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.innerHTML = '<span class="cursor-label"></span>';
  const label = ring.firstChild;
  document.body.append(ring, dot);

  let x = -100, y = -100, rx = -100, ry = -100, seen = false;
  let hoverHouse = false, dragging = false, downOnMap = false, downAt = null;

  const setLabel = (t) => { label.textContent = t || ''; ring.classList.toggle('has-label', !!t); };
  const refresh = () => {
    ring.classList.toggle('is-house', hoverHouse && !dragging);
    ring.classList.toggle('is-drag', dragging);
    setLabel(dragging ? 'Drag' : hoverHouse ? 'Visit →' : '');
  };

  addEventListener('mousemove', (e) => {
    x = e.clientX; y = e.clientY;
    if (!seen) { seen = true; rx = x; ry = y; root.classList.add('cursor-on'); }
    dot.style.transform = `translate(${x}px, ${y}px)`;
    if (e.buttons === 0 && (downAt || dragging)) release();          // button let go outside the window
    if (downOnMap && !dragging && downAt && Math.hypot(x - downAt[0], y - downAt[1]) > 6) { dragging = true; refresh(); }
  }, { passive: true });

  document.addEventListener('mouseover', (e) => {
    const t = e.target;
    const media = t.closest?.('video, model-viewer');
    root.classList.toggle('cursor-native', !!media);
    const interactive = t.closest?.('a, button, .label, .card, .next-card, [role="button"], summary, select, input, textarea');
    ring.classList.toggle('is-hover', !!interactive && !media);
    dot.classList.toggle('is-hover', !!interactive && !media);
  });
  document.addEventListener('mouseleave', () => root.classList.remove('cursor-on'));
  document.addEventListener('mouseenter', () => { if (seen) root.classList.add('cursor-on'); });

  addEventListener('mousedown', (e) => {
    ring.classList.add('is-press');
    downOnMap = e.target.tagName === 'CANVAS';
    downAt = [e.clientX, e.clientY];
    // little ripple on every click
    const r = document.createElement('div');
    r.className = 'cursor-ripple';
    r.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    document.body.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  });
  const release = () => {
    ring.classList.remove('is-press');
    downOnMap = false; downAt = null;
    if (dragging) { dragging = false; refresh(); }
  };
  addEventListener('mouseup', release);
  addEventListener('blur', release);

  (function loop() {
    const k = reduce ? 1 : 0.2;                       // ring trails behind the dot
    rx += (x - rx) * k; ry += (y - ry) * k;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  })();

  return {
    // called by the village when the pointer moves over / off a house
    house(on) { if (hoverHouse !== !!on) { hoverHouse = !!on; refresh(); } },
  };
}
