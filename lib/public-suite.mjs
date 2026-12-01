import {readFileSync} from 'node:fs';
import {industries} from '../content/industry-solutions.mjs';
import {arrow} from './html.mjs';
const source=readFileSync(new URL('../components/saro-suite.html',import.meta.url),'utf8');
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderPublicSuite(){
 return `<div class="sw-public-suite" data-public-source="saro-home-suite">${source}<div class="sw-suite-directions"><p>Atlas is the flagship in development. The wider product directions are illustrative development concepts, not operational services.</p><div><a href="/products/signet">Signet · Institutional identity ${arrow}</a><a href="/products/nexus">Nexus · Planned infrastructure ${arrow}</a></div></div><div class="sw-suite-industries"><h3>Built around institutional questions.</h3><nav aria-label="Explore institutional solutions">${industries.map(x=>`<a href="/solutions/${escape(x.id)}">${escape(x.name)}${arrow}</a>`).join('')}</nav><p>Intended applications · No customer or deployment claims</p></div></div>`;
}
