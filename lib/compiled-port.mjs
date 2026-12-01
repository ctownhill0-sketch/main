/**
 * Narrow transport adapter for the supplied Asset compiled browser modules.
 * Original files remain untouched. Exact anchors fail closed when the supplied
 * source changes; never use global Asset/Framer substring substitutions here.
 */
const OPEN = new Map([['(', ')'], ['[', ']'], ['{', '}']]);
const CLOSE = new Set(OPEN.values());
const IDENTIFIER_START = /[A-Za-z_$\u0080-\uffff]/;
const IDENTIFIER_PART = /[\w$\u0080-\uffff]/;
const REGEX_KEYWORDS = new Set(['return', 'throw', 'case', 'delete', 'void', 'typeof', 'new', 'in', 'instanceof', 'yield', 'await', 'of', 'else', 'do']);
const CONTROL_KEYWORDS = new Set(['if', 'while', 'for', 'with', 'switch', 'catch']);
const syntaxError = (message, offset) => new SyntaxError(`${message} at source offset ${offset}`);

function quotedEnd(text, offset, quote) {
  for (let cursor = offset + 1; cursor < text.length; cursor += 1) {
    if (text[cursor] === '\\') { cursor += 1; continue; }
    if (text[cursor] === quote) return cursor;
    if (text[cursor] === '\n' || text[cursor] === '\r') throw syntaxError('Unterminated JavaScript string', offset);
  }
  throw syntaxError('Unterminated JavaScript string', offset);
}

function regexpEnd(text, offset) {
  let inClass = false;
  for (let cursor = offset + 1; cursor < text.length; cursor += 1) {
    const character = text[cursor];
    if (character === '\\') { cursor += 1; continue; }
    if (character === '\n' || character === '\r') throw syntaxError('Unterminated regular expression', offset);
    if (character === '[') inClass = true;
    else if (character === ']') inClass = false;
    else if (character === '/' && !inClass) {
      while (IDENTIFIER_PART.test(text[cursor + 1] || '') && cursor + 1 < text.length) cursor += 1;
      return cursor;
    }
  }
  throw syntaxError('Unterminated regular expression', offset);
}

function templateEnd(text, offset) {
  for (let cursor = offset + 1; cursor < text.length; cursor += 1) {
    if (text[cursor] === '\\') { cursor += 1; continue; }
    if (text[cursor] === '`') return cursor;
    if (text[cursor] === '$' && text[cursor + 1] === '{') cursor = delimitedEnd(text, cursor + 1);
  }
  throw syntaxError('Unterminated template literal', offset);
}

