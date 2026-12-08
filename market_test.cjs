const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const app = fs.readFileSync(__dirname+'/docs/app.js','utf8');
const block = app.slice(app.indexOf('const priceModes='),app.indexOf('const localKey='));
const prices = require('./docs/data/prices.json');
const films = require('./docs/data/films.json').films;
const regions={US:'USD',GB:'GBP',CN:'CNY',JP:'JPY',CZ:'CZK',DE:'EUR',CA:'CAD'};
function testEnv(fetch, offline=false) {
  const ctx={en:false,t:zh=>zh,switchingLanguage:false,AbortController, setTimeout,clearTimeout,fetch,window:{atlasBundle:offline},
    location:{protocol:'https:'},renderPrices(){},localStorage:{setItem(){},removeItem(){}},
    Intl:{DateTimeFormat:()=>({resolvedOptions:()=>({timeZone:'Asia/Shanghai'})})}};
  vm.runInNewContext(block+';this.api={quote,detectRegion,chooseMarket,hint:()=>marketHint,current}',ctx);
  return ctx.api;
}
(async()=>{
  for (const [code,cur] of Object.entries(regions)) {
    const calls=[];
    const api=testEnv(async(path,options)=>{
      calls.push(path);
      assert.equal(options.credentials,'omit');
      return {ok:true,text:async()=>'loc='+code+'\n'};
    });
    await api.detectRegion();
    assert.equal(api.quote.market,cur);
    assert.deepEqual(calls,['/cdn-cgi/trace']);
    assert(prices.fx.rates[cur]>0);
    assert(prices.offers.some(o=>o.currency===cur&&api.current(o)));
  }
  const viaService=testEnv(async path=>({ok:!path.startsWith('/'),json:async()=>({country:'JP'})}));
  await viaService.detectRegion();
  assert.equal(viaService.quote.market,'JPY');
  const race=viaService.detectRegion();
  viaService.chooseMarket('GBP');
  await race;
  assert.equal(viaService.quote.market,'GBP');
  for (const offline of [true,false]){
    let calls=0;
    const fallback=testEnv(async()=>{calls++;throw Error('offline')},offline);
    await fallback.detectRegion();
    assert.equal(fallback.quote.market,'CNY');
    assert.equal(calls,offline?0:2);
  }
  for(const [format,n] of [['135',11],['120',9]]){
    const hasPrice=f=>prices.offers.some(o=>o.film===f.id&&o.currency==='USD'&&viaService.current(o));
    assert(films.filter(f=>f.brand==='ILFORD'&&f.format===format&&hasPrice(f)).length>=n);
  }
  const kodak=films.filter(f=>f.countryCode==='US'&&f.brand==='Kodak'&&f.iso===400&&f.isoMax===400);
  const china=f=>prices.offers.filter(o=>o.film===f.id&&o.currency==='CNY'&&viaService.current(o));
  const local135=kodak.filter(f=>f.format==='135'&&china(f).length);
  for(const [name,process] of [['Portra 400','C-41'],['UltraMax','C-41'],['Tri-X 400','BW'],['T-MAX 400','BW']]){
    assert(local135.some(f=>f.name===name&&f.process===process),name);
  }
  assert(local135.flatMap(china).every(o=>o.exposures===36&&o.unit==='roll'));
  assert(local135.flatMap(china).length>=10);
  assert(kodak.filter(f=>f.format==='120'&&china(f).length).length>=2);
  console.log('Kodak ISO 400 China',local135.map(f=>[f.name,china(f).length]));
  console.log('Seven IP markets, secondary lookup, manual override, offline fallback and ILFORD coverage passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
