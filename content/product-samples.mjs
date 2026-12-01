/** Explicitly fictional workshop records. No production, chain, market or canonical Atlas records. */
export const sampleDisclosure = 'Fictional workshop records • local demonstration';
export const sourceMotion = Object.freeze({
  // Direct source configuration values; original symbols kl (Saro) and zo (Verity).
  saro: Object.freeze({ delay: 0, duration: .2, ease: [.44, 0, .56, 1], type: 'tween' }),
  verity: Object.freeze({ delay: 0, duration: .3, ease: [.22, 1, .36, 1], type: 'tween' }),
});

export const meridianNetworks = [
  { id: 'harbor', name: 'Harbor sample network', model: 'Permissioned ledger illustration', assets: [{name:'Cash token',units:60},{name:'Credit token',units:25},{name:'Security token',units:15}],
    nodes: [
      {id:'reserve',label:'Reserve wallet',role:'ROLE-RESERVE-A',type:'Wallet role',x:17,y:30,description:'A fictional wallet role that holds cash-token units. Its role label is not a blockchain address.',facts:[['Recorded units','60 sample cash-token units'],['Counterparty','Sample reserve institution'],['Permission','Read-only role mapping']],source:'Workshop M-01 · invented wallet-role register',gap:'No balance, reserve attestation or beneficial-owner verification exists.'},
      {id:'custody',label:'Custody account',role:'ROLE-CUSTODY-A',type:'Custody relationship',x:50,y:20,description:'A sample custody account connects a wallet role to a fictional legal holding structure.',facts:[['Custodian role','Sample safekeeping institution'],['Asset segregation','Not established'],['Authority','Read-only illustration']],source:'Workshop M-02 · invented custody mapping',gap:'No custodian confirmation, control agreement or legal opinion is supplied.'},
      {id:'registry',label:'Token registry',role:'ROLE-REGISTRY-A',type:'Tokenized security',x:83,y:30,description:'A digital record is associated with a sample security. A token record alone does not establish a legal claim.',facts:[['Representation','15 sample security-token units'],['Underlying record','Fictional participation instrument'],['Rights mapping','Unconfirmed in the workshop']],source:'Workshop M-03 · invented instrument mapping',gap:'Transfer restrictions, title and enforceability are not demonstrated.'},
      {id:'credit',label:'Credit vehicle',role:'ROLE-CREDIT-A',type:'Tokenized credit',x:25,y:76,description:'An off-chain fictional credit vehicle is mapped to the token registry for inspection.',facts:[['Representation','25 sample credit-token units'],['Collateral role','Sample receivable pool'],['Obligation','Workshop participation only']],source:'Workshop M-04 · invented credit mapping',gap:'No loan agreement, collateral evidence or enforceable tokenholder rights exist.'},
      {id:'settlement',label:'Settlement role',role:'ROLE-SETTLEMENT-A',type:'Transaction path',x:75,y:76,description:'An illustrative route shows the order of role references, without a transaction or transfer.',facts:[['Path','Reserve wallet → custody account → settlement role'],['Transaction hash','None; this is a role diagram'],['Execution','Unavailable']],source:'Workshop M-05 · invented provenance sequence',gap:'No transaction event, chain receipt, sanctions assessment or finality is established.'},
    ], edges:[['reserve','custody'],['custody','registry'],['custody','credit'],['custody','settlement'],['registry','settlement']],
  },
  { id: 'estuary', name: 'Estuary sample network', model: 'Public-ledger relationship illustration', assets:[{name:'Cash token',units:35},{name:'Credit token',units:45},{name:'Security token',units:20}],
    nodes:[
      {id:'reserve',label:'Treasury role',role:'ROLE-TREASURY-B',type:'Wallet role',x:17,y:30,description:'A second invented network demonstrates a different distribution of sample token units.',facts:[['Recorded units','35 sample cash-token units'],['Counterparty','Sample treasury institution'],['Address','Role identifier only']],source:'Workshop M-06 · invented treasury register',gap:'No wallet balance, live feed or counterparty assessment is available.'},
      {id:'custody',label:'Control role',role:'ROLE-CONTROL-B',type:'Custody relationship',x:50,y:20,description:'A fictional control role connects on-chain representations and off-chain record references.',facts:[['Control model','Proposed role-based permission'],['Legal custodian','Not established'],['Permission','Read-only role mapping']],source:'Workshop M-07 · invented control mapping',gap:'An address association does not demonstrate custody, authority or asset segregation.'},
      {id:'registry',label:'Security register',role:'ROLE-SECURITY-B',type:'Tokenized security',x:83,y:30,description:'The sample register associates 20 token units with an invented security record.',facts:[['Representation','20 sample security-token units'],['Underlying record','Fictional note'],['Rights mapping','Unconfirmed']],source:'Workshop M-08 · invented security register',gap:'No securities-register entry or ownership evidence is supplied.'},
      {id:'credit',label:'Credit pool role',role:'ROLE-POOL-B',type:'Tokenized credit',x:25,y:76,description:'The sample credit pool illustrates that a digital record still needs supporting financial evidence.',facts:[['Representation','45 sample credit-token units'],['Collateral role','Sample credit pool'],['Obligation','Workshop note only']],source:'Workshop M-09 · invented credit-pool mapping',gap:'No receivable schedule, priority analysis or guarantee document is supplied.'},
      {id:'settlement',label:'Receipt role',role:'ROLE-RECEIPT-B',type:'Transaction path',x:75,y:76,description:'A conceptual route connects a treasury role through a control role to a receipt role.',facts:[['Path','Treasury role → control role → receipt role'],['Transaction hash','None; no chain event'],['Execution','Unavailable']],source:'Workshop M-10 · invented provenance sequence',gap:'No chain event, actual transfer, finality or market price is represented.'},
    ],edges:[['reserve','custody'],['custody','registry'],['custody','credit'],['custody','settlement'],['credit','settlement']],
  },
];
export function getMeridianNetwork(id) { return meridianNetworks.find(item=>item.id===id) || meridianNetworks[0]; }
export function tokenBreakdown(id) {
  const {assets}=getMeridianNetwork(id); const total=assets.reduce((sum,item)=>sum+item.units,0);
  return {total,assets:assets.map(item=>({...item,percent:total ? item.units/total*100 : 0}))};
}
export function selectMeridian(state, action) {
  if(action.type==='reset') return {network:'harbor',node:'reserve',view:'relationships'};
  if(action.type==='network' && meridianNetworks.some(n=>n.id===action.id)) return {...state,network:action.id,node:'reserve'};
  if(action.type==='node' && getMeridianNetwork(state.network).nodes.some(n=>n.id===action.id)) return {...state,node:action.id};
  if(action.type==='view' && ['relationships','assets','custody','provenance'].includes(action.id)) return {...state,view:action.id,node:({assets:'registry',custody:'custody',provenance:'settlement'})[action.id]||state.node};
  return state;
}

