// Zoomable image viewer: buttons, mouse wheel, double click, drag to pan, pinch on touch.
import { $ } from '../utils.js';

const MIN = 1;
const MAX = 5;

export function mountZoom(root) {
  const stage = $('[data-zoom-stage]', root);
  const img = $('img', stage);
  const level = $('[data-zoom-level]', root);
  if (!stage || !img) return () => {};

  let scale = 1, x = 0, y = 0;
  const pointers = new Map();
  let pinchStart = null;
  let dragStart = null;

  function clamp() {
    const rect = stage.getBoundingClientRect();
    const maxX = (rect.width * (scale - 1)) / 2;
    const maxY = (rect.height * (scale - 1)) / 2;
    x = Math.min(maxX, Math.max(-maxX, x));
    y = Math.min(maxY, Math.max(-maxY, y));
  }

  function apply(animate = true) {
    clamp();
    img.style.transition = animate ? 'transform .35s cubic-bezier(.22,.61,.36,1)' : 'none';
    img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.classList.toggle('is-zoomed', scale > 1.001);
    if (level) level.textContent = `${Math.round(scale * 100)}%`;
  }

  function zoomTo(next, cx, cy, animate = true) {
    const rect = stage.getBoundingClientRect();
    const px = (cx ?? rect.left + rect.width / 2) - rect.left - rect.width / 2;
    const py = (cy ?? rect.top + rect.height / 2) - rect.top - rect.height / 2;
    const ns = Math.min(MAX, Math.max(MIN, next));
    const k = ns / scale;
    x = px - (px - x) * k;
    y = py - (py - y) * k;
    scale = ns;
    if (scale === 1) { x = 0; y = 0; }
    apply(animate);
  }

  const onClick = (e) => {
    const btn = e.target.closest('[data-zoom-action]');
    if (!btn) return;
    const action = btn.dataset.zoomAction;
    if (action === 'in') zoomTo(scale * 1.4);
    if (action === 'out') zoomTo(scale / 1.4);
    if (action === 'reset') zoomTo(1);
    if (action === 'fullscreen') {
      const el = root;
      if (document.fullscreenElement) document.exitFullscreen?.();
      else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    zoomTo(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY, false);
  };

  const onDbl = (e) => zoomTo(scale > 1 ? 1 : 2.4, e.clientX, e.clientY);

  const onDown = (e) => {
    stage.setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
    } else {
      dragStart = { px: e.clientX, py: e.clientY, x, y };
    }
  };
  const onMove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinchStart) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomTo(pinchStart.scale * (dist / pinchStart.dist), (a.x + b.x) / 2, (a.y + b.y) / 2, false);
    } else if (dragStart && scale > 1) {
      x = dragStart.x + (e.clientX - dragStart.px);
      y = dragStart.y + (e.clientY - dragStart.py);
      apply(false);
    }
  };
  const onUp = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = null;
    if (pointers.size === 0) dragStart = null;
  };
  const onKey = (e) => {
    if (!root.contains(document.activeElement)) return;
    if (e.key === '+' || e.key === '=') zoomTo(scale * 1.4);
    if (e.key === '-') zoomTo(scale / 1.4);
    if (e.key === '0') zoomTo(1);
  };
  const onResize = () => apply(false);

  root.addEventListener('click', onClick);
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('dblclick', onDbl);
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', onResize);
  apply(false);

  return () => {
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onResize);
    if (document.fullscreenElement) document.exitFullscreen?.();
  };
}
