// Asset remains the renderer and interaction owner. These adapters add no UI.
// Source and exact adaptation boundaries: docs/ENHANCEMENT_IMPLEMENTATION.md.
(() => {
  const installation = Symbol.for('stoneward.asset.enhancements');
  if (window[installation]) return;
  window[installation] = true;

  const mobileNav = () => document.querySelector('nav[data-framer-name^="Mobile ("]');
  const isOpen = nav => nav?.getAttribute('data-framer-name') === 'Mobile (Open)';
  const triggerFor = nav => nav?.querySelector('[data-framer-name="Open"], [data-framer-name="Close"]');
  let lockedStyles = null;
  let returnFocus = false;
  let currentNav = null;

  function setScrollLock(open) {
    if (open && !lockedStyles) {
      lockedStyles = [document.documentElement, document.body].map(element => ({
        element,
        value: element.style.getPropertyValue('overflow'),
        priority: element.style.getPropertyPriority('overflow'),
      }));
      for (const { element } of lockedStyles) element.style.setProperty('overflow', 'hidden');
    } else if (!open && lockedStyles) {
      for (const { element, value, priority } of lockedStyles) {
        if (value) element.style.setProperty('overflow', value, priority);
        else element.style.removeProperty('overflow');
      }
      lockedStyles = null;
    }
  }

  // Motion's existing Enter gesture owns the variant change; .click() does not.
  function activateSourceTrigger(trigger) {
    trigger.focus({ preventScroll: true });
    for (const type of ['keydown', 'keyup']) trigger.dispatchEvent(new KeyboardEvent(type, {
      key: 'Enter', code: 'Enter', bubbles: true, cancelable: true,
    }));
  }

  function reconcileNavigation() {
    const nav = mobileNav();
    const open = isOpen(nav);
    if (nav) {
      const trigger = triggerFor(nav);
      const menu = nav.querySelector('[data-framer-name="Menu"]');
      if (menu) menu.id ||= 'asset-primary-menu';
      if (trigger) {
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        trigger.setAttribute('aria-expanded', String(open));
        if (menu) trigger.setAttribute('aria-controls', menu.id);
        else trigger.removeAttribute('aria-controls');
      }
    }
    setScrollLock(open);
    if (returnFocus && !open) {
      const trigger = triggerFor(nav);
      const fallback = document.querySelector('nav a[data-framer-name="Logo"]');
      (trigger || fallback)?.focus({ preventScroll: true });
      returnFocus = false;
    }
    currentNav = nav;
  }

  document.addEventListener('keydown', event => {
    const nav = mobileNav();
    if (!nav) return;
    const trigger = triggerFor(nav);
    if ((event.key === ' ' || event.key === 'Spacebar') && event.target === trigger) {
      event.preventDefault();
      if (!event.repeat) activateSourceTrigger(trigger);
    } else if (event.key === 'Escape' && isOpen(nav)) {
      event.preventDefault();
      returnFocus = true;
      if (trigger) activateSourceTrigger(trigger);
    } else if (event.key === 'Tab' && isOpen(nav)) {
      const controls=[...nav.querySelectorAll('a[href],button,[tabindex="0"]')].filter(element=>element.getClientRects().length&&getComputedStyle(element).visibility!=='hidden');
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
    }
  }, true);

  // The original smooth-scroll engine can scroll programmatically even when
  // overflow is hidden. Block its background wheel/touch input while open.
  for(const type of ['wheel','touchmove'])document.addEventListener(type,event=>{
    if(isOpen(mobileNav())){event.preventDefault();event.stopImmediatePropagation()}
  },{capture:true,passive:false});
  // Asset closes links for touch; provide Verity's link-close fallback for
  // mouse/keyboard activation without toggling an already closed source menu.
  document.addEventListener('click',event=>{
    const nav=mobileNav(),link=event.target.closest?.('a[href]');
    if(!isOpen(nav)||!link||!nav.contains(link))return;
    setTimeout(()=>{const current=mobileNav();if(isOpen(current)){const trigger=triggerFor(current);if(trigger)activateSourceTrigger(trigger)}},50);
  });

  // Live preference correction for the one existing native Asset ticker.
  // Native Asset continues to own visibility, playback rate and cancellation.
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  // The original custom text reveal bypasses Motion's reduced preference.
  // Use its completed readable endpoint only for this explicit preference.
  const reducedStyle=document.createElement('style');
  reducedStyle.textContent='@media(prefers-reduced-motion:reduce){.framer-11529nw-container,.framer-13s8dq-container,.framer-14084p0-container,.framer-18lp9a-container,.framer-1930f4o-container,.framer-1jtq07y-container,.framer-1k2g17d-container,.framer-1nszc1h-container,.framer-1pdj6t0-container,.framer-1scmlfy-container,.framer-1sggamv-container,.framer-1x8xxrt-container,.framer-2nfdb7-container,.framer-4vylas-container,.framer-5ga7n2-container,.framer-8tthf7-container,.framer-anaeii-container,.framer-dpljuq-container,.framer-e0zp8x-container,.framer-hs62fk-container,.framer-kyz5jf-container,.framer-lik1oh-container,.framer-qobuyh-container,.framer-rma3he-container,.framer-tpk7t-container,.framer-uiz255-container,.framer-wou6k3-container,.framer-x7sorx-container,.framer-xlcsg1-container,[data-framer-appear-id],h1 span,h2 span,header [data-framer-name="Description"] span{opacity:1!important;transform:none!important;filter:none!important;animation:none!important;transition:none!important}html{scroll-behavior:auto!important}}';
  document.head.append(reducedStyle);
  const tickerSelector = '#integrations .framer-qiiobl-container ul';
  const tickerElements = new Map();
  const animations = new Map();

  function shadow(object, key, wrapper) {
    const descriptor = Object.getOwnPropertyDescriptor(object, key);
    Object.defineProperty(object, key, { configurable: true, writable: true, value: wrapper });
    return () => {
      if (object[key] !== wrapper) return;
      if (descriptor) Object.defineProperty(object, key, descriptor);
      else delete object[key];
    };
  }

  function intersects(section) {
    const rect = section.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
  }

  function eligible(animation, element) {
    const effect = animation.effect;
    if (effect?.target !== element || effect.getTiming().iterations !== Infinity) return false;
    return effect.getTiming().easing === 'linear'
      && effect.getKeyframes().length > 0
      && effect.getKeyframes().every(frame => /^translateX\(/.test(frame.transform || ''));
  }

  function releaseAnimation(record) {
    if (!record.alive) return;
    record.alive = false;
    for (const restore of record.restore) restore();
    animations.delete(record.animation);
  }

  function enforcePreference(record) {
    if (!record.alive || !record.element.isConnected || !preference.matches) return;
    if (record.animation.playState === 'running' || record.animation.pending) {
      record.held = true;
      record.pause();
    }
  }

  function releasePreference(record) {
    if (!record.alive || !record.held || preference.matches || !record.sourceWantsPlay
      || document.hidden || !record.element.isConnected || !record.owner.inView
      || record.animation.playState === 'idle' || record.animation.playState === 'finished') return;
    record.held = false;
    record.play();
  }

  function observeAnimation(animation, owner) {
    if (animations.has(animation) || !eligible(animation, owner.element)) return;
    const record = {
      animation, owner, element: owner.element, alive: true, held: false,
      sourceWantsPlay: animation.playState === 'running' || animation.pending,
      play: animation.play.bind(animation), pause: animation.pause.bind(animation),
      cancel: animation.cancel.bind(animation), restore: [],
    };
    record.restore.push(shadow(animation, 'play', function (...args) {
      record.sourceWantsPlay = true;
      if (preference.matches) {
        record.held = true;
        record.pause();
        return;
      }
      record.held = false;
      return record.play(...args);
    }));
    record.restore.push(shadow(animation, 'pause', function (...args) {
      record.sourceWantsPlay = false;
      record.held = false;
      return record.pause(...args);
    }));
    record.restore.push(shadow(animation, 'cancel', function (...args) {
      record.sourceWantsPlay = false;
      releaseAnimation(record);
      return record.cancel(...args);
    }));
    animations.set(animation, record);
    enforcePreference(record);
  }

  function observeTicker(element) {
    if (tickerElements.has(element)) return;
    const section = element.closest('section');
    if (!section) return;
    const owner = { element, section, inView: intersects(section), restore: null, observer: null };
    const animate = element.animate;
    owner.restore = shadow(element, 'animate', function (...args) {
      const animation = animate.apply(this, args);
      if (this === element) observeAnimation(animation, owner);
      return animation;
    });
    // Resume eligibility only: this never pauses ordinary source playback.
    owner.observer = new IntersectionObserver(([entry]) => {
      owner.inView = entry.isIntersecting;
      if (owner.inView) for (const record of animations.values()) {
        if (record.owner === owner) releasePreference(record);
      }
    }, { threshold: 0 });
    owner.observer.observe(section);
    tickerElements.set(element, owner);
  }

  function reconcileTickers() {
    for (const [element, owner] of tickerElements) if (!element.isConnected) {
      owner.observer.disconnect();
      owner.restore();
      for (const record of [...animations.values()]) if (record.owner === owner) releaseAnimation(record);
      tickerElements.delete(element);
    }
    for (const element of document.querySelectorAll(tickerSelector)) observeTicker(element);
    for (const animation of document.getAnimations()) {
      const owner = tickerElements.get(animation.effect?.target);
      if (owner) observeAnimation(animation, owner);
    }
  }

  preference.addEventListener('change', () => {
    reconcileTickers();
    for (const record of animations.values()) {
      if (preference.matches) enforcePreference(record);
      else releasePreference(record);
    }
  });
  document.addEventListener('visibilitychange', () => {
    // Asset already performs hidden/offscreen pausing. Only release our hold.
    if (!document.hidden && !preference.matches) for (const record of animations.values()) releasePreference(record);
  });

  let queued = false;
  const reconcile = () => {
    queued = false;
    reconcileNavigation();
    reconcileTickers();
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(reconcile);
  };
  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['data-framer-name'],
  });
  addEventListener('resize', () => {
    // Source breakpoint transitions still own closing. Restore a stale lock if
    // the previous mobile node disappears before its replacement is observed.
    if (currentNav && !currentNav.isConnected) setScrollLock(false);
    schedule();
  });
  addEventListener('pageshow', schedule);
  reconcile();
})();