/** Scan nested code, including literal/template/comment/regexp boundaries. */
function delimitedEnd(text, opening) {
  if (!OPEN.has(text[opening])) throw syntaxError('Expected an opening delimiter', opening);
  const stack = [{ close: OPEN.get(text[opening]), kind: 'root' }];
  let expressionAllowed = true;
  let previous = '';
  let pendingFunction = null;
  for (let cursor = opening + 1; cursor < text.length; cursor += 1) {
    const character = text[cursor];
    if (/\s/.test(character)) continue;
    if (character === '"' || character === "'") {
      cursor = quotedEnd(text, cursor, character); expressionAllowed = false; previous = 'literal'; continue;
    }
    if (character === '`') {
      cursor = templateEnd(text, cursor); expressionAllowed = false; previous = 'literal'; continue;
    }
    if (character === '/' && text[cursor + 1] === '/') {
      const end = text.indexOf('\n', cursor + 2); cursor = end === -1 ? text.length : end; continue;
    }
    if (character === '/' && text[cursor + 1] === '*') {
      const end = text.indexOf('*/', cursor + 2);
      if (end === -1) throw syntaxError('Unterminated block comment', cursor);
      cursor = end + 1; continue;
    }
    if (character === '/' && expressionAllowed) {
      cursor = regexpEnd(text, cursor); expressionAllowed = false; previous = 'literal'; continue;
    }
    if (IDENTIFIER_START.test(character)) {
      const start = cursor;
      while (cursor + 1 < text.length && IDENTIFIER_PART.test(text[cursor + 1])) cursor += 1;
      const token = text.slice(start, cursor + 1);
      if (token === 'function') pendingFunction = ['{', ';', 'block}', 'else'].includes(previous) ? 'declaration' : 'expression';
      previous = token;
      expressionAllowed = REGEX_KEYWORDS.has(previous); continue;
    }
    if (/[0-9]/.test(character)) {
      while (cursor + 1 < text.length && /[\w.]/.test(text[cursor + 1])) cursor += 1;
      expressionAllowed = false; previous = 'literal'; continue;
    }
    if (OPEN.has(character)) {
      let kind = 'expression';
      if (character === '(' && CONTROL_KEYWORDS.has(previous)) kind = 'control';
      else if (character === '(' && pendingFunction) { kind = `function-${pendingFunction}`; pendingFunction = null; }
      else if (character === '{' && previous === 'function-expression)') kind = 'function-value';
      else if (character === '{' && ['=>', ')', 'control)', 'function-declaration)', 'else', 'try', 'finally', 'do', ';'].includes(previous)) kind = 'block';
      stack.push({ close: OPEN.get(character), kind });
      expressionAllowed = true; previous = character; continue;
    }
    if (CLOSE.has(character)) {
      const entry = stack.pop();
      if (!entry || entry.close !== character) throw syntaxError(`Unbalanced closing delimiter ${character}`, cursor);
      if (!stack.length) return cursor;
      expressionAllowed = entry.kind === 'control' || entry.kind === 'block';
      previous = entry.kind === 'control' ? 'control)' : entry.kind.startsWith('function-') && character === ')' ? `${entry.kind})` : entry.kind === 'block' ? 'block}' : character;
      continue;
    }
    const pair = text.slice(cursor, cursor + 2);
    if (pair === '=>') { cursor += 1; expressionAllowed = true; previous = '=>'; continue; }
    if (pair === '++' || pair === '--') { cursor += 1; expressionAllowed = false; previous = pair; continue; }
    expressionAllowed = character !== '.';
    previous = character;
  }
  throw syntaxError(`Unclosed delimiter ${text[opening]}`, opening);
}

function uniqueOffset(text, needle) {
  if (typeof text !== 'string' || typeof needle !== 'string' || needle.length === 0) throw new TypeError('Source text and a non-empty exact needle are required');
  const start = text.indexOf(needle);
  if (start === -1) throw new Error(`Compiled source anchor not found: ${needle}`);
  if (text.indexOf(needle, start + 1) !== -1) throw new Error(`Ambiguous compiled source anchor: ${needle}`);
  return start;
}

/**
 * Replace one whole JSX factory call beginning at an exact, unique prefix.
 * Balanced scanning deliberately ignores delimiters in strings, escaped and
 * interpolated templates, comments, and regular-expression character classes.
 */
export function getJSXCall(text, needle) {
  const start = uniqueOffset(text, needle);
  const relativeOpening = needle.indexOf('(');
  if (relativeOpening < 1 || !/^[\w$.]+$/.test(needle.slice(0, relativeOpening))) throw new TypeError('The exact needle must begin at a JSX factory call');
  const opening = start + relativeOpening;
  const end = delimitedEnd(text, opening);
  if (end < start + needle.length - 1) throw new Error(`Compiled source anchor extends beyond its JSX call: ${needle}`);
  return text.slice(start, end + 1);
}

export function replaceJSXCall(text, needle, replacement) {
  if (typeof replacement !== 'string') throw new TypeError('JSX call replacement must be a string');
  const source = getJSXCall(text, needle);
  const start = uniqueOffset(text, needle);
  return text.slice(0, start) + replacement + text.slice(start + source.length);
}

function replaceExact(text, needle, replacement) {
  const start = uniqueOffset(text, needle);
  return text.slice(0, start) + replacement + text.slice(start + needle.length);
}

const literal = (value) => JSON.stringify(String(value)).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const nativeHTML = (factory, tag, className, html, id) => `${factory}(${literal(tag)},{${id ? `id:${literal(id)},` : ''}className:${literal(className)},dangerouslySetInnerHTML:{__html:${literal(html)}}})`;
const homeModule = 'wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs';
const sharedModule = 'toplevel-deps.CnPAO8sJ.mjs';

