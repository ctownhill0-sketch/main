// Editorial content for the public Asset-based website. Product status is intentional.
export const products = [
  {
    id: "atlas",
    name: "Atlas",
    status: "Flagship · In development",
    summary: "Institutional financial intelligence, built around relationships, exposure and evidence.",
    detail: "Atlas is STONEWARD’s primary engineering focus. Its development direction brings entity exploration, connected exposure, duplicate detection and analyst review into a coherent investigation. Public examples are illustrative; this website does not provide a live financial intelligence service.",
  },
  {
    id: "meridian",
    name: "Meridian",
    status: "Future platform · In development",
    summary: "A future institutional digital-asset intelligence platform.",
    detail: "Meridian’s intended scope includes cryptocurrency, stablecoins, tokenized financial instruments and the relationships between on-chain and off-chain structures. This is a product direction, with no live blockchain integrations, custody, trading or settlement capability represented here.",
  },
  {
    id: "aegis",
    name: "Aegis",
    status: "Experimental · In development",
    summary: "Financial risk and investigation workflows, explored with analyst oversight.",
    detail: "Aegis is an experimental direction for organizing questions, reviewing financial relationships and documenting investigation decisions. It is not an automated compliance, surveillance or risk-decision service.",
  },
  {
    id: "strata",
    name: "Strata",
    status: "Future concept",
    summary: "A future view of capital, collateral and their constraints.",
    detail: "Strata explores how capital and collateral relationships could be understood alongside the obligations they support. Allocation, optimization and execution capabilities are not offered by the public website.",
  },
  {
    id: "signet",
    name: "Signet",
    status: "Future concept",
    summary: "Institutional identity as a foundation for clearer financial relationships.",
    detail: "Signet is a future concept for institutional identity and the context surrounding it. No identity verification, credential issuance or assurance service is currently represented as operational.",
  },
  {
    id: "relay",
    name: "Relay",
    status: "Future concept",
    summary: "Financial approvals and operational workflows with clearer context.",
    detail: "Relay considers how reviewed intelligence could inform institutional approval and coordination workflows. It does not currently transmit instructions, authorize transactions or connect to operational financial systems.",
  },
  {
    id: "nexus",
    name: "Nexus",
    status: "Planned infrastructure",
    summary: "A shared foundation for financial intelligence across the platform vision.",
    detail: "Nexus is the planned infrastructure direction connecting identity, relationships, evidence and analysis. It is not a deployed network, production API or shared institutional data service.",
  },
];

export const principles = [
  {
    name: "Structure",
    summary: "Understand the relationship before interpreting the number.",
    detail: "A useful view makes the unit of analysis, relationship type and boundary explicit. A connection on a graph is a question to examine, rather than a conclusion about economic exposure.",
  },
  {
    name: "Evidence",
    summary: "Keep the source close to the statement.",
    detail: "Separate available source material, calculated results and analyst interpretation. Missing evidence should remain visible, and a polished interface should never imply that a claim has been verified.",
  },
  {
    name: "Reconciliation",
    summary: "Explain what was included, excluded and counted once.",
    detail: "Make duplicate treatment and aggregation rules inspectable. An exposure total should have an understandable relationship to its inputs, without confusing repeated paths with separate obligations.",
  },
  {
    name: "Human Judgment",
    summary: "Support a reviewable decision.",
    detail: "Analysts must be able to question a relationship, examine an assumption and record an unresolved issue. Future assistance should help people evaluate evidence, while keeping accountability clear.",
  },
  {
    name: "Boundaries",
    summary: "Distinguish what is known from what is inferred or missing.",
    detail: "Scope, time, source availability and product maturity belong in the analysis. An unknown value is not zero, an illustrative record is not a real institution, and a future capability is not a live service.",
  },
  {
    name: "Endurance",
    summary: "Build foundations that remain understandable as complexity grows.",
    detail: "Favor coherent definitions, deliberate interfaces and documented reasoning. STONEWARD’s ambition is long term; the work begins with a focused, honest foundation for Atlas.",
  },
];

