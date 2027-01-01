// Chạy: node --test worker/sfi-prices.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './sfi-prices.js';

test('gộp 4 nhóm, dùng bộ nhớ đệm, báo lỗi khi SFI lỗi',async t=>{
  const store=new Map();
  globalThis.caches={default:{match:async key=>store.get(key)?.clone(),put:async(key,response)=>{store.set(key,response);}}};
  let calls=0,status=200;
  t.mock.method(console,'error',()=>{});
  t.mock.method(globalThis,'fetch',async url=>{
    calls++;
    return new Response(JSON.stringify([{symbol:decodeURIComponent(url.split('category=')[1])}]),{status});
  });
  const get=(method='GET',query='')=>worker.fetch(new Request(`https://worker.test/${query}`,{method}));

  assert.equal((await get('POST')).status,405);
  const first=await get(),data=await first.json();
  assert.equal(first.headers.get('Access-Control-Allow-Origin'),'https://atb-commodity.github.io');
  assert.ok(Math.abs(Date.now()-data.time)<5000);
  assert.deepEqual(Object.keys(data.groups),['','Nông sản','Nguyên liệu công nghiệp','Kim loại']);
  assert.equal(data.groups['Kim loại'][0].symbol,'Kim loại');

  const second=await get('GET','?x=1');
  assert.equal(second.headers.get('Access-Control-Allow-Origin'),'https://atb-commodity.github.io');
  assert.deepEqual(await second.json(),data);
  assert.equal(calls,4);
  assert.match([...store.values()][0].headers.get('Cache-Control'),/max-age=15/);
  store.clear(); // hết 15 giây
  status=500;
  assert.equal((await get()).status,502);
});