// Source call → original anchor ID. Reviews accepts the public principles copy.
const sectionMap = [
  { keys: ['overview'], id: 'overview', name: 'Overview', className: 'framer-1qvm92m' },
  { keys: ['features'], id: 'features', name: 'Features', className: 'framer-9exbzq' },
  { keys: ['integrations'], id: 'integrations', name: 'Integrations', className: 'framer-u1p1r9' },
  { keys: ['benefits'], id: 'benefits', name: 'Benefits', className: 'framer-4i19r' },
  { keys: ['about'], id: 'about', name: 'About', className: 'framer-k7ug20' },
  { keys: ['principles', 'testimonials', 'reviews'], id: 'reviews', name: 'Reviews', className: 'framer-rvnq4w' },
  { keys: ['pricing'], id: 'pricing', name: 'Pricing', className: 'framer-5nlz5b' },
  { keys: ['compliance'], id: 'compliance', name: 'Compliance', className: 'framer-dc1k8l' },
  { keys: ['faq'], id: 'faq', name: 'FAQ', className: 'framer-17mjisp' },
];

function sectionHTML(sections, keys) {
  const supplied = keys.filter((key) => Object.hasOwn(sections, key));
  if (supplied.length === 0) return undefined;
  for (const key of supplied) if (typeof sections[key] !== 'string') throw new TypeError(`sections.${key} must contain trusted server-authored HTML`);
  if (supplied.some((key) => sections[key] !== sections[supplied[0]])) throw new Error(`Conflicting compiled section aliases: ${supplied.join(', ')}`);
  return sections[supplied[0]];
}

/**
 * Adapt only the verified Asset Home and shared layout module basenames.
 * HTML slots are trusted server render output, never untrusted external data.
 * Optional section values leave the original section alone when not supplied.
 * Every supplied replacement must find exactly one original JSX call.
 */
