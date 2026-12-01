/** Wording-only adapter for the actual supplied Asset Features section.
 * The caller extracts/repositions the original complete compiled JSX call.
 * This does not rebuild its cards, CSS, image treatment or motion wrappers.
 */
const replacements = [
  ['"data-framer-name":`Features`,id:A,', '"data-framer-name":`Features`,"data-asset-infrastructure":`true`,id:`asset-infrastructure`,'],
  ['`Infrastructure that adapts `', '`Infrastructure for `'],
  ['`to your workflow`', '`institutional intelligence`'],
  ['`Configure the platform to your needs, scaling seamlessly from individual tasks to full team operations.`', '`Atlas is in development. Explore relationships, institutional models and the basis for a conclusion.`'],
  ['`Configure the platform to your needs, scaling seamlessly `', '`Atlas is in development. Explore relationships, `'],
  ['`from individual tasks to full team operations.`', '`institutional models and the basis for a conclusion.`'],
  ['EjRugmKk7:`Integrate quickly with minimal setup and existing systems.`', 'EjRugmKk7:`Understand the financial relationships behind an analytical question.`'],
  ['Rr96IsBGP:`Quick setup`', 'Rr96IsBGP:`Connected Intelligence`'],
  ['EjRugmKk7:`Build and deploy models tailored to your investment strategies.`', 'EjRugmKk7:`Keep scope, assumptions and model boundaries visible during review.`'],
  ['Rr96IsBGP:`Custom models`', 'Rr96IsBGP:`Institutional Models`'],
  ['EjRugmKk7:`Access reliable, validated data across all financial workflows.`', 'EjRugmKk7:`Distinguish source material, calculations and analyst commentary.`'],
  ['Rr96IsBGP:`Trusted data`', 'Rr96IsBGP:`Evidence & Provenance`'],
];
export function adaptAssetInfrastructure(sectionSource) {
  if (typeof sectionSource !== 'string' || !sectionSource.startsWith('m(x.section,{className:`framer-9exbzq`')) throw new TypeError('Expected the original Asset Features compiled section');
  let adapted = sectionSource;
  for (const [original, replacement] of replacements) {
    if (adapted.split(original).length !== 2) throw new Error(`Asset infrastructure source anchor absent or ambiguous: ${original}`);
    adapted = adapted.replace(original, replacement);
  }
  return adapted;
}
