/** Presentation data drawn only from the canonical aggregates and existing workshops. */
import {cases} from './atlas-cases.mjs';
import {meridianNetworks,aegisAlerts,strataLayers,capitalWaterfall} from './product-samples.mjs';

export function formatFinancialValue(value,unit='units'){
 if(!Number.isFinite(value))throw new TypeError('A financial display requires a finite value');
 if(unit==='USD million')return '$'+value.toFixed(1)+'m';
 if(unit==='percent')return new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(value)+'%';
 return new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(value)+' units';
}
const record=(id,label,value,unit,basis,limitation)=>Object.freeze({id,label,value,unit,display:formatFinancialValue(value,unit),basis,limitation});
const canonicalGap='Underlying entities, paths, facilities and source documents are not supplied. These aggregates are not independently verified.';
export const financialCases=Object.freeze([
 Object.freeze({id:'bramvox',name:cases.bramvox.name,type:'bars',status:'Owner-supplied fictional aggregate',description:'Three different accounting views. A repeated relationship path is not a new economic obligation.',formula:'$502.0m − $242.0m = $260.0m',source:cases.bramvox.source,limitation:canonicalGap,records:Object.freeze([
  record('paths','Every represented path',cases.bramvox.everyPath,'USD million','The owner-supplied total includes repeated representations. It is not the counted-once exposure.',canonicalGap),
  record('duplicates','Excluded duplication',cases.bramvox.duplicates,'USD million','The supplied reconciliation excludes this duplicate representation from the path total.',canonicalGap),
  record('counted','Counted once',cases.bramvox.countedOnce,'USD million','502.0 − 242.0 = 260.0. This is the supplied counted-once result, not an independently verified exposure.',canonicalGap)
 ])}),
 Object.freeze({id:'splendrel',name:cases.splendrel.name,type:'share',status:'Separate owner-supplied illustration',description:'One supported concentration and one exposure amount. No additional holdings or monetary fund denominator are inferred.',formula:'Known: $116.0m connected exposure · 21.62% illustrative fund share',source:cases.splendrel.source,limitation:'No monetary fund denominator, other holdings, relationship records or source documents are supplied.',records:Object.freeze([
  record('share','Illustrative fund share',cases.splendrel.illustrativeFundShare,'percent','21.62% is an owner-supplied concentration, shown on a percentage scale only. The remainder is undisclosed context, not a portfolio breakdown.','No monetary fund denominator or other holdings are inferred.'),
  record('exposure','Connected exposure',cases.splendrel.connectedExposure,'USD million','The supplied connected-exposure amount belongs only to Splendrel. It is separate from Bramvox.','No underlying entities, facilities or source documents are supplied.')
 ])})
]);
export function getFinancialCase(id){return financialCases.find(item=>item.id===id)||financialCases[0]}
export function financialProductGroups(id){
 if(id==='meridian')return meridianNetworks.map(network=>({id:network.id,name:network.name,type:'bars',status:'Fictional network · no live chain data',description:network.model,formula:'Sample units by category; no market valuation or real holding is represented.',source:'Existing Meridian workshop model',limitation:'No chain balance, reserve attestation, ownership verification, custody confirmation or live valuation exists.',records:network.assets.map((asset,index)=>record('asset-'+index,asset.name,asset.units,'units','From the existing '+network.name+'. Categories describe teaching units, not a real portfolio.','No live token balance, pricing or verified legal rights exist.'))}));
 if(id==='aegis')return [{id:'alerts',name:'Review the signal',type:'alerts',status:'Fictional alerts · no live monitoring',description:'An alert is a question for investigation. Select its source basis and unresolved limitation.',formula:'No real-time fraud detection, risk score or prediction is represented.',source:'Existing Aegis workshop records',limitation:'All conditions are fictional teaching examples.',records:aegisAlerts.map(alert=>({id:alert.id,label:alert.name,display:alert.category,basis:alert.detected+' '+alert.why,limitation:alert.uncertain,review:alert.steps,sources:alert.sources}))}];
 if(id==='strata')return [0,25].map(decline=>{const model=capitalWaterfall(decline);return {id:'decline-'+decline,name:decline?'Assume 25-unit decline':'Starting capital structure',type:'bars',status:'Future concept · fictional 100-unit pool',description:decline?'The existing deterministic waterfall applies an assumed loss, senior layer first.':'A source-derived chart of the existing three-layer teaching model.',formula:decline?`${model.available} units available; ${model.totalRecovered} allocated under the assumed priority.`:'55 senior + 25 subordinated + 20 equity = 100 abstract units.',source:'Existing Strata capitalWaterfall model',limitation:'Priority is a simplifying assumption. No instrument documents, legal enforceability, valuation, fees or actual recovery are established.',records:model.allocations.map(layer=>record(layer.id,layer.name,decline?layer.recovery:layer.units,'units',decline?`${layer.units} starting units; ${layer.recovery} recovered; ${layer.shortfall} shortfall in this model.`:layer.rank,layer.limitation))}});
 throw new RangeError('No financial source lens for '+id);
}
