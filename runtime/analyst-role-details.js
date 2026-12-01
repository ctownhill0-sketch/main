import {analystRoleDetails} from '/content/trace-samples.mjs';
const bound=new WeakSet();
export function bindAnalystRoleDetails(root){
 if(bound.has(root))return;const workspace=root.closest('[data-workflow="ai"]');if(!workspace)return;bound.add(root);
 const q=s=>root.querySelector(s),update=id=>{
  const role=analystRoleDetails(id);root.dataset.analystRole=role.id;
  for(const[name,value]of Object.entries({name:role.name,role:role.role,function:role.function,data:role.permittedData.join(' · '),review:role.reviewRequirements}))q('[data-analyst-profile-'+name+']').textContent=value;
  for(const[name,values]of[['responsibilities',role.responsibilities],['tasks',role.exampleTasks]])q('[data-analyst-profile-'+name+']').replaceChildren(...values.map(text=>{const li=document.createElement('li');li.className='framer-au4w48';li.textContent=text;return li}));
 };
 workspace.addEventListener('click',event=>{const role=event.target.closest('[data-wf-action="ROLE"]');if(role)update(role.dataset.value);else if(event.target.closest('[data-wf-action="RESET"]'))update('credit')});
 root.dataset.analystProfileReady='true';
}
if(typeof document!=='undefined'){const scan=()=>document.querySelectorAll('[data-analyst-role-details]').forEach(bindAnalystRoleDetails);scan();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true})}
