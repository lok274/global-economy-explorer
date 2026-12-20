// Shared portable review contracts. JSON order and existing format-specific errors remain caller-owned.
function need(ok,message){if(!ok)throw Error(message)}
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const sha=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const canonical=JSON.stringify;
const same=(a,b)=>a===null||typeof a!=='object'?a===b:Array.isArray(a)?Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i])):b!==null&&typeof b==='object'&&!Array.isArray(b)&&Object.getPrototypeOf(b)===Object.prototype&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
function freeze(o){if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.values(o).forEach(freeze);Object.freeze(o)}return o}
async function digest(value,message='SHA-256 不可用'){
 need(globalThis.crypto?.subtle,message);return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(value)))),n=>n.toString(16).padStart(2,'0')).join('');
}
export {need,exact,sha,canonical,same,freeze,digest};
