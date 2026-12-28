// The research catalog is larger than this list. Verify parity with it in the route test.
const RESEARCH_PROFILES=Object.freeze(['BRA','CHN','DEU','EUU','HKG','IDN','IND','JPN','MEX','SAU','SGP','USA','ZAF']);

function profileHref(code){
 const page=RESEARCH_PROFILES.includes(code)?'index.html':'wdi-review.html';
 return './'+page+'?profile='+encodeURIComponent(code);
}

export {RESEARCH_PROFILES,profileHref};
