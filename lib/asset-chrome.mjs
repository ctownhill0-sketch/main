import {readFileSync} from 'node:fs';
const footer=readFileSync(new URL('../components/asset-footer.html',import.meta.url),'utf8');
export const renderAssetFooter=()=>footer+`<nav class="six-footer-links" aria-label="Institutional information"><a href="/security">Security & governance</a><a href="/enterprise">Enterprise</a><a href="/documentation">Documentation</a><a href="/resources">Resources</a><a href="/integrations">Integrations</a></nav>`;
