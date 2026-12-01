/** Strand ParticleGridThreeJSV2 source port. Originals remain immutable. */
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const strandAtmosphereSource = Object.freeze({
  source: 'references/four-template/strand/assets/44591d2f.js',
  component: 'ParticleGridThreeJSV2',
  vertexSha256: '7a169e29b136027393debfdc5006d450e02f71d13895919c016accc588156ff2',
  fragmentSha256: '37abc5d8f0543a23f04013742c3882abcc16d9727724418bf1f632d7243e2306',
  poster: '/__four-asset/strand/ab15e709.png',
  dispersion: '/__four-asset/strand/60295035.png',
});
export const strandAtmosphereAssets = Object.freeze({
  '/__four-asset/strand/ab15e709.png': 'references/four-template/strand/assets/ab15e709.png',
  '/__four-asset/strand/60295035.png': 'references/four-template/strand/assets/60295035.png',
});
/** Continuous, viewport-bounded motion. `duration` is retained for markup compatibility only. */
export function renderStrandAtmosphere({id='strand-atmosphere', duration=12, autoplay=true}={}) {
  const seconds=Math.max(1,Math.min(20,Number(duration)||12));
  return `<figure class="strand-atmosphere" data-strand-atmosphere data-strand-duration="${seconds}" data-strand-autoplay="${autoplay?'true':'false'}" id="${escape(id)}"><img class="strand-atmosphere__poster" src="${strandAtmosphereSource.poster}" width="1400" height="600" alt="" decoding="async"><div class="strand-atmosphere__mount" data-strand-mount aria-hidden="true"></div><figcaption class="strand-atmosphere__caption">An architectural study in light and motion.</figcaption><button class="strand-atmosphere__control" type="button" data-strand-toggle hidden aria-pressed="false" aria-label="Pause background motion" title="Pause background motion"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5.5 3.5v9m5-9v9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg></button><span class="strand-atmosphere__status" data-strand-status role="status"></span></figure>`;
}
