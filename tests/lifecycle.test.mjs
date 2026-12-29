import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultState} from '../src/state.js';
import {expire, lookup, manage, touch} from '../src/lifecycle.js';
import {deliver, reminders, validSubscription} from '../src/push.js';

function fixture() {
  const state = defaultState('Asia/Taipei');
  state.people[1].tz = 'America/New_York';
  state.people.forEach(p => { p.onboarded = true; });
  const data = new Map([['state',state]]);
  const db = {
    get: k=>data.get(k), put: (k,v)=>data.set(k,v), delete: k=>Array.isArray(k)?k.forEach(x=>data.delete(x)):data.delete(k),
    deleteAll: ()=>data.clear(), list: ()=>data, transaction: callback=>callback(db), setAlarm: at=>{db.at=at;},
  };
  return {storage:db, getWebSockets:()=>[]};
}
const a='1'.repeat(64), b='2'.repeat(64);
test('#8 需要兩把不同的裝置鑰匙，舊連結只對已綁定者回傳新房號', async () => {
  const ctx=fixture(),db=ctx.storage, original=structuredClone(db.get('state'));
  for(const action of ['delete','rotate']) assert.equal((await manage(ctx,action,0,a)).status,403);
  await manage(ctx,'bind',0,a);
  assert.equal((await manage(ctx,'bind',1,a)).status,403);
  await manage(ctx,'bind',1,b);
  for(let i=0;i<2;i++) assert.equal((await manage(ctx,'rotate',0,a)).status,202);
  await assert.rejects(manage(ctx,'rotate',1,b,async()=>{throw Error('interrupted');}));
  assert.deepEqual(db.get('state'),original);
  await manage(ctx,'rotate',1,b,async data=>{
    assert.deepEqual(data.state, original);
    assert.ok(!data.keys.includes(a));
    return 'new-room';
  });
  for(const key of [null,'9'.repeat(64),a,b]){
    const r=await lookup(db,key);
    assert.equal(r.status,410);
    assert.equal(r.room,key===a||key===b?'new-room':undefined);
    assert.equal(r.state,undefined);
  }
  await expire(ctx,db.at);
  assert.equal(db.list().size,0);
});
test('#8 使用會延長 180 天，手動刪除沒有轉址',async()=>{
  const ctx=fixture(), db=ctx.storage;
  await touch(db,1000);
  const first=db.at;
  assert.equal(await touch(db,first-1000),true);
  assert.equal(await expire(ctx,first),false);
  assert.equal(await expire(ctx,first-1000+180*86400000),true);
  assert.equal(db.get('state'),undefined);
  const other=fixture();
  await manage(other,'bind',0,a);
  assert.ok((await manage(other,'delete',0,a)).deleted);
  assert.equal((await lookup(other.storage,a)).room,undefined);
});
test('#6 訂閱限推播服務，依共同時光排程，410 清除失效訂閱',async()=>{
  const db=fixture().storage;
  const now=Date.UTC(2026,11,29,6);
  await touch(db,now);
  const sub={endpoint:'https://fcm.googleapis.com/fcm/send/test',keys:{p256dh:'a'.repeat(87),auth:'a'.repeat(22)}};
  assert.equal(validSubscription(sub),true);
  assert.equal(validSubscription({...sub,endpoint:'https://example.com'}),false);
  db.put('push0',sub);
  const state=db.get('state');
  state.people[0].notify={overlap:true,overlapLead:10};
  await reminders(db,state,now);
  assert.equal(db.at, Date.UTC(2026,11,29,11,50));
  await deliver(db,{VAPID_PUBLIC_KEY:'p',VAPID_PRIVATE_KEY:'s',VAPID_SUBJECT:'m'},0,'heart',async()=>({status:410}));
  assert.equal(db.get('push0'),undefined);
});