export function adaptCompiledSource(text, relative, { header, footer, hero, homeHero, sections = {}, assetSections, afterSections = {} } = {}) {
  if (typeof text !== 'string' || typeof relative !== 'string') throw new TypeError('Compiled module text and relative path are required');
  if (!sections || typeof sections !== 'object' || Array.isArray(sections)) throw new TypeError('sections must be a trusted HTML map');
  const basename = relative.replaceAll('\\', '/').split('/').at(-1);
  if (basename === sharedModule) {
    let adapted = text;
    if (header !== undefined) {
      if (typeof header !== 'string') throw new TypeError('header must contain trusted server-authored HTML');
      adapted = replaceJSXCall(adapted, 's(Z,{height:`100%`,id:`yAfVynuJk`', nativeHTML('s', 'div', 'sw-compiled-header', header));
    }
    if (footer !== undefined) {
      if (typeof footer !== 'string') throw new TypeError('footer must contain trusted server-authored HTML');
      adapted = replaceJSXCall(adapted, 's(K,{height:`100%`,id:`I4U1VK9ot`', nativeHTML('s', 'div', 'sw-compiled-footer', footer));
    }
    return adapted;
  }
  if (basename !== homeModule) return text;
  let adapted = text;
  // Reuse the complete original JSX calls in the same source module and scope.
  // Their component definitions, responsive CSS, images and motion stay owned
  // by Asset. Only section copy and private illustration labels are adapted.
  const originals = assetSections ? {
    intelligence: assetSections.intelligence(getJSXCall(text, 'm(x.section,{className:`framer-1qvm92m`,"data-framer-name":`Overview`')),
    infrastructure: assetSections.infrastructure(getJSXCall(text, 'm(x.section,{className:`framer-9exbzq`,"data-framer-name":`Features`')),
  } : null;
  // Replace only the original NASDAQ/trading artwork's responsive image call.
  // The source frame class retains its exact proportions and breakpoints.
  if(hero!==undefined){
    if(typeof hero!=='string')throw new TypeError('hero must contain trusted server-authored HTML');
    adapted=replaceJSXCall(adapted,'h(B,{breakpoint:b,overrides:{Ue6QXWSr_:{background:{alt:``,fit:`fill`,loading:M((l?.y||0)+0+0+48+0+0+342.8),pixelHeight:3840,pixelWidth:7136',nativeHTML('h','div','framer-1cfeb4q sw-atlas-hero-slot',hero));
  }
  for (const section of sectionMap) {
    const html = sectionHTML(sections, section.keys);
    if (html === undefined) continue;
    const needle = `m(x.section,{className:\`${section.className}\`,"data-framer-name":\`${section.name}\``;
    let replacement = nativeHTML('h', 'section', 'sw-section sw-source-section', html, section.id);
    if(assetSections?.restore){
      if(section.id==='overview')replacement=`m(i,{children:[${replacement},${originals.intelligence}]})`;
      else if(section.id==='features')replacement=originals.infrastructure;
      else replacement=assetSections.restore(getJSXCall(text,needle),section.id);
    }else{
      if (originals && section.id === 'overview') replacement = `m(i,{children:[${replacement},${originals.intelligence}]})`;
      if (originals && section.id === 'pricing') replacement = `m(i,{children:[${originals.infrastructure},${replacement}]})`;
    }
    if(Object.hasOwn(afterSections,section.id)){
      if(typeof afterSections[section.id]!=='string')throw new TypeError('afterSections must contain trusted server-authored HTML');
      replacement=`m(i,{children:[${replacement},${nativeHTML('h','section','sw-section sw-source-section',afterSections[section.id],'product-ecosystem')}]})`;
    }
    adapted = replaceJSXCall(adapted, needle, replacement);
  }
  if (Object.hasOwn(sections, 'closing')) {
    if (typeof sections.closing !== 'string') throw new TypeError('sections.closing must contain trusted server-authored HTML');
    const needle = 'm(Qo,{__framer__animate:{transition:$},__framer__animateOnce:!0,__framer__enter:Q,__framer__styleAppearEffectEnabled:!0,__framer__threshold:.5,__perspectiveFX:!1,__targetOpacity:1,className:`framer-mr7o1o`';
    adapted = replaceJSXCall(adapted, needle, assetSections?.restore?assetSections.restore(getJSXCall(text,needle),'closing'):nativeHTML('h', 'section', 'sw-section sw-source-section', sections.closing, 'cta'));
  }
  // Preserve the actual Hero JSX and original source button components/layout.
  // Only these two uniquely identified CTA records and contact link resolution
  // change. The latter keeps all three original responsive overrides local.
  adapted = replaceExact(adapted,
    'h(ke,{GM_bp0dJc:`https://framer.link/CsDpB9T`,height:`100%`,id:`jtobshkjO`,layoutId:`jtobshkjO`,nm7OctxYa:`Get started now`',
    'h(ke,{GM_bp0dJc:`/atlas`,height:`100%`,id:`jtobshkjO`,layoutId:`jtobshkjO`,nm7OctxYa:`Explore Atlas`');
  adapted = replaceExact(adapted,
    'h(ve,{links:[{href:{webPageId:`G9l6HTB3t`},implicitPathVariables:void 0},{href:{webPageId:`G9l6HTB3t`},implicitPathVariables:void 0},{href:{webPageId:`G9l6HTB3t`},implicitPathVariables:void 0}]',
    'h(ve,{links:[{href:`/contact`,implicitPathVariables:void 0},{href:`/contact`,implicitPathVariables:void 0},{href:`/contact`,implicitPathVariables:void 0}]');
  adapted = replaceExact(adapted,
    'h(ke,{GM_bp0dJc:e[0],height:`100%`,id:`Kt0jRKddM`,layoutId:`Kt0jRKddM`,nm7OctxYa:`Contact us`',
    'h(ke,{GM_bp0dJc:e[0],height:`100%`,id:`Kt0jRKddM`,layoutId:`Kt0jRKddM`,nm7OctxYa:`Request a briefing`');
  if(homeHero!==undefined){
    if(typeof homeHero!=='string')throw new TypeError('homeHero must contain trusted server-authored HTML');
    adapted=replaceJSXCall(adapted,'m(x.header,{className:`framer-1e8i6tz`,"data-framer-name":`Hero`',nativeHTML('h','header','sw-platform-hero-root',homeHero,'top'));
  }
  return adapted;
}
