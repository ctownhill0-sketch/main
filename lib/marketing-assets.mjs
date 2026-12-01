/** Exact public illustration allowlist. No reference directory is public wholesale. */
export const marketingAssets=Object.freeze(Object.fromEntries([
 ...['36ed3f58.jpg','ae347d84.jpg','70b82966.jpg','ac7a18de.jpg','2174b64b.jpg','2d482299.jpg','a75979b0.jpg','28e38e09.jpg','1b409c36.jpg','c587ff7b.jpg','e20699b7.jpg','2a146982.jpg','1f3a9eb4.jpg','5bea76ed.jpg','3686f60a.jpg'].map(file=>['/__story-asset/augment/'+file,'references/simplification/augment/assets/'+file]),
 // 20 Nov 2026: 8f6e5938 (scales and gavel) retired from public delivery; 3686f60a added as the
 // people-free Aegis closing photograph. (22a7b88e was tried for Meridian but is a perceptual
 // duplicate of a75979b0, Signet's close, so it is not served.)
 ...['aba2d01c.jpg','c72af580.jpg','3f6435bf.jpg','bb67079f.jpg'].map(file=>['/__story-asset/ballance/'+file,'references/simplification/ballance/assets/'+file]),
 ...['dbe09528.jpg','5deac810.jpg','60c6ce3a.jpg','e5e57c00.jpg','c0fd3c23.jpg'].map(file=>['/__story-asset/crewmate/'+file,'references/simplification/crewmate/assets/'+file]),
]));

/** Responsive pairs (19 Nov 2026): the same photograph as a 1024px and a 2048px original file
 * (dHash distance 0). Phones receive the 1024px file; wide/retina screens the 2048px one. */
export const responsivePairs=Object.freeze({'5bea76ed':'ac7a18de','2a146982':'2d482299','1f3a9eb4':'2174b64b'});
export function responsiveAttrs(src,sizes='(max-width: 700px) 100vw, 1200px'){const m=String(src).match(/^\/__story-asset\/augment\/([a-f0-9]{8})\.jpg$/),low=m&&responsivePairs[m[1]];return low?` srcset="/__story-asset/augment/${low}.jpg 1024w, ${src} 2048w" sizes="${sizes}"`:''}
