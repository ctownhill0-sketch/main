import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

// Read-only source inspection. The only writes are generated inventory documents.
// No captured browser module is evaluated by this inventory generator.
const cwd = process.cwd();
// Original donor ZIPs live in private archive storage, not in Git. Point FRAMER_ARCHIVE_DIR at them.
const archiveDir = process.env.FRAMER_ARCHIVE_DIR || path.join(process.env.HOME || "", "Downloads");
const out = path.join(cwd, 'docs/asset-integrity');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const rel = value => path.relative(cwd, value).split(path.sep).join('/');
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home';
const unique = values => [...new Set(values)];
const sourceConfigs = [
  { name: 'asset', root: 'site', zip: path.join(archiveDir, 'asset-copy-site.zip') },
  { name: 'saro', root: 'references/saro', zip: path.join(archiveDir, 'saro-copy-site.zip') },
  { name: 'verity', root: 'references/verity', zip: path.join(archiveDir, 'verity-copy-site.zip') },
];
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  }).sort();
}
function lexicalObjects(text) {
  const objects = [], stack = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < text.length) {
        if (text[i] === '\\') { i += 2; continue; }
        if (text[i] === quote) break;
        i++;
      }
    } else if (ch === '/' && text[i + 1] === '/') {
      i = text.indexOf('\n', i + 2);
      if (i < 0) break;
    } else if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 1;
    } else if (ch === '{') {
      const match = text.slice(Math.max(0, i - 240), i).match(/function\s+([\w$]+)\([^{}]*\)$/);
      const object = { start: i, end: null, parent: stack.at(-1), functionName: match?.[1] || null };
      objects.push(object); stack.push(object);
    } else if (ch === '}' && stack.length) stack.pop().end = i;
    i++;
  }
  return objects.filter(object => object.end !== null);
}
function enclosing(objects, offset) {
  let low = 0, high = objects.length;
  while (low < high) { const mid = (low + high) >> 1; if (objects[mid].start <= offset) low = mid + 1; else high = mid; }
  let object = objects[low - 1];
  while (object && object.end < offset) object = object.parent;
  return object;
}
function nearestFunction(object) {
  while (object) { if (object.functionName) return object.functionName; object = object.parent; }
  return null;
}
function literalValues(raw) {
  return [...raw.matchAll(/(?:`([^`]*)`|"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*(?:\\.[^'\\]*)*)')/g)].map(match => match[1] ?? match[2] ?? match[3]);
}
function registration(text, variable, offset, objects) {
  const escaped = variable.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rest = text.slice(offset);
  const m = rest.match(new RegExp(`\\b[\\w$]+\\(${escaped},\\{`));
  if (!m || m.index > 4000) return null;
  const start = offset + m.index + m[0].length - 1;
  const object = objects.find(item => item.start === start);
  if (!object) return null;
  const raw = text.slice(object.start, object.end + 1);
  const controls = [];
  for (const options of raw.matchAll(/options:\[([^\]]*)\](?:,optionTitles:\[([^\]]*)\])?/g)) {
    const field = enclosing(objects,start + options.index);
    const fieldText = field ? text.slice(field.start,field.end + 1) : '';
    controls.push({ options: literalValues(options[1]), optionTitles: options[2] ? literalValues(options[2]) : [], title: fieldText.match(/title:`([^`]+)`/)?.[1] || null });
  }
  return { offset: start, sha256: sha(raw), controls, source: raw };
}
function sourceCategory(label, route = '') {
  const name = `${label} ${route}`.toLowerCase();
  if (/sign.?in|sign.?up|account\/auth/.test(name)) return 'account/auth templates';
  if (/404|not found|not-found|loupe/.test(name)) return 'utility/404';
  if (/footer/.test(name)) return 'footers';
  if (/nav|header|hamburger|menu/.test(label.toLowerCase())) return 'navigation/menus';
  if (/faq|question/.test(label.toLowerCase())) return 'FAQs';
  if (/testimon|quote|proof|logo|investor|backed|trusted|voices/.test(label.toLowerCase())) return 'proofs/testimonials';
  if (/pric|compare|plan|billing|fee|cashback|estimator/.test(label.toLowerCase())) return 'pricing/comparison';
  if (/form|contact|submit|newsletter|apply|reply slip/.test(label.toLowerCase())) return 'forms';
  if (/article|blog|post|release|changelog|legal|terms|privacy|case |cases|stories|story letter/.test(label.toLowerCase())) return 'CMS/editorial';
  if (/lenis|smooth|loader|background|glow|shader/.test(label.toLowerCase())) return 'ambient backgrounds/motion';
  if (/tag|label|topic|letter/.test(label.toLowerCase())) return 'typography/labels';
  if (/button|switch|segmented|filter|cursor/.test(label.toLowerCase())) return 'buttons/controls';
  if (/scroll|sticky|workspace|timeline|milestone/.test(label.toLowerCase())) return 'scroll/sticky';
  if (/dashboard|tour|showcase|conversation|request|approval|cited|decision|draft|connect|product|phone|folder/.test(label.toLowerCase())) return 'interface and product showcases';
  if (/chart|counter|number|metric|analytics|earnings|converter/.test(label.toLowerCase())) return 'data visualization';
  if (/card|grid|bento|team|role|value|habit|office|integration/.test(label.toLowerCase())) return 'cards/grids';
  if (/flow|canvas|calm|hero|scene|visual/.test(label.toLowerCase())) return 'animated illustrations';
  return 'cards/grids';
}
const primitiveNames = new Set(`Loader Pinwheel|Layers|Landmark|Boxes|Shield Check|Lock Open|Scan Eye|Network|Book Check|Workflow|Mails|Phone Call|Hamburger|Linkedin|Instagram|Caret Right|Asterisk|Seal|Wallet|Envelope Simple|X|Caret Down|Circle Notch|Check|List|Sparkle|Bank|Credit Card|Arrow Up Right|Paper Plane Tilt|Arrows Left Right|Chat Circle|Book Open|Vault|Lock Simple|Circles Four|Arrows Clockwise|Chart Bar|Magnifying Glass|Warning|Cloud|Arrow Up|Lock Key|Arrow Left|Calendar Check|Fingerprint Simple|Currency Cny|Eye|Airplane Tilt|Currency Dollar Simple|Arrow Down Left|Lightbulb|Currency Eur|Currency Jpy|Currency Inr|Package|Fire|Flask|Heartbeat|Briefcase|Leaf|Truck|Code|Waves|Contactless Payment|Buildings|Currency Ngn|Currency Dollar|Currency Gbp|Seal Check|Club|Question|Signpost|Compass|Fork Knife|Prohibit|Swap|Check Circle|House|Currency Krw|Handshake|Flag Checkered|Path|Globe Hemisphere West|Snowflake|Trend Up|Star|Qr Code|File Text|Plugs Connected|Laptop|Storefront|Chart Line Up|Quotes|Receipt|Cookie|Users|Chart Pie Slice|File Xls|Files|Clock Counter Clockwise|Calculator|Anchor|Wind|Coffee|Hourglass|Target|Milestone|Map Pin|Linkedin Logo|Puzzle Piece|Megaphone|Globe|Sun|Mountains|Butterfly|Hand Coins|Device Mobile|Brackets Curly|Coins|Terminal Window|Link|Bell Ringing|Plus|Squares Four|Lightning|Users Three|Minus|Flow Arrow|Clock|Play|Kanban|Smiley|Bell|Thumbs Up|User Check|Download Simple|Note Pencil|Calendar Blank|Table|Tray|Gear|Sun Horizon|Arrow Right|Lifebuoy`.split('|'));
const omittedRuntimeNames = /Context$|^motion\.|^Text$|^Framer$|^Badge$/;
const allBlocks = [], primitiveComponents = [], pageCompositions = [], templates = [], sourceFiles = [], namedNodes = [];
// These source code components have actual property-control registrations but
// no .displayName. Labels below describe inspected behavior; they are not
// misrepresented as original exported component names.
const customComponentDescriptors = [
  ['asset','wl9lPlr','Ka','Responsive directional ticker','ambient backgrounds/motion'],
  ['saro','3Nj6VcmzN','lt','404 breakout game','utility/404'],
  ['verity','VerityPrice.','h','Animated price text','data visualization'],
  ['verity','V2Su3HZ5','I','404 animated loupe','utility/404'],
  ['verity','W3unyt9d','Ze','Interactive price estimator calculator','pricing/comparison'],
  ['verity','waJaSnDO','vt','Animated integration patch panel','animated illustrations'],
  ['verity','-9N_4_F','ha','Synchronized progress ring','animated illustrations'],
  ['verity','-9N_4_F','tl','Animated highlighted letter text','typography/labels'],
  ['verity','-9N_4_F','rl','Animated signature image','animated illustrations'],
  ['verity','-9N_4_F','bl','Story autoplay controller','ambient backgrounds/motion'],
  ['verity','-9N_4_F','Sl','Typed reference label','typography/labels'],
  ['verity','-9N_4_F','vu','Story progress tick','animated illustrations'],
  ['verity','-9N_4_F','Dd','Assistant answer dashboard visual','interface and product showcases'],
  ['verity','-9N_4_F','Gd','Inbox review dashboard visual','interface and product showcases'],
  ['verity','-9N_4_F','uf','Overview statistics dashboard visual','interface and product showcases'],
  ['verity','-9N_4_F','Tf','Pipeline board dashboard visual','interface and product showcases'],
  ['verity','-9N_4_F','Uf','Records table dashboard visual','interface and product showcases'],
  ['verity','-9N_4_F','op','Workflow run canvas visual','interface and product showcases'],
  ['verity','-9N_4_F','xm','Responsive feature carousel','scroll/sticky'],
  ['verity','-9N_4_F','Tm','Animated metric counter','data visualization'],
  ['verity','-9N_4_F','Om','Animated locking padlock','animated illustrations'],
  ['verity','-9N_4_F','Pm','Rotating customer logo grid','proofs/testimonials'],
  ['verity','-9N_4_F','Ym','Animated tick dial','animated illustrations'],
  ['verity','kNh_nppF','qe','Interactive geometric value illustration','animated illustrations'],
  ['verity','kNh_nppF','dt','Timezone clock and offset','data visualization'],
  ['verity','kNh_nppF','Sn','Face inline headline','typography/labels'],
  ['verity','kNh_nppF','Tn','Grouped team photo wipe','animated illustrations'],
  ['verity','kNh_nppF','On','Animated founder letter text','typography/labels'],
  ['verity','nzpvBEp','Ot','Interactive careers door','animated illustrations'],
  ['verity','toplevel-deps.','xn','Animated footer wordmark','typography/labels'],
  ['verity','toplevel-deps.','cr','Template purchase overlay','buttons/controls'],
  ['verity','GsHcQR2','Me','Application CV upload field','forms'],
];
const registeredCustomIds = new Set();
const publicMappings = [
  {source:'saro',label:'Navigation',destination:'/platform',files:['lib/source-components.mjs','runtime/source-components.css'],kind:'SELECTED_CSS_RECONSTRUCTION',detail:'Product Links declarations and native links; not the original Navigation component or mega-menu runtime.'},
  {source:'saro',label:'Product Tour',destination:'/atlas',files:['runtime/product-experiences.css'],kind:'SELECTED_CSS_ADAPTATION',detail:'Selected rail/stage declarations; domain interaction is authored.'},
  {source:'saro',label:'Latest Posts',destination:'/insights',files:['lib/source-components.mjs','runtime/source-components.css'],kind:'SELECTED_CSS_ADAPTATION',detail:'Post Grid roles and responsive declarations; not the full source CMS runtime.'},
  {source:'verity',label:'Flow tour',destination:'/atlas',files:['lib/atlas-experience.mjs','runtime/atlas-experience.css'],kind:'SELECTED_HIERARCHY_RECONSTRUCTION',detail:'Selected intro/visual/UI hierarchy; three-state native domain behavior is authored.'},
  {source:'verity',label:'Dashboard',destination:'/products/meridian',files:['lib/product-experiences.mjs','runtime/product-experiences.css'],kind:'SELECTED_CSS_ADAPTATION',detail:'Container/header/tab declarations; domain records, charts and reducers are authored.'},
  {source:'verity',label:'Story tab',destination:'/products/nexus',files:['lib/product-experiences.mjs','runtime/product-experiences.css'],kind:'SELECTED_CSS_ADAPTATION',detail:'Selected tab declarations; architecture selection is authored.'},
  {source:'verity',label:'Decision',destination:'/products/relay',files:['lib/workflow-experiences.mjs','runtime/workflow-experiences.css'],kind:'SELECTED_CSS_ADAPTATION',detail:'Request detail/choice declarations; manual permission/history reducer is authored.'},
];
const zipInventory = JSON.parse(execFileSync('python3', ['-c', `import json,zipfile,hashlib,sys,os\nout=[]\nfor p in sys.argv[1:]:\n data=open(p,'rb').read()\n with zipfile.ZipFile(p) as z:\n  rows=z.infolist(); bad=z.testzip(); paths=[i.filename for i in rows if not i.is_dir()]\n  unsafe=[n for n in paths if n.startswith('/') or '..' in n.replace('\\\\','/').split('/')]\n  out.append({'path':p,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'crc': 'PASS' if bad is None else 'FAIL','firstBadEntry':bad,'entries':len(rows),'fileEntries':len(paths),'uniqueFilePaths':len(set(paths)),'duplicatePathEntries':len(paths)-len(set(paths)),'uncompressedBytesIncludingDuplicateEntries':sum(i.file_size for i in rows),'unsafePaths':unsafe})\nprint(json.dumps(out))`, ...sourceConfigs.map(config => config.zip)], { encoding: 'utf8', maxBuffer: 1024 * 1024 }));

for (const config of sourceConfigs) {
  const root = path.join(cwd, config.root), files = walk(root);
  const sourceHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
  const captureResourceMap=JSON.parse(sourceHtml.match(/var M=(\{.*?\});/s)?.[1]||'{}');
  function assetReferences(raw) {
    const urls=unique([...raw.matchAll(/https:\/\/(?:framerusercontent\.com\/(?:images|assets)|fonts\.gstatic\.com)\/[^`"'\s<>]+/g)].map(match=>match[0].replace(/\\$/,'')));
    return urls.map(url=>{
      let local=null;
      try {
        const parsed=new URL(url);
        const fallback=Object.entries(captureResourceMap).find(([key])=>key.split('?')[0]===parsed.pathname&&!key.includes('scale-down-to='));
        const captured=captureResourceMap[parsed.pathname+parsed.search]||captureResourceMap[parsed.pathname]||fallback?.[1];
        local=captured?path.join(root,captured):path.join(root,'assets',parsed.hostname,parsed.pathname);
      } catch {}
      const present=!!local&&fs.existsSync(local);
      return {url,localFile:present?rel(local):null,present,sha256:present?sha(fs.readFileSync(local)):null};
    });
  }
  const modules = files.filter(file => /\/framerusercontent\.com\/sites\/[^/]+\/[^/]+\.mjs$/.test(file));
  const mainFile = modules.find(file => /\/script_main\./.test(file));
  const main = fs.readFileSync(mainFile, 'utf8');
  const routes = [...main.matchAll(/([\w$]+):\{(.*?)page:[\w$]+\(\(\)=>import\(`([^`]+)`\)\),path:`([^`]+)`/g)].map(match => ({
    id: match[1], path: match[4], collectionId: match[2].match(/collectionId:`([^`]+)`/)?.[1] || null,
    anchors: [...(match[2].match(/elements:\{([^}]*)\}/)?.[1] || '').matchAll(/([\w$]+):`([^`]+)`/g)].map(value => ({id:value[1],name:value[2]})),
    sourceFile: rel(path.resolve(path.dirname(mainFile), match[3])),
    sourceUrl: `/__reference/${config.name}${match[4]}`,
    htmlCaptured: files.some(file => path.relative(root, file) === (match[4] === '/' ? 'index.html' : `${match[4].slice(1)}/index.html`)),
  }));
  const pageFileSet = new Set(routes.map(route => path.join(cwd, route.sourceFile)));
  const moduleInfo = new Map();
  for (const file of modules) {
    const text = fs.readFileSync(file, 'utf8'), objects = lexicalObjects(text);
    const imports = unique([...text.matchAll(/(?:\bfrom\s*|\bimport\()\s*[`"']([^`"']+)[`"']/g)].map(match => match[1]));
    const resolvedImports = imports.filter(value => value.startsWith('.')).map(value => path.resolve(path.dirname(file), value)).filter(value => fs.existsSync(value));
    const cssStrings = [...text.matchAll(/`([^`]*\.framer-[^`]*)`/g)].map(match => match[1]).filter(value => value.includes('{'));
    const motionMarkers = Object.fromEntries(['requestAnimationFrame','cancelAnimationFrame','WebGL','webgl','canvas','shader','Lenis','IntersectionObserver','ResizeObserver','setInterval','setTimeout','addEventListener','removeEventListener','prefers-reduced-motion','animate','transition'].map(value => [value, text.split(value).length - 1]).filter(([, count]) => count));
    const motionParameters = [...text.matchAll(/\b(duration|delay|ease|stiffness|damping|mass|repeat|repeatDelay|threshold):([^,}\n]{1,100})/g)].map(match => ({name:match[1],expression:match[2],offset:match.index}));
    moduleInfo.set(file,{file,text,objects,imports,resolvedImports,cssStrings,motionMarkers,motionParameters});
  }
  function closure(file, seen = new Set()) {
    if (seen.has(file)) return seen;
    seen.add(file);
    for (const dependency of moduleInfo.get(file)?.resolvedImports || []) closure(dependency, seen);
    return seen;
  }
  for (const route of routes) route.reachableSourceFiles = [...closure(path.join(cwd, route.sourceFile))].map(rel).sort();
  for (const info of moduleInfo.values()) {
    const {file,text,objects} = info;
    const reachableRoutes = routes.filter(route => route.reachableSourceFiles.includes(rel(file))).map(route => route.path);
    const matches = [...text.matchAll(/([\w$]+)\.displayName\s*=\s*`([^`]+)`/g)];
    const comps = [];
    for (const match of matches) {
      const variable = match[1], label = match[2];
      if (omittedRuntimeNames.test(label)) continue;
      const object = enclosing(objects, match.index), initializer = nearestFunction(object);
      let initializerObject=object;
      while(initializerObject && !initializerObject.functionName) initializerObject=initializerObject.parent;
      const componentSource=initializerObject?text.slice(initializerObject.start,initializerObject.end+1):text;
      const control = registration(text,variable,match.index + match[0].length,objects);
      const preceding = text.slice(Math.max(0,match.index - 300),match.index);
      const classes = [...preceding.matchAll(/[`"'](framer-[A-Za-z0-9]+)[`"']/g)];
      const className = classes.at(-1)?.[1] || null;
      const escapedVariable = variable.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const styled = [...preceding.matchAll(new RegExp(`${escapedVariable}=([\\w$]+)\\(([\\w$]+),([\\w$]+),[\x60"'](framer-[A-Za-z0-9]+)[\x60"']\\)`, 'g'))].at(-1);
      const isPage = pageFileSet.has(file) && match === matches.at(-1);
      const icon = primitiveNames.has(label) || (label === 'Tag' && !control?.controls.length && preceding.includes('mask:'));
      const kind = isPage ? 'page-composition' : icon ? 'primitive-icon' : 'component';
      const id = `${config.name}-${slug(label)}-${sha(`${path.basename(file)}:${variable}`).slice(0,7)}`;
      const mapping = publicMappings.find(row => row.source === config.name && row.label === label && kind !== 'page-composition');
      const item = {
        id,source:config.name,label,level:kind,category:sourceCategory(label),component:label,
        componentVariable:variable,initializerFunction:initializer,sourceFile:rel(file),sourceOffset:match.index,
        renderVariable:styled?.[2] || null,styleVariable:styled?.[3] || null,
        sourceSha256:sha(text),selector:className ? `.${className}` : null,sourceClass:className,
        sourceAssets:assetReferences(componentSource),
        route:routes.find(route => route.sourceFile === rel(file))?.path || reachableRoutes[0] || '/',
        dependencyReachableOnRoutes:reachableRoutes,
        reachabilityLimit:'Module reachability is not proof that every export renders on every listed route.',
        variants:control?.controls || [],propertyControls:control,dependencies:info.imports,
        css:{embeddedRuleStringCount:info.cssStrings.length,moduleCssSha256:sha(info.cssStrings.join('\n'))},
        motion:{moduleMarkers:info.motionMarkers,parameters:info.motionParameters.filter(parameter=>!initializerObject||(parameter.offset>=initializerObject.start&&parameter.offset<=initializerObject.end))},
        reference:{sourceFile:rel(file),offset:match.index,sha256:sha(text),runtimeVerified:false},
        adapted:mapping ? {kind:mapping.kind,files:mapping.files,detail:mapping.detail} : null,
        publicDestination:mapping?.destination || (config.name === 'asset' && isPage ? routes.find(route => route.sourceFile === rel(file))?.path : null),
        provenanceStatus:config.name === 'asset' ? 'ORIGINAL_ASSET_SOURCE_PRESENT' : mapping ? mapping.kind : 'SOURCE_PRESENT_NOT_INTEGRATED',
        status:config.name === 'asset' ? 'SOURCE_PRESENT' : 'SOURCE_PRESENT',
        privateGallery:{intended:true,mounted:false,verified:false,route:`/__design-lab?block=${id}`},
        testEvidence:[],rationale:null,
      };
      item.sourceUrl = `/__reference/${config.name}${item.route}`;
      if (/proofs\/testimonials|account\/auth templates/.test(item.category) || /Pricing|Price estimator|Plan card|Investor|Office|Team Card|Team row/.test(label)) item.rationale = 'Original visual/behavior reference only. Fictional people, companies, metrics, prices, offices, auth, integrations and certifications cannot be presented as STONEWARD facts or services.';
      if (kind === 'primitive-icon') primitiveComponents.push(item);
      else if (kind === 'page-composition') pageCompositions.push(item);
      else allBlocks.push(item);
      comps.push(item);
    }
    for(const descriptor of customComponentDescriptors.filter(row=>row[0]===config.name&&path.basename(file).startsWith(row[1]))) {
      const [, ,variable,label,category]=descriptor;
      const escaped=variable.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const call=[...text.matchAll(new RegExp(`([\\w$]+)\\(${escaped},\\{(?:[\\w$]+):\\{(?:defaultValue:|type:|title:)`,'g'))][0];
      if(!call) throw new Error(`Missing inspected code-component registration: ${config.name}/${path.basename(file)} ${variable}`);
      const offset=call.index;
      const control=registration(text,variable,offset,objects);
      const initializer=nearestFunction(enclosing(objects,offset));
      const body=objects.find(object=>object.functionName===variable);
      const raw=body?text.slice(body.start,body.end+1):text.slice(Math.max(0,offset-800),control?control.offset+control.source.length:offset+2000);
      const route=routes.find(row=>row.sourceFile===rel(file))?.path||reachableRoutes[0]||'/';
      const id=`${config.name}-code-${slug(label)}-${sha(`${path.basename(file)}:${variable}`).slice(0,7)}`;
      const item={id,source:config.name,label,labelOrigin:'Descriptive inventory label; this property-registered source code component has no displayName.',level:'component',category,component:`unnamed source code component ${variable}`,componentVariable:variable,initializerFunction:initializer,renderVariable:variable,styleVariable:null,sourceFile:rel(file),sourceOffset:offset,sourceSha256:sha(text),selector:null,sourceClass:null,route,sourceUrl:`/__reference/${config.name}${route}`,dependencyReachableOnRoutes:reachableRoutes,reachabilityLimit:'Module reachability is not proof every export renders on every listed route.',variants:control?.controls||[],propertyControls:control,dependencies:info.imports,sourceAssets:assetReferences(raw),css:{embeddedRuleStringCount:info.cssStrings.length,moduleCssSha256:sha(info.cssStrings.join('\n'))},motion:{moduleMarkers:info.motionMarkers,parameters:info.motionParameters.filter(parameter=>!body||(parameter.offset>=body.start&&parameter.offset<=body.end))},reference:{sourceFile:rel(file),offset,sha256:sha(text),runtimeVerified:false},adapted:null,publicDestination:null,provenanceStatus:'SOURCE_PRESENT_NOT_INTEGRATED',status:'SOURCE_PRESENT',privateGallery:{intended:true,mounted:false,verified:false,route:`/__design-lab?block=${id}`},testEvidence:[],rationale:'Original code preservation. Any fictional record, claim, price, automated approval, signup, upload or delivery remains a local reference; source execution and Asset adaptation require independent verification.'};
      allBlocks.push(item);comps.push(item);registeredCustomIds.add(descriptor.join(':'));
    }
    // Account for every named JSX node, while counting source sections separately
    // from their supporting wrappers, glyphs, text layers and repeated instances.
    const named = [];
    for (const match of text.matchAll(/"data-framer-name":`([^`]+)`/g)) {
      const object = enclosing(objects,match.index);
      if (!object) continue;
      const raw = text.slice(object.start,object.end + 1);
      const header = text.slice(object.start,match.index);
      const cls = header.match(/className:`([^`]+)`/)?.[1] || header.match(/className:[\w$]+\(`([^`]+)`/)?.[1] || null;
      const node = {name:match[1],object,offset:match.index,start:object.start,end:object.end,className:cls,
        selector:cls ? `.${cls.split(' ').find(value => value.startsWith('framer-'))}` : `[data-framer-name="${match[1].replaceAll('"','\\"')}"]`,
        events:unique([...raw.matchAll(/\b(onClick|onTap|onMouseEnter|onMouseLeave|onSubmit|onKeyDown|onPointerDown|onFocus|onBlur|onChange):/g)].map(value=>value[1])),
        rawSha256:sha(raw),functionName:nearestFunction(object)};
      object.namedNode = node; named.push(node);
    }
    for (const node of named) {
      let object = node.object.parent; const parents=[];
      while (object) { if (object.namedNode) parents.push(object.namedNode.name); object=object.parent; }
      node.parents=parents.reverse();
      const record={source:config.name,sourceFile:rel(file),name:node.name,offset:node.offset,start:node.start,end:node.end,selector:node.selector,parents:node.parents,events:node.events,subtreeSha256:node.rawSha256};
      namedNodes.push(record);
    }
    const page = pageCompositions.find(item => item.sourceFile === rel(file));
    if (page) {
      const pageNodes = named.filter(node => node.functionName === page.initializerFunction);
      const mainNode = pageNodes.find(node => node.name === 'Main' && node.parents.length === 0);
      const sections = pageNodes.filter(node => node.name !== 'Main' && node.name !== 'Smooth Scroll' && (mainNode ? node.parents.length === 1 && node.parents[0] === 'Main' : node.parents.length === 0));
      const route = routes.find(item => item.sourceFile === rel(file));
      route.sections=[];
      for (const node of sections) {
        const id=`${config.name}-${slug(route.path.replace(/:[^/]+/g,'detail'))}-${slug(node.name)}`;
        const mapping=publicMappings.find(row=>row.source===config.name && row.label.toLowerCase()===node.name.toLowerCase());
        const children=pageNodes.filter(child=>child.start>node.start && child.end<node.end);
        const item={id,source:config.name,label:node.name,level:'section',category:sourceCategory(node.name,route.path),component:page.label,componentVariable:page.componentVariable,initializerFunction:page.initializerFunction,renderVariable:page.renderVariable,styleVariable:page.styleVariable,sourceFile:rel(file),sourceSha256:sha(text),sourceOffset:node.offset,sourceRange:{start:node.start,end:node.end},route:route.path,sourceUrl:route.sourceUrl,selector:node.selector,dataFramerName:node.name,
          variants:page.variants,sourceAssets:assetReferences(text.slice(node.start,node.end+1)),availableNamedStates:unique(children.map(child=>child.name)),nestedNamedNodes:children.length,nestedEventHandlers:unique(children.flatMap(child=>child.events)),
          reference:{sourceFile:rel(file),offset:node.offset,subtreeSha256:node.rawSha256,runtimeVerified:false},
          adapted:mapping?{kind:mapping.kind,files:mapping.files,detail:mapping.detail}:null,publicDestination:config.name==='asset'?route.path:mapping?.destination||null,
          provenanceStatus:config.name==='asset'?'ORIGINAL_ASSET_SOURCE_PRESENT':mapping?mapping.kind:'SOURCE_PRESENT_NOT_INTEGRATED',status:'SOURCE_PRESENT',
          privateGallery:{intended:true,mounted:false,verified:false,route:`/__design-lab?block=${id}`},testEvidence:[],rationale:null,duplicateOf:null};
        if (/proofs\/testimonials|account\/auth templates|pricing\/comparison/.test(item.category)||/Team|Office|Metrics|Numbers|Voices|Backed/.test(node.name)) item.rationale='Reference preservation only unless rewritten with truthful content. The source companies, people, financial results, prices, offices, integrations and certifications are not STONEWARD claims.';
        allBlocks.push(item);route.sections.push(id);
      }
    }
    const propertyRegistrations=[];
    if(!/\/(?:framer|react|motion|rolldown-runtime|PX9hIOIVM)\./.test(file)) {
      for(const match of text.matchAll(/([\w$]+)\(([\w$]+),\{[\w$]+:\{(?:defaultValue:|type:|title:)/g)) {
        const control=registration(text,match[2],match.index,objects);
        const component=comps.find(item=>item.componentVariable===match[2]);
        const collection=!component&&control?.source.includes('preventLocalization:');
        const kind=component?'component':collection?'content-collection':'unaccounted';
        propertyRegistrations.push({variable:match[2],offset:match.index,kind,componentId:component?.id||null,controlSha256:control?.sha256||null});
        if(kind==='unaccounted') throw new Error(`Unaccounted property-registered source component: ${rel(file)}:${match[2]}`);
      }
    }
    const slugFields=unique([...text.matchAll(/framerSlug:`([^`]+)`/g)].map(match=>match[1]));
    const collectionSlugs=Object.fromEntries(slugFields.map(field=>[field,unique([...text.matchAll(new RegExp(`\\b${field}:\x60([^\x60]+)\x60`,'g'))].map(match=>match[1]))]));
    sourceFiles.push({source:config.name,path:rel(file),bytes:Buffer.byteLength(text),sha256:sha(text),role:page?'page module':/script_main/.test(file)?'route/bootstrap module':/toplevel-deps/.test(file)?'shared component module':/framer\.|motion\.|react\.|rolldown/.test(file)?'browser runtime dependency':'component/data/shared module',imports:info.imports,resolvedImports:info.resolvedImports.map(rel),namedComponents:comps.map(item=>item.id),propertyRegistrations,collectionSlugs,cssRuleStrings:info.cssStrings.length,cssSha256:sha(info.cssStrings.join('\n')),mediaQueries:unique([...text.matchAll(/@media\s*([^{}]+)\s*\{/g)].map(match=>match[1])),motionMarkers:info.motionMarkers,motionParameters:info.motionParameters});
  }
  const allowedFiles=files.filter(file=>/\/(?:assets\/(?:framerusercontent\.com|fonts\.gstatic\.com)\/|(?:index|[^/]+\/index)\.html$)/.test(file)&&!/(?:editorbar|__framer-badge|\/PX9hIOIVM\.)/.test(file));
  const manifest=allowedFiles.map(file=>({path:rel(file),bytes:fs.statSync(file).size,sha256:sha(fs.readFileSync(file))}));
  const excludedDomains=fs.existsSync(path.join(root,'assets'))?fs.readdirSync(path.join(root,'assets')).filter(domain=>!['framerusercontent.com','fonts.gstatic.com'].includes(domain)):[];
  const htmlFiles=files.filter(file=>file.endsWith('.html')).map(file=>{
    const raw=fs.readFileSync(file,'utf8');
    const styles=[...raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(match=>match[1]);
    const appear=[...raw.matchAll(/<script\b[^>]*type="framer\/appear"[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(match=>{let data;try{data=JSON.parse(match[2]);}catch{data=null;}return{id:match[1],bytes:Buffer.byteLength(match[2]),sha256:sha(match[2]),recordCount:data?Object.keys(data).length:0,data};});
    return{path:rel(file),bytes:fs.statSync(file).size,sha256:sha(raw),inlineStylesheetCount:styles.length,inlineCssSha256:sha(styles.join('\n')),appearanceAnimations:appear};
  });
  templates.push({source:config.name,root:config.root,mainFile:rel(mainFile),routeCount:routes.length,capturedHtmlCount:htmlFiles.length,htmlFiles,routes,moduleCount:modules.length,allowlistedSourceManifest:manifest,allowlistedSourceBytes:manifest.reduce((sum,row)=>sum+row.bytes,0),excludedResources:{domains:excludedDomains,other:['f2c-sw.js','Framer editor/init','Framer badge','captured account/API endpoints','telemetry/beacon endpoints','Framer Canvas resources'],reason:'Captured editor/account/API/telemetry/worker resources are not part of the reusable public source manifest and must not be exposed by the public server.'}});
}

if(registeredCustomIds.size!==customComponentDescriptors.length)throw new Error('Not every explicitly inspected unnamed code component was accounted for.');

for (const item of [...allBlocks,...pageCompositions,...primitiveComponents]) {
  const template=templates.find(row=>row.source===item.source);
  const route=template.routes.find(row=>row.path===item.route);
  const page=pageCompositions.find(row=>row.sourceFile===route?.sourceFile);
  item.pageModule=route?.sourceFile||null;
  item.routeId=route?.id||null;
  item.pageComponentVariable=page?.componentVariable||null;
  item.pageInitializerFunction=page?.initializerFunction||null;
  item.pageRenderVariable=page?.renderVariable||null;
  item.pageStyleVariable=page?.styleVariable||null;
}

// Repeated FAQ compositions are usage links; question count/copy alone is not a
// new block. Home FAQ variants retain their distinct intro/contact compositions.
for (const template of ['saro','verity']) {
  const groups=new Map();
  for(const item of allBlocks.filter(row=>row.source===template && row.level==='section' && row.label==='FAQ')) {
    const names=item.availableNamedStates;
    const geometry=names.includes('Intro Column')?'intro-contact':names.includes('Columns')?'columns':names.includes('Container')?'list':'shared-component';
    if(groups.has(geometry)) item.duplicateOf=groups.get(geometry);
    else groups.set(geometry,item.id);
  }
}
const countedBlocks=allBlocks.filter(item=>!item.duplicateOf);
const totals=Object.fromEntries(sourceConfigs.map(config=>[config.name,{
  canonicalSubstantiveBlocks:countedBlocks.filter(row=>row.source===config.name).length,
  canonicalComponents:countedBlocks.filter(row=>row.source===config.name&&row.level==='component').length,
  canonicalSectionCompositions:countedBlocks.filter(row=>row.source===config.name&&row.level==='section').length,
  duplicateSectionUsages:allBlocks.filter(row=>row.source===config.name&&row.duplicateOf).length,
  pageCompositions:pageCompositions.filter(row=>row.source===config.name).length,
  primitiveIcons:primitiveComponents.filter(row=>row.source===config.name).length,
  namedJsxNodes:namedNodes.filter(row=>row.source===config.name).length,
  selectedExistingPublicAdaptations:countedBlocks.filter(row=>row.source===config.name&&row.adapted).length,
  fullDirectSourcePorts:config.name==='asset'?null:0,
  galleryMountedVerified:0,
} ]));
const inventory={schemaVersion:1,generatedAt:new Date().toISOString(),methodology:{source:'Actual captured published HTML/CSS/compiled browser modules; no TSX project assumed.',counting:'Canonical substantive blocks = named non-icon, non-runtime, non-page components + separately inspected property-registered code components without displayName + distinct route section compositions. These are separate levels; nesting is intentional and totals are inventory coverage, not a count of independent rendered page sections. Repeated FAQ geometry is represented as usage links. All other named JSX layers and icon primitives are separately accounted.',componentIdentity:'Source + compiled filename + component variable. Same labels in different implementations remain distinct. Shared module reuse across routes does not inflate canonical counts.',limitations:['Static source inventory does not prove that a component mounts, an animation runs, a source route resolves under the local adapter, or an adaptation faithfully reproduces behavior.','Property controls enumerate source options, not independently tested user-visible states.','Source page section boundaries are extracted from named source JSX trees; unnamed supporting elements are retained inside their source subtree and module.','Motion marker/parameter occurrences are inspection evidence, not a measured performance or reduced-motion result.','Existing public adaptation rows reflect documented selected declarations/hierarchies only; no whole source component is represented as integrated by that evidence.','Private-gallery status is deliberately SOURCE_PRESENT until the separate implementation and verification ledger records actual mounting and tests.']},zipInventory,totals,templates,blocks:allBlocks,pageCompositions,primitiveComponents,sourceFiles,namedJsxNodes:namedNodes};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'SOURCE_BLOCK_INVENTORY.json'),JSON.stringify(inventory,null,2)+'\n');
const esc=value=>String(value??'—').replaceAll('|','\\|').replaceAll('\n',' ');
let register=`# Supplemental source block register\n\nGenerated from actual retained sources by \`node scripts/inventory-framer-blocks.mjs\` on ${inventory.generatedAt}. This is a static source inventory, **not** a claim of complete migration or passing browser QA. Status must be upgraded only using actual integration evidence.\n\nAsset lives at \`site/\`; Saro and Verity public-only protected references remain read-only at \`references/{saro,verity}/\`. Published compiled modules, source HTML/CSS, metadata and import graphs were inspected. No fresh framework, source mutation, authenticated application or external transport is involved.\n\n## Measured inventory\n\n| Source | Compiled route patterns | Captured HTML | Canonical substantive blocks | Components | Section compositions | Duplicate section usages | Page compositions | Icon primitives | Named JSX nodes | Existing selected adaptations | Full source ports | Gallery verified |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n`;
for(const template of templates){const t=totals[template.source];register+=`| ${template.source} | ${template.routeCount} | ${template.capturedHtmlCount} | ${t.canonicalSubstantiveBlocks} | ${t.canonicalComponents} | ${t.canonicalSectionCompositions} | ${t.duplicateSectionUsages} | ${t.pageCompositions} | ${t.primitiveIcons} | ${t.namedJsxNodes} | ${t.selectedExistingPublicAdaptations} | ${t.fullDirectSourcePorts??'Asset runtime'} | 0 |\n`;}
register+=`\nCounts distinguish nested components, page section compositions, full pages and primitives. They must not be added together and described as independent full-width sections. Component names sharing a source module are canonical once; route/module reachability is a usage index, not proof every export is rendered. FAQ copy/count differences do not create new blocks; distinct list/columns/intro-contact layouts remain separate. See JSON for every named JSX layer, control option, module import, CSS/motion marker and source hash.\n\n## Archive integrity\n\n| Supplied archive | SHA-256 | CRC | File entries | Unique paths | Repeated path entries | Unsafe paths |\n| --- | --- | --- | ---: | ---: | ---: | ---: |\n`;
for(const zip of zipInventory)register+=`| ${esc(path.basename(zip.path))} | \`${zip.sha256}\` | ${zip.crc} | ${zip.fileEntries} | ${zip.uniqueFilePaths} | ${zip.duplicatePathEntries} | ${zip.unsafePaths.length} |\n`;
register+=`\nZIPs contain duplicate path entries; those are not distinct blocks. CRC verification read the original three supplied template archives without extracting or changing them. Other unrelated downloads were outside this source inventory.\n\n## Source boundaries and status meanings\n\n- \`SOURCE_PRESENT\`: the exact component/section and its source metadata were located. No mount or adaptation QA is implied.\n- \`SELECTED_CSS_ADAPTATION\`, \`SELECTED_HIERARCHY_RECONSTRUCTION\` and \`SELECTED_CSS_RECONSTRUCTION\`: previously documented selected declarations or hierarchy are used in public native UI; this is not the entire original component.\n- \`IN_PRIVATE_GALLERY\` may be assigned only after actual mount/interaction verification. This generator leaves \`mounted:false\`, \`verified:false\` until that independent evidence exists.\n- \`duplicateOf\`: a repeated composition usage; it is navigable in the source matrix and excluded from canonical counts.\n\nThe public asset manifests exclude captured editor, account/API, telemetry, Framer Canvas and worker resources. Shader/canvas/Lenis markers, when present, require separate lifecycle, reduced-motion and performance checks; a marker is not a working shader implementation. Fictional quotes, people, companies, pricing, institutional results, certifications, live integrations and signup remain original-reference material until truthful content and real infrastructure justify publication.\n\n## Canonical block ledger\n\n| ID | Source | Level/category | Original label or descriptive code label | Source file / variable / initializer | Route / selector | Actual control option titles | Existing public destination | Current integration evidence |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
for(const item of allBlocks){const opts=item.variants.flatMap(control=>control.optionTitles.length?control.optionTitles:control.options).join(', ');register+=`| \`${item.id}\`${item.duplicateOf?` (usage of \`${item.duplicateOf}\`)`:''} | ${item.source} | ${esc(item.level+' / '+item.category)} | ${esc(item.label+(item.labelOrigin?' [descriptive code label]':''))} | \`${path.basename(item.sourceFile)}\` / \`${item.componentVariable}\` / \`${item.initializerFunction??'none'}\` | ${esc(item.route)} / \`${esc(item.selector)}\` | ${esc(opts)} | ${esc(item.publicDestination)} | ${esc(item.provenanceStatus)} |\n`;}
register+=`\n## Direct reuse versus reconstruction\n\nAsset is the actual compiled public source runtime, with adaptations outside supplied source files. Existing Saro/Verity public work uses selected CSS, hierarchy and timing declarations; its institutional domain models, charts, graphs, reducers and review states are authored native UI. No whole Saro or Verity component is marked as a complete source port by this static inventory. The gallery implementation/verification report must supply actual mounting results, comparison states and limitations separately.\n\n## Reproduction and machine detail\n\n\`node scripts/inventory-framer-blocks.mjs\` rereads exact sources and writes only this generated inventory directory. \`SOURCE_BLOCK_INVENTORY.json\` includes all allowlisted file hashes, route tables, exact component variables and initializer names, source property-control bodies, source section ranges, selectors, nested names, dependency graphs, stylesheet fingerprints and motion parameters. \`ASSET_PAGE_BLOCK_MATRIX.md\` covers every compiled source route; it does not infer pages absent from the supplied exports.\n`;
fs.writeFileSync(path.join(out,'SUPPLEMENTAL_BLOCK_REGISTER.md'),register);
let matrix=`# Asset and supplemental page/block matrix\n\nThis matrix records original compiled route patterns, their exact source modules, named page sections in source order, and present public adaptation evidence. It is generated from the supplied exports, not from marketplace feature descriptions. Compiled route tables expose more pages than the three captured HTML entry documents per template. CMS route patterns require source collection records or a safe explicit fixture; a placeholder pattern is not an independently rendered URL.\n\n`;
for(const template of templates){matrix+=`## ${template.source}\n\n| Source route | Compiled module | Captured HTML | Named sections in original order | Existing public adaptation / preservation boundary |\n| --- | --- | --- | --- | --- |\n`;for(const route of template.routes){const sections=route.sections.map(id=>allBlocks.find(row=>row.id===id));matrix+=`| ${esc(route.path)} | \`${path.basename(route.sourceFile)}\` | ${route.htmlCaptured?'yes':'no; compiled route exists'} | ${sections.map(item=>`\`${item.label}\`${item.duplicateOf?' (shared geometry)':''}`).join(' → ')} | ${template.source==='asset'?'Actual Asset source runtime; compare current adapter and section tests.':sections.filter(item=>item.adapted).map(item=>`${item.label} → ${item.publicDestination} (${item.adapted.kind})`).join('; ')||'Source present. Public integration/gallery mount not verified by inventory.'} |\n`;}matrix+='\n';}
matrix+=`## Original Asset homepage order and required visual blocks\n\nThe source route anchors and named section order are independent evidence: Overview includes the original Showcase accordion and five image states; Features retains the original Content Cards and three infrastructure image calls; Reviews, Pricing and Compliance retain their source geometry even when public copy/artwork need truthful substitutions. The original source remains immutable; current rendered adapters must be checked separately. The requested golden landscape imagery is source media, not a new stock-photo choice.\n\n| Source block | Source selector | Source nested states/assets identified | Current status of this inventory |\n| --- | --- | --- | --- |\n`;
for(const item of allBlocks.filter(row=>row.source==='asset'&&row.level==='section'&&row.route==='/'))matrix+=`| ${esc(item.label)} | \`${esc(item.selector)}\` | ${esc(item.availableNamedStates.join(', '))} | Exact source present; rendered fidelity requires current screenshots/tests. |\n`;
matrix+=`\n## Honest completeness boundary\n\nEvery detected named source component, separately inspected property-registered code component, source section and supporting named JSX layer is recorded. This is exhaustive at those measurable source metadata boundaries; it does not assert recovery of an original editable Framer project or hidden unpublished variants. Unnamed inner DOM remains inside its exact compiled module/subtree. Available controls and nested names are inspectable in JSON, while source execution and adaptation equivalence require the separate gallery/browser evidence. No route or block absent from the supplied exports has been invented.\n`;
fs.writeFileSync(path.join(out,'ASSET_PAGE_BLOCK_MATRIX.md'),matrix);
console.log(JSON.stringify({output:rel(out),totals,sourceRoutes:Object.fromEntries(templates.map(template=>[template.source,template.routes.length])),namedSourceFiles:sourceFiles.length},null,2));
