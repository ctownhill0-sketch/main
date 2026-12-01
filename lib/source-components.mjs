/**
 * Native, source-derived Saro/Verity fragments for the Asset foundation.
 * Selector/declaration provenance: docs/BUILDOUT_SOURCE_COMPONENTS.md.
 * Plain fields are escaped; renderProductFrame.body is an explicitly trusted
 * server-authored HTML slot and must never receive user-supplied HTML.
 */
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const localHref = (value) => {
  const href = String(value || '/');
  return /^(?:\/(?!\/)|#[A-Za-z0-9_-])/.test(href) && !/[\u0000-\u0020\\]/.test(href)
    ? escapeHTML(href) : '/';
};

const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const symbol = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M6 19V6l4-1v14m4 0V4l4 2v13M4 20h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Original product identifiers, rendered in the inherited Saro icon slots.
const productPaths={atlas:'M3 18 8 6l5 12 4-14 4 14M3 18h18',meridian:'M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0',aegis:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6',strata:'m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',signet:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h4',relay:'M3 7h15m-4-4 4 4-4 4M21 17H6m4-4-4 4 4 4',nexus:'M4 4h6v6H4zM14 14h6v6h-6zM14 4h6v6h-6zM4 14h6v6H4zM10 7h4M7 10v4M17 10v4M10 17h4'};
const productIcon=id=>productPaths[id]?`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="${productPaths[id]}" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`:symbol;

/** Saro Product Links: list → link → icon tile + text; Asset palette adapter. */
export function renderProductMenu(items = []) {
  return `<div class="sw-source-product-menu" data-source-fragment="saro-product-links">${items.map((item) => `
    <a class="sw-source-product-link" href="${localHref(item.href)}" data-product="${escapeHTML(item.id || '')}"${item.current?' aria-current="page"':''}>
      <span class="sw-source-product-icon">${productIcon(item.id)}</span>
      <span class="sw-source-product-copy"><span class="sw-source-product-name">${escapeHTML(item.name)}</span><span class="sw-source-product-summary">${escapeHTML(item.summary)}</span>${item.status ? `<span class="sw-source-product-status">${escapeHTML(item.status)}</span>` : ''}</span>
      <span class="sw-source-product-arrow">${arrow}</span>
    </a>`).join('')}</div>`;
}

/** Saro Post Grid/item/title/excerpt/meta, without template photos or dates. */
export function renderEditorialCards(items = []) {
  return `<div class="sw-source-editorial-grid" data-source-fragment="saro-post-grid">${items.map((item) => `
    <a class="sw-source-editorial-card" href="${localHref(item.href)}">
      <h3 class="sw-source-editorial-title">${escapeHTML(item.title)}</h3>
      <p class="sw-source-editorial-excerpt">${escapeHTML(item.body)}</p>
      <span class="sw-source-editorial-meta"><span>${escapeHTML(item.label || 'Read the perspective')}</span>${arrow}</span>
    </a>`).join('')}</div>`;
}

/**
 * Verity Product tour: text/intro + visual/UI composition.
 * body is trusted HTML authored by the page renderer, never an input field.
 */
export function renderProductFrame({ title = '', subtitle = '', body = '' } = {}) {
  return `<div class="sw-source-product-frame" data-source-fragment="verity-product-tour">
    <div class="sw-source-frame-text"><div class="sw-source-frame-intro"><h3 class="sw-source-frame-title">${escapeHTML(title)}</h3>${subtitle ? `<p class="sw-source-frame-description">${escapeHTML(subtitle)}</p>` : ''}</div></div>
    <div class="sw-source-frame-visual"><div class="sw-source-frame-ui">${String(body)}</div></div>
  </div>`;
}
