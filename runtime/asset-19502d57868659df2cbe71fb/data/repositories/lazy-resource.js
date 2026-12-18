// One loader per resource. Concurrent callers share a promise; failures are not
// cached by this layer. Native ESM may still require a page reload after a failed fetch.
function createLazyResource(loadValue){
  let value,ready=false,pending;
  return Object.freeze({
    ready:()=>ready,
    peek:()=>ready?value:undefined,
    load(){
      if(ready)return Promise.resolve(value);
      if(!pending)pending=Promise.resolve().then(loadValue).then(result=>{
        value=result;ready=true;pending=undefined;return value;
      },error=>{pending=undefined;throw error;});
      return pending;
    }
  });
}
export { createLazyResource };
