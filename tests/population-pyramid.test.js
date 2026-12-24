const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');

const result=spawnSync('python3',['-B','scripts/wpp-snapshots/collect-test.py'],{stdio:'inherit'});
assert.ifError(result.error);
assert.equal(result.status,0);
