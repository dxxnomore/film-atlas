/* Film Atlas: D3 charts with one shared, intersecting filter state. */
'use strict';
const en=document.documentElement.lang==='en';
const t=(zh,english)=>en?english:zh;
const plural=(n,singular,plural=singular+'s')=>n+' '+(n===1?singular:plural);
const entriesText=n=>en?plural(n,'entry','entries'):n+' 条';
const brandsText=n=>en?plural(n,'brand'):n+' 个品牌';
let switchingLanguage=false;
// Pass filters to the other edition in this tab only.
const transferKey='film-atlas.language-switch.v1';
function restoreLanguageState(){
  document.querySelector('.language [aria-current]').onclick=e=>e.preventDefault();
  const link=document.querySelector('.language a:not([aria-current])');
  link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const filters={...state,search:$('#search').value.trim(),format:fmtOrder.indexOf(state.format)};
    try{sessionStorage.setItem(transferKey,JSON.stringify({
      time:Date.now(),target:link.dataset.lang,marked:[...marked],classic,filters,quote,linkedMarket,chosenId,expandedISO,sort:$('#price-sort').value
    }))}catch{}
  });
  try{
    const saved=JSON.parse(sessionStorage.getItem(transferKey));
    sessionStorage.removeItem(transferKey);
    if(!saved || Date.now()-saved.time>30000 || saved.target!==(en?'en':'zh'))return;
    if(Array.isArray(saved.marked))marked=new Set(saved.marked);
    if(typeof saved.classic==='boolean')classic=saved.classic;
    Object.assign(state,saved.filters,{format:fmtOrder[saved.filters.format]||''});
    Object.assign(quote,saved.quote);
    if(saved.linkedMarket && Object.hasOwn(marketName,saved.linkedMarket)){
      linkedMarket=manualMarket=quote.market=saved.linkedMarket;
      marketHint=t('链接指定地区','Linked market');
    }
    chosenId=saved.chosenId;
    expandedISO=saved.expandedISO;
    $('#search').value=state.search;
    $('#sort').value=state.sort;
    $('#price-sort').value=saved.sort;
    switchingLanguage=true;
  }catch{}
}
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors={'C-41':'#9d5c27','BW':'#58504b','E-6':'#8c5168','Instant':'#406b6b','其他':'#677348'};
const processNames={'C-41':'C-41','BW':t('黑白冲洗','Black & white'),'E-6':'E-6','Instant':t('即影即有','Instant'),'其他':t('其他','Other')};
const groups=['C-41','BW','E-6','Instant','其他'];
const processGroup=p=>groups.includes(p)?p:'其他';
const isoKey=f=>f.iso==null?'unknown':f.iso===f.isoMax?String(f.iso):`${f.iso}–${f.isoMax}`;
const state={country:'',brand:'',format:'',process:'',iso:'',search:'',sort:'curated',limit:24,markedOnly:false,priced:false};
let dataset,world,films=[],filtered=[],prices,priceIndex,chosenId='';
const scanURL=f=>window.atlasBundle?.scans[f.image] || 'assets/scans/'+encodeURIComponent(f.image);
let boxes={};
function setPack(img,f){
  const b=boxes[f.id],name=f.brand+' '+f.name+' · '+f.format;
  if(!b){img.src=scanURL(f);return}
  if(b.file){
    img.src=window.atlasBundle?.photos[b.file]||'assets/boxes/'+b.file;
    img.alt=name+t(' 包装参考图',' packaging photo');
    if(b.shop==='Reformed'&&!['400','Fujichrome Provia 100F'].includes(f.name))img.classList.add('studio-box');
    return;
  }
  // Fold a selected region of the archived artwork into a stylized carton.
  const wide=f.format==='120',w=wide?173:139,h=wide?72:99,d=wide?26:38;
  const left=(220-w-d)/2,top=(151-h)/2+5,ink='rgb('+b.color+')';
  let front='';
  if(b.face){
    const [x,y,a,c]=b.face;
    const artH=Math.min(h-31,Math.max(h*.32,w/b.ratio));
    const width=b.turn?artH:w,height=b.turn?w:artH;
    front='<g transform="translate(0 '+((h-31-artH)/2)+') '+(b.turn?'translate(0 '+artH+') rotate(-90)':'')+'"><svg width="'+width+'" height="'+height+'" overflow="hidden" viewBox="'+[x,y,a,c].join(' ')+'" preserveAspectRatio="none"><image width="100" height="100" preserveAspectRatio="none" href="'+scanURL(f)+'"/></svg></g>';
  }
  const band=b.face?h-31:Math.round(h/2)-17;
  front+='<rect y="'+band+'" width="'+w+'" height="31" fill="#fff7e7"/><text x="7" y="'+(band+12)+'" font-size="10" fill="#4a3a2b" font-weight="bold">'+esc(f.brand.slice(0,22))+'</text><text x="7" y="'+(band+26)+'" font-size="11" fill="#2c241c">'+esc(f.name.slice(0,wide?27:21))+'</text>';
  const title=name+t(' 盒装示意',' Box illustration');
  img.outerHTML=`<svg class="pack-art" viewBox="0 0 220 151" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(${left} ${top}) skewY(5)" font-family="Arial,sans-serif" fill="${ink}">
      <path d="M0 0L${d} -22h${w}l-${d} 22Z"/><path d="M0 0L${d} -22h${w}l-${d} 22Z" fill="white" opacity=".28"/>
      <g transform="translate(${w} 0) skewY(${-Math.atan(22/d)*180/Math.PI})">
        <rect width="${d}" height="${h}"/><rect width="${d}" height="${h}" fill="black" opacity=".28"/>
        <g text-anchor="middle" fill="white" font-size="10"><text x="${d/2}" y="17">${f.format}</text><text x="${d/2}" y="${h-22}" font-size="8">ISO</text><text x="${d/2}" y="${h-10}">${esc(f.isoLabel.slice(0,4))}</text></g>
      </g><rect width="${w}" height="${h}"/>${front}<rect width="${w}" height="${h}" fill="none" stroke="#000" stroke-opacity=".14"/>
    </g></svg>`;
}
const originName=c=>countries[c]?.name||t('起源地待考','Unresolved');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.2,.75,.3,1)';
function animateChange(node, frames, duration) {
  if (motionPreference.matches || !node.animate) return;
  node.getAnimations().filter(animation => animation.id === 'atlas-update').forEach(animation => animation.cancel());
  node.animate(frames, { id: 'atlas-update', duration, easing });
}
const fmtOrder=['135','120','4×5','8×10','220','110','127','APS','126','620','828','8x11mm','即影即有 · 一体式','即影即有 · 撕拉片','即影即有 · 卷片','圆盘胶片','616','122','118'].map(fmt=>en?englishFormat(fmt):fmt);
const countries={};
const preferred=[['Kodak','Portra 400'],['ILFORD','HP5 Plus'],['Fujifilm','Fujichrome Provia 100F'],['Lomography','Lomochrome Purple'],['Foma','Fomapan Classic 100'],['CineStill','800T'],['Harman','Phoenix'],['Agfa','APX'],['Lucky','SHD'],['ORWO','NP'],['Shanghai','GP3'],['Polaroid','Color']];

function matches(f,omit=''){
  return (!state.markedOnly||marked.has(f.id)) && (!state.priced||priceIndex.has(f.id)) && (omit==='country'||!state.country||f.countryCode===state.country)
    &&(omit==='brand'||!state.brand||f.brand===state.brand)
    &&(omit==='spec'||omit==='format'||!state.format||f.format===state.format)
    &&(omit==='spec'||omit==='process'||!state.process||processGroup(f.process)===state.process)
    &&(omit==='spec'||omit==='iso'||!state.iso||isoKey(f)===state.iso)
    &&(!state.search||`${f.brand} ${f.name} ${f.names.join(' ')} ${f.country} ${f.format} ${f.searchAliases||""}`.toLocaleLowerCase().includes(state.search.toLocaleLowerCase().replace(/(4|8)\s*[xX*]\s*(5|10)/g,'$1×$2')));
}
function setFilter(key,value){state[key]=state[key]===value?'':value;state.limit=24;render();}
function clearFilters(){pickPrice();expandedISO=false;Object.assign(state,{country:'',brand:'',format:'',process:'',iso:'',search:'',markedOnly:false,priced:false,limit:24});$('#search').value='';hideTip();render();}
function showTip(event,html){const tip=$('#tooltip');tip.innerHTML=html;tip.hidden=false;const e=event?.touches?.[0]||event;let x=e?.clientX||window.innerWidth/2,y=e?.clientY||180;tip.style.left=`${Math.max(8,Math.min(x+14,window.innerWidth-tip.offsetWidth-12))}px`;tip.style.top=`${Math.max(8,Math.min(y+13,window.innerHeight-tip.offsetHeight-12))}px`;}
function hideTip(){$('#tooltip').hidden=true;}
function keyboardActivate(selection,fn){selection.on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn(d);}});}

function initControls(){
  const brands=[...new Set(films.map(f=>f.brand))].sort((a,b)=>a.localeCompare(b));
  $('#brand-filter').innerHTML='<option value="">'+t('全部品牌','All brands')+'</option>'+brands.map(b=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');
  $('#format-filter').onchange=e=>selectFormat(e.target.value);
  document.querySelectorAll('.format-tabs button[data-format]').forEach(b=>b.onclick=()=>selectFormat(b.dataset.format));
  $('#process-filter').innerHTML='<option value="">'+t('全部工艺','All processes')+'</option>'+groups.map(p=>`<option value="${p}">${processNames[p]}</option>`).join('');
  for(const [sel,key] of [['#brand-filter','brand'],['#process-filter','process'],['#sort','sort']])$(sel).addEventListener('change',e=>{state[key]=e.target.value;
    if(key==='brand' && state.country && state.brand && !films.some(f=>f.brand===state.brand && f.countryCode===state.country)) state.country='';
    state.limit=24;render();});
  let timer;$('#search').addEventListener('input',e=>{const val=e.target.value;clearTimeout(timer);timer=setTimeout(()=>{state.search=val.trim();state.limit=24;render();},130);});
  $('#reset').addEventListener('click',()=>{clearTimeout(timer);clearFilters();});
  initFinder();
  $('#unknown-country').addEventListener('click',()=>chooseOrigin('UN'));
  $('#load-more').addEventListener('click',()=>{state.limit+=24;renderCollection();});
  $('#export-data').addEventListener('click',exportCurrent);
  $('#tree-back').onclick=()=>{
    if(!state.country && !state.brand){clearFilters();return}
    state.country='';state.brand='';state.limit=24;render();
  };
  initEdition();
  $('#marked-only').onchange=e=>{state.markedOnly=e.target.checked;state.limit=24;render()};
  $('#priced-only').onchange=e=>{state.priced=e.target.checked;state.limit=24;render()};
  initPrices();
  $('#show-all-prices').onclick=()=>{clearFilters();$('#prices').scrollIntoView()};
  drawBackground();
  const resize=new ResizeObserver(()=>{renderTree();syncArrows();syncPlotHint()});
  resize.observe($('#tree'));resize.observe($('.scatter'));resize.observe($('#plot-viewport'));

  document.querySelectorAll('.about-trigger').forEach(b=>b.addEventListener('click',()=>$('#about-dialog').showModal()));
  document.querySelectorAll('dialog').forEach(dialog=>{dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});});
  window.addEventListener('scroll',hideTip,{passive:true});
  $('#audit-stats').innerHTML=[[t('原始扫描记录','Original scans'),dataset.stats.rawScans],[t('合并重复外包装记录','Duplicate scans merged'),dataset.stats.mergedScans],[t('本版产品规格条目','Catalogue entries'),dataset.stats.entries]].map(([label,n])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('');
}

