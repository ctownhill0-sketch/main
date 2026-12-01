import { getJSXCall, replaceJSXCall } from './compiled-port.mjs';
import {principleIconURL,PRINCIPLE_ICON_ASSETS} from './principle-icons.mjs';
import {renderMethodologyMiniatures} from './methodology-miniatures.mjs';

// The factory calls below remain in their original Home-module scope. Asset
// continues to own the markup, responsive CSS, image wrappers and transitions.
export const ASSET_RESTORATION_MODULE = 'wl9lPlrItC0qjvDGP0mkgxng_NaFgkYOzibHGkWXnWY.BwvKl11X.mjs';
export const ASSET_CONTACT_MODULE = 'FeleMoxKwYhHdeEnMviXfe1Hi4JtBsSogwHgGlMLWtw.Be0fbmvI.mjs';
export const ASSET_PRIVACY_MODULE = 'Mf9ozB-i5QkoH1IORh1kd4vQXYE1nesBEdK_82ayKTg.THnm2ViW.mjs';
export const ASSET_RESTORATION_SECTIONS = Object.freeze([
  ['integrations', 'framer-u1p1r9', 'Integrations'],
  ['benefits', 'framer-4i19r', 'Benefits'],
  ['about', 'framer-k7ug20', 'About'],
  ['reviews', 'framer-rvnq4w', 'Reviews'],
  ['pricing', 'framer-5nlz5b', 'Pricing'],
  ['compliance', 'framer-dc1k8l', 'Compliance'],
  ['faq', 'framer-17mjisp', 'FAQ'],
].map(([key, className, name]) => Object.freeze({ key, className, name, needle: `m(x.section,{className:\`${className}\`,"data-framer-name":\`${name}\`` })));
export const ASSET_RESTORATION_CLOSING = 'm(Qo,{__framer__animate:{transition:$},__framer__animateOnce:!0,__framer__enter:Q,__framer__styleAppearEffectEnabled:!0,__framer__threshold:.5,__perspectiveFX:!1,__targetOpacity:1,className:`framer-mr7o1o`';

