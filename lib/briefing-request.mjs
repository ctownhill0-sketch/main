/** Briefing request validation, prepared for a future delivery endpoint (20 Nov 2026).
 *
 * NOT CONNECTED. No route, transport, mailbox or provider uses this module. The live contact page still
 * prepares a local draft only (runtime/public-site.js bindContact). This is the server-side half that a
 * reviewed endpoint would call once the owner supplies a verified destination (see
 * docs/stoneward-final-refinement-20261120/08_LAUNCH_READINESS.md):
 *   - the same field limits as the form (lib/public-site.mjs), enforced again on the server;
 *   - a topic allowlist; a honeypot field; control characters stripped; whitespace normalised;
 *   - refusal of obvious payment-card and account-number patterns, because the form asks visitors not
 *     to send confidential financial records and a delivered message must not carry them.
 * Pure function: no I/O, no logging of message content. */

export const BRIEFING_TOPICS = Object.freeze(['Institutional briefing', 'Atlas development', 'Design partnership discussion', 'Platform vision', 'Other question']);
export const BRIEFING_LIMITS = Object.freeze({name: [1, 100], email: [3, 254], organization: [1, 160], role: [0, 100], details: [10, 3000]});
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
// Long digit runs (allowing spaces/dashes) that look like card or account numbers, and IBAN-shaped strings.
const SENSITIVE = [/\b(?:\d[ -]?){13,19}\b/, /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}\b/];

const clean = value => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n?/g, '\n');

/** @returns {{ok: true, value: object} | {ok: false, errors: Record<string, string>, spam?: true}} */
export function validateBriefingRequest(input) {
  if (!input || typeof input !== 'object') return {ok: false, errors: {form: 'The request could not be read.'}};
  // Honeypot: a visually hidden field people never fill. A filled honeypot is rejected without detail.
  if (clean(input.website).trim()) return {ok: false, spam: true, errors: {form: 'The request could not be accepted.'}};
  const value = {}, errors = {};
  for (const [field, [min, max]] of Object.entries(BRIEFING_LIMITS)) {
    const text = field === 'details' ? clean(input[field]).trim() : clean(input[field]).replace(/\s+/g, ' ').trim();
    if (text.length < min) errors[field] = min > 1 ? `Use at least ${min} characters.` : 'This field is required.';
    else if (text.length > max) errors[field] = `Use at most ${max} characters.`;
    value[field] = text;
  }
  if (!errors.email && !EMAIL.test(value.email)) errors.email = 'Enter a valid work email address.';
  value.topic = BRIEFING_TOPICS.includes(input.topic) ? input.topic : null;
  if (!value.topic) errors.topic = 'Choose one of the listed areas.';
  if (!errors.details && SENSITIVE.some(re => re.test(value.details))) errors.details = 'Please remove account, card or other confidential financial numbers before sending.';
  return Object.keys(errors).length ? {ok: false, errors} : {ok: true, value};
}
