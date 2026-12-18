const backup=require('./security/backup'),{root}=require('./site-manifest');
try{
 const [cmd,...args]=process.argv.slice(2);
 let r;
 if(cmd==='--create'&&args.length===1)r=backup.create(root,args[0]);
 else if(cmd==='--verify'&&args.length===1)r=backup.verify(args[0]);
 else if(cmd==='--restore'&&args.length===2)r=backup.restore(root,args[0],args[1]);
 else throw Error('Usage: --create NEW_PRIVATE_DIR | --verify PRIVATE_DIR | --restore PRIVATE_DIR NEW_ISOLATED_DIR');
 console.log(JSON.stringify({branch:r.branch,commit:r.commit,sha256:r.sha256,bytes:r.bytes,operation:cmd,remoteChanged:false},null,2));
}catch(e){console.error('Backup operation failed; no remote was changed. '+e.message);process.exitCode=1}
