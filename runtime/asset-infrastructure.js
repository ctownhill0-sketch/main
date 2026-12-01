/* Only the third source illustration contains rasterized data-source counts.
 * Keep every original bitmap byte and crop, replacing its three text regions
 * with an aligned DOM wording layer. No source connection is represented.
 */
const pending = new WeakSet();
const title = ['Source material', 'Calculation basis', 'Analyst review'];
function bind(root) {
  const image = root.querySelector('.framer-1pdj6t0-container .framer-1lcl0y6 img');
  if (!image || pending.has(image)) return;
  pending.add(image);
  const container = image.closest('.framer-1lcl0y6');
  if (!container) return;
  const plane = document.createElement('div');
  plane.className = 'asset-evidence-wording';
  plane.setAttribute('role', 'img');
  plane.setAttribute('aria-label', 'Illustrative evidence workflow: source material, calculation basis and analyst review. No connected sources are asserted.');
  title.forEach((name, index) => {
    const row = document.createElement('div');
    row.className = `asset-evidence-wording-row asset-evidence-wording-row-${index}`;
    const copy = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = name;
    const detail = document.createElement('span');
    detail.textContent = 'Illustrative only';
    copy.append(strong, detail);
    const badge = document.createElement('small');
    badge.textContent = 'Concept';
    row.append(copy, badge);
    plane.append(row);
  });
  container.append(plane);
  const position = () => {
    if (!image.naturalWidth || !image.naturalHeight) return;
    const frame = container.getBoundingClientRect();
    const imageBox = image.getBoundingClientRect();
    const { objectFit, objectPosition } = getComputedStyle(image);
    const sw = image.naturalWidth, sh = image.naturalHeight;
    let width = imageBox.width, height = imageBox.height;
    if (objectFit === 'cover' || objectFit === 'contain') {
      const scale = (objectFit === 'cover' ? Math.max : Math.min)(width / sw, height / sh);
      width = sw * scale; height = sh * scale;
    }
    const offset = objectPosition.split(' ').map(v => Number.parseFloat(v) / 100);
    const x = Number.isFinite(offset[0]) ? offset[0] : .5;
    const y = Number.isFinite(offset[1]) ? offset[1] : .5;
    Object.assign(plane.style, { width: `${width}px`, height: `${height}px`, left: `${imageBox.left - frame.left + (imageBox.width - width) * x}px`, top: `${imageBox.top - frame.top + (imageBox.height - height) * y}px` });
    plane.style.setProperty('--asset-evidence-scale', width / 512);
    plane.dataset.ready = 'true';
  };
  image.addEventListener('load', position);
  new ResizeObserver(position).observe(container);
  position();
}
function init() { document.querySelectorAll('[data-asset-infrastructure]').forEach(bind); }
init();
new MutationObserver(init).observe(document.body, { childList: true, subtree: true });