export const aegisAlerts = [
  {id:'concentration',name:'Shared custody dependency',category:'Concentration',entity:'Workshop reserve / security roles',indicator:'2 of 3 sample asset categories reference one custody role',detected:'Two categories in the invented role register share the same custody relationship.',why:'A shared service relationship can create a common point of dependency. Category count is not a valuation or loss estimate.',facts:[['Relationship','Reserve role → custody role ← security register'],['Observed count','2 categories out of 3'],['Measurement','Category count; no currency value']],sources:['Workshop A-01 · invented role register','Workshop A-02 · invented category mapping'],uncertain:'The workshop does not establish legal segregation, operational resilience or the amount at risk.',steps:'Ask a human reviewer to confirm the custody relationship, inspect segregation terms and decide whether the dependency needs escalation.'},
  {id:'collateral',name:'Collateral evidence gap',category:'Documentation',entity:'Workshop credit vehicle',indicator:'1 referenced schedule is absent from the workshop',detected:'The sample credit mapping references a collateral schedule that was intentionally not included.',why:'An association with collateral does not establish ownership, priority, value or enforceability.',facts:[['Relationship','Credit vehicle → collateral reference'],['Available record','Instrument mapping only'],['Missing record','Collateral schedule']],sources:['Workshop A-03 · invented credit mapping'],uncertain:'No asset-level collateral, valuation, pledge agreement or legal priority has been established.',steps:'Request the missing schedule and authorized legal review. Retain the evidence gap until the relevant records are assessed.'},
  {id:'refinance',name:'Refinancing dependency',category:'Dependency',entity:'Workshop capital vehicle',indicator:'Senior and subordinated sample maturities share a review period',detected:'The invented capital worksheet places two debt layers in the same hypothetical refinancing window.',why:'Overlapping refinancing needs may make a structure more sensitive to funding availability. No prediction is made.',facts:[['Relationship','Senior layer → capital vehicle ← subordinated layer'],['Dependency','Shared hypothetical refinancing window'],['Time basis','Workshop period; no real maturity date']],sources:['Workshop A-04 · invented capital worksheet'],uncertain:'Funding availability, actual terms and future refinancing outcomes are unknown.',steps:'Compare permitted maturity records, ask whether contingency funding exists and document remaining assumptions.'},
];
export function createAegisState() { return {selected:'concentration',filter:'All',reviews:Object.fromEntries(aegisAlerts.map(a=>[a.id,'Open'])),history:[]}; }
const aegisTransitions = {begin:{from:['Open','Evidence requested'],to:'In review',label:'Human review started'},request:{from:['Open','In review'],to:'Evidence requested',label:'Evidence request recorded locally'},record:{from:['In review'],to:'Review recorded',label:'Human review recorded; evidence limitations retained'},reopen:{from:['Review recorded'],to:'Open',label:'Review reopened'}};
export function updateAegis(state, action) {
  if(action.type==='reset') return createAegisState();
  if(action.type==='select' && aegisAlerts.some(a=>a.id===action.id)) return {...state,selected:action.id};
  if(action.type==='filter' && ['All','Concentration','Documentation','Dependency'].includes(action.id)) {
    const available=aegisAlerts.filter(a=>action.id==='All'||a.category===action.id);
    return {...state,filter:action.id,selected:available.some(a=>a.id===state.selected)?state.selected:available[0].id};
  }
  const transition=aegisTransitions[action.type];
  if(transition && transition.from.includes(state.reviews[state.selected])) return {...state,reviews:{...state.reviews,[state.selected]:transition.to},history:[...state.history,{sequence:state.history.length+1,alert:state.selected,label:transition.label}]};
  return state;
}
export function aegisAllowedActions(status) { return Object.keys(aegisTransitions).filter(key=>aegisTransitions[key].from.includes(status)); }

