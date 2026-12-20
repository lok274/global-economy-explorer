// One bounded private file; exposes complete bytes atomically, with no formal installation.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{root}=require('./pipeline'),{requireOk:ok}=require('../review/packet');
const {MAX_BYTES}=require('./machine-engine');
function location(file){
 ok(typeof file==='string'&&file.length<=4096&&path.isAbsolute(file)&&path.extname(file)==='.json','Provide an absolute private JSON path outside the checkout');
 const resolved=path.resolve(file),parent=path.dirname(resolved);
 ok(resolved!==root&&!resolved.startsWith(root+path.sep)&&fs.realpathSync(parent)===parent&&fs.statSync(parent).isDirectory(),'Candidate output must be outside the checkout and symlink-free');
 return resolved;
}
function write(file,value){
 const target=location(file),bytes=Buffer.from(JSON.stringify(value,null,2)+'\n');ok(bytes.length<=MAX_BYTES,'Private candidate exceeds size limit');
 const tmp=path.join(path.dirname(target),'.gese-candidate-'+crypto.randomBytes(16).toString('hex'));
 let fd,created=false;try{fd=fs.openSync(tmp,'wx',0o600);created=true;fs.writeFileSync(fd,bytes);fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;fs.linkSync(tmp,target)}
 finally{if(fd!==undefined)fs.closeSync(fd);try{if(created)fs.unlinkSync(tmp)}catch(e){if(e.code!=='ENOENT')throw e}}
 return target;
}
function read(file){
 const target=location(file);
 const fd=fs.openSync(target,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
 try{const s=fs.fstatSync(fd);ok(fs.realpathSync(target)===target&&s.isFile()&&s.size>0&&s.size<=MAX_BYTES,'Invalid or oversized candidate file');const b=fs.readFileSync(fd);ok(b.length===s.size,'Candidate changed while reading');return JSON.parse(b.toString('utf8'))}
 finally{fs.closeSync(fd)}
}
function newLocation(file){const p=location(file);try{fs.lstatSync(p);throw Error("Private candidate already exists")}catch(e){if(e.code!=="ENOENT")throw e}return p}
module.exports={read,write,location:newLocation};
