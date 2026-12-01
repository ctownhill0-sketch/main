// Relay statement reveal. 20 Nov 2026: a faithful port of Ordina's Framer text effect, whose exact
// configuration was read from references/ten-new/ordina/assets/040e6a95.js (object `ci`):
//   {type:`appear`, tokenization:`word`, trigger:`onInView`, threshold:1, startDelay:.1, repeat:!1,
//    effect:{filter:`blur(3px)`, opacity:.001, x:0, y:5},
//    transition:{type:`tween`, duration:.8, delay:.02 /* per word */, ease:[.6,0,.4,1]}}
// It replaces the 19 Nov scroll-linked grey-to-white fill, which was labelled an Ordina adaptation
// but is not how Ordina works, and which left unread words at #4a4a4a on #0b0b0b (about 2.2:1
// contrast) for as long as the reader paused mid-statement.
// The words are always full-contrast text in the DOM: before this script runs, under reduced motion,
// offscreen, and after the one-shot appear has finished (fill: backwards only).
// Deviation: Framer's threshold 1 needs the whole statement in view; on short phone screens a long
// statement cannot be, so the threshold is capped to the share of the statement that fits.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const EFFECT = {opacity: .001, filter: 'blur(3px)', transform: 'translateY(5px)'};
const DURATION = 800, START = 100, STAGGER = 20, EASE = 'cubic-bezier(.6,0,.4,1)';
const observed = new WeakSet(), running = new Set(), observers = new Set();
function play(el) {
  if (reduce.matches || document.hidden) return;
  el.querySelectorAll('.rx-word').forEach((word, i) => {
    const a = word.animate([EFFECT, {opacity: 1, filter: 'blur(0px)', transform: 'none'}], {duration: DURATION, delay: START + i * STAGGER, easing: EASE, fill: 'backwards'});
    running.add(a); a.finished.catch(() => {}).finally(() => running.delete(a));
  });
}
function bind() {
  for (const el of document.querySelectorAll('[data-relay-reveal]')) {
    if (observed.has(el)) continue; observed.add(el);
    const threshold = Math.min(1, Math.max(.2, innerHeight * .8 / Math.max(1, el.getBoundingClientRect().height)));
    const io = new IntersectionObserver(entries => {for (const e of entries) if (e.isIntersecting) {io.disconnect(); observers.delete(io); play(e.target);}}, {threshold});
    io.observe(el); observers.add(io);
  }
}
const cancel = () => {for (const a of running) a.cancel(); running.clear();};
bind();
new MutationObserver(bind).observe(document.documentElement, {childList: true, subtree: true});
reduce.addEventListener('change', () => {if (reduce.matches) cancel();});
document.addEventListener('visibilitychange', () => {if (document.hidden) cancel();});
addEventListener('pagehide', cancel);