function render(){
  filtered=films.filter(f=>matches(f));
  $('#brand-filter').value=state.brand;$('#process-filter').value=state.process;
  $('#stat-films').textContent=filtered.length.toLocaleString();
  $('#stat-brands').textContent=new Set(filtered.map(f=>f.brand)).size;
  $('#stat-countries').textContent=new Set(filtered.filter(f=>f.countryCode!=='UN').map(f=>f.countryCode)).size;
  if(en)for(const [id,label] of [['films','Film entry'],['brands','Brand'],['countries','Brand origin']]){
    const stat=$('#stat-'+id);
    stat.nextElementSibling.textContent=stat.textContent==='1'?label:id==='films'?'Film entries':label+'s';
  }
  $('#result-count').textContent=en ? `${filtered.length} / ${films.length} entries` : `${filtered.length} / ${films.length} 条`;
  $('#priced-only').checked=state.priced;const labels={markedOnly:t('只看圈选','Marked only'),priced:t('有价格','With prices'),country:state.country==='UN'?t('起源地待考','Unresolved'):countries[state.country]?.name,brand:state.brand,format:state.format,process:processNames[state.process],iso:state.iso?`ISO ${isoText(state.iso)}`:'',search:state.search?`${t('搜索：','Search · ')}${state.search}`:''};
  const active=Object.entries(labels).filter(([k,v])=>state[k]&&v);
  $('#active-filters').innerHTML=active.length?active.map(([k,v])=>`<button class="filter-chip" data-clear="${k}" aria-label="${en?'Clear '+esc(v):'清除'+esc(v)+'筛选'}">${esc(v)} <span aria-hidden="true">×</span></button>`).join(''):'<span class="muted">'+t('点击树图选择起源地，再选品牌','Choose an origin in the treemap, then a brand')+'</span>';
  document.querySelectorAll('[data-clear]').forEach(b=>b.addEventListener('click',()=>{state[b.dataset.clear]='';if(b.dataset.clear==='search')$('#search').value='';state.limit=24;render();}));
  renderTree();renderCountries();renderBubbles();renderCollection();renderPrices();
}

function drawBackground(){
  const proj=d3.geoNaturalEarth1().scale(176).translate([500,248]);
  const path=d3.geoPath(proj), svg=d3.select('#backdrop');
  svg.append('path').attr('d',path(d3.geoGraticule10())).attr('class','grid');
  svg.append('g').selectAll('path').data(world.features.filter(f=>f.properties.name!=='Antarctica')).join('path').attr('d',path);
}
const swatches={US:'#985035',JP:'#316763',DE:'#d1a04e',GB:'#635770',AT:'#ae6344',UA:'#658076',CZ:'#9a784e',CN:'#854331',HR:'#566c78',IT:'#986447',BE:'#655643',HU:'#825363',AU:'#466985',
  HK:'#895871',FR:'#8c573d',RU:'#5f556b',TH:'#736045',SG:'#4a7371',PT:'#89583c',
  PL:'#655c50',ES:'#7b5664',FI:'#51667c',NL:'#a75932',NO:'#53634c'};
function chooseOrigin(code) {
  hideTip();
  if (state.country && state.brand && state.country !== code) state.brand = '';
  state.country = state.country === code ? '' : code;
  state.limit = 24;
  render();
}

function pendingIndex(el, rows) {
  const groups = d3.rollups(rows, group => group.length, f => f.brand);
  groups.sort(([a,n], [b,m]) => m - n || a.localeCompare(b));
  const previousTop = el.scrollTop;
  const focusName = el.contains(document.activeElement) ? document.activeElement.dataset.brand : '';
  el.replaceChildren();
  el.classList.add('brand-register');
  el.setAttribute('aria-label',t('起源地待考的品牌','Brands with unresolved origins'));
  $('#tree-title').textContent = t('起源地待考 · 品牌索引','Brands with unresolved origins');
  $('#tree-hint').hidden = true;
  $('#tree-back').hidden = false;
  $('#tree-caption').textContent = brandsText(groups.length)+' · '+entriesText(rows.length);
  $('#tree-key').textContent = t('选择品牌，查看对应胶片','Select a brand to see its films');
  for (const [brand,count] of groups) {
    const item = document.createElement('button');
    item.className = 'register-item';
    item.dataset.brand = brand;
    item.setAttribute('aria-pressed', String(state.brand === brand));
    item.innerHTML = '<span>'+esc(brand)+'</span><strong>'+count+'</strong>';
    item.onclick = () => setFilter('brand',brand);
    el.appendChild(item);
    if (brand === focusName) item.focus({preventScroll:true});
  }
  if (!groups.length) {
    el.innerHTML='<button class="outline-button tree-empty">'+t('当前筛选无记录，重置筛选','No matches. Reset filters')+'</button>';
    el.firstChild.onclick = clearFilters;
  }
  el.scrollTop = previousTop;
}

function renderTree(){
  const el=$('#tree'), w=el.clientWidth, h=el.clientHeight;
  if(!w||!h)return;
  const zoom=!!state.country;
  const scoped=films.filter(f=>matches(f,zoom?'brand':'country'));
  const rows=scoped.filter(f=>f.countryCode!=='UN');
  if(state.country==='UN' || (!zoom && !rows.length && scoped.length)){
    pendingIndex(el,scoped);
    return;
  }
  if(el.classList.contains('brand-register')){
    el.replaceChildren();
    el.classList.remove('brand-register');
  }
  el.setAttribute('aria-label',t('按起源地和品牌分组的矩形树图','Treemap of brand origins and brands'));
  $('#tree-key').textContent=t('矩形面积代表收录条目数','Area shows the number of entries');
  const key=zoom?'brand':'countryCode';
  const buckets=d3.groups(rows,f=>f[key]).map(([id,list])=>({
    id,name:zoom?id:originName(id),list,
    inferred:list.filter(f=>f.originStatus===t('推定','Provisional')).length,
    brands:d3.rollups(list,v=>v.length,f=>f.brand).sort((a,b)=>b[1]-a[1]).map(a=>a[0])
  }));
  $('#tree-title').textContent=zoom?originName(state.country)+t(' · 选择品牌',' · Choose a brand'):t('按品牌起源地选胶卷','Browse by brand origin');
  $('#tree-back').hidden=!zoom;$('#tree-hint').hidden=zoom;
  const inferred=rows.filter(f=>f.originStatus===t('推定','Provisional')).length;
  const coverage=en?(zoom?entriesText(rows.length):rows.length+' of '+scoped.length+' mapped'):zoom?rows.length+' 条记录':'已归组 '+rows.length+' / '+scoped.length+' 条';
  $('#tree-caption').textContent=en ? coverage+(inferred?' · '+inferred+' provisional':'') : coverage+(inferred?' · 含 '+inferred+' 条推定':'');
  if(!buckets.length){el.innerHTML='<button class="tree-empty outline-button">'+t('没有匹配条目，清除筛选','No matches. Clear filters')+'</button>';el.firstChild.onclick=clearFilters;return}
  el.querySelector('.tree-empty')?.remove();
  const root=d3.hierarchy({children:buckets}).sum(d=>d.list?.length||0).sort((a,b)=>b.value-a.value);
  d3.treemap().size([w,h]).tile(d3.treemapSquarify.ratio(1.28)).paddingInner(3).round(true)(root);
  const tiles=d3.select(el).selectAll('button.tile').data(root.leaves(),d=>d.data.id).join('button')
    .attr('class',d=>'tile'+(zoom&&state.brand===d.data.id?' selected':'')+(!zoom&&d.data.id==='DE'?' dark-ink':''))
    .attr('aria-label',d=>d.data.name+t('，',', ')+entriesText(d.value)+t('，',', ')+(zoom?t('筛选品牌','Filter by brand'):t('展开品牌','Show brands'))).attr('aria-pressed',d=>String(zoom&&state.brand===d.data.id))
    .style('left',d=>d.x0+'px').style('top',d=>d.y0+'px').style('width',d=>(d.x1-d.x0)+'px').style('height',d=>(d.y1-d.y0)+'px')
    .style('background-color',(d,i)=>zoom?['#934b2a','#356965','#826744','#695975','#9b583d','#536c61'][i%6]:swatches[d.data.id])
    .on('click',(e,d)=>{hideTip();setFilter(zoom?'brand':'country',d.data.id)})
    .on('mousemove',(e,d)=>{
      const hint=zoom?t('点击筛选该品牌','Select this brand'):brandsText(d.data.brands.length)+'<small>'+d.data.brands.slice(0,5).map(esc).join(' · ')+'</small>';
      const evidence=d.data.inferred?'<small>'+(zoom?t('起源地为推定，依据见胶片详情','Provisional origin. See the film record for evidence.'):t('含 ','')+d.data.inferred+t(' 条推定',' provisional'))+'</small>':'';
      showTip(e,'<strong>'+esc(d.data.name)+' · '+entriesText(d.value)+'</strong>'+hint+evidence);
    })
    .on('mouseleave',hideTip);
  tiles.each(function(d){
    const width=d.x1-d.x0,height=d.y1-d.y0, area=width*height;
    const big=width>142&&height>104,medium=(width>81&&height>53)||(!zoom&&width>54&&height>59);
    const name=d.data.name;
    // Keep the full country name whenever it fits at 11px. A narrow tile
    // can still have room below the name for a second line with the count.
    const inset=big?52:medium?14:6;
    const fitsName=width-inset>=name.length*11*(en ? .59 : 1.08) && height>=20;
    const label=zoom ? (width<48||height<29?name.slice(0,2):name)
                     : (fitsName?name:d.data.id);
    const sz=big?Math.min(32,Math.round(Math.sqrt(area)/8.8)):medium?18:13;
    const size=zoom ? Math.min(sz,Math.max(10,(width-(big?38:medium?14:8))/(label.length*.63)))
                    : Math.min(sz,Math.floor((width-inset)/(label.length*(fitsName?(en ? .59 : 1.08):.85))));
    const showCount=zoom ? medium||width>56&&height>24 : medium||(height>=44&&fitsName);
    const layout=big?'big':medium?'med':'small';
    this.style.setProperty('--size',Math.max(10,size)+'px');
    this.innerHTML=width<19||height<15||(!zoom&&size<10)?'':'<div class="tile-text '+layout+(zoom?'':' country-label')+'">'+
      (big?'<small>'+esc(zoom?state.country:en?d.data.id:countries[d.data.id].en)+'</small>':'')+
      '<b>'+esc(label)+'</b>'+(showCount?'<em>'+d.value+'</em>':'')+
      (big&&!zoom&&height>141?'<span>'+d.data.brands.slice(0,3).map(esc).join(' · ')+'</span>':'')+'</div>';
  });
}
function renderCountries(){
  const a=films.filter(f=>matches(f,'country') || (state.country==='UN' && matches(f,'brand')));
  const count=d3.rollup(a,x=>x.length,f=>f.countryCode);
  const entries=Object.entries(countries).filter(([c])=>count.get(c)).sort((a,b)=>count.get(b[0])-count.get(a[0]));
  $('#country-list').innerHTML=entries.map(([code,c])=>`<button class="country-row ${state.country===code?'active':''}" data-country="${code}" aria-pressed="${state.country===code}"><span>${code}</span><span class="country-name">${c.name}</span><strong>${count.get(code)}</strong></button>`).join('');
  document.querySelectorAll('[data-country]').forEach(b=>b.addEventListener('click',()=>chooseOrigin(b.dataset.country)));
  const n=count.get('UN')||0;
  const unresolved = new Set(a.filter(f=>f.countryCode==='UN').map(f=>f.brand)).size;
  const pending = $('#unknown-country');
  pending.hidden = !n && state.country!=='UN';
  pending.innerHTML = '<span>'+t('起源地待考','Unresolved')+'</span>'+'<small>'+brandsText(unresolved)+' · '+entriesText(n)+'</small>';
  pending.setAttribute('aria-label',t('起源地待考，','Unresolved, ')+brandsText(unresolved)+t('，',', ')+entriesText(n));
  $('#unknown-country').classList.toggle('active',state.country==='UN');
  $('#unknown-country').setAttribute('aria-pressed',String(state.country==='UN'));
  $('#origin-title').textContent=state.country==='UN'?t('起源地待考','Unresolved'):countries[state.country]?.name||t('起源地索引','Origin index');
  $('#origin-subtitle').textContent=en ? state.country?`${entriesText(filtered.length)} · ${brandsText(new Set(filtered.map(f=>f.brand)).size)}`:'Ranked by number of entries' : state.country?`当前筛选：${filtered.length} 条 · ${new Set(filtered.map(f=>f.brand)).size} 个品牌`:'按收录条目数排序';
}