export const audiences = [
  {
    id: "sports-finance",name: "Sports finance & institutional capital",
    summary: "A potential context for understanding organizations, rights and financial obligations.",
    questions: ["Which entities and agreements define the financial structure?", "How do rights, obligations and sources relate within the analysis boundary?", "Which assumptions require specialist and source review?"],
    boundary: "A potential industry application, not a customer, transaction, valuation or live product claim.",
  },
  {
    id: "banks",
    name: "Banks & credit institutions",
    summary: "Questions about connected counterparties, obligations and concentration.",
    questions: ["Which relationships belong inside the analysis boundary?", "Where could repeated paths overstate the same exposure?", "What evidence supports the connection under review?"],
    boundary: "An intended use context, not a customer, deployment or regulatory-compliance claim.",
  },
  {
    id: "asset-managers",
    name: "Asset managers & investment teams",
    summary: "A clearer view of financial relationships across an investment investigation.",
    questions: ["Which entities and instruments connect the positions under review?", "What does an aggregate figure include and exclude?", "Which conclusions still require source review?"],
    boundary: "Research direction only. STONEWARD does not provide investment recommendations through this website.",
  },
  {
    id: "private-markets",
    name: "Private credit & private markets",
    summary: "An intended setting for examining structures that cross documents and entities.",
    questions: ["How should an obligation be identified across different records?", "Which relationships are documented and which are inferred?", "What is outside the available evidence?"],
    boundary: "No real borrowers, facilities or portfolio holdings are represented by the fictional demonstrations.",
  },
  {
    id: "risk-research",
    name: "Risk, research & investigation teams",
    summary: "A development focus on traceable questions and reviewable analytical work.",
    questions: ["Can another reviewer follow the calculation?", "What assumptions change the interpretation?", "Which open questions need human judgment?"],
    boundary: "Atlas is in development; automated risk decisions and verified AI findings are not live public services.",
  },
  {
    id: "digital-assets",
    name: "Institutional digital-asset teams",
    summary: "Future intelligence across digital instruments and institutional financial structures.",
    questions: ["How might on-chain records relate to off-chain entities?", "Which source and identity limits affect the interpretation?", "Where would a reviewed relationship need additional evidence?"],
    boundary: "Meridian is a future platform in development. No blockchain integration or transactional functionality is offered here.",
  },
];