function exact(source, from, to) {
  const at = source.indexOf(from);
  if (at === -1 || source.indexOf(from, at + 1) !== -1) throw Error(`Asset restoration anchor absent or ambiguous: ${from.slice(0, 100)}`);
  return source.slice(0, at) + to + source.slice(at + from.length);
}
const literal = value => JSON.stringify(value).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const text = (source, from, to, property = 'children') => exact(source, `${property}:\`${from}\``, `${property}:${literal(to)}`);
function copy(source, pairs) { for (const [from, to, property] of pairs) source = text(source, from, to, property); return source; }
function localCTA(source, id, label, href) {
  const needle = `h(ke,{GM_bp0dJc:\`https://framer.link/CsDpB9T\`,height:\`100%\`,id:\`${id}\``;
  let call = getJSXCall(source, needle);
  call = exact(call, 'GM_bp0dJc:`https://framer.link/CsDpB9T`', `GM_bp0dJc:${literal(href)}`);
  const oldLabel = call.match(/nm7OctxYa:`([^`]+)`/)?.[1];
  if (!oldLabel) throw Error(`Asset restoration CTA label missing: ${id}`);
  call = text(call, oldLabel, label, 'nm7OctxYa');
  return replaceJSXCall(source, needle, call);
}

const sectionCopy = {
  integrations: [
    ['Integrated Solution', 'Information architecture'],
    ['Seamless integrations', 'Connected information'],
    ['Connect seamlessly with your existing providers and file systems. Enhance workflows by interacting with your data sources.', 'Explore a future permissioned information architecture. Provider marks are template illustrations; no integrations or partnerships are asserted.'],
  ],
  benefits: [
    ['Enterprise Ready', 'Institutional direction'],
    ['Made for modern finance teams and organisations', 'Built around institutional questions'],
    ['Tailored workflows', 'Defined questions', 'zBnyJS5pi'],
    ['Configure workflows around your processes and investment strategies.', 'Start with an explicit analytical scope and counting question.', 'yo7TSeqzq'],
    ['Audited & tested', 'Visible assumptions', 'zBnyJS5pi'],
    ['Continuously audited and tested to meet compliance requirements.', 'Keep assumptions and missing information available for review.', 'yo7TSeqzq'],
    ['Full data visibility', 'Evidence context', 'zBnyJS5pi'],
    ['Gain complete visibility into data usage and activity.', 'Distinguish source material from calculations and commentary.', 'yo7TSeqzq'],
    ['Governance & permissions', 'Human judgment', 'zBnyJS5pi'],
    ['Manage roles, permissions, and policies across teams.', 'Keep consequential decisions with the responsible people.', 'yo7TSeqzq'],
    ['Single tenant deployment', 'Explicit boundaries', 'zBnyJS5pi'],
    ['Dedicated environments ensuring isolation, performance, and control.', 'Separate an illustrative workflow from an operational service.', 'yo7TSeqzq'],
    ['End to end encryption', 'Enduring foundations', 'zBnyJS5pi'],
    ['Encrypt data across storage, processing, and communication layers.', 'Build a clearer basis for institutional understanding over time.', 'yo7TSeqzq'],
  ],
  about: [
    ['Unified Intelligence', 'Atlas in development'],
    ['Everything you need to manage investing decisions', 'The context behind a financial decision'],
    ['Bring decisions, research, and execution together to act faster with clarity and confidence teams.', 'Atlas is being developed around relationships, exposure and evidence. Retained interface artwork is illustrative, with no live financial or AI service.'],
    ['Centralise every investing decision and action for complete context, traceability, and faster execution.', 'Explore the relationships behind an analytical question, with scope and uncertainty visible throughout review.'],
    ['Accurate research across all your financial data sources', 'A clearer basis for institutional research'],
    ['Intelligent workflows and automation with agents', 'Evidence-grounded analyst workflows'],
    ['Automate workflows using financial agents that execute tasks, monitor signals, and adapt continuously.', 'Explore a future AI Analyst concept with permission boundaries, inspectable sources and human decisions. No model runs here.'],
  ],
  reviews: [
    ['Industry Trust', 'STONEWARD principles'],
    ['Why investors and teams trust our platform', 'Principles built to endure'],
    ['Trusted by investors and teams for reliable intelligence, secure workflows, and consistent performance at scale.', 'Six principles guide how we investigate financial relationships, test a conclusion and build for the long term.'],
  ],
  pricing: [
    ['Transparent Pricing', 'Institutional engagement'],
    ['Simple pricing that scales with your needs', 'A conversation with a clear purpose'],
    ['Flexible plans designed to support individuals and teams as investing workflows grow in complexity.', 'Explore Atlas or prepare a briefing draft. Atlas is in development; these are conversation paths, with no paid plans or delivery commitments.'],
  ],
  compliance: [
    ['Compliance First', 'Methodology and boundaries'],
    ['Secure by design', 'Clarity by design'],
  ],
  faq: [
    ['Answering Questions', 'Useful answers'],
  ],
  closing: [
    ['Get started', 'Built to endure.'],
    ['Move investing forward with intelligence', 'Build on a stronger foundation'],
    ['Start building smarter investing workflows with secure infrastructure and financial agents.', 'Explore institutional relationship intelligence. Atlas is in development; the public workflows are local illustrations.'],
  ],
};

export const assetPrinciples = Object.freeze([
  ['Structure', 'Understand the relationships before drawing a conclusion. An aggregate alone does not explain what connects the underlying obligations.'],
  ['Evidence', 'Keep the basis for a statement inspectable. Missing records and uncertainty must remain visible alongside the conclusion.'],
  ['Reconciliation', 'Distinguish every path from the economic unit being counted. A transparent calculation should explain what is included and excluded.'],
  ['Human Judgment', 'Use analytical tools to support responsible people. A suggested result does not replace institutional judgment or review.'],
  ['Boundaries', 'Define the analytical scope and respect institutional permissions. Be clear about what belongs in the investigation and what remains outside it.'],
  ['Endurance', 'Build durable foundations for understanding. Clear reasoning and well-defined limitations matter beyond a single presentation.'],
]);

function adaptReviews(source) {
  const cards = [...source.matchAll(/h\(ta,\{height:`100%`,id:`([^`]+)`/g)];
  if (cards.length !== 6) throw Error('Asset restoration expects six original review cards');
  for (const [index, match] of cards.entries()) {
    const needle = match[0];
    let call = getJSXCall(source, needle);
    const portrait = call.match(/IvjlRaQJR:Cs\(/)?.index;
    if (portrait === undefined) throw Error('Asset review portrait slot missing');
    // Change the responsive image prop alone, leaving the actual card and its
    // circular48px image frame intact. Source portraits remain untouched.
    const image = call.slice(portrait, call.indexOf('layoutId:', portrait));
    call = exact(call, image, `IvjlRaQJR:Cs({pixelHeight:48,pixelWidth:48,src:${literal(principleIconURL(index))}},\`\`),`);
    for (const [property, replacement] of [['PQApz8a4p', assetPrinciples[index][0]], ['r722ImUEn', assetPrinciples[index][1]], ['vtzwPZVSM', 'Development principle']]) {
      const old = call.match(new RegExp(`${property}:\x60([^\x60]*)\x60`))?.[1];
      if (old === undefined) throw Error(`Asset review ${property} slot missing`);
      call = exact(call, `${property}:\`${old}\``, `${property}:${literal(replacement)}`);
    }
    const link=`h("a",{className:"sw-principle-card-link",href:"/methodology","data-principle-card":${literal(PRINCIPLE_ICON_ASSETS[index].id)},"aria-label":${literal(assetPrinciples[index][0]+' — explore our methodology')},children:${call}})`;
    source = replaceJSXCall(source, needle, link);
  }
  return source;
}
function adaptCompliance(source) {
  const needle='m(`div`,{className:`framer-1kzxval`';
  const original=getJSXCall(source,needle);
  if((original.match(/h\(wi,\{/g)||[]).length!==5)throw Error('Expected all five original Asset media slots');
  // The section, heading and source container stay. Its image-only component
  // cannot host controls; this bounded native slot carries the five new views.
  return replaceJSXCall(source,needle,`h("div",{className:\`framer-1kzxval\`,"data-framer-name":\`Media Cards\`,dangerouslySetInnerHTML:{__html:${literal(renderMethodologyMiniatures())}}})`);
}

/** Adapt a complete, pristine original section call. No replacement layout. */
export function adaptAssetRestorationSection(sectionSource, key) {
  const entry = ASSET_RESTORATION_SECTIONS.find(section => section.key === key);
  const prefix = key === 'closing' ? ASSET_RESTORATION_CLOSING : entry?.needle;
  if (typeof sectionSource !== 'string' || !prefix || !sectionSource.startsWith(prefix)) throw TypeError(`Expected original Asset ${key} section call`);
  let out = copy(sectionSource, sectionCopy[key]);
  out = exact(out, `"data-framer-name":\`${key === 'closing' ? 'CTA' : entry.name}\`,`, `"data-framer-name":\`${key === 'closing' ? 'CTA' : entry.name}\`,"data-asset-restoration":${literal(key)},`);
  if (key === 'integrations') out = localCTA(out, 'ZNb7_adj4', 'Explore the architecture', '/platform');
  if (key === 'benefits') {
    out = exact(out, 'children:[`Built to support regulated finance teams with security, control, `,/*#__PURE__*/ h(`br`,{}),`and transparency across every workflow.`]', 'children:[`In development, guided by evidence `,/*#__PURE__*/ h(`br`,{}),`and responsible human review.`]');
  }
  if (key === 'about') {
    out = exact(out, 'children:[`All your investing decisions `,/*#__PURE__*/ h(`br`,{}),`and actions in one place`]', 'children:[`Financial relationships `,/*#__PURE__*/ h(`br`,{}),`in their wider context`]');
    out = exact(out, 'children:[`Run research across all internal and external data `,/*#__PURE__*/ h(`br`,{}),`sources in a single workflow.`]', 'children:[`Connect the question, source basis and limitations `,/*#__PURE__*/ h(`br`,{}),`within an illustrative research workflow.`]');
    out = localCTA(out, 'HVEE_YGti', 'Explore Atlas', '/atlas');
    out = localCTA(out, 'GSwWqBc_l', 'Explore methodology', '/methodology');
    out = localCTA(out, 'QnCBr8GsV', 'Explore AI Analysts', '/products/ai-workforce');
  }
  if (key === 'reviews') out = adaptReviews(out);
  if (key === 'compliance') {
    out = exact(out, 'children:[`Built with security and compliance embedded at every `,/*#__PURE__*/ h(`br`,{}),`layer to protect sensitive financial data.`]', 'children:[`Define the scope. Trace the source. `,/*#__PURE__*/ h(`br`,{}),`Make assumptions, human review and remaining gaps visible.`]');
    out = adaptCompliance(out);
  }
  if (key === 'faq') out = exact(out, 'children:[`All you need to know about the platform, pricing, `,/*#__PURE__*/ h(`br`,{}),`security, workflows, and team collaboration.`]', 'children:[`Product direction and local illustrations, `,/*#__PURE__*/ h(`br`,{}),`evidence boundaries and ways to start a conversation.`]');
  if (key === 'closing') {
    out = exact(out, 'children:[`Start building smarter investing workflows with `,/*#__PURE__*/ h(`br`,{}),`secure infrastructure and financial agents.`]', 'children:[`Explore institutional relationship intelligence. `,/*#__PURE__*/ h(`br`,{}),`Atlas is in development; public workflows are illustrations.`]');
    out = localCTA(out, 'wLiY5ZCHM', 'Request a briefing', '/contact');
  }
  return out;
}

function component(source, start, end, adapt) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  if (a < 0 || b < 0 || source.indexOf(start, a + 1) !== -1) throw Error(`Asset restoration component boundary changed: ${start}`);
  return source.slice(0, a) + adapt(source.slice(a, b)) + source.slice(b);
}

const pricingCards = [
  { className: 'framer-1s3o8x5', title: 'Explore Atlas', oldTitle: 'Starter', description: ['Start investing workflows with built-in intelligence and automation.', 'Explore a local illustration of relationships, exposure and evidence.'], status: 'Atlas', caption: 'Flagship · In development', list: [['Automated workflows', 'Relationship context'], ['Prompt library', 'Exposure reconciliation'], ['Finance agents', 'Evidence boundaries'], ['Research across data', 'Local exploration'], ['Secure infrastructure', 'Human review']], label: 'Explore Atlas', href: '/atlas' },
  { className: 'framer-1issqot', title: 'Design dialogue', oldTitle: 'Starter', description: ['Scale investing workflows with advanced automation.', 'Frame a potential design-partner conversation around an institutional question.'], status: 'Dialogue', caption: 'Possible conversation', list: [['Team workflows', 'Define the question'], ['Advanced agents', 'Discuss source context'], ['Custom models', 'Review assumptions'], ['Priority execution', 'Identify boundaries'], ['Enhanced governance', 'Consider next steps']], label: 'Prepare a conversation', href: '/contact' },
  { className: 'framer-1m6f4li', title: 'Institutional briefing', oldTitle: 'Team', description: ['Collaborate across teams with shared investing workflows.', 'Prepare a local briefing draft about your analytical context and interests.'], status: 'Briefing', caption: 'Local draft · No transmission', list: [['Multi-user access', 'Your institutional context'], ['Shared data visibility', 'Questions and priorities'], ['Role-based permissions', 'Relevant product direction'], ['Collaboration workflows', 'Copy or download a draft'], ['Team analytics', 'No delivery commitment']], label: 'Prepare a briefing', href: '/contact' },
];
function adaptPricing(source) {
  const toggle = 'm(x.div,{className:`framer-6jgtg`';
  const originalToggle = getJSXCall(source, toggle);
  const head = originalToggle.slice(0, originalToggle.indexOf('children:['));
  // The original commercial switch remains in the read-only reference. Its
  // public slot carries a real status sentence rather than fictitious billing.
  source = replaceJSXCall(source, toggle, `${head}children:h("p",{className:"asset-engagement-context",children:"Atlas is in development. Explore the work or prepare a local conversation draft."})})`);
  for (const card of pricingCards) {
    const needle = `m(x.div,{className:\`${card.className}\``;
    let call = getJSXCall(source, needle);
    call = copy(call, [[card.oldTitle, card.title], card.description, ...card.list]);
    if (call.includes('children:`Popular`')) call = text(call, 'Popular', 'Concept');
    const number = getJSXCall(call, 'h(Ei,{');
    call = exact(call, number, `h(x.h3,{className:"asset-engagement-status",style:{fontFamily:'"Host Grotesk", sans-serif',fontSize:"32px",fontWeight:400,letterSpacing:"-0.04em",lineHeight:"1.1em",margin:0},children:${literal(card.status)}})`);
    call = text(call, 'Per user/month', card.caption);
    const button = getJSXCall(call, 'h(ke,{');
    let adaptedButton = text(button, 'https://framer.link/CsDpB9T', card.href, 'GM_bp0dJc');
    adaptedButton = text(adaptedButton, 'Get started now', card.label, 'nm7OctxYa');
    call = exact(call, button, adaptedButton);
    source = replaceJSXCall(source, needle, call);
  }
  return source;
}

const faqItems = [
  ['How does the platform support investing workflows?', 'What is Atlas being developed to do?', 'Centralizes decisions, research, and execution so teams manage investing workflows faster with full visibility.', 'Atlas is in development for institutional relationship intelligence: connected exposure, duplicate treatment, evidence context and analyst review.'],
  ['Is my financial data secure and compliant?', 'Does this website process financial data?', 'Data is protected with encryption, governance controls, and compliance aligned with industry security standards.', 'The public workshops run locally in browser memory. They do not ingest institution records or provide an operational financial service.'],
  ['Does the platform support custom models?', 'How should I interpret the illustrations?', 'Yes, you can build, deploy, and manage custom models tailored to specific investment strategies.', 'They teach product concepts using clearly labelled samples and assumptions. They are not verified analysis, financial advice or evidence of an operational product.'],
  ['Can I integrate existing data sources?', 'Are any providers or systems connected?', 'Integrate internal systems, external providers, and data tools through secure and flexible infrastructure connections.', 'No. Retained connector artwork is illustrative. Future information architecture would require explicit authorization and a separately implemented connection.'],
  ['How does pricing scale for teams?', 'Are there commercial plans or an open program?', 'Plans scale with team size, advanced workflows, and infrastructure needs as organizations grow over time.', 'No public prices or enrollment are offered here. You can explore Atlas or prepare a local draft for a possible institutional conversation.'],
  ['What compliance standards does the platform meet?', 'What certification claims are being made?', 'The platform aligns with SOC2, ISO, GDPR, and CCPA to ensure strong regulatory compliance.', 'None. The website describes methodology and development direction, without claiming certification, regulatory conformance or independently verified security controls.'],
  ['Can I automate workflows using financial agents?', 'Do the AI Analyst demonstrations run a model?', 'Yes, financial agents automate tasks, monitor signals, and execute workflows based on predefined logic.', 'No. AI Workforce is a future concept. Public tasks and findings are prewritten illustrations, and consequential decisions remain with human reviewers.'],
  ['How does collaboration work across teams?', 'Can I send a briefing request from this site?', 'Teams collaborate through shared workflows, permissions, and centralized visibility across investing operations and research.', 'Contact prepares a draft locally for copy or download. No verified delivery destination is configured, and the site does not claim that a message was sent.'],
];

/** Bounded content adaptations to the actual dependency components. The caller
 * must also restore their original parent section calls for public rendering. */
export function adaptAssetRestorationModule(source, relative) {
  if (typeof source !== 'string' || typeof relative !== 'string') throw TypeError('Compiled module text and path are required');
  const basename = relative.replaceAll('\\', '/').split('/').at(-1);
  if (basename === ASSET_CONTACT_MODULE) return adaptContactModule(source);
  if (basename === ASSET_PRIVACY_MODULE) return adaptPrivacyModule(source);
  if (basename !== ASSET_RESTORATION_MODULE) return source;
  let out = component(source, 'Vi=/*#__PURE__*/ g(function(e,t)', ',Ui=z(', adaptPricing);
  out = component(out, 'fi=z(/* @__PURE__ */ g(function(e,t)', ',fi.displayName=', content => {
    for (const [question, nextQuestion, answer, nextAnswer] of faqItems) content = copy(content, [[question, nextQuestion, 'PxHQAJJZn'], [answer, nextAnswer, 'gcD7_UKA6']]);
    return content;
  });
  return out;
}

function adaptContactModule(source) {
  let out = copy(source, [
    ['Contact us', 'Institutional conversation'],
    ['Get in touch with us', 'Request a briefing'],
    ['We’re here to help and answer any questions you may have.', 'Prepare a local draft about your institutional question. Nothing is sent; a verified delivery destination is not configured.'],
    ['Email us', 'Explore Atlas'],
    ['Contact team', 'Prepare a briefing'],
    ['Fill out the form', 'Prepare a local draft'],
    ['After you submit the form, our team will reach out to you as quickly as possible.', 'Copy or download your draft. Nothing is transmitted or stored by STONEWARD. Please omit confidential records and sensitive personal information.'],
  ]);
  out = exact(out, 'className:`framer-2x2dc8`,"data-framer-name":`Main`,', 'className:`framer-2x2dc8`,"data-framer-name":`Main`,"data-asset-restoration":"contact",');
  out = exact(out, '`Have a question? Our team is ready to help, contact us at `', '`Start with the flagship direction, in development. `');
  out = exact(out, 'href:`mailto: contact@asset.com`', 'href:`/atlas`');
  out = text(out, 'contact@asset.com', 'Explore the illustration');
  out = exact(out, '`Prefer to talk instead? You can now easily reach our team at `', '`Keep the briefing draft in your control. `');
  out = exact(out, 'href:`tel: +1 (234) 567 890`', 'href:`/contact#briefing-form`');
  out = text(out, '+1 (234) 567 890', 'Prepare below');

  const formNeedle = 'c(te,{action:`https://api.framer.com/forms/v1/forms/79895f78-323d-4617-a518-1af9fd685d09/submit`';
  const originalForm = getJSXCall(out, formNeedle);
  let fields = getJSXCall(originalForm, 's(a,{children:[');
  fields = copy(fields, [
    ['First name*', 'Name*'], ['Last name*', 'Organization*'], ['Email*', 'Work email*'], ['Phone', 'Role (optional)'], ['Subject*', 'Area of interest*'], ['Your message*', 'Your question*'],
    ['First name', 'name', 'inputName'], ['Last name', 'organization', 'inputName'], ['Email', 'email', 'inputName'], ['Phone', 'role', 'inputName'], ['Subject', 'topic', 'inputName'], ['Message', 'details', 'inputName'],
    ['Jane', 'Your name', 'placeholder'], ['Doe', 'Organization', 'placeholder'], ['jane@asset.com', 'you@organization.com', 'placeholder'], ['+ 1 (234) 567 890', 'Your role', 'placeholder'], ['Type your message...', 'What would you like to understand or discuss?', 'placeholder'],
  ]);
  fields = exact(fields, 'required:!1,type:`tel`', 'required:!1,type:`text`');
  fields = exact(fields, 'variant:Dt(e,{pending:`CqDOqLP8H`,success:`lZoMH0RkI`},Et(`HNaGSL8BR`))', 'variant:Et(`HNaGSL8BR`)');
  fields = exact(fields, 'defaultValue:``', 'defaultValue:`Institutional briefing`');
  fields = exact(fields, 'selectOptions:[{disabled:!0,title:`Select…`,type:`option`,value:``},{title:`Customer support`,type:`option`,value:`Customer support`},{title:`Investment options`,type:`option`,value:`Investment options`},{title:`Partnership & Business Inquiries`,type:`option`,value:`Partnership & Business Inquiries`},{title:`Other`,type:`option`,value:`Other`}]', 'selectOptions:' + JSON.stringify(['Institutional briefing', 'Atlas development', 'Design partnership discussion', 'Platform vision', 'Other question'].map(title => ({ title, type: 'option', value: title }))));
  const draftControls = 'c("p",{className:"sw-form-status",role:"status","aria-live":"polite",children:"Nothing is sent. Prepare a draft to copy or download."}),s("div",{className:"sw-draft-actions",hidden:true,children:[c("button",{className:"sw-button",type:"button","data-copy-request":true,children:"Copy request"}),c("button",{className:"sw-button sw-button-secondary",type:"button","data-download-request":true,children:"Download request"})]}),c("pre",{className:"sw-draft-preview",hidden:true}),c("noscript",{children:c("p",{children:"JavaScript is required to prepare a local draft. Nothing will be submitted; a verified delivery destination remains pending."})})';
  out = replaceJSXCall(out, formNeedle, `s("form",{className:"framer-14dv7dh",id:"briefing-form","data-briefing-form":true,"data-sw-contact":true,children:[${fields},${draftControls}]})`);
  // Only the default source submit-button caption changes. Pending/success
  // variants stay in source for the local reference and are unreachable here.
  out = text(out, 'Submit', 'Prepare request');
  return out;
}

function adaptPrivacyModule(source) {
  let out = copy(source, [
    ['February 17, 2026', 'Provisional notice'],
    ['Welcome to Asset. This Privacy policy explains how we collect, use, and protect your personal information when you use our website.', 'This provisional notice describes the current local STONEWARD public website. It requires review against actual practices and applicable law before publication.'],
    ['1. Information We Collect', '1. The current website'],
    ['1.1 Personal Information', '1.1 Local drafting'],
    ['We may collect personal information, such as your name, email address, and other contact details when you voluntarily provide it to us. For example, when you register for an account, subscribe to newsletters, or contact us through the website.', 'The briefing form prepares a draft in browser memory. It is not sent to STONEWARD or stored by the application server. You choose whether to copy or download the draft. Avoid confidential financial records and sensitive personal information.'],
    ['1.2 Usage Information', '1.2 Technical requests'],
    ['We may collect information about your use of the website, including your IP address, browser type, device information, and pages visited. This information helps us analyze trends, administer the site, and improve user experience.', 'A local Node server handles requests needed to deliver pages and assets. This implementation does not include a customer information database, public accounts, analytics or advertising services.'],
    ['2. How We Use Your Information', '2. What the local runtime does'],
    ['We use the collected information for various purposes, including:', 'The current public runtime supports:'],
    ['Providing and maintaining the website', 'Reading the public pages and educational articles'],
    ['Communicating with you about your account and our services', 'Exploring clearly labelled illustrative product stories in browser memory'],
    ['Sending newsletters, promotional materials, and other information you request', 'Preparing a briefing draft without transmitting it'],
    ['Analyzing website usage and improving our services', 'Copying or downloading that draft at your request'],
    ['3. Sharing Your Information', '3. External services'],
    ['We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this Privacy Policy. We may share information with trusted third-party service providers who assist us in operating our website or conducting our business.', 'No external contact delivery, analytics, advertising or third-party tracking service is integrated into this local implementation. Educational source links are ordinary outbound references, not integrations or endorsements. A separate website may apply its own practices when you follow a link.'],
    ['4. Cookies and Similar Technologies', '4. Browser storage'],
    ['We use cookies and similar technologies to enhance your experience on our website. You can control cookies through your browser settings, but disabling them may affect your ability to use certain features of the site.', 'The public runtime does not intentionally set application cookies or save form fields or selection state to browser storage. Your browser and operating system may retain browsing history, clipboard content and downloads. A downloaded draft remains on your device until you remove it.'],
    ['5. Your Choices', '5. Your controls'],
    ['You can manage your communication preferences by unsubscribing from newsletters or adjusting your account settings. You may also contact us to update or delete your personal information.', 'You control what you type and whether you copy or download a local draft. Reloading the page clears the application’s in-memory form and selection state. Browser history, saved downloads, clipboard content and browser-managed autofill are separate device features.'],
    ['6. Security', '6. Development boundaries'],
    ['We take reasonable measures to protect the security of your personal information. However, no method of transmission over the internet or electronic storage is completely secure. Therefore, we cannot guarantee absolute security.', 'This is a loopback-only public-site implementation, with external form transmission blocked. It does not provide live Atlas data, AI execution, identity verification or financial infrastructure. No certification, independently verified security controls or regulatory conformance is claimed.'],
    ["7. Children's Privacy", '7. Intended use'],
    ['Our website is not directed to individuals under the age of 18. If you become aware that a child has provided us with personal information, please contact us, and we will take steps to remove such information.', 'The content explains institutional financial technology development and educational concepts. It does not offer an account, newsletter enrollment, custody, trading or financial advice. Public illustrations should not be used as verified financial analysis.'],
    ['8. Changes to This Privacy Policy', '8. Review before publication'],
    ['We may update this Privacy Policy periodically. We will notify you of any changes by posting the new Privacy Policy on this page. Your continued use of the website after such modifications will constitute your acknowledgment of the modified Privacy Policy.', 'Before publication, the legal entity, actual data practices, contact destination, lawful basis, retention arrangements and applicable rights process must be established and reviewed. This provisional text does not assert legal approval or a production privacy program.'],
    ['9. Contact Us', '9. Contact and requests'],
    ['contact@asset.com', 'prepare a local draft'],
  ]);
  out = exact(out, 'className:`framer-17dld0e`,"data-framer-name":`Main`,', 'className:`framer-17dld0e`,"data-framer-name":`Main`,"data-asset-restoration":"privacy",');
  out = exact(out, '`If you have questions, contact us at `', '`A monitored rights channel and verified delivery destination are not configured. The contact page can only `');
  out = exact(out, 'href:`mailto: contact@asset.com`', 'href:`/contact`');
  return out;
}
