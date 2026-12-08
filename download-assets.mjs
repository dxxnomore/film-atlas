import fs from 'node:fs/promises';
const data=JSON.parse(await fs.readFile('docs/data/films.json','utf8'));
const productPhotos=new Map(data.films.filter(f=>f.image && f.imageSource).map(f=>[f.image,f.imageSource]));
let cursor=0, success=0, failed=0;
const filenames=[...new Set(data.films.map(f=>f.image).filter(Boolean))];
await fs.mkdir('docs/assets/scans',{recursive:true});
async function worker(){while(cursor<filenames.length){const file=filenames[cursor++];const dest=`docs/assets/scans/${file}`;try{await fs.access(dest);success++;continue;}catch{}try{const r=await fetch(productPhotos.get(file) || `https://raw.githubusercontent.com/dekuNukem/Film-Packaging/master/film_packaging/lowres/${file}`,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);await fs.writeFile(dest,Buffer.from(await r.arrayBuffer()));success++;}catch{failed++;}if((success+failed)%100===0)console.log(`Images ${success} downloaded, ${failed} unavailable`);}}
await Promise.all(Array.from({length:8},worker));
console.log(JSON.stringify({images:success,failed}));
const r=await fetch('https://raw.githubusercontent.com/d3/d3/main/LICENSE');if(r.ok)await fs.writeFile('docs/vendor/D3-LICENSE',await r.text());
