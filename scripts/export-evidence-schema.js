// Generate/check the JSON Schema artifact from the canonical pure-JS definitions.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
(async()=>{
const {evidenceJsonSchema}=await import('../data/evidence-contracts-v2.js');
const schema=evidenceJsonSchema();
const serialized=JSON.stringify(schema,null,2)+'\n';
const dest=path.join(root,'schemas/evidence-bundle.schema.json');
if(process.argv.includes('--write')){fs.writeFileSync(dest,serialized);console.log('Exported evidence schema.');}
else if(fs.readFileSync(dest,'utf8')!==serialized)throw Error('Stale evidence schema. Run node scripts/export-evidence-schema.js --write.');
else console.log('Evidence schema matches contract.');

})().catch(error=>{console.error(error);process.exitCode=1;});