export const strataLayers = [
  {id:'senior',name:'Senior debt',units:55,rank:'First in the workshop waterfall',instrument:'Fictional secured term loan',entity:'Workshop Capital Vehicle',obligation:'55 notional units of principal',collateral:'Sample equipment pool; legal priority is assumed only',terms:'Workshop interest and fees are excluded. No actual maturity date is represented.',guarantee:'No guarantee is assumed or supplied.',covenant:'A maintenance covenant is proposed; no threshold or compliance finding is supplied.',refinance:'Repayment at the workshop horizon is assumed; refinancing is not modelled.',source:'Workshop S-01 · invented term-loan worksheet',limitation:'No loan document, legal opinion, asset valuation or intercreditor agreement exists.'},
  {id:'subordinated',name:'Subordinated debt',units:25,rank:'After senior debt; before equity',instrument:'Fictional subordinated note',entity:'Workshop Capital Vehicle',obligation:'25 notional units of principal',collateral:'Residual access after the senior layer, under the assumed order',terms:'Interest, fees and payment blockage are excluded.',guarantee:'No guarantee is assumed or supplied.',covenant:'Distribution restrictions are conceptual and have no legal drafting.',refinance:'Depends on resources left after the senior layer at the workshop horizon.',source:'Workshop S-02 · invented subordinated-note worksheet',limitation:'Subordination is a simplified assumption. Actual enforceability and remedies are unknown.'},
  {id:'equity',name:'Equity',units:20,rank:'Residual interest after both debt layers',instrument:'Fictional ordinary equity',entity:'Workshop Capital Vehicle',obligation:'20 notional units of contributed capital; no debt repayment claim',collateral:'Residual claim only; no security interest is assumed',terms:'No distributions, preference or voting rights are modelled.',guarantee:'No guaranteed return or guarantee is assumed.',covenant:'No shareholder terms or control rights are supplied.',refinance:'Dependent on residual value after obligations under the simplified waterfall.',source:'Workshop S-03 · invented capitalization worksheet',limitation:'A residual arithmetic allocation does not establish equity valuation, rights or investment merit.'},
];
/** Simple toy waterfall. Units are abstract; losses apply to a 100-unit pool, with no costs, fees or legal complexity. */
export function capitalWaterfall(decline=0) {
  const bounded=Math.max(0,Math.min(100,Number.isFinite(Number(decline))?Number(decline):0));
  let remaining=100-bounded;
  const allocations=strataLayers.map(layer=>{const recovery=Math.min(layer.units,remaining);remaining-=recovery;return {...layer,recovery,shortfall:layer.units-recovery};});
  return {decline:bounded,available:100-bounded,allocations,totalRecovered:allocations.reduce((sum,l)=>sum+l.recovery,0)};
}

