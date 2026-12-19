const fs=require('node:fs'),path=require('node:path');
const {checkedDirectory}=require('./wdi-closure-bundle');
const {packetLimit,requireOk:ok}=require('./review/packet');
const {MAX_REPORT,catalog,rehearse,verifyReport,summary}=require('./publication/rehearsal');
const usage='Usage: catalog --batch ID | rehearse --batch ID (--cohort INDICATOR/YEAR/MODE | --ids ID,ID) --output PRIVATE.bundle [--packet PRIVATE.json] | verify --report PRIVATE.bundle [--packet PRIVATE.json]';
function flags(argv){
 const [command,...rest]=argv,allowed=command==='catalog'?['--batch']:command==='rehearse'?['--batch','--cohort','--ids','--output','--packet']:command==='verify'?['--report','--packet']:null;
 ok(allowed&&rest.length%2===0,usage);
 const f={command};
 for(let i=0;i<rest.length;i+=2){const k=rest[i],v=rest[i+1];ok(allowed.includes(k)&&!Object.hasOwn(f,k)&&typeof v==='string'&&v.length>0&&!v.startsWith('--'),usage);f[k]=v}
 ok(command==='catalog'?f['--batch']:command==='rehearse'?f['--batch']&&f['--output']&&Boolean(f['--cohort'])!==Boolean(f['--ids']):f['--report'],usage);return f;
}
function target(file,ext){
 const p=path.resolve(file);ok(path.extname(p)===ext,'Use the prescribed private file extension');return path.join(checkedDirectory(path.dirname(p)),path.basename(p));
}
function readPrivate(file,ext,max){
 const p=target(file,ext),st=fs.lstatSync(p);
 ok(st.isFile()&&!st.isSymbolicLink()&&st.size>0&&st.size<=max,'Invalid private file type or bounds');
 const fd=fs.openSync(p,fs.constants.O_RDONLY|(fs.constants.O_NOFOLLOW||0)|(fs.constants.O_NONBLOCK||0));
 try{const s=fs.fstatSync(fd);ok(s.isFile()&&s.ino===st.ino&&s.dev===st.dev&&s.size===st.size,'Private file changed');
  const b=Buffer.alloc(s.size);let offset=0;
  while(offset<b.length){const n=fs.readSync(fd,b,offset,b.length-offset,null);ok(n>0,'Private file changed during read');offset+=n}
  ok(fs.readSync(fd,Buffer.alloc(1),0,1,null)===0,'Private file grew during read');
  const a=fs.fstatSync(fd);ok(a.size===s.size&&a.mtimeMs===s.mtimeMs&&a.ctimeMs===s.ctimeMs,'Private file changed during read');return b;
 }finally{fs.closeSync(fd)}
}
async function main(argv){
 const f=flags(argv);
 if(f.command==='catalog')return catalog(f['--batch']);
 const packet=f['--packet']?readPrivate(f['--packet'],'.json',packetLimit):null;
 if(f.command==='verify'){
  const bytes=readPrivate(f['--report'],'.bundle',MAX_REPORT);let r;
  try{r=JSON.parse(bytes.toString('utf8'))}catch{throw Error('Invalid rehearsal JSON')}
  ok(JSON.stringify(r)+'\n'===bytes.toString('utf8'),'Noncanonical rehearsal report');
  return summary(await verifyReport(r,packet));
 }
 const dest=target(f['--output'],'.bundle');ok(!fs.existsSync(dest),'Output already exists');
 const selection=f['--cohort']?{cohort:f['--cohort']}:{ids:f['--ids'].split(',')};
 const result=await rehearse({batchId:f['--batch'],selection,packetBytes:packet}),data=JSON.stringify(result)+'\n';
 ok(Buffer.byteLength(data)<=MAX_REPORT,'Report exceeds 512 KiB');
 const fd=fs.openSync(dest,'wx',0o600);try{fs.writeFileSync(fd,data,'utf8');fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
 return summary(result);
}
if(require.main===module)main(process.argv.slice(2)).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error('Rehearsal blocked: '+(e?.code?'private file operation failed':e?.message||'validation failed'));process.exitCode=1});
module.exports={main,flags,readPrivate};
