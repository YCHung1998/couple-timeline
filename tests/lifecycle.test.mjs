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

const c='3'.repeat(64), d='4'.repeat(64);
async function bound(t0=Date.UTC(2026,0,1)) {
  const ctx=fixture();
  const ra=await manage(ctx,'bind',0,a,null,t0), rb=await manage(ctx,'bind',1,b,null,t0);
  return {ctx, db:ctx.storage, t0, ra, rb};
}
const move = id => async () => id;
test('#29 對方 24 小時沒確認，發起的人可以直接換；兩人的憑證都帶到新房間',async()=>{
  const {ctx,db,t0}=await bound();
  const first=await manage(ctx,'rotate',0,a,null,t0);
  assert.deepEqual([first.status,first.pendingAt,first.notify],[202,t0,1]);
  const again=await manage(ctx,'rotate',0,a,null,t0+23*3600000);
  assert.deepEqual([again.status,again.pendingAt,again.notify],[202,t0,undefined]);
  assert.equal((await lookup(db,null,t0+3600000)).pendingAt,t0);
  let copied;
  const done=await manage(ctx,'rotate',0,a,async data=>{copied=data;return 'new-room';},t0+24*3600000);
  assert.equal(done.room,'new-room');
  assert.equal(copied.pending,undefined); assert.equal(copied.pendingAt,undefined);
  assert.deepEqual(copied.keys,db.get('moved').keys);
  assert.equal((await lookup(db,b,t0+25*3600000)).room,'new-room');
});
test('#29 對方還沒綁定前可以直接換連結，舊的邀請連結立刻失效',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  await manage(ctx,'bind',0,a,null,t0);
  assert.deepEqual((await lookup(db,a,t0)).bound,[true,false]);
  const r=await manage(ctx,'rotate',0,a,move('fresh'),t0);
  assert.equal(r.room,'fresh');
  const old=await lookup(db,null,t0);
  assert.equal(old.status,410); assert.equal(old.room,undefined);
});
test('#29 換手機：對方給的 6 位數 10 分鐘內有效、輸錯 5 次作廢；換綁後舊手機失效',async()=>{
  const {ctx,t0}=await bound();
  assert.equal((await manage(ctx,'bind',1,c,null,t0)).status,403);
  assert.equal((await manage(ctx,'approve',1,c,null,t0)).status,403);
  const {code,until}=await manage(ctx,'approve',0,a,null,t0);
  assert.match(code,/^\d{6}$/); assert.equal(until,t0+600000);
  const wrong=String((+code+1)%1e6).padStart(6,'0');
  assert.equal((await manage(ctx,'bind',1,c,null,t0,{code:wrong})).status,403);
  assert.equal((await manage(ctx,'bind',1,c,null,t0+600000,{code})).status,403);   // 過期
  const ok=await manage(ctx,'bind',1,c,null,t0+60000,{code});
  assert.equal(ok.bound,true); assert.match(ok.recovery,/^[2-9A-HJ-NP-Z]{4}(-[2-9A-HJ-NP-Z]{4}){3}$/);
  assert.equal((await manage(ctx,'check',1,b,null,t0)).status,403);
  assert.equal((await manage(ctx,'bind',1,d,null,t0,{code})).status,403);   // 用過就失效
  const again=await manage(ctx,'approve',0,a,null,t0);
  for(let k=0;k<5;k++) await manage(ctx,'bind',1,d,null,t0,{code:String((+again.code+1+k)%1e6).padStart(6,'0')});
  assert.equal((await manage(ctx,'bind',1,d,null,t0,{code:again.code})).status,403);
});
test('#29 恢復碼：第一次綁定給一組，用過就換新的；不分大小寫和「-」',async()=>{
  const {ctx,t0,ra}=await bound();
  assert.match(ra.recovery,/^.{4}-.{4}-.{4}-.{4}$/);
  const r=await manage(ctx,'bind',0,c,null,t0,{recovery:ra.recovery.toLowerCase().replace(/-/g,' ')});
  assert.equal(r.bound,true); assert.notEqual(r.recovery,ra.recovery);
  assert.equal((await manage(ctx,'check',0,a,null,t0)).status,403);
  assert.equal((await manage(ctx,'bind',0,d,null,t0,{recovery:ra.recovery})).status,403);
  const fresh=await manage(ctx,'recovery',0,c,null,t0);
  assert.equal((await manage(ctx,'bind',0,d,null,t0,{recovery:r.recovery})).status,403);
  assert.equal((await manage(ctx,'bind',0,d,null,t0,{recovery:fresh.recovery})).bound,true);
});
test('#29 小工具專用憑證：一次性配對碼換一把、可撤銷；換連結後小工具跟著轉址',async()=>{
  const {ctx,db,t0}=await bound();
  const {pair,until}=await manage(ctx,'pair',0,a,null,t0);
  assert.equal(until,t0+86400000);
  const w=await manage(ctx,'widget',0,pair,null,t0);
  assert.match(w.widgetKey,/^[a-f0-9]{64}$/);
  assert.equal((await manage(ctx,'widget',0,pair,null,t0)).status,403);   // 用過就失效
  const late=(await manage(ctx,'pair',0,a,null,t0)).pair;
  assert.equal((await manage(ctx,'widget',0,late,null,t0+86400000)).status,403);   // 24 小時後失效
  assert.equal((await manage(ctx,'widget',1,(await manage(ctx,'pair',0,a,null,t0)).pair,null,t0)).status,403);   // 不能拿去換對方的
  const legacy=await manage(ctx,'widget',0,a,null,t0);   // 舊版程式裡的裝置憑證也能換
  assert.match(legacy.widgetKey,/^[a-f0-9]{64}$/);
  // 小工具憑證不能管理房間
  for (const action of ['rotate','delete','purge','approve','pair']) assert.equal((await manage(ctx,action,0,w.widgetKey,null,t0)).status,403);
  await manage(ctx,'revokeWidgets',0,a,null,t0);
  assert.deepEqual(db.get('widgets')[0],[]);
  const w2=await manage(ctx,'widget',0,(await manage(ctx,'pair',0,a,null,t0)).pair,null,t0);
  await manage(ctx,'rotate',0,a,null,t0); await manage(ctx,'rotate',1,b,move('moved'),t0);
  assert.equal((await lookup(db,w2.widgetKey,t0)).room,'moved');
  assert.equal((await lookup(db,w.widgetKey,t0)).room,undefined);
});
test('#29 沒綁定的裝置打開會記下時間和裝置種類（不記 IP），只給綁定的人看',async()=>{
  const {db,t0}=await bound();
  const safari='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1';
  await lookup(db,null,t0,safari);
  await lookup(db,null,t0+60000,safari);
  await lookup(db,a,t0,safari);
  await lookup(db,null,t0+120000,'Scriptable/1.7 CFNetwork Darwin');
  await lookup(db,null,t0+180000);   // 沒有 UA 資訊（小工具圖片網址）不記
  assert.deepEqual(db.get('seen'),[{at:t0+120000,kind:'widget'},{at:t0,kind:'iphone'}]);
  assert.equal((await lookup(db,null,t0)).seen,undefined);
  assert.equal((await lookup(db,'9'.repeat(64),t0)).seen,undefined);
  assert.equal((await lookup(db,a,t0)).seen.length,2);
  await lookup(db,null,t0+11*60000,safari);
  assert.equal(db.get('seen')[0].at,t0+11*60000);
  assert.equal(JSON.stringify(db.get('seen')).includes('.'),false);
});
test('#29 自己第一次打開（已產生憑證、還沒綁定）綁定成功後，紀錄就拿掉；別支裝置的紀錄留著',async()=>{
  const ctx=fixture(), db=ctx.storage, t0=Date.UTC(2026,0,1);
  const safari='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1';
  await lookup(db,a,t0,safari);
  await lookup(db,c,t0,safari);
  assert.equal(db.get('seen').length,2);
  await manage(ctx,'bind',0,a,null,t0);
  assert.equal(db.get('seen').length,1);
  const r=await lookup(db,a,t0);
  assert.deepEqual(r.seen,[{at:t0,kind:'iphone'}]);
});