export const nexusLayers = [
  {id:'entities',name:'Entities & funds',description:'A proposed common reference for legal entities, institutions and fund records.'},
  {id:'assets',name:'Assets & instruments',description:'A proposed model for financial assets, instruments and their supporting records.'},
  {id:'ownership',name:'Ownership',description:'Documented ownership links with their scope and unresolved questions.'},
  {id:'obligations',name:'Obligations',description:'Proposed representations of facilities, claims and financial dependencies.'},
  {id:'evidence',name:'Evidence & provenance',description:'Sources, claim references, limitations and the distinction between evidence and inference.'},
  {id:'permissions',name:'Permissions',description:'Proposed access boundaries applied before a record or workflow is available.'},
  {id:'identity',name:'Institutional identity',description:'Entity references, authorized roles and review states without asserting certified verification.'},
  {id:'workflows',name:'Analytical workflows',description:'Proposed review, exception and human-approval steps.'},
  {id:'transactions',name:'Transaction context',description:'Instruction and transaction references for analysis; no execution service.'},
  {id:'api',name:'Future APIs',description:'A planned interface direction. No public API, endpoint or integration exists.'},
];
export const nexusProducts = [
  {id:'atlas',name:'Atlas',status:'Flagship · in development',layers:['entities','assets','ownership','obligations','evidence','permissions','workflows','api'],description:'Connect financial relationships to evidence and human review.'},
  {id:'meridian',name:'Meridian',status:'Future platform · in development',layers:['entities','assets','ownership','evidence','permissions','identity','transactions','api'],description:'Relate digital representations to institutional context and underlying records.'},
  {id:'aegis',name:'Aegis',status:'Experimental · in development',layers:['entities','assets','obligations','evidence','permissions','workflows','api'],description:'Explain risk conditions using relationship context, evidence and unresolved questions.'},
  {id:'strata',name:'Strata',status:'Future concept',layers:['entities','assets','ownership','obligations','evidence','permissions','api'],description:'Inspect capital layers and their instrument, collateral and evidence relationships.'},
  {id:'signet',name:'Signet',status:'Future concept',layers:['entities','ownership','evidence','permissions','identity','workflows','api'],description:'Organize institutional identity, authority and document provenance.'},
  {id:'relay',name:'Relay',status:'Future concept',layers:['entities','obligations','evidence','permissions','identity','workflows','transactions','api'],description:'Carry financial context through controlled operational reviews and exceptions.'},
];
export function nexusSelection(productId='atlas',layerId='evidence') {
  const product=nexusProducts.find(p=>p.id===productId)||nexusProducts[0];
  const layer=nexusLayers.find(l=>l.id===layerId)||nexusLayers[4];
  return {product,layer,connected:product.layers.includes(layer.id),activeLayers:nexusLayers.filter(l=>product.layers.includes(l.id))};
}
