// Deterministic content inventory; review changed checksums when intentionally editing teaching data.
// Does not create or publish an official record.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {root,reachableModuleGraph,moduleGraph}=require('./site-manifest');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const load=f=>import(pathToFileURL(path.join(root,f)).href);
(async()=>{
 const {TEACHING_PARTITIONS,TEACHING_PARTITION_VERSION}=await load('data/partitions/teaching-manifest.js');
 const full=new Set(reachableModuleGraph('app/core/bootstrap.js')),initial=new Set(moduleGraph('app/core/bootstrap.js'));
 const collections=new Map(),partitions=[];
 for(const [group,keys] of Object.entries(TEACHING_PARTITIONS)){
   const file='data/partitions/teaching/'+group+'.js',data=await load(file),bytes=fs.readFileSync(path.join(root,file));
   if(!full.has(file)||initial.has(file)||Object.keys(data).length!==keys.length||!keys.every(k=>Object.hasOwn(data,k)))throw Error('Invalid partition: '+group);
   const records=keys.map(key=>{
     if(collections.has(key))throw Error('Duplicate collection: '+key);
     const v=data[key],entry={key,entries:Array.isArray(v)?v.length:Object.keys(v).length,sha256:hash(JSON.stringify(v))};
     collections.set(key,v);return entry;
   });
   partitions.push({group,file,bytes:bytes.length,sha256:hash(bytes),collections:records});
 }
 const over=collections.get('ECONOMY_OVERVIEWS'),profiles=collections.get('ECONOMIES'),byId=new Map(over.map(e=>[e.id,e]));
 if(over.length!==profiles.length||over.some(e=>'modules'in e)||profiles.some(({modules,...v})=>JSON.stringify(v)!==JSON.stringify(byId.get(v.id))))throw Error('Profile/overview identity or values diverged.');
 let linkedSeries=0;
 for(const [key,rows] of collections)if(key.endsWith('_DATA')){
   for(const [id,fields] of Object.entries(rows))for(const [k,v] of Object.entries(fields)){
     const series=byId.get(id)?.observations[k];
     if(series!==undefined&&typeof v==='object'&&v!==null){if(v!==series)throw Error('Noncanonical numeric series '+key+' '+id+' '+k);linkedSeries++;}
   }
 }
 const published=[];
 for(const mode of ['reported','estimate','forecast']){
   const file='data/partitions/published/'+mode+'.js',m=await load(file),key=mode.toUpperCase()+'_OBSERVATIONS',records=m[key];
   if(!Array.isArray(records)||records.some(row=>row.status!==mode))throw Error('Wrong official observation partition '+mode);
   published.push({mode,file,count:records.length,sha256:hash(JSON.stringify(records))});
 }
 const result={partitionVersion:TEACHING_PARTITION_VERSION,teachingPartitions:partitions,canonicalTopicSeriesReferences:linkedSeries,publishedObservationPartitions:published};
 const target=path.join(root,'data/partition-inventory.json'),expected=JSON.stringify(result,null,2)+'\n';
 if(process.argv.includes('--write'))fs.writeFileSync(target,expected);
 else if(fs.readFileSync(target,'utf8')!==expected)throw Error('Partition inventory changed. Review values and regenerate: node scripts/partition-inventory.js --write');
 console.log('Partition inventory verified: '+partitions.length+' teaching partitions, '+collections.size+' collections, '+linkedSeries+' canonical topic series, '+published.length+' official status partitions.');
})().catch(e=>{console.error(e);process.exitCode=1;});
