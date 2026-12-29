const s=document.documentElement.dataset.releaseScope;if(!/^scope-[a-f0-9]{16}(?![\s\S])/.test(s))throw Error("Scope");export{s as ACCEPTANCE_RELEASE_ID};
