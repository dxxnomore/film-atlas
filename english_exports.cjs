// Refresh the English CSV downloads after preparing the Chinese catalogue.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const d3=require('./docs/vendor/d3.min.js');
const data=require('./docs/data/films.json'), prices=require('./docs/data/prices.json');
const read=file=>fs.readFileSync(__dirname+'/docs/'+file,'utf8').replace(/^\uFEFF/,'');
const original=Object.entries(data.origins).filter(([,o])=>o.note).map(([k])=>k);
vm.runInNewContext(read('english.js')+'\nlocalizeCatalogue(data,prices)',{data,prices});
assert(original.every(k=>data.origins[k].note));
const fields=d3.csvParse(read('data/films.csv')).columns;
const rows=d3.csvParseRows(read('data/brand-origins.csv')).slice(1);
const brands=new Map(data.films.map(f=>[f.brand,f]));
const origins=rows.map(([brand,count,_,code,status,note,source,extra,archive,review])=>{
  const f=brands.get(brand);
  return [brand,count,f.country,code,f.originStatus,data.origins[brand].note,source,extra,archive,review==='原图鉴'?'Original':'Brand review'];
});
const tables={
  films:d3.csvFormat(data.films,fields),
  'brand-origins':d3.csvFormatRows([['brand','entries','origin','code','evidence','notes','source','extra_source','archive','review'],...origins])
};
for(const [key,csv] of Object.entries(tables)){
  assert(!/[一-鿿]/.test(csv));
  fs.writeFileSync(__dirname+'/docs/data/'+key+'-en.csv','\uFEFF'+csv+'\n');
}
assert(!prices.offers.some(o=>/[一-鿿]/.test([o.note,o.period])));
console.log('English downloads and listing notes checked', data.films.length,origins.length,prices.offers.length);
