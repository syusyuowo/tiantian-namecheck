const test = require('node:test');
const assert = require('node:assert/strict');
const { checkName, formatTongmen, replyToCheck } = require('./index');
for (const [name, valid, suggestion = null] of [
  ['山河',true], ['一二三四五六七',true], ['一二三四五六七八',false],
  [' 𠀀山 ',true], ['山',false], [' ',false], ['山、河',false,'山丶河'],
  ['山｜河∣海',false,'山丨河丨海'], ['山、A',false], ['山\u200b河',false],
  ["'同門'012",true], ['同門012',false], ['山🌙',false], ["'同門'１２",false]
]) test(JSON.stringify(name), () => {
  const r = checkName(name);
  assert.equal(r.valid,valid);
  assert.equal(r.suggestion,suggestion);
  assert.equal(r.errors.length === 0,valid);
});
test('伺服器提示可關閉', () => {
  assert.equal(checkName('煙雨山河').valid,true);
  assert.equal(checkName('煙雨山河').serverHints[0].canonical,'煙雨江南');
  assert.deepEqual(checkName('煙雨山河',[]).serverHints,[]);
});
test('同門編號保留前導零並限制輸入長度', () => {
  assert.equal(formatTongmen('001'),"'同門'001");
  assert.ok(checkName(formatTongmen('9'.repeat(20))).valid);
  for (const id of ['',123,'1a','9'.repeat(21)]) assert.throws(()=>formatTongmen(id));
});
test('指令僅回覆本人，忽略其他指令', async () => {
  const i = {isChatInputCommand:()=>true,commandName:'checkmyname',
    member:{displayName:'山、河'},reply:r=>r};
  const r = await replyToCheck(i);
  assert.match(r.content,/山丶河/);
  assert.equal(r.flags,64);
  assert.deepEqual(r.allowedMentions.parse,[]);
  assert.equal(await replyToCheck({...i,commandName:'help'}),undefined);
});
