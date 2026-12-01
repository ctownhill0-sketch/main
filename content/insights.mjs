// Original educational writing. Source links support the named external concepts;
// they do not imply a STONEWARD integration, endorsement or certification.
export const articles = [
  {
    slug: "one-obligation-many-paths",
    title: "One obligation, many paths.",
    description: "Why a connected view needs an explicit counting rule before it can produce a meaningful exposure total.",
    sections: [
      {
        title: "The question beneath the total",
        paragraphs: [
          "A financial graph can make a structure easier to see while making its total harder to interpret. A route through the graph is a way of reaching something. It is not, by itself, another economic obligation. Before adding amounts, an analyst needs to decide what the analysis is counting and why two appearances should be treated as the same item.",
          "The Basel Committee’s 2013 principles on risk data aggregation provide useful context. Its publication describes how the financial crisis exposed banks’ inability to aggregate exposures and identify concentrations fully, quickly and accurately. That is a broader institutional problem than the presentation of a chart: a decision depends on whether the underlying information can support the question being asked.",
        ],
        sources: [{ title: "Basel Committee: Principles for effective risk data aggregation and risk reporting", url: "https://www.bis.org/publ/bcbs239.htm" }],
      },
      {
        title: "A reconciliation with a visible boundary",
        paragraphs: [
          "STONEWARD’s fictional Bramvox illustration preserves a simple aggregate: $502.0m across every path, $242.0m excluded as duplicates, and $260.0m counted once. The arithmetic is $502.0m − $242.0m = $260.0m. It demonstrates the difference between a path-based presentation and a deduplicated result; it does not establish the validity of a real portfolio calculation.",
          "The underlying facilities, source documents and relationship records are not supplied in this public example. It would therefore be misleading to invent a breakdown that makes the result appear independently reproducible. The honest boundary is useful: the arithmetic can be checked, while the classification of each excluded item cannot be audited from the aggregate alone.",
        ],
        sources: [],
      },
      {
        title: "What a reviewer should be able to ask",
        paragraphs: [
          "A reviewable method starts with the unit of exposure. It then explains how that unit is identified across records, which relationships affect inclusion and which rule determines that two representations are duplicates. A matching label alone is a weak basis for merging records. Conversely, different labels do not necessarily establish different obligations.",
          "The analysis should retain a reason for every exclusion. A reviewer should be able to distinguish an item removed because it repeats the same obligation from an item outside the chosen boundary. Those treatments may produce the same subtraction while telling very different stories about what the final total means.",
        ],
        sources: [],
      },
      {
        title: "Keep the conclusion proportional to the evidence",
        paragraphs: [
          "Reconciliation also needs a time boundary. A coherent result should identify the period or snapshot it concerns and make unresolved differences visible. If evidence is missing, the result should carry that limitation rather than presenting absence as certainty. An attractive diagram cannot remove those requirements.",
          "This is the analytical direction behind Atlas, which remains in development. The public illustration explains a counting problem; it is not a live risk service or investment recommendation. A separate Splendrel example remains separate from Bramvox and is not added to this reconciliation. The goal is a conclusion another person can interrogate, with a clear distinction between a correct subtraction and a verified financial finding.",
        ],
        sources: [],
      },
    ],
  },
  {
    slug: "identity-before-relationship",
    title: "Identity before relationship.",
    description: "Entity identification and accounting-parent data answer different questions. A financial graph needs to preserve that distinction.",
    sections: [
      {
        title: "Start with the entity",
        paragraphs: [
          "A name is an invitation to investigate, rather than a sufficient explanation of identity. Before interpreting a financial relationship, a reviewer must know which legal entity a record describes. Similar names, organizational brands and changing records can otherwise make a connected picture look more certain than its inputs justify.",
          "GLEIF describes LEI Level 1 data as reference information about the legal entity: its official name, registered address and other identification attributes. This identity information helps distinguish the subject of a record. It does not, by itself, describe the subject’s obligations, economic exposures or all of the organizations with which it is connected.",
        ],
        sources: [{ title: "GLEIF: Level 1 Data — Who is Who", url: "https://www.gleif.org/en/lei-data/access-and-use-lei-data/level-1-data-who-is-who" }],
      },
      {
        title: "Name the relationship precisely",
        paragraphs: [
          "GLEIF’s Level 2 data concerns direct and ultimate accounting-consolidating parents. That is a specific relationship definition. It should not be silently expanded into a claim about every form of beneficial ownership, a guarantee, a collateral arrangement or the amount of credit exposure between two parties.",
          "The implication for analytical design is straightforward: a line needs a meaning. Its label, direction and scope should remain visible as a person moves from an overview into a detailed question. Two records can both be useful while supporting different conclusions. Combining them responsibly requires preserving those differences rather than flattening them into an undifferentiated connection.",
        ],
        sources: [{ title: "GLEIF: Level 2 Data — Who Owns Whom", url: "https://www.gleif.org/en/lei-data/access-and-use-lei-data/level-2-data-who-owns-whom" }],
      },
      {
        title: "An empty field is not an answer",
        paragraphs: [
          "GLEIF also documents reporting exceptions for parent relationships, including circumstances where the accounting-consolidation definition does not apply, information is non-public or the parent has no LEI. These are reasons to interpret the record carefully. A missing parent link must not automatically be translated into a claim that the entity is independent or has no relevant relationships.",
          "A useful interface therefore makes the state of the information part of the view. Available, unavailable and unresolved are different conditions. If a reviewer cannot tell which condition applies, the apparent simplicity of a graph may hide an important analytical limitation. Additional research may be necessary before the relationship can be used for the intended purpose.",
        ],
        sources: [{ title: "GLEIF: Level 2 Data — Reporting Exceptions Format 2.1", url: "https://www.gleif.org/en/lei-data/access-and-use-lei-data/level-2-data-reporting-exceptions-2-1-format" }],
      },
      {
        title: "A foundation for review",
        paragraphs: [
          "STONEWARD’s design direction is to keep identity, relationship meaning and evidence context close together. The intended reviewer should be able to ask whether two records concern the same entity, what a relationship actually asserts and which conclusions remain outside its scope. This is a methodological aim, not a claim that every identity conflict can be resolved automatically.",
          "Atlas is in development. These public sources inform an educational discussion; this article does not claim an implemented GLEIF integration, a verification service or endorsement by GLEIF. A stronger financial view begins by keeping the questions separate long enough to answer each one carefully. Only then can a connection become a sound basis for further analysis.",
        ],
        sources: [],
      },
    ],
  },
  {
    slug: "evidence-with-the-conclusion",
    title: "Evidence should travel with the conclusion.",
    description: "A citation is the beginning of review. Provenance makes the path from source to interpretation easier to examine.",
    sections: [
      {
        title: "More than an attached document",
        paragraphs: [
          "A conclusion is easier to evaluate when a reviewer can see how it was produced. A document link helps, but it leaves questions unanswered: which statement was used, what was transformed and where an analyst’s interpretation began. Keeping that chain visible is especially important when an interface presents an aggregate or a concise narrative.",
          "W3C’s PROV family provides a useful vocabulary for provenance. Its overview describes information about the entities, activities and people involved in producing data, supporting assessments of reliability and trustworthiness. The overview is a Working Group Note; the family also includes the PROV-DM Recommendation. These are resources for describing provenance, rather than an endorsement of any particular financial conclusion.",
        ],
        sources: [{ title: "W3C: PROV-Overview", url: "https://www.w3.org/TR/prov-overview/" }],
      },
      {
        title: "Separate the source from the transformation",
        paragraphs: [
          "PROV-DM distinguishes entities, activities and responsible agents, and describes relationships such as derivation. Applied as a design idea, this encourages a reviewer to separate a source record from a transformation and the resulting analytical output. It does not mean that the source is complete or that the transformation is appropriate for the question.",
          "For financial analysis, the practical questions can remain plain: what material was available, which part supported the statement and what calculation or interpretation followed? The answer should also identify the relevant version or time boundary. A later revision can change the meaning of an apparently unchanged citation, so the reference needs enough context to be useful.",
        ],
        sources: [{ title: "W3C Recommendation: PROV-DM — The PROV Data Model", url: "https://www.w3.org/TR/prov-dm/" }],
      },
      {
        title: "Do not hide the unresolved step",
        paragraphs: [
          "A sourced statement, a calculated value and an analyst inference deserve different treatment. A source might identify a relationship while leaving its economic consequence unresolved. A calculation might be arithmetically correct while using an incomplete input set. An inference might be reasonable while still needing further evidence. Presenting all three with the same visual certainty would weaken the review.",
          "Missing material should remain visible too. If the underlying source is unavailable, an interface should not invent an excerpt, an approval state or an authoritative explanation. A clear limitation is more useful than a fabricated evidence trail. It gives the next reviewer a concrete question to resolve and protects the distinction between presentation and substantiation.",
        ],
        sources: [],
      },
      {
        title: "Assistance must preserve accountability",
        paragraphs: [
          "These principles matter when considering an AI analyst. A fluent answer does not establish which sources support it or whether a financial interpretation is justified. Useful future assistance would need to preserve source context, expose unresolved assumptions and leave room for a person to challenge the result. A confidence label alone would not answer those questions.",
          "Evidence-grounded assistance is part of STONEWARD’s future direction for Atlas, which remains in development. This public site does not offer a live AI investigation service or claim compliance with the PROV specifications. Provenance can help a person examine a conclusion; the responsibility to assess the source, the method and the conclusion remains part of the work.",
        ],
        sources: [],
      },
    ],
  },
];