// A format scopes the dot plot. Process and ISO remain independently selectable.
const isoText=k=>k==='unknown'?t('未记录','Unknown'):k;
const procText=p=>p==='BW'?t('黑白','B&W'):processNames[p];
const specText=({format,process,iso})=>[format,procText(process),iso&&('ISO '+isoText(iso))].filter(Boolean).join(' · ');
const orderedIso=(keys,common)=>{
  const popular=['100','125','200','400','800','160','50','80','1600','3200'];
  const rank=k=>common&&popular.includes(k)?popular.indexOf(k):k==='unknown'?13:k.includes('–')?12:11;
  return [...keys].sort((a,b)=>rank(a)-rank(b)||parseFloat(a)-parseFloat(b));
};
const specMatch=(d,s)=>['format','process','iso'].every(k=>!s[k]||s[k]===d[k]);
const sameSpec=d=>['format','process','iso'].every(k=>state[k]===d[k]);
let dotItems=[],lastPlot='',lastPreview=null,hotCell=null;
function resetSpec(){expandedISO=false;Object.assign(state,{format:'',process:'',iso:'',limit:24});render()}
function applySpec(d){
  if(sameSpec(d)){Object.assign(state,{process:'',iso:'',limit:24});render();return}
  Object.assign(state,{format:d.format,process:d.process,iso:d.iso,limit:24});
  render();
}
function initFinder(){
  compactScreen.addEventListener('change',renderBubbles);
  const iso=$('#iso-filter');
  iso.onchange=()=>{state.iso=iso.value;state.limit=24;render()};
  $('#expand-iso').onclick=()=>{expandedISO=!expandedISO;renderBubbles()};
  $('#spec-clear').onclick=resetSpec;
  const table=$('#film-bubbles');
  const fromEvent=e=>e.target.closest('button[data-dot]');
  table.addEventListener('pointerover',e=>{
    const b=fromEvent(e);
    if(e.pointerType==='touch'||b===hotCell)return;
    if(!b){if(hotCell)restorePreview();return}
    previewCell(b,e);
  });
  table.addEventListener('focusin',e=>{const b=fromEvent(e);if(b&&b.matches(':focus-visible'))previewCell(b)});
  table.addEventListener('pointerleave',()=>{restorePreview()});
  table.addEventListener('focusout',e=>{if(!table.contains(e.relatedTarget))restorePreview()});
  table.addEventListener('click',e=>{
    const axis=e.target.closest('th button');
    if(axis){if(axis.dataset.process)setFilter('process',axis.dataset.process);else setFilter('iso',axis.parentElement.dataset.iso);return}
    const b=fromEvent(e);if(!b)return;
    const d=dotItems[Number(b.dataset.dot)];
    applySpec(d);
  });
  table.addEventListener('keydown',e=>{
    const b=fromEvent(e);if(!b)return;
    if(e.key==='Escape'){state.process=state.iso='';state.limit=24;render();return}
    const delta={ArrowRight:[0,1],ArrowLeft:[0,-1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const cell=b.closest('td');let r=cell.parentElement.rowIndex,c=cell.cellIndex;
    while(true){
      r+=delta[0];c+=delta[1];const next=table.rows[r]?.cells[c];
      if(!next)break;const target=next.querySelector('button[data-dot]');
      if(target){target.focus({preventScroll:true});revealCell(target);break}
    }
  });
  $('#plot-viewport').addEventListener('scroll',()=>{
    if(hotCell&&hotCell!==document.activeElement)restorePreview();
  },{passive:true});
}
function revealCell(b){
  const box=$('#plot-viewport'),rect=box.getBoundingClientRect(),pos=b.getBoundingClientRect();
  const left=rect.left+$('#film-bubbles thead th').offsetWidth+4,top=rect.top+$('#film-bubbles thead').offsetHeight+3;
  if(pos.left<left)box.scrollLeft+=pos.left-left;
  else if(pos.right>rect.left+box.clientWidth-2)box.scrollLeft+=pos.right-rect.left-box.clientWidth+3;
  if(pos.top<top)box.scrollTop+=pos.top-top;
  else if(pos.bottom>rect.top+box.clientHeight-2)box.scrollTop+=pos.bottom-rect.top-box.clientHeight+3;
}
function clearHot(){
  hideTip();
  if(!hotCell)return;
  hotCell.classList.remove('hot');hotCell.closest('tr')?.classList.remove('tracking');
  $('#film-bubbles .hover-col')?.classList.remove('hover-col');hotCell=null;
}
function previewCell(b,event){
  const d=dotItems[Number(b.dataset.dot)];if(!d)return;
  clearHot();hotCell=b;b.classList.add('hot');b.closest('tr').classList.add('tracking');
  $('#film-bubbles thead').rows[0].cells[b.closest('td').cellIndex]?.classList.add('hover-col');
  const pinned=state.process&&state.iso;
  if(!pinned)showCandidates(d.rows,d,true);
  // With a pinned selection the list must stay clickable on the way across the grid.
  // In narrow windows it may also be below the fold, so preview names beside the cell.
  const panel=$('#candidates').getBoundingClientRect();
  if((pinned&&!sameSpec(d))||panel.top<0||panel.top+Math.min(315,90+70*d.rows.length)>window.innerHeight){
    const cell=b.getBoundingClientRect(),rows=rankFilms(d.rows);
    const names=rows.slice(0,4).map(f=>'<span class="tip-film"><img alt=""><span>'+esc(f.brand+' '+f.name)+'<small>'+esc(f.format)+'</small></span></span>').join('');
    showTip(event||{clientX:cell.right,clientY:cell.top},'<strong>'+esc(specText(d))+'</strong>'+names+
      '<small>'+(en?rows.length+' total':(rows.length>4?'另有 '+(rows.length-4)+' 条 · ':'')+'共 '+rows.length+' 条')+'</small>');
    const tip=$('#tooltip');
    tip.querySelectorAll('img').forEach((img,i)=>{setPack(img,rows[i])});
    if(tip.getBoundingClientRect().top<cell.bottom&&tip.getBoundingClientRect().left<cell.right){
      tip.style.top=Math.max(6,cell.top-tip.offsetHeight-10)+'px';
    }
  }
}
function restorePreview(){
  clearHot();showCandidates(filtered,state,false);
}
function rankFilms(rows){
  const a=sortFilms(rows);
  if(state.sort==='curated')a.sort((a,b)=>Number(!!listed(b))-Number(!!listed(a))||Number(priceIndex.has(b.id))-Number(priceIndex.has(a.id)));
  return a;
}
function showCandidates(rows,d,preview){
  const key=[preview,d.format,d.process,d.iso].join('|');
  if(lastPreview?.rows===rows&&lastPreview.key===key)return;
  lastPreview={rows,key};
  const list=$('#candidate-list'),action=$('#candidate-action');
  const spec=specText(d),priced=rows.filter(f=>priceIndex.has(f.id)).length;
  $('#preview-kind').textContent=preview?t('悬停预览','Preview'):spec?t('已选条件','Selection'):t('当前结果','Results');
  $('#preview-total').textContent=en ? plural(rows.length,'result')+(priced?' · '+priced+' with prices':'') : rows.length+' 条'+(priced?' · '+priced+' 条有价格':'');
  $('#preview-spec').textContent=spec||[state.brand,state.country&&originName(state.country)].filter(Boolean).join(' · ')||t('全部胶卷','All films');
  list.replaceChildren();list.scrollTop=0;list.scrollLeft=0;
  list.classList.toggle('one-result',rows.length===1);
  const sorted=rankFilms(rows);
  const count=preview||d.process&&d.iso?sorted.length:Math.min(10,sorted.length);
  for(const f of sorted.slice(0,count)){
    const item=document.createElement('button');item.className='candidate';
    item.setAttribute('aria-label',t('查看档案 ','View film ')+f.brand+' '+f.name+t('，',', ')+f.format+t('，ISO ',', ISO ')+f.isoLabel);
    item.innerHTML='<img alt="" loading="lazy" decoding="async"><span><b>'+esc(f.brand+' '+f.name)+'</b><small>'+esc(f.format+' · '+(f.process==='BW'?t('黑白','B&W'):f.process)+' · ISO '+f.isoLabel)+'</small></span>'+(priceIndex.has(f.id)?'<em>'+priceBadge(f)+'</em>':'');
    setPack(item.querySelector('img'),f);item.onclick=()=>openFilm(f);list.append(item);
  }
  if(!rows.length)list.innerHTML='<p class="finder-empty">'+t('没有符合条件的胶卷，试试其他组合。','No films match. Try another combination.')+'</p>';
  action.textContent=en ? preview?'Click the bubble to select these films':rows.length===1?'View film details':rows.length?'View all '+rows.length+' entries':'Reset filters' : preview?'点击气泡固定这组胶片':rows.length===1?'查看这款胶片的详情':rows.length?'查看全部 '+rows.length+' 条档案':'重置全部筛选';
  action.disabled=preview;
  action.onclick=()=>{if(!rows.length){clearFilters();return}if(rows.length===1){openFilm(rows[0]);return}$('#collection').scrollIntoView({block:'start'})};
}
function syncPlotHint(){
  const box=$('#plot-viewport'),hint=$('.plot-scroll-hint');
  hint.hidden=box.scrollWidth<=box.clientWidth+1;
}
const compactScreen=window.matchMedia('(max-width:570px)');
const primaryFormats=['135','120','4×5','8×10'];
let expandedISO=false;
function selectFormat(format){
  state.format=format;
  const scope=films.filter(f=>matches(f,'spec')&&(!format||f.format===format));
  // Retain a useful choice when switching formats, e.g. HP5 at ISO 400.
  if(!scope.some(f=>matches(f))){
    if(!scope.some(f=>processGroup(f.process)===state.process))state.process='';
    if(!scope.some(f=>matches(f)))state.iso='';
  }
  state.limit=24;expandedISO=false;render();
}
function renderBubbles(){
  clearHot();lastPreview=null;
  const available=films.filter(f=>matches(f,'spec'));
  const counts=d3.rollup(available,a=>a.length,f=>f.format);
  const context=available.filter(f=>!state.format||state.format===f.format);
  const specials=fmtOrder.filter(fmt=>!primaryFormats.includes(fmt)&&films.some(f=>f.format===fmt));
  const extra=$('#format-filter');
  extra.replaceChildren(new Option(t('更多画幅 · ','More formats · ')+specials.length,''));
  for(const fmt of specials)extra.add(new Option(fmt+' · '+(counts.get(fmt)||0),fmt));
  extra.value=specials.includes(state.format)?state.format:'';
  extra.classList.toggle('active',!!extra.value);
  document.querySelectorAll('.format-tabs button[data-format]').forEach(b=>{
    const fmt=b.dataset.format;
    b.setAttribute('aria-pressed',String(fmt===state.format));
    const total=fmt?counts.get(fmt)||0:available.length;
    b.querySelector('small').textContent=total;
    b.setAttribute('aria-label',(fmt||t('全部画幅','All formats'))+t('，',', ')+entriesText(total));
  });
  const speedCounts=d3.rollup(context,a=>a.length,isoKey);
  const keys=orderedIso(speedCounts.keys(),false);
  const menu=$('#iso-filter');
  menu.replaceChildren(new Option(t('全部 ISO','All ISO'),''));
  for(const k of keys)menu.add(new Option(isoText(k)+' · '+speedCounts.get(k),k));
  if(state.iso&&!speedCounts.has(state.iso))menu.add(new Option(isoText(state.iso)+' · 0',state.iso));
  menu.value=state.iso;
  $('#spec-clear').disabled=!(state.format||state.process||state.iso);
  const limit=compactScreen.matches?5:8;
  const compact=orderedIso(keys,true).slice(0,limit);
  if(state.iso&&speedCounts.has(state.iso)&&!compact.includes(state.iso))compact[limit-1]=state.iso;
  const cols=expandedISO?keys:orderedIso(compact,false);
  const expand=$('#expand-iso');
  expand.hidden=keys.length<=limit;
  expand.textContent=en ? expandedISO?'Show fewer speeds':'Show all '+keys.length+' speeds' : expandedISO?'收起 ISO':'展开全部 '+keys.length+' 档 ISO';
  expand.setAttribute('aria-expanded',String(expandedISO));
  const chart=$('#film-bubbles'),box=$('#plot-viewport');
  const signature=JSON.stringify([state.brand,state.country,state.search,state.priced,state.format,cols]);
  if(lastPlot!==signature){
    lastPlot=signature;dotItems=[];
    const cells=d3.group(context,f=>processGroup(f.process),isoKey);
    const max=d3.max([...cells.values()],row=>d3.max([...row.values()],a=>a.length))||1;
    const size=d3.scaleSqrt().domain([1,Math.max(3,max)]).range([23,51]);
    let html='<thead><tr><th scope="col">'+t('工艺 ＼ ISO','Process ↓<br>ISO →')+'</th>'+cols.map(k=>'<th scope="col" data-iso="'+k+t('"><button type="button" aria-label="筛选 ISO ','"><button type="button" aria-label="Filter ISO ')+isoText(k)+'">'+isoText(k)+'</button></th>').join('')+'</tr></thead><tbody>';
    for(const process of groups){
      const row=cells.get(process);if(!row)continue;
      html+='<tr><th scope="row"><button type="button" data-process="'+process+t('" aria-label="筛选','" aria-label="Filter ')+processNames[process]+'">'+procText(process)+'</button></th>';
      for(const iso of cols){
        const rows=row.get(iso);
        if(!rows){html+='<td class="absent"></td>';continue}
        const d={format:state.format,process,iso,rows};
        const idx=dotItems.push(d)-1;
        html+='<td><button class="film-dot" type="button" data-dot="'+idx+'" style="--diameter:'+size(rows.length).toFixed(1)+'px" aria-label="'+esc(specText(d))+t('，',', ')+entriesText(rows.length)+'">'+'<span>'+rows.length+'</span></button></td>';
      }
      html+='</tr>';
    }
    chart.innerHTML=html+'</tbody>';
    chart.hidden=!context.length;
    box.querySelector('.empty-plot')?.remove();
    if(!context.length){
      box.insertAdjacentHTML('beforeend','<div class="empty-plot">'+'<p>'+t('此画幅下没有符合当前条件的胶片。','No films match this format and filter combination.')+'</p>'+'<button class="outline-button">'+t('重置全部筛选','Reset filters')+'</button>'+'</div>');
      box.querySelector('.empty-plot button').onclick=clearFilters;
    }
    box.scrollLeft=0;
  }
  let anchor;
  chart.querySelectorAll('button[data-dot]').forEach(b=>{
    const d=dotItems[Number(b.dataset.dot)],selected=sameSpec(d),active=specMatch(d,state);
    b.setAttribute('aria-pressed',String(selected));b.classList.toggle('pinned',selected);
    b.classList.toggle('outside',!active);
    if(active&&!anchor)anchor=b;
  });
  chart.querySelectorAll('thead th[data-iso]').forEach(t=>t.firstElementChild.setAttribute('aria-pressed',String(state.iso===t.dataset.iso)));
  chart.querySelectorAll('[data-process]').forEach(t=>t.setAttribute('aria-pressed',String(state.process===t.dataset.process)));
  if(anchor&&state.iso)revealCell(anchor);
  else if(!state.iso)box.scrollLeft=0;
  $('#plot-range').textContent=en ? context.length?(cols.length<keys.length?cols.length+' of ':'')+keys.length+' ISO speeds':'' : context.length?(cols.length<keys.length?'显示 '+cols.length+' / '+keys.length+' 档 ISO':'共 '+keys.length+' 档 ISO'):'';
  restorePreview();syncPlotHint();
  $('#spec-status').textContent=(specText(state)||t('全部规格','All formats'))+t('，',', ')+(en?plural(filtered.length,'match','matches'):filtered.length+' 条匹配');
}

function sortFilms(input){const a=[...input];if(state.sort==='brand')return a.sort((x,y)=>x.brand.localeCompare(y.brand)||x.name.localeCompare(y.name));if(state.sort==='name')return a.sort((x,y)=>x.name.localeCompare(y.name));if(state.sort==='iso')return a.sort((x,y)=>(x.iso??Infinity)-(y.iso??Infinity)||x.brand.localeCompare(y.brand));
  function score(f){const i=preferred.findIndex(([b,n])=>f.brand===b&&f.name.toLowerCase().includes(n.toLowerCase()));const exact=i>=0&&f.name.toLowerCase()===preferred[i][1].toLowerCase();return i===-1?1000+(f.countryCode==='UN'?100:0):i*10+(exact?0:3)+(f.format==='135'?0:f.format==='120'?1:2);}
  a.sort((x,y)=>score(x)-score(y)||x.brand.localeCompare(y.brand)||x.name.localeCompare(y.name));
  // First show one entry from each brand; avoid filling the opening shelf with variants of one stock.
  const byBrand=[...d3.group(a,f=>f.brand).values()], ordered=[];
  for(let round=0;ordered.length<a.length;round++)for(const list of byBrand)if(list[round])ordered.push(list[round]);
  return ordered;}

// Marks belong to this visit and travel with the filters when changing language.
let marked=new Set(),classic=false;
const editionKey='film-atlas.classic';
const formatIcons={
  '135':'<rect x="2" y="6" width="32" height="21" rx="1.5"/><path d="M3 11h30M3 22h30"/><path stroke-width="2.3" stroke-dasharray="2.6 2.5" d="M4 8.5h28M4 24.5h28"/>',
  '120':'<rect x="6" y="4" width="24" height="25" rx="1"/><path d="M7 7h22M7 26h22"/>',
  '4×5':'<path d="M9 6h11a1.6 1.6 0 0 0 3.2 0H27v22H9z"/>',
  '8×10':'<path d="M6 2h14a1.7 1.7 0 0 0 3.4 0h1a1.7 1.7 0 0 0 3.4 0H30v30H6z"/>'
};
function initEdition(){
  try{classic=localStorage.getItem(editionKey)==='1'}catch{}
  for(const b of document.querySelectorAll('.format-tabs button[data-format]')){
    const fmt=b.dataset.format;
    if(!fmt)continue;
    b.insertAdjacentHTML('afterbegin','<svg class="format-symbol" aria-hidden="true" viewBox="0 0 36 34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+formatIcons[fmt]+'</svg>');
  }
  $('#edition').onclick=()=>{
    classic=!classic;
    try{localStorage.setItem(editionKey,classic?'1':'0')}catch{}
    if(classic)state.markedOnly=false;
    syncEdition();render();
  };
}
function syncEdition(){
  document.body.classList.toggle('proof-edition',!classic);
  $('#edition').textContent=classic?t('胶片版','Film view'):t('原版','Classic');
  $('#edition').title=classic?t('切换到胶片版','Switch to film view'):t('切换到原版界面','Switch to classic view');
}
function syncMarks(){
  $('#marked-only').checked=state.markedOnly;
  $('#marked-only').disabled=!marked.size;
  $('#mark-total').textContent=t('只看圈选','Marked only')+' ('+marked.size+')';
}
function markFrame(f,button){
  if(marked.has(f.id))marked.delete(f.id);else marked.add(f.id);
  button.setAttribute('aria-pressed',String(marked.has(f.id)));
  if(state.markedOnly){
    if(!marked.size)state.markedOnly=false;
    render();
  }else syncMarks();
}
// Reuse one textured pencil stroke across frames, including long result lists.
function pencilStroke(){
  const c=document.createElement('canvas');c.width=560;c.height=360;
  const g=c.getContext('2d');let seed=17;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  g.translate(280,180);g.rotate(-.072);g.strokeStyle='#e63825';g.lineCap='round';
  for(let j=0;j<51;j++){
    const offset=(random()-.5)*12;
    g.lineWidth=.65+random()*2.4;g.globalAlpha=.13+random()*.25;
    const start=-1.36+random()*.24,end=start+2*Math.PI+.5+random()*.75;
    g.beginPath();
    for(let a=start;a<end;a+=.028){
      const tail=Math.max(0,a-start-5.6),r=offset+random()*2;
      const x=(249+r+tail*5)*Math.cos(a)+6*Math.sin(2*a)+3*Math.cos(a*3);
      const y=(147+r-tail*9)*Math.sin(a)+5*Math.cos(a*3)+tail*6;
      if(random()<.014)g.moveTo(x,y);else g.lineTo(x,y);
    }
    g.stroke();
  }
  return 'url('+c.toDataURL()+')';
}

function renderCollection(){
  syncMarks();
  const ordered=rankFilms(filtered);
  const page=ordered.slice(0,state.limit);
  $('#collection-summary').textContent=en ? (specText(state)?specText(state)+' · ':'')+`${entriesText(filtered.length)} · ${brandsText(new Set(filtered.map(f=>f.brand)).size)}`+(classic?' · Select a box for details':' · Tap a box to mark it or a name for details') : (specText(state)?specText(state)+' · ':'')+`${filtered.length} 个产品规格条目 · ${new Set(filtered.map(f=>f.brand)).size} 个品牌`+(classic?' · 点击包装查看档案':' · 点包装圈选，点型号查看档案');
  const grid = $('#film-grid');
  if(grid.dataset.edition!==String(classic)){
    grid.replaceChildren();grid.dataset.edition=String(classic);
    if(!classic&&!grid.style.getPropertyValue('--pencil'))grid.style.setProperty('--pencil',pencilStroke());
  }
  const previous = new Map(Array.from(grid.querySelectorAll('[data-film]'), card =>
    [card.dataset.film, card.getBoundingClientRect()]));
  grid.querySelector('.empty-results')?.remove();
  const cards = d3.select(grid).selectAll('.film-card').data(page, film => film.id).join(
    enter => enter.append(f => {
      const template = document.createElement('template');
      const name=esc(f.brand)+' '+esc(f.name)+' · '+esc(f.format);
      const view=t('查看 ','View ')+name;
      const image=`<div class="card-meta"><span>${esc(f.format)}</span><span>${esc(f.countryCode==='UN'?t('起源地待考','Unresolved'):f.countryCode)}</span></div><img loading="lazy" decoding="async" alt="${esc(f.brand)} ${esc(f.name)} ${t("包装","packaging")}"><span class="scan-fallback" hidden>${esc(f.brand)}<br>${esc(f.name)}</span>`;
      const caption=`<p class="card-brand">${esc(f.brand)}</p><h3 class="card-title">${esc(f.name)}</h3><div class="card-bottom"><span class="card-process"><i class="process-dot" style="background:${colors[processGroup(f.process)]}"></i>${esc(f.process==='BW'?t('黑白冲洗','Black & white'):f.process)}</span><span class="card-iso">${f.iso!=null?'ISO '+esc(f.isoLabel):t('ISO 未记录','ISO unknown')}</span></div>${priceIndex.has(f.id)?'<span class="has-price">'+priceBadge(f)+'</span>':''}`;
      template.innerHTML=classic
        ? `<button class="film-card" data-film="${f.id}" aria-label="${view}"><div class="scan-frame">${image}</div><div class="card-body">${caption}</div></button>`
        : `<article class="film-card" data-film="${f.id}">
          <div class="film-edge" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
          <button class="scan-frame" aria-pressed="${marked.has(f.id)}" aria-label="${t('圈选 ','Mark ')}${name}">${image}</button>
          <button class="card-body" aria-label="${view}"><span class="frame-id" aria-hidden="true"></span>${caption}</button>
        </article>`;
      const card=template.content.firstElementChild;
      if(!classic)card.querySelector('.scan-frame').onclick=e=>markFrame(f,e.currentTarget);
      (classic?card:card.querySelector('.card-body')).onclick=()=>openFilm(f);
      setPack(card.querySelector('img'),f);attachImageFallbacks(card);
      return card;
    })
  );
  if(!classic)cards.select('.frame-id').text((f,i)=>String(i+1).padStart(2,'0')+' ▸');
  const positions = cards.nodes().map(card => [card, card.getBoundingClientRect()]);
  for (const [card, current] of positions) {
    if (current.top > window.innerHeight || current.bottom < 0) continue;
    const before = previous.get(card.dataset.film);
    if (!before) {
      animateChange(card, [{opacity:0, translate:'0 5px'}, {opacity:1, translate:'0 0'}], 180);
    } else {
      const dx = before.left - current.left, dy = before.top - current.top;
      if (Math.abs(dx) + Math.abs(dy) > 1 && Math.abs(dy) < window.innerHeight) {
        animateChange(card, [{translate:`${dx}px ${dy}px`}, {translate:'0 0'}], 220);
      }
    }
  }
  if (!page.length) {
    grid.innerHTML = '<div class="empty-results">'+t('没有找到符合这些条件的胶卷。','No films match these filters.')+'<br>'+t('试着放宽一个条件，继续探索。','Try removing a filter.')+'<button class="outline-button" id="empty-reset">'+t('清除全部筛选','Clear all filters')+'</button>'+'</div>';
    $('#empty-reset').addEventListener('click', clearFilters);
  }
  $('#load-more').hidden=page.length>=ordered.length;
  $('#page-count').textContent=en ? ordered.length?`Showing ${page.length} of ${ordered.length}`:'' : ordered.length?`已展示 ${page.length} / ${ordered.length} 条`:'';
}

function attachImageFallbacks(root){root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{img.hidden=true;const fallback=img.parentElement.querySelector('.scan-fallback');if(fallback)fallback.hidden=false;},{once:true}));}
function openFilm(f){
  if(!f)return;hideTip();const geo=dataset.origins[f.brand];
  const fields=[[t('品牌','Brand'),f.brand],[t('胶片规格','Format'),f.format==='135'?'135 / 35mm':f.format],[t('标注 ISO','Rated ISO'),f.isoLabel],[t('冲洗工艺','Process'),f.process==='BW'?t('黑白冲洗（BW）','Black & white (B&W)'):f.process],[t('品牌起源地','Brand origin'),f.country+(f.originStatus===t('推定','Provisional')?t('（推定）',' (provisional)'):'')],f.retail?[t('胶片类型','Film type'),t('卷装胶片 · 新增规格','Roll film · additional entry')]:f.sheet?[t('胶片类型','Film type'),t('大画幅页片（英寸）','Sheet film (inches)')]:[t('合并的包装记录','Packaging records'),`${f.archiveIds.length}${en?'':' 条'}`]];
  $('#film-detail-content').innerHTML=`<div class="detail-image"><img alt="${esc(f.brand)} ${esc(f.name)}${t(" 包装"," packaging")}"><span class="scan-fallback" hidden>${esc(f.brand)}<br>${esc(f.name)}</span></div><div class="detail-brand">${esc(f.brand)}</div><h2>${esc(f.name)}</h2><div class="detail-specs">${fields.map(([l,v])=>`<div class="detail-spec"><span>${esc(l)}</span>${esc(v)}</div>`).join('')}</div><p class="detail-description">${esc(geo?.note || t('按品牌的历史起源地归组，具体批次的制造地点请参见原包装。','Grouped by historical brand origin. Check the original box for the manufacturing location of this batch.'))}</p>${f.editionNote?'<p class="detail-description">'+esc(f.editionNote)+'</p>':''}${f.names.length>1?`<p class="detail-description">${t("合并名称：","Also listed as ")}${f.names.map(esc).join(' / ')}</p>`:''}${f.notes?`<p class="detail-description">${t("档案备注：","Archive note · ")}${esc(f.notes)}</p>`:''}<p class="detail-description">${f.retail?t('产品资料与包装图来自 ','Product and image from ')+esc(f.author):f.sheet?t('页片规格与包装图来自 ','Sheet film data and image from ')+esc(f.author):t('包装扫描来自 ','Packaging scan by ')+esc(f.author)+' / Film Packaging Archive'}<br>${t("收录资料仅供参考，在售情况以商店为准。","Check the store for current availability.")}</p><div class="detail-links">${(f.sheet||f.retail)?`<a href="${esc(f.source)}" target="_blank" rel="noreferrer">${t("查看商品与包装来源","Product and packaging")}</a>`:`<a href="https://fp-archive.com/film_packaging/lowres/${encodeURIComponent(f.image)}" target="_blank" rel="noreferrer">${t("查看来源扫描","Original scan")}</a>`}${geo?`<a href="${esc(geo.source)}" target="_blank" rel="noreferrer">${f.countryCode==='UN'?t('查看现有线索','Available evidence'):t('品牌起源参考','Origin source')}</a>`:''}</div><div class="detail-actions"><button class="outline-button" id="detail-brand-filter">${t("只看这个品牌","Filter by brand")}</button>${f.iso!=null?'<button class="outline-button" id="detail-iso-filter">'+t('查找相同标注 ISO','Find the same ISO')+'</button>':''}</div>`;
  for (const [url,title] of [[geo?.extra,t('补充资料','Additional source')],[f.editionSource,t('查看该版依据','Edition source')]]) {
    if(!url) continue;
    const ref=document.createElement('a');
    ref.href=url;
    ref.textContent=title;
    ref.target='_blank';
    ref.rel='noreferrer';
    $('.detail-links').append(ref);
  }
  setPack($('.detail-image img'),f);
  const box=boxes[f.id];
  if(box){
    const credit=document.createElement('p');credit.className='detail-description';
    credit.innerHTML=box.file?'<a href="'+esc(box.url)+t('" target="_blank" rel="noreferrer">包装参考图 · ','" target="_blank" rel="noreferrer">packaging photo · ')+esc(prices.shops[box.shop])+' ↗'+'</a>'+t('（',' (')+box.qty+t(' 卷装商品图，购买数量见报价）','-pack photo. Check quantities in the listing.)'):t('盒装示意 · ','Box illustration · ')+(box.face?t('使用原包装扫描局部，侧面为示意。','Based on a packaging scan with illustrated sides.'):t('依据档案配色与型号绘制，非原包装实拍。','Illustration based on the archived colours and film name.'));
    $('.detail-links').before(credit);
  }
  const actions=$('#film-detail-content .detail-actions');
  if(priceIndex.has(f.id)){
    const compare=document.createElement('button');compare.className='buy';compare.id='compare-film';
    compare.textContent=t('查看各地报价 · ','Compare markets · ')+entriesText(priceIndex.get(f.id).length);
    compare.onclick=()=>{pickPrice(f.id);$('#film-detail').close();renderPrices();$('#prices').scrollIntoView();$('.model[aria-pressed=true]')?.focus({preventScroll:true})};
    $('#film-detail-content h2').after(compare);
  }else actions.insertAdjacentHTML('beforebegin','<p class="no-quote">'+(f.sheet?t('大画幅页片按张或按盒出售，暂未收录可比报价。','No comparable sheet or box prices yet.'):t('暂未收录这款胶卷的零售报价。','No retail price recorded for this film.'))+'</p>');
  if(primaryFormats.includes(f.format)){
    const link=document.createElement('a');link.href=taobaoURL(f);link.target='_blank';link.rel='noreferrer';link.textContent=t('淘宝查同款','Find on Taobao');
    $('.detail-links').append(link);
  }
  attachImageFallbacks($('#film-detail-content'));
  $('#detail-brand-filter').addEventListener('click',()=>{state.brand=f.brand;state.country='';state.limit=24;$('#film-detail').close();render();$('#world').scrollIntoView({behavior:motionPreference.matches?'instant':'smooth'});});
  $('#detail-iso-filter')?.addEventListener('click',()=>{state.iso=isoKey(f);state.limit=24;$('#film-detail').close();render();$('#insights').scrollIntoView({behavior:motionPreference.matches?'instant':'smooth'});});
  if(!$('#film-detail').open)$('#film-detail').showModal();
  $('#film-detail').scrollTop=0;
}

function exportCurrent(){const cols=['brand','name','format','isoLabel','process','country','countryCode','source','originStatus','originSource','editionNote','editionSource'];const encode=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const csv='\ufeff'+[cols.join(','),...filtered.map(f=>cols.map(c=>encode(f[c])).join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const a=document.createElement('a');a.href=url;a.download='film-atlas-selection.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}

const storeColors={TB:'#b54e20',Cine:'#9b4325',Lomo:'#355b78',Ilford:'#266456',Foma:'#774862',BC:'#435043',FPP:'#9c492a',Reformed:'#256760',Unique:'#615381',Glazers:'#385579',Brooklyn:'#b37420',Picture:'#836148',BH:'#546827',Free:'#863956',SP:'#326b81',Ad:'#78572a',AW:'#943966',Para:'#23615d'};
const priceModes={official:t('官网标价','Official price'),manual:t('个人录入','Personal'),listed:t('店铺标价','Retail price'),current:t('当前报价','Current prices'),out:t('缺货标价','Out of stock'),history:t('历史价格','Historical prices')};
const marketName=en?{USD:'US · USD',CNY:'China · CNY',JPY:'Japan · JPY',GBP:'UK · GBP',CZK:'Czechia · CZK'}:{USD:'美国 · USD',CNY:'中国 · CNY',JPY:'日本 · JPY',GBP:'英国 · GBP',CZK:'捷克 · CZK'};
const countryMarket={CN:'CNY',US:'USD',JP:'JPY',GB:'GBP',CZ:'CZK'};
const quote={market:'USD',mode:'current',pack:0,basis:'unit',format:'',local:false};
const money=(n,c=quote.market)=>({GBP:'£',CNY:'¥',JPY:'JP¥',USD:'$',CZK:'Kč '}[c])+(n/100+1e-10).toFixed(c==='JPY'?0:2);
const localMoney=o=>money(o.cents,o.currency);
const quantity=o=>en?(o.unit==='sheet'?o.qty+' sheets per box':o.tier?o.qty+'+ rolls':o.qty===1?'Single roll':o.qty+'-pack'):o.unit==='sheet'?o.qty+' 张 / 盒':o.tier?o.qty+' 卷起':o.qty===1?'单卷':o.qty+' 卷装';
const formatText=f=>f.format==='135'?t('135 · 36 张','135 · 36 exp.'):f.format+(f.sheet?t(' 英寸',' in'):'');
const current=o=>['listed','official','manual'].includes(o.status);
const listed=f=>priceIndex.get(f.id)?.some(current);
const priceBadge=f=>listed(f)?t('有报价','Priced'):priceIndex.get(f.id)?.some(o=>o.status==='history')?t('有历史价','Historical'):t('缺货标价','Out of stock');
const prefKey='film-atlas.region.v1';
let manualMarket='',marketHint=t('默认地区','Default'),regionRequest=0;
function pickPrice(id){
  chosenId=id||'';
  const records=priceIndex.get(id)||[],f=films.find(v=>v.id===id);
  const mode=!records.length||records.some(current)?'current':records.some(o=>o.status==='out')?'out':'history';
  Object.assign(quote,{format:f?.format||'',mode,pack:0,basis:'unit',local:false});
}
function useRegion(code,hint){
  quote.market=code;marketHint=hint;
  if(!switchingLanguage){quote.mode='current';quote.pack=0}
  switchingLanguage=false;
  renderPrices();
}
function applyIP(code,nonce){
  if(nonce!==regionRequest||manualMarket)return;
  useRegion(countryMarket[code]||'USD',countryMarket[code]?t('IP 自动识别','Detected by IP'):t('当前地区未覆盖，默认美国','Market unavailable · US default'));
}
async function detectRegion(){
  const nonce=++regionRequest;
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const guess=({'Asia/Shanghai':'CNY','Asia/Tokyo':'JPY','Europe/Prague':'CZK','Europe/London':'GBP'})[tz]||(/^America\/(New_York|Los_Angeles|Chicago|Denver|Phoenix|Detroit)/.test(tz)?'USD':'');
  const online=location.protocol==='https:'&&!window.atlasBundle;
  const fallback=()=>{if(nonce===regionRequest&&!manualMarket)useRegion(guess||'USD',guess?t('时区推测','From time zone'):t('默认美国','US default'))};
  if(!online){fallback();return}
  marketHint=t('正在识别地区','Detecting market…');renderPrices();
  // Read the country only. No address, cookies or search terms are retained or forwarded.
  for(const path of ['/cdn-cgi/trace','https://api.country.is/']){
    if(manualMarket||nonce!==regionRequest)return;
    const timer=new AbortController(),timeout=setTimeout(()=>timer.abort(),2000);
    try{
      const res=await fetch(path,{signal:timer.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
      if(!res.ok)continue;
      const code=path.startsWith('/')?(await res.text()).match(/^loc=([A-Z]{2})\s*$/m)?.[1]:(await res.json()).country;
      if(/^[A-Z]{2}$/.test(code||'')){applyIP(code,nonce);return}
    }catch{}finally{clearTimeout(timeout)}
  }
  fallback();
}
let linkedMarket='';
// A comparison link may select a market for this view without changing the saved preference.
function applyComparisonLink(){
  if(switchingLanguage)return;
  const params=new URLSearchParams(location.search);
  const brand=params.get('brand'),iso=params.get('iso'),format=params.get('format'),market=params.get('market');
  const match=films.find(f=>f.brand===brand&&(!iso||isoKey(f)===iso)&&(!format||f.format===format));
  if(!match)return;
  Object.assign(state,{brand,country:match.countryCode,iso:iso||'',format:format||''});
  if(Object.hasOwn(marketName,market)){
    linkedMarket=manualMarket=quote.market=market;
    marketHint=t('链接指定地区','Linked market');
  }
}
function chooseMarket(value){
  linkedMarket='';manualMarket=value;++regionRequest;
  try{if(value)localStorage.setItem(prefKey,value);else localStorage.removeItem(prefKey)}catch{}
  if(value)useRegion(value,t('手动选择','Manual'));else detectRegion();
}
const localKey='film-atlas.taobao.v1';
let myOffers=[],canSave=true,tbId='';
const validTB=url=>{
  try{
    const u=new URL(url);
    return u.protocol==='https:'&&!u.username&&!u.password&&/(^|\.)(taobao\.com|tmall\.com|tb\.cn)$/.test(u.hostname);
  }catch{return false}
};
function taobaoURL(f){
  const fmt=f.sheet?f.format.replace('×','x')+' 页片':f.format==='135'?'135 36张 胶卷':'120 胶卷';
  return 'https://s.taobao.com/search?q='+encodeURIComponent([f.brand,f.name,fmt,'ISO'+f.isoLabel].join(' '));
}
function loadMyOffers(){
  try{
    const a=JSON.parse(localStorage.getItem(localKey)||'[]');
    myOffers=a.filter(o=>o&&films.some(f=>f.id===o.film&&primaryFormats.includes(f.format))&&typeof o.shop==='string'&&typeof o.checked==='string'&&Number.isSafeInteger(o.cents)&&o.cents>0&&Number.isInteger(o.qty)&&o.qty>0&&validTB(o.url))
      .map(o=>({...o,store:'TB',official:false,status:'manual',currency:'CNY',per:o.cents/o.qty}));
  }catch{canSave=false}
}
function saveMine(){
  try{localStorage.setItem(localKey,JSON.stringify(myOffers));canSave=true}catch{canSave=false}
}
function showTB(items,sheet){
  const pick=$('#tb-film');
  const ordered=items.slice().sort((a,b)=>(a.brand+' '+a.name).localeCompare(b.brand+' '+b.name));
  if(!items.some(f=>f.id===tbId)){tbId=items.find(f=>f.id===chosenId)?.id||ordered[0].id;$('#tb-form').reset();$('#tb-feedback').textContent=''}
  pick.replaceChildren(...ordered.map(f=>new Option(f.brand+' '+f.name+' · '+f.format+' · ISO '+f.isoLabel,f.id)));
  pick.value=tbId;
  const f=items.find(f=>f.id===tbId);
  $('#tb-search').href=taobaoURL(f);
  $('#tb-count').textContent=sheet?t('每盒张数','Sheets per box'):t('卷数','Rolls');
  const count=$('#tb-form').elements.count;
  if(count.dataset.format!==f.format){count.defaultValue=sheet?'25':'1';$('#tb-form').reset();count.dataset.format=f.format}
  $('#tb-note').textContent=en ? 'Check the final price on Taobao. '+(sheet?'Enter the price and sheet count of one box. ':f.format==='135'?'Use 36-exposure rolls only. ':'Enter the total price and number of rolls. ')+(canSave?'Saved only in this browser.':'Entries will be lost on refresh.') : '淘宝实付价以结算为准。'+(sheet?'请填写一盒的总价和实际张数。':f.format==='135'?'仅录入 36 张装，按卷数折算。':'按总价和卷数折算。')+(canSave?'自录报价只保存在本浏览器。':'本浏览器无法保存，刷新后记录会丢失。')+'';
  const records=$('#tb-records');records.replaceChildren();
  myOffers.forEach((o,i)=>{
    if(!items.some(x=>x.id===o.film))return;
    const row=document.createElement('div'),item=films.find(x=>x.id===o.film);
    row.innerHTML='<span>'+esc(item.brand+' '+item.name+' · '+o.shop)+' · '+money(o.cents)+' / '+quantity(o)+' · '+esc(o.checked)+'</span>'+'<button type="button">'+t('移除','Remove')+'</button>';
    row.querySelector('button').onclick=()=>{myOffers.splice(i,1);saveMine();$('#tb-feedback').textContent=t('已移除这条自录报价。','Price removed.');renderPrices()};
    records.append(row);
  });
}
function initSources(){
  prices.shops.TB=t('淘宝 · 个人录入','Taobao · Personal');loadMyOffers();
  try{
    const saved=localStorage.getItem(prefKey);
    if(Object.hasOwn(marketName,saved)){manualMarket=saved;quote.market=saved;marketHint=t('手动选择','Manual')}
  }catch{}
  for(const [i,id] of Object.keys(prices.shops).entries()){
    if(!storeColors[id])storeColors[id]=['#39698d','#9e4830','#756095','#907324','#2e786b','#8d3e64','#516234','#714933'][i%8];
  }
  $('#tb-film').onchange=e=>{
    tbId=e.target.value;$('#tb-form').reset();$('#tb-feedback').textContent='';renderPrices();
  };
  $('#tb-form').onsubmit=e=>{
    e.preventDefault();
    const form=e.currentTarget,d=new FormData(form),f=films.find(f=>f.id===tbId),url=d.get('link').trim();
    if(url&&!validTB(url)){$('#tb-feedback').textContent=t('请使用淘宝或天猫的 HTTPS 商品链接，也可以留空。','Use an HTTPS link to Taobao or Tmall, or leave this blank.');return}
    const qty=Number(d.get('count')),cents=Math.round(Number(d.get('cost'))*100);
    if(!f||!qty||!cents||!d.get('shop').trim())return;
    myOffers.push({film:f.id,shop:d.get('shop').trim(),store:'TB',status:'manual',unit:f.sheet?'sheet':'roll',qty,cents,per:cents/qty,currency:'CNY',checked:new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'}),url:url||taobaoURL(f),note:url?t('用户录入 · 商品链接','Personal entry · product link'):t('用户录入 · 链接为淘宝同款搜索','Personal entry · Taobao search')});
    saveMine();form.reset();chosenId=f.id;quote.pack=0;quote.mode='current';
    $('#tb-feedback').textContent=en ? `Added ${f.brand} ${f.name} · ¥${(cents/qty/100).toFixed(2)} per ${f.sheet?'sheet':'roll'}.` : '已加入 '+f.brand+' '+f.name+'，折合 ¥'+(cents/qty/100).toFixed(2)+' / '+(f.sheet?'张':'卷')+'。';
    renderPrices();
  };
}
function initPrices(){
  initSources();
  $('#price-sort').onchange=()=>{chosenId='';renderPrices()};
  $('#price-format').onchange=e=>{quote.format=e.target.value;quote.mode='current';quote.pack=0;quote.basis='unit';chosenId='';tbId='';$('#tb-form').reset();$('#tb-feedback').textContent='';renderPrices()};
  $('#market').onchange=e=>chooseMarket(e.target.value);
  $('#show-overseas').onclick=()=>{quote.local=false;renderPrices();$('#local-only').focus({preventScroll:true})};
  $('#local-only').onchange=e=>{quote.local=e.target.checked;renderPrices()};
  $('#pack').onchange=e=>{quote.pack=Number(e.target.value);renderPrices()};
  $('#price-basis').onclick=e=>{if(e.target.tagName==='BUTTON'){quote.basis=e.target.value;renderPrices()}};
  $('#price-modes').onchange=e=>{quote.mode=e.target.value;quote.pack=0;renderPrices()};
  $('#export-quotes').onclick=exportQuotes;
  $('#strip-scroll').onscroll=()=>{hideTip();syncArrows()};
  for(const side of [-1,1])$(side<0?'#price-prev':'#price-next').onclick=()=>{
    const rail=$('#strip-scroll');
    rail.scrollBy({left:side*Math.max(110,rail.clientWidth-110),behavior:motionPreference.matches?'instant':'smooth'});
  };
}
function syncArrows(){
  const rail=$('#strip-scroll'),limit=rail.scrollWidth-rail.clientWidth;
  $('#strip-arrows').hidden=limit<=1;
  $('#price-prev').disabled=rail.scrollLeft<=1;
  $('#price-next').disabled=rail.scrollLeft>=limit-1;
}
function exportQuotes(){
  const rows=[['id','brand','film','format','exposures_per_roll','process','ISO','retailer','currency','status','checked_or_edition','unit','units_per_pack_or_minimum','tier','total_price','price_per_unit','source','note','source_type']];
  for(const f of filtered)for(const o of priceIndex.get(f.id)||[]){
    rows.push([f.id,f.brand,f.name,f.format,o.exposures||'',f.process,f.isoLabel,prices.shops[o.store],o.currency,o.status,o.period||o.checked,o.unit,o.qty,!!o.tier,(o.cents/100).toFixed(2),(o.per/100).toFixed(4),o.url,o.note||'',o.official?'official':'retail']);
  }
  const encode=v=>'"'+String(v).replace(/"/g,'""')+'"';
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');a.href=url;a.download='Film-Atlas-prices.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function renderPrices(){
  const time=quote.mode,market=quote.market,cn=market==='CNY';
  const stocks=filtered.filter(f=>priceIndex.has(f.id));
  const count=d3.sum(stocks,f=>priceIndex.get(f.id).length);
  const fmts=primaryFormats.filter(fmt=>filtered.some(f=>f.format===fmt));
  if(!fmts.includes(quote.format)){quote.format=fmts[0]||'';quote.pack=0;chosenId=''}
  const format=quote.format,items=filtered.filter(f=>f.format===format),sheet=!!items[0]?.sheet;
  const included=new Set(items.map(f=>f.id));
  const all=items.flatMap(f=>priceIndex.get(f.id)||[]).concat(cn?myOffers.filter(o=>included.has(o.film)):[]);
  const options=(id,values,label,current)=>{
    const el=$(id);el.replaceChildren(...values.map(k=>new Option(label(k),k)));el.value=String(current);el.disabled=values.length<=1;
  };
  $('#price-shortcut').textContent=en ? stocks.length?'Compare prices ('+stocks.length+')':'Price coverage' : stocks.length?'查看 '+stocks.length+' 款胶片的价格':'查看报价范围';
  $('#export-quotes').textContent=t('导出各地报价 · ','Export prices · ')+entriesText(count);
  $('.price-foot').hidden=!stocks.length;
  $('#price-note').textContent=en ? `Last price update ${prices.checked}. Shipping and taxes may apply. `+(cn?'Taobao prices come from public indexes or personal entries. Check the price at checkout. ':'')+`Hollow dots show overseas prices converted at ECB rates for ${prices.fx.date}.` : prices.checked+' 最近更新，运税另计。'+(cn?'淘宝价格来自第三方公开收录或个人录入，实际价格以结算页为准。':'')+'缺少本地报价时，空心点按 '+prices.fx.date+' 欧洲央行汇率折算。';
  options('#price-format',fmts,k=>k,format);
  options('#market',['',...Object.keys(marketName)],k=>k?marketName[k]:manualMarket?t('自动识别地区','Detect market'):t('自动 · ','Auto · ')+marketName[market],manualMarket);
  $('#market-hint').textContent=marketHint;
  $('#price-tools').hidden=$('.price-head .price-pickers').hidden=!items.length;
  $('#my-prices').hidden=!cn||!items.length;
  if(cn&&items.length)showTB(items,sheet);
  const byTime=o=>current(o)?'current':o.status;
  const modes=['current','out','history'];
  const available=modes.filter(k=>all.some(o=>byTime(o)===k));
  if(!available.includes(time))quote.mode=available[0]||'current';
  options('#price-modes',available.length?available:['current'],k=>priceModes[k],quote.mode);
  const group=all.filter(o=>byTime(o)===quote.mode);
  const sizes=Array.from(new Set(group.map(o=>o.qty))).sort(d3.ascending);
  const packs=sheet?[0,...sizes]:[0,...(sizes.includes(1)?[1]:[])];
  if(!packs.includes(quote.pack))quote.pack=0;
  $('#price-basis').hidden=!sheet;
  $('#pack-label').hidden=!sheet&&!sizes.some(n=>n>1);
  $('#pack-label span').textContent=sheet?t('每盒','Box size'):t('包装','Pack');
  options('#pack',packs,n=>sheet?(n?n+t(' 张',' sheets'):t('全部张数','All sizes')):(n?t('仅单卷','Single rolls'):t('按卷折算','Per roll')),quote.pack);
  $('#price-basis').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(quote.basis===b.value)));
  $('#local-only').checked=quote.local;
  const box=sheet&&quote.basis==='box',unit=sheet?t('张','sheet'):t('卷','roll'),basis=box?t('盒','box'):unit;
  const raw=o=>box?o.cents:o.per,convert=o=>o.currency===market?1:prices.fx.rates[market]/prices.fx.rates[o.currency];
  const val=o=>raw(o)*convert(o);
  const label=f=>f.brand+' '+f.name;
  const seller=o=>o.store==='TB'?t('淘宝 · ','Taobao · ')+o.shop:prices.shops[o.store];
  const isRef=o=>o.currency!==market;
  const pool=d3.group(group.filter(o=>!quote.pack||quote.pack===o.qty),o=>o.film);
  const score=o=>o.official?0:o.store==='BH'?1:o.currency==='USD'?2:o.store==='TB'?4:3;
  const order=(a,b)=>Number(!!a.tier)-Number(!!b.tier)||score(a)-score(b)||a.qty-b.qty||val(a)-val(b);
  const rows=[],missing=[];
  let localCount=0,hiddenRefs=0;
  for(const f of items){
    const matches=pool.get(f.id)||[],local=matches.filter(o=>!isRef(o));
    if(!matches.length){missing.push(f);continue}
    if(local.length)localCount++;
    else if(quote.mode!=='current'){missing.push(f);continue}
    else if(quote.local){hiddenRefs++;continue}
    const points=local.length?local.sort(order):[matches.slice().sort(order)[0]];
    rows.push({f,points,rep:points[0],min:val(points[0]),foreign:!local.length});
  }
  rows.sort((a,b)=>Number(a.foreign)-Number(b.foreign)||($('#price-sort').value==='low'?a.min-b.min:0)||label(a.f).localeCompare(label(b.f)));
  const offers=rows.flatMap(row=>row.points),refs=rows.length-localCount;
  const country=marketName[market].split(' ')[0];
  const localOffers=offers.length-refs;
  const summary=en
    ? [format,plural(items.length,'match','matches'),country+' · '+plural(localCount,'local film')+' / '+plural(localOffers,'listing')]
    : [format,'筛出 '+items.length+' 款',country+'本地 '+localCount+' 款 / '+localOffers+' 条报价'];
  if(refs)summary.push(en?refs+' overseas': '境外参考 '+refs+' 款');
  $('#price-summary').textContent=items.length?summary.join(' · '):'';
  const reveal=$('#show-overseas');
  reveal.hidden=!hiddenRefs;
  reveal.textContent=en?'Show '+plural(hiddenRefs,'overseas film'):'显示另外 '+hiddenRefs+' 款境外参考';
  $('#missing-prices').hidden=!missing.length;
  $('#missing-prices summary').textContent=en ? 'No matching price ('+missing.length+')' : missing.length+' 款暂无匹配报价';
  $('#missing-prices p').textContent=missing.map(label).join(t('、',', '));
  $('.price-layout').hidden=!offers.length;
  $('.no-price').hidden=!!offers.length;
  $('#show-all-prices').hidden=!!group.length;
  if(!offers.length){
    $('.no-price p').textContent=!items.length?t('该画幅暂无可比报价。','No comparable prices for this format.'):quote.local&&quote.mode==='current'&&pool.size?t('本地暂无匹配报价。取消「仅本地」可查看境外参考价。','No local prices. Turn off Local only to see overseas prices.'):group.length?t('本地暂无这类记录，可切换地区、报价类型或包装规格。','No local listings. Try another market, price type or pack size.'):t('暂无可核实的对应规格标价。','No verified prices for this specification.');
    return;
  }
  const color=o=>o.official?'#225e53':o.store==='TB'?'#9b4a26':(storeColors[o.store]||'#895835');
  const shops=Array.from(new Set(offers.filter(o=>!isRef(o)).map(o=>o.store)));
  $('#stores').innerHTML=shops.slice(0,6).map(id=>'<span><i style="background:'+color(offers.find(o=>o.store===id))+'"></i>'+esc(id==='TB'?t('个人录入','Personal'):prices.shops[id])+'</span>').join('')+
    (shops.length>6?'<span>'+t('等 ','Total · ')+shops.length+t(' 家',' stores')+'</span>':'')+(refs?'<span><i class="foreign-key"></i>'+t('境外参考 · 已折算','Overseas · converted')+'</span>':'');
  const details=o=>(isRef(o)?marketName[o.currency].split(' ')[0]+' · ':'')+quantity(o)+' · '+(o.tier?t('起购总价 ','Minimum total '):sheet?t('整盒 ','Box total '):t('总价 ','Total '))+localMoney(o);
  const status=o=>(isRef(o)?t('境外参考 · ','Overseas · '):'')+priceModes[o.status]+' · '+(o.period||o.checked||prices.checked);
  const unitPrice=o=>money(o.per,o.currency)+' / '+unit;
  $('#plot-note').textContent=quote.mode==='current'?t('型号下方为代表价，优先采用本地官网，其次为 B&H 或其他本地店铺。点击型号看各店，点击圆点查来源。','The price below each film comes from the local brand store where possible, then B&H or another retailer. Select a film to compare shops or a dot to open its source.'):quote.mode==='history'?t('历史价格按当年原币展示，未作通胀调整。','Original prices in the currency of the period, without inflation adjustments.'):t('缺货记录仅供参考。','These listings were out of stock when checked.');
  $('#price-unit').textContent=en ? 'Price per '+basis+' · '+market : '每'+basis+'价格 · '+market;
  const rail=$('#strip-scroll'),strip=$('#strip'),scale=$('#price-scale');
  strip.replaceChildren();scale.replaceChildren();
  const height=244,pad=16;
  const [low,high]=d3.extent(offers,val);
  const space=Math.max(market==='JPY'?500:5,(high-low)*.08,high*.025);
  const y=d3.scaleLinear().domain([Math.max(0,low-space),high+space]).nice(5).range([height-pad,pad]);
  for(const tick of y.ticks(5)){
    const mark=document.createElement('span');mark.textContent=money(tick);mark.style.top=y(tick)+'px';scale.append(mark);
    const line=document.createElement('div');line.className='grid-line';line.style.top=y(tick)+'px';strip.append(line);
  }
  function select(row){
    const {f,points}=row;chosenId=f.id;
    strip.querySelectorAll('.model').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.id===chosenId)));
    $('#offers').innerHTML='<div class="offer-title"><img alt=""><div><b>'+esc(label(f))+'</b><span>'+formatText(f)+' · ISO '+esc(f.isoLabel)+' · '+(en?priceModes[quote.mode]+' ('+points.length+')':points.length+' 条'+priceModes[quote.mode])+'</span></div></div><div class="offer-list">'+points.map(o=>
      '<a href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer" class="offer"><i style="background:'+color(o)+'"></i><span>'+esc((isRef(o)?t('境外参考 · ','Overseas · '):'')+seller(o))+' ↗<small>'+esc((o.period?o.period+' · ':'')+details(o))+'</small>'+(o.note?'<small>'+esc(o.note)+'</small>':'')+'</span><strong>'+(isRef(o)?'≈ ':'')+money(val(o))+'<small>'+(box?unitPrice(o):t('每','per ')+unit)+'</small></strong></a>').join('')+'</div>';
    setPack($('#offers img'),f);
    if(cn){
      const search=document.createElement('a');search.href=taobaoURL(f);search.target='_blank';search.rel='noreferrer';
      search.className='regional-search';search.textContent=t('淘宝查同款','Find on Taobao');$('#offers .offer-title div').append(search);
      if(!$('#my-prices').open){tbId=f.id;showTB(items,sheet)}
    }
  }
  for(const row of rows){
    const {f,points,min}=row,col=document.createElement('div');col.className='model-column';
    const btn=document.createElement('button');btn.className='model';btn.dataset.id=f.id;
    btn.innerHTML='<img alt=""><small>'+esc(f.brand)+'</small><b>'+esc(f.name)+'</b><em>'+(row.foreign?'≈ ':'')+money(min)+'</em><small>'+(row.foreign?t('境外参考','Overseas'):row.rep.official?t('官网','Official'):row.rep.store==='BH'?'B&H':row.rep.store==='TB'?t('个人录入','Personal'):t('店铺','Retail'))+'</small>';
    btn.onclick=()=>select(row);setPack(btn.querySelector('img'),f);col.append(btn);
    // Dodge only along the categorical axis, preserving every exact price.
    const placed=[];
    for(const o of points){
      const py=y(val(o)),dot=document.createElement('a');
      let slot=0,dx=0;
      while(placed.some(p=>Math.hypot(p.x-dx,p.y-py)<16)){slot++;dx=(slot%2?1:-1)*Math.ceil(slot/2)*16}
      placed.push({x:dx,y:py});
      col.style.minWidth=Math.max(parseFloat(col.style.minWidth)||112,Math.abs(dx)*2+32)+'px';
      dot.className='price-point'+(isRef(o)?' foreign':'')+(o===row.rep?' representative':'');dot.href=o.url;dot.target='_blank';dot.rel='noopener noreferrer';
      dot.style.cssText='top:'+py+'px;left:calc(50% + '+dx+'px);--store:'+color(o);
      const shop=seller(o),amount=(isRef(o)?'≈ ':'')+money(val(o))+' / '+basis;
      dot.setAttribute('aria-label',[label(f),shop,amount,details(o),status(o)].join(' · '));
      const preview=e=>{
        const r=dot.getBoundingClientRect();
        showTip(e.type==='focus'?{clientX:r.right,clientY:r.top}:e,'<div class="quote-preview"><img alt=""><strong>'+esc(label(f))+'</strong>'+formatText(f)+' · ISO '+esc(f.isoLabel)+'<br>'+esc(shop)+'<b>'+amount+'</b>'+esc(details(o))+(box?'<br>'+unitPrice(o):'')+'<small>'+esc(status(o))+(boxes[f.id]&&!boxes[f.id].file?t(' · 盒装示意',' · Box illustration'):boxes[f.id]?.qty>1?t(' · 多卷装参考图',' · Multipack photo'):'')+'</small></div>');
        setPack($('#tooltip img'),f);
      };
      dot.onmouseenter=dot.onfocus=preview;dot.onmouseleave=dot.onblur=hideTip;
      dot.onkeydown=e=>{if(e.key==='Escape')hideTip()};
      col.append(dot);
    }
    strip.append(col);
  }
  const pinnedRow=rows.find(row=>row.f.id===chosenId);
  select(pinnedRow||rows[0]);
  const active=strip.querySelector('[aria-pressed=true]').parentElement;
  rail.scrollLeft=pinnedRow?active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2:0;
  syncArrows();
}
(async()=>{try{
  if(window.atlasBundle)({dataset,world,prices,boxes}=window.atlasBundle);
  else [dataset,world,prices,boxes]=await Promise.all(['films.json','world.geojson','prices.json','boxes.json'].map(async file=>{
    const r=await fetch('data/'+file+'?v=cn400');if(!r.ok)throw Error(file);return r.json();
  }));
  films=dataset.films;
  for(const f of films){
    const origin=dataset.origins[f.brand];
    f.searchAliases=[f.country,origin?.countryEn,f.format].join(' ');
  }
  if(en)localizeCatalogue(dataset,prices);
  for(const region of Object.values(dataset.origins)){
    if(region.code!=='UN'){
      countries[region.code]={name:en?region.countryEn:region.country,en:region.countryEn.toUpperCase()};
    }
  }
  priceIndex=d3.group(prices.offers.map(o=>({...o,per:o.cents/o.qty})),o=>o.film);
  initControls();restoreLanguageState();applyComparisonLink();syncEdition();render();document.body.dataset.ready='true';
  if(!manualMarket)detectRegion();else switchingLanguage=false;
  if(['#world','#insights','#collection','#prices'].includes(location.hash)){
    requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
  }
}catch(error){$('#boot-error').hidden=false;$('#result-count').textContent=t('载入失败','Could not load');console.error('Film Atlas could not load its local data',error);}})();
