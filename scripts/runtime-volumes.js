// Store consecutive canonical delta records in a byte stream. Volume boundaries
// are independent of release boundaries. Only the last volume may be partial.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const DIR='scripts/runtime-volumes/',BYTES=16*1024*1024;
const need=(ok,message)=>{if(!ok)throw Error('Runtime volume: '+message)};
const name=i=>DIR+String(i+1).padStart(6,'0')+'.txt';
function readRecords(names,read,accept){
 let total=0,carry=Buffer.alloc(0);
 for(const [i,file] of names.entries()){
  need(file===name(i),'unexpected name or sequence');
  const block=read(file,BYTES);
  need(block.length>0&&block.length<=BYTES&&(i===names.length-1||block.length===BYTES),'invalid volume size');
  total+=block.length;
  let start=0;
  for(let end;(end=block.indexOf(10,start))>=0;){
   const piece=block.subarray(start,end+1);
   need(carry.length+piece.length>1&&carry.length+piece.length<=BYTES,'invalid record length');
   accept(carry.length?Buffer.concat([carry,piece]):piece);
   carry=Buffer.alloc(0);start=end+1;
  }
  need(!carry.length&&block.length-start<BYTES,'record exceeds limit');
  carry=block.subarray(start);
 }
 need(!carry.length,'incomplete final record');
 return total;
}
function plan(length,bytes){
 need(Number.isSafeInteger(length)&&length>=0&&Buffer.isBuffer(bytes)&&bytes.length>1&&bytes.length<=BYTES,'invalid append');
 const index=Math.floor(length/BYTES),offset=length%BYTES,n=Math.min(bytes.length,BYTES-offset);
 const parts=[{file:name(index),offset,bytes:bytes.subarray(0,n)}];
 if(n<bytes.length)parts.push({file:name(index+1),offset:0,bytes:bytes.subarray(n)});
 return parts;
}
// Compare the committed blobs, including the old tail. A re-encoded chain or
// matching working copy cannot authorize the replacement of earlier records.
function verifyHistory(prior,base){
 need(/^[a-f0-9]{40}$/.test(prior),'invalid prior commit');
 const git=(...args)=>execFileSync('git',args,{cwd:base,maxBuffer:BYTES+1024,windowsHide:true});
 function tree(commit){
  const rows=git('ls-tree','-rlz',commit,'--',DIR.slice(0,-1)).toString().split('\0').filter(Boolean);
  return rows.map((row,i)=>{
   const found=/^100644 blob ([a-f0-9]{40}) +(\d+)\t(.+)$/.exec(row);
   need(found&&found[3]===name(i),'unexpected committed path or mode');
   const size=Number(found[2]);
   need(size>0&&size<=BYTES&&(i===rows.length-1||size===BYTES),'invalid committed size');
   return {blob:found[1],size};
  });
 }
 const before=tree(prior),after=tree('HEAD');
 need(after.length>=before.length,'deletion');
 for(const [i,old] of before.entries()){
  const next=after[i];
  if(next.blob===old.blob)continue;
  need(next.size>old.size&&git('cat-file','blob',next.blob).subarray(0,old.size).equals(git('cat-file','blob',old.blob)),'previous bytes changed');
 }
}
// Append on the same open handle whose type and size were checked. Never
// truncate an existing file or follow a link to a different source object.
function extend(base,file,offset,bytes){
 const full=path.join(base,file);
 if(offset===0){fs.writeFileSync(full,bytes,{flag:'wx'});return}
 const old=fs.lstatSync(full);
 need(old.isFile()&&old.nlink===1&&old.size===offset&&fs.realpathSync(full)===full,'unsafe or stale tail');
 const fd=fs.openSync(full,'r+');
 try{
  const stat=fs.fstatSync(fd);
  need(stat.isFile()&&stat.nlink===1&&stat.size===offset&&stat.dev===old.dev&&stat.ino===old.ino,'tail changed');
  let done=0;
  while(done<bytes.length){
   const n=fs.writeSync(fd,bytes,done,bytes.length-done,offset+done);
   need(n>0,'short write');done+=n;
  }
 }finally{fs.closeSync(fd)}
}
module.exports={DIR,BYTES,readRecords,plan,extend,verifyHistory};
