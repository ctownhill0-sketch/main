/** Verification is complete only when every planned check ran and every transport/renderer path stayed clean. */
const allowedWidths=Object.freeze([1440,1024,768,390,320]);
export const expectedInteractionChecks=width=>{if(!allowedWidths.includes(Number(width)))throw new RangeError('Unsupported planned viewport');return [1440,390].includes(Number(width))?15:14;};
export function interactionReportProblems(report,widths,{status=0}={}){
 const problems=[];
 if(!Array.isArray(widths)||!widths.length||widths.some(w=>!allowedWidths.includes(Number(w)))||new Set(widths).size!==widths.length)return ['Unsupported planned viewport coverage'];
 if(!report||!Array.isArray(report.checks)||!Array.isArray(report.errors))return ['Malformed interaction report'];
 if(status!==0)problems.push('Child process exited with status '+String(status));
 if(report.fatal)problems.push('Fatal flow interruption');
 if(report.errors.length)problems.push(report.errors.length+' runtime/transport/renderer errors');
 if(report.checks.some(c=>!c||typeof c.passed!=='boolean'||typeof c.name!=='string'||!c.name))problems.push('Malformed check result');
 const passed=report.checks.filter(c=>c?.passed===true).length,failed=report.checks.filter(c=>c?.passed===false).length;
 if(failed)problems.push(failed+' failed checks');
 if(report.passed!==passed||report.failed!==failed)problems.push('Reported totals disagree with individual checks');
 const expected=widths.reduce((n,w)=>n+expectedInteractionChecks(w),0);
 if(report.checks.length!==expected)problems.push(`Incomplete planned coverage: ${report.checks.length}/${expected}`);
 if(new Set(report.checks.map(c=>c?.name)).size!==report.checks.length)problems.push('Duplicate check names');
 return problems;
}