export const pageContent = {
  platform: {
    title: "A stronger foundation for financial intelligence.",
    description: "Explore STONEWARD’s platform vision, led by Atlas and its development focus on relationships, exposure and evidence.",
    lead: "The long-term vision is the intelligence and operating infrastructure for global finance. Atlas is the flagship and the primary engineering focus today.",
    sections: [
      { title: "Begin with the structure.", paragraphs: ["Financial questions cross legal entities, instruments, obligations and documents. A total without its relationships can conceal the very concentration an analyst is trying to understand.", "STONEWARD is developing a foundation that keeps the structure visible: what connects, what is counted, which evidence is available and where judgment is still required."] },
      { title: "The Universal Exposure Graph", paragraphs: ["The Universal Exposure Graph is a development concept for bringing entities, financial relationships and exposure context into a connected analytical view. Its purpose is to help a reviewer move between a relationship, its supporting material and its treatment in an aggregate.", "The public presentation is an illustrative product direction. It does not establish a complete financial network or verify the existence, amount or legal effect of any real obligation."] },
      { title: "Atlas first. A broader vision over time.", paragraphs: ["Atlas concentrates the work on institutional financial intelligence. Meridian, Aegis, Strata, Signet, Relay and Nexus describe the broader direction; their individual maturity labels remain part of the product story.", "This website milestone does not add blockchain integrations, financial infrastructure or operational AI systems. Future digital-twin and stress-analysis ideas depend on reliable inputs, explicit assumptions and reviewable models before they could support institutional use."] },
      { title: "From intelligence to reviewed action", paragraphs: ["The intended progression is deliberate: understand the entities, inspect relationships, reconcile exposure, examine evidence and record a reasoned conclusion. The longer-term architecture may connect this intelligence to institutional workflows.", "A clear boundary separates a functioning public demonstration, engineering work in development and a future concept. STONEWARD makes no claim that the complete platform vision is already deployed."] },
    ],
  },
  atlas: {
    title: "See the relationships behind the exposure.",
    description: "Atlas is STONEWARD’s flagship institutional financial intelligence product in development. Explore its approach to relationships, reconciliation and evidence.",
    lead: "Atlas is being developed to help institutional analysts understand connected financial structures and reach conclusions they can explain.",
    sections: [
      { title: "An investigation, not a wall of metrics.", paragraphs: ["The intended Atlas workflow begins with a question and the entities it concerns. Relationship exploration, exposure treatment, source review and analyst judgment belong in the same investigation.", "Public demonstrations explain the proposed method. They are not connected to a live institution, market feed or production customer environment."] },
      { title: "Count the obligation, not every path.", paragraphs: ["The Bramvox illustration preserves one aggregate reconciliation: $502.0m across every path, $242.0m in excluded duplicates, and $260.0m counted once. The arithmetic is $502.0m − $242.0m = $260.0m.", "This is an illustrative aggregate supplied for the project. Underlying facilities, relationships and source records are not provided here, so the public site does not invent them or describe the total as independently verified."] },
      { title: "Keep separate scenarios separate.", paragraphs: ["The Splendrel illustration is a separate example: $116.0m connected exposure and 21.62% of an illustrative fund. It is not an input into the Bramvox reconciliation.", "No fund denominator, ownership percentage, facility breakdown or source evidence is inferred from these aggregate figures. The percentage is retained as supplied, without inventing missing records."] },
      { title: "Evidence alongside interpretation", paragraphs: ["Atlas’s development direction distinguishes a source-backed statement from a calculated result, an inferred relationship and an unresolved question. A reviewer should be able to understand what supports a conclusion and what remains unavailable.", "An evidence-grounded AI analyst is part of the future product direction. The public site does not offer a live AI investigation service, fabricate source excerpts or present model-generated conclusions as verified findings."] },
      { title: "A foundation for future scenarios", paragraphs: ["Financial digital twins and stress analysis are future concepts. Their value would depend on explicit model boundaries, justified assumptions and records that can support the relationships being modeled.", "The immediate focus remains Atlas: clear entity context, connected exposure, duplicate treatment and a reviewable analytical workflow. Discuss the direction through an institutional briefing; availability and scope require a separate conversation."] },
    ],
  },
  solutions: {
    title: "Built around institutional questions.",
    description: "Explore the institutional questions informing STONEWARD’s development, from connected exposure to evidence review.",
    lead: "Different institutions ask different questions. The shared challenge is understanding how financial relationships change the meaning of a number.",
    sections: [
      { title: "Understand connected exposure", paragraphs: ["Explore how entities, instruments and obligations might belong inside one analysis boundary. The objective is a view that explains its scope and makes repeated representation visible, rather than treating every connection as an additional amount."] },
      { title: "Review the basis of a conclusion", paragraphs: ["Bring attention to the difference between available evidence, a calculation and an interpretation. An analyst needs to see where a statement came from, what was transformed and which questions are still open."] },
      { title: "Prepare for a more connected financial system", paragraphs: ["STONEWARD’s longer-term vision extends to institutional digital assets, capital and collateral, identity and financial workflows. These are product directions with distinct development stages, not a menu of deployed operational services."] },
      { title: "Intended audiences, not customer claims", paragraphs: ["Banks, investment teams, private-market participants, risk researchers and institutional digital-asset teams inform the intended problem space. Their inclusion describes potential relevance; it does not imply a customer relationship, partnership or endorsement."] },
      { title: "Start with the question", paragraphs: ["An institutional briefing can discuss the problem, the development direction and the boundaries of the public demonstrations. No subscription price, delivery date or implementation commitment is made on this website."] },
    ],
  },
  company: {
    title: "Built to endure.",
    description: "STONEWARD is an early-stage institutional financial technology company developing Atlas and a long-term foundation for financial intelligence.",
    lead: "STONEWARD is an early-stage institutional financial technology company. We are building toward the intelligence and operating infrastructure for global finance.",
    sections: [
      { title: "A long-term ambition. A focused beginning.", paragraphs: ["Financial systems are networks of relationships, yet the information used to understand them is often separated across records and views. STONEWARD’s thesis is that stronger intelligence begins with clearer structure and a conclusion that can be examined.", "Atlas is the flagship product in development and the primary engineering focus. The wider product family describes a long-term platform vision, with future concepts labeled according to their maturity."] },
      { title: "Institutional seriousness begins with clarity.", paragraphs: ["Trust cannot be manufactured through borrowed logos, invented customer statistics or unsupported claims. It begins by saying what is available, what is still being developed and what a demonstration can actually establish.", "The fictional financial examples on this site explain analytical ideas. They do not disclose real customer data, establish a deployed service or stand in for source-backed institutional due diligence."] },
      { title: "Principles that shape the work", paragraphs: ["Structure, Evidence, Reconciliation, Human Judgment, Boundaries and Endurance guide the product direction. Each principle is a practical constraint on how an analytical interface should present its conclusions.", "STONEWARD’s public story is about the work and the direction. This site does not invent a team roster, office network, funding history or operating scale."] },
      { title: "An institutional conversation", paragraphs: ["A briefing is a way to discuss the problem space and the product direction. Potential design-partner conversations may help clarify needs and scope; the website does not claim an active program, available capacity or agreed delivery."] },
    ],
  },
  methodology: {
    title: "A conclusion should show its foundations.",
    description: "The analytical principles behind STONEWARD: explicit boundaries, source context, transparent reconciliation and human review.",
    lead: "Methodology is part of the interface: what a number means, which records support it and where the available evidence stops.",
    sections: [
      { title: "Define the unit and the boundary", paragraphs: ["Before aggregating, specify the question, the economic unit being counted, the relationship types and the time boundary. A legal entity, a financial obligation and a route through a graph are different objects."] },
      { title: "Preserve the meaning of a relationship", paragraphs: ["An accounting parent relationship does not automatically establish a guarantee, beneficial ownership or direct credit exposure. The type, direction, date and source of a relationship affect what a reviewer can conclude from it."] },
      { title: "Make reconciliation understandable", paragraphs: ["Show the aggregate before exclusions, the amount excluded and the resulting amount counted once. Document why an item is considered a duplicate rather than silently suppressing it.", "The Bramvox aggregate demonstrates $502.0m − $242.0m = $260.0m. Splendrel remains a separate illustration at $116.0m and 21.62%. Neither example supplies the underlying records needed for independent financial verification."] },
      { title: "Separate evidence, calculation and interpretation", paragraphs: ["A source can support a statement without resolving every analytical question. Calculations require inputs and rules; interpretations require reasoning. Missing material and unresolved conflicts should remain visible.", "Source availability is distinct from source validity. An attached citation is a starting point for review, not a guarantee that a conclusion is correct."] },
      { title: "Keep a person in the review", paragraphs: ["Institutional analysis requires judgment about meaning, completeness and relevance. Future automated assistance should preserve a reviewer’s ability to inspect assumptions and challenge a conclusion.", "These principles describe STONEWARD’s development direction. They are not a claim of certification, regulatory compliance, independently validated model performance or production readiness."] },
    ],
  },
  insights: {
    title: "Ideas behind stronger financial intelligence.",
    description: "Original educational notes on exposure reconciliation, entity identity and evidence provenance, with links to primary sources.",
    lead: "A small collection of educational notes about the structural questions informing Atlas. Each article separates external source material from STONEWARD’s interpretation.",
    sections: [
      { title: "Read the method, question the assumptions", paragraphs: ["These articles explain analytical concepts; they do not report proprietary research, customer results or live product performance. Links lead to authoritative primary material that readers can examine for themselves.", "The examples are illustrative and do not provide investment, legal or regulatory advice. Atlas remains in development, and source references do not imply an integration, endorsement or certification."] },
    ],
  },
  terms: {
    title: "Website terms — provisional.",
    description: "Provisional terms for STONEWARD’s public development website and its illustrative materials. Company and legal review remain required.",
    lead: "These provisional terms describe the public website as currently implemented. They require review against the company’s actual legal identity, operating practices and applicable law before formal adoption.",
    sections: [
      { title: "Purpose and product status", paragraphs: ["This site introduces STONEWARD and its development direction. Atlas is in development; the wider platform includes experimental work, future concepts and planned infrastructure. Viewing the website does not provide access to a production financial service or create an agreement for product delivery."] },
      { title: "Illustrative information", paragraphs: ["Financial examples and product demonstrations are illustrative. They do not identify real customers, establish verified financial relationships or constitute investment, legal, tax or regulatory advice. Do not use the demonstrations to make a financial or operational decision.", "The Bramvox and Splendrel examples are separate. Aggregate figures are retained for explanation; the website does not supply the underlying evidence necessary to validate a real exposure calculation."] },
      { title: "Briefing drafts and communications", paragraphs: ["The public site’s briefing form prepares a draft locally for you to copy or download. It does not transmit a message or confirm that STONEWARD received it. A delivery confirmation would require an independently verified communication channel and an implemented delivery service.", "Do not enter confidential information, credentials, personal financial records or regulated client data into a public demonstration or draft form. A separate agreement and appropriate handling arrangements would be needed before sharing institutional data."] },
      { title: "Use of website material", paragraphs: ["The website includes STONEWARD copy and supplied third-party design materials. Their appearance does not grant a license to redistribute code, artwork, fonts or other protected material. Third-party names and source references are used for context and do not imply affiliation or endorsement."] },
      { title: "External references and availability", paragraphs: ["External source links are provided for review. Their publishers control their contents and availability. The public website may change as development progresses; it makes no stated service-level, accuracy, uptime or delivery commitment."] },
      { title: "Legal review still required", paragraphs: ["The operator’s formal legal details, a verified contact route, jurisdiction, enforceable contract terms and any legally required notices must be confirmed before these provisional terms can be adopted. This page does not invent them or override rights that apply under applicable law."] },
    ],
  },
};
