/** Explicit private context for retained applications; public captures never use it. */
export function verificationPath(path,engineering=false){
 if(!engineering)return path;
 if(path==='/')return '/__engineering/hero';
 if(path.startsWith('/products/'))return '/__engineering/'+path.slice('/products/'.length);
 if(path.startsWith('/solutions/'))return '/__engineering'+path;
 if(['/atlas','/company','/platform','/methodology'].includes(path))return '/__engineering'+path;
 return path;
}
