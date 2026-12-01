export const escape = value => String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const jsonScript = value => JSON.stringify(value).replaceAll('<','\\u003c');
export const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
export const action=(label,href,secondary=false)=>`<a class="sw-button${secondary?' sw-button-secondary':''}" href="${escape(href)}">${escape(label)}${arrow}</a>`;
export const status = text => `<span class="sw-status">${escape(text)}</span>`;
export function heading(title,description='',label=''){return `<div class="sw-section-heading">${label?status(label):''}<h2>${escape(title)}</h2>${description?`<p>${escape(description)}</p>`:''}</div>`}
