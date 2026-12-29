import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultState} from '../src/state.js';
import {expire, lookup, manage, touch} from '../src/lifecycle.js';
import {deliver, reminders, validSubscription, wake} from '../src/push.js';

function fixture() {
  const state = defaultState('Asia/Taipei');
  state.people[1].tz = 'America/New_York';
  state.people.forEach(p => { p.onboarded = true; });
  const data = new Map([['state',state]]);
  const db = {
    get: k=>data.get(k), put: (k,v)=>typeof k==='object'?Object.entries(k).forEach(([x,y])=>data.set(x,y)):data.set(k,v), delete: k=>Array.isArray(k)?k.forEach(x=>data.delete(x)):data.delete(k),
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
  const first=db.get('timing').expires;
  assert.ok(await touch(db,first-1000) <= 30*86400000);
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

const DAY=86400000, env={VAPID_PUBLIC_KEY:'p',VAPID_PRIVATE_KEY:'s',VAPID_SUBJECT:'m'};
const sub={endpoint:'https://fcm.googleapis.com/fcm/send/x',keys:{p256dh:'a'.repeat(87),auth:'a'.repeat(22)},lang:'en'};
// 假時鐘：每次照 alarm 排的時間醒來，記下推給誰、推什麼
async function run(ctx, until, sent, uses=[]) {
  const jobs=[]; ctx.waitUntil=p=>jobs.push(p);
  const send=async(s,body)=>{ sent.push([s.who,body.kind]); return {ok:true,status:201}; };
  for (let guard=0; guard<50 && ctx.storage.at<=until; guard++) {
    const at=ctx.storage.at;
    const use=uses.find(u=>u<at && !u.done);
    if (use) { use.done=true; await lookup(ctx.storage,null,+use); continue; }
    await wake(ctx,env,at,send); await Promise.all(jobs.splice(0));
    if (ctx.storage.at===at) break;
  }
}
test('#31 倒數 7 天、1 天各推一次給兩個人，第 180 天清除兩人的資料後回 410',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  db.put('push0',{...sub,who:0}); db.put('push1',{...sub,who:1});
  await touch(db,t0);
  assert.equal(db.at,t0+173*DAY);
  const sent=[];
  await run(ctx,t0+179*DAY,sent);
  assert.deepEqual(sent,[[0,'expiry7'],[1,'expiry7'],[0,'expiry1'],[1,'expiry1']]);
  assert.ok(db.get('state'));
  await run(ctx,t0+180*DAY,sent);
  assert.equal(sent.length,4);
  assert.equal(db.get('state'),undefined);
  assert.equal(db.get('push0'),undefined);
  assert.equal((await lookup(db,null)).status,410);
});
test('#31 中間有人使用，提醒和清除都往後延；失敗的請求不延長',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  db.put('push0',{...sub,who:0});
  await touch(db,t0);
  const sent=[];
  await run(ctx,t0+173*DAY,sent);
  assert.deepEqual(sent,[[0,'expiry7']]);
  // 第 175 天有人打開：到期日變成 175+180，原本第 179 天的提醒不推
  const r=await lookup(db,null,t0+175*DAY);
  assert.equal(r.soon,true); assert.equal(r.renewed,true);
  assert.equal(r.expires,t0+355*DAY);
  await run(ctx,t0+354*DAY,sent);
  assert.deepEqual(sent,[[0,'expiry7'],[0,'expiry7'],[0,'expiry1']]);
  assert.ok(db.get('state'));
  // 權限不足的管理請求、找不到的房間都不算使用
  const before=db.get('timing').expires;
  assert.equal((await manage(ctx,'rotate',0,'9'.repeat(64))).status,403);
  assert.equal(db.get('timing').expires,before);
  await run(ctx,t0+356*DAY,sent);
  assert.equal(db.get('state'),undefined);
});
test('#31 推播文字四種語言都有，點通知回到上次的房間',async()=>{
  const {readFileSync}=await import('node:fs');
  const sw=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
  for (const lang of ['zh-TW','en','ja','ko']) assert.match(sw,new RegExp(`'?${lang}'?: \\[('[^']+',?\\s*){4}\\]`));
  assert.match(sw,/openWindow\('\/\?open=1'\)/);
  assert.match(readFileSync(new URL('../public/app.js',import.meta.url),'utf8'),/location\.search === '\?open=1'/);
});

test('#30 刪除後封存 30 天：只有綁定的裝置看得到、恢復後跟刪除前完全一樣',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  db.put('push1',{...sub,who:1});
  await manage(ctx,'bind',0,a,null,t0); await manage(ctx,'bind',1,b,null,t0);
  const before=structuredClone(Object.fromEntries(db.list()));
  const r=await manage(ctx,'delete',0,a,null,t0);
  assert.equal(r.until,t0+30*DAY);
  assert.deepEqual([...db.list().keys()],['archived']);
  // 沒綁定的人只看到「連結已失效」；綁定過的兩個人都看得到可以恢復
  assert.equal((await lookup(db,null,t0+DAY)).archived,undefined);
  assert.equal((await lookup(db,'9'.repeat(64),t0+DAY)).archived,undefined);
  for (const key of [a,b]) assert.deepEqual((await lookup(db,key,t0+DAY)).archived,{until:t0+30*DAY});
  assert.equal((await manage(ctx,'restore',0,'9'.repeat(64),null,t0+DAY)).status,410);
  assert.equal(db.get('state'),undefined);
  assert.equal((await manage(ctx,'restore',1,b,null,t0+2*DAY)).restored,true);
  const after=Object.fromEntries(db.list());
  assert.deepEqual(after.state,before.state);
  assert.deepEqual(after.keys,before.keys);
  assert.deepEqual(after.push1,before.push1);
  assert.equal(after.timing.expires,t0+2*DAY+180*DAY);
  assert.equal(after.archived,undefined);
});
test('#30 封存 30 天後才真的刪除；永久刪除不用等',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  await manage(ctx,'bind',0,a,null,t0);
  await manage(ctx,'delete',0,a,null,t0);
  assert.equal(db.at,t0+30*DAY);
  assert.equal(await expire(ctx,t0+29*DAY),true);
  assert.ok(db.get('archived'));
  await expire(ctx,t0+30*DAY);
  assert.equal(db.list().size,0);
  assert.equal((await manage(ctx,'restore',0,a,null,t0+30*DAY)).status,404);
  // 永久刪除：正常狀態下直接刪；封存中也可以
  const other=fixture();
  await manage(other,'bind',0,a,null,t0);
  assert.equal((await manage(other,'purge',0,a,null,t0)).purged,true);
  assert.equal(other.storage.list().size,0);
  const third=fixture();
  await manage(third,'bind',0,a,null,t0);
  await manage(third,'delete',0,a,null,t0);
  assert.equal((await manage(third,'purge',0,'9'.repeat(64),null,t0)).status,410);
  assert.equal((await manage(third,'purge',0,a,null,t0)).purged,true);
  assert.equal(third.storage.list().size,0);
});
test('#30 閒置 180 天清除也先封存，30 天內可以恢復',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  await manage(ctx,'bind',0,a,null,t0);
  await expire(ctx,t0+180*DAY);
  assert.ok(db.get('archived'));
  assert.equal((await manage(ctx,'restore',0,a,null,t0+200*DAY)).restored,true);
  assert.ok(db.get('state'));
});
