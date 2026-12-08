import csv, json, re, hashlib, collections
from pathlib import Path

ROOT = Path(__file__).parent
rows = list(csv.DictReader((ROOT/'raw/packaging.csv').open()))
outside = [r for r in rows if r['item_type'] == 'film_box_outside']
# Brand historical origins, not the place where a specific film was coated.
# Country centroids are used for markers; these are not factory coordinates.
origins = {}
def origin(brands, code, country, en, coords, source, note=''):
    for brand in brands:
        origins[brand] = dict(code=code, country=country, countryEn=en, coords=coords, source=source, note=note)
origin(['Kodak'], 'US', '美国', 'United States', [-99,39], 'https://www.kodak.com/en/company/page/milestones/')
origin(['Fujifilm'], 'JP', '日本', 'Japan', [138,37], 'https://holdings.fujifilm.com/special/90th/en/history/')
origin(['ILFORD','Harman'], 'GB', '英国', 'United Kingdom', [-3,55], 'https://www.ilfordphoto.com/about-us/')
origin(['Kentmere'], 'GB', '英国', 'United Kingdom', [-3,55], 'https://www.ilfordphoto.com/about-us/kentmere/')
origin(['Agfa'], 'DE', '德国', 'Germany', [10,51], 'https://www.moma.org/interactives/objectphoto/photo_industry_hubs/26.html')
origin(['Gevaert'], 'BE', '比利时', 'Belgium', [4.5,50.6], 'https://www.moma.org/interactives/objectphoto/photo_industry_hubs/27.html')
origin(['ORWO','Wolfen'], 'DE', '德国', 'Germany', [10,51], 'https://www.fotomuseum.ch/wp-content/uploads/2021/08/Komplette-Timeline.pdf', '历史品牌，按起源地点的当代地理位置归组。')
origin(['Foma'], 'CZ', '捷克', 'Czechia', [15.4,49.8], 'https://www.foma.cz/cs/kdo-jsme', '品牌创立时为捷克斯洛伐克，地图按当代地理位置归组。')
origin(['Lucky'], 'CN', '中国', 'China', [104,35], 'https://luckyfilm-europe.com/en/pages/quien-es-lucky')
origin(['Lomography'], 'AT', '奥地利', 'Austria', [14.3,47.5], 'https://www.lomography.com/about/')
origin(['Svema'], 'UA', '乌克兰', 'Ukraine', [31,49], 'https://mediateka.suspilne.media/media/7632', '历史苏联品牌，起源地点按当代地理位置归组。')
origin(['Polaroid'], 'US', '美国', 'United States', [-99,39], 'https://en.wikipedia.org/wiki/Polaroid_Corporation', '使用历史品牌起源地，不代表现今生产地。')
origin(['Ferrania'], 'IT', '意大利', 'Italy', [12.5,42.5], 'https://en.wikipedia.org/wiki/Ferrania')
origin(['Efke'], 'HR', '克罗地亚', 'Croatia', [16,45.3], 'https://en.wikipedia.org/wiki/Efke', '历史南斯拉夫品牌，按当代地理位置归组。')
origin(['Forte'], 'HU', '匈牙利', 'Hungary', [19.5,47.2], 'https://en.wikipedia.org/wiki/Forte_Photochemical_Industry')
origin(['ADOX'], 'DE', '德国', 'Germany', [10,51], 'https://en.wikipedia.org/wiki/ADOX')
origin(['Konica','Konica Minolta','Minolta','Sakura'], 'JP', '日本', 'Japan', [138,37], 'https://en.wikipedia.org/wiki/Konica', '仅为品牌历史起源地。')
origin(['CineStill'], 'US', '美国', 'United States', [-99,39], 'https://en.wikipedia.org/wiki/CineStill')
origin(['Rollei'], 'DE', '德国', 'Germany', [10,51], 'https://en.wikipedia.org/wiki/Rollei', '胶卷品牌授权与制造关系未据此推断。')

# Keep film-specific processing and manufacturing evidence with its scanned edition.
review = json.loads((ROOT/'raw/origin-review.json').read_text())
regions = {v['code']: (v['country'], v['countryEn'], v['coords']) for v in origins.values()}
regions.update(review['regions'])
regions['UN'] = ('起源地待考', 'Unresolved', None)
for brand, record in review['brands'].items():
    assert brand not in origins
    code = record['code']
    country, country_en, coords = regions[code]
    origins[brand] = dict(code=code, country=country, countryEn=country_en, coords=coords,
                          source=record['source'], extra=record.get('extra', ''),
                          note=record['note'], confidence=record['confidence'])

aliases = {'Ilford':'ILFORD','Adox':'ADOX','Orwo':'ORWO'}
excluded_formats = {'8mm','16mm','70mm','Super 8','Polavision','Disposable Camera','Unknown','12x16.5cm','9x12cm','6.5x9cm'}
products = {}
scope_removed = 0
for row in outside:
    if row['film_format'] in excluded_formats:
        scope_removed += 1
        continue
    brand = aliases.get(row['brand'], row['brand'])
    name = re.sub(r'\s+', ' ', row['product']).strip()
    fmt = '135' if row['film_format']=='35mm' else row['film_format']
    fmt = {'Instant Integral Film':'即影即有 · 一体式','Instant Pack Film':'即影即有 · 撕拉片','Instant Roll Film':'即影即有 · 卷片','Disc Film':'圆盘胶片'}.get(fmt, fmt)
    speed_raw = row['film_speed_iso'].strip()
    speed_nums = re.findall(r'\d+(?:\.\d+)?', speed_raw)
    lo, hi = (float(speed_nums[0]),float(speed_nums[-1])) if speed_nums else (None,None)
    proc = row['process'] if row['process'] not in ('Unknown','') else '未记录'
    normalized = re.sub(r'[^a-z0-9]', '', name.casefold())
    if len(speed_nums)==1 and normalized.endswith(speed_nums[0]) and len(normalized)>len(speed_nums[0]):
        normalized = normalized[:-len(speed_nums[0])]
    key = '|'.join([brand.casefold(),normalized,fmt,speed_raw,proc])
    if key in products:
        p=products[key]
        p['archiveIds'].append(row['index'])
        if name not in p['names']: p['names'].append(name)
        continue
    geo = origins.get(brand)
    products[key] = dict(id=hashlib.sha1(key.encode()).hexdigest()[:12], brand=brand, name=name,
        names=[name], format=fmt, iso=lo, isoMax=hi, isoLabel=speed_raw if speed_nums else '未记录',
        process=proc, country=geo['country'] if geo else '待补充', countryCode=geo['code'] if geo else 'UN',
        image=row['filename'], author=row['author'], archiveIds=[row['index']],
        source='https://fp-archive.com/film_packaging/by_brand.html', notes=row.get('notes',''))

# Sheet product photographs are catalogued separately from historical scans.
archive_count = len(products)
sheets = json.loads((ROOT/'raw/sheet-films.json').read_text())
for sheet in sheets:
    brand, name, fmt, speed, proc = (sheet[k] for k in ('brand','name','format','iso','process'))
    assert fmt in ('4×5','8×10') and speed > 0 and proc in ('BW','C-41','E-6')
    key = '|'.join([brand.casefold(), re.sub(r'[^a-z0-9]', '', name.casefold()), fmt, str(speed), proc])
    assert key not in products
    geo = origins[brand]
    products[key] = dict(sheet, id=hashlib.sha1(key.encode()).hexdigest()[:12], names=[name],
        isoMax=speed, isoLabel=str(speed), country=geo['country'], countryCode=geo['code'],
        archiveIds=[], sheet=True)

films = sorted(products.values(), key=lambda p:(p['brand'].casefold(),p['name'].casefold(),p['format']))
# Supplement missing current formats without assigning prices to older emulsions.
rolls=json.loads((ROOT/'raw/retail-rolls.json').read_text())
for roll in rolls:
    geo=origins[roll['brand']]
    films.append(dict(roll, names=[roll['name']],isoMax=roll['iso'],isoLabel=str(roll['iso']),
                      country=geo['country'],countryCode=geo['code'],archiveIds=[]))
# Verified product formats are referenced individually, including entries without a photograph.
supplements = json.loads((ROOT/'raw/catalogue-supplement.json').read_text())
def specification(film):
    name = re.sub(r'[^a-z0-9]', '', film['name'].casefold())
    return film['brand'], name, film['format'], film['iso'], film['process']

known = {specification(film) for film in films}
for spec in supplements:
    key = specification(spec)
    assert key not in known, key
    known.add(key)
    geo = origins[spec['brand']]
    ident = hashlib.sha1(('specification|' + '|'.join(map(str, key))).encode()).hexdigest()[:12]
    films.append(dict(spec, id=ident, names=[spec['name']], isoMax=spec['iso'],
                      isoLabel=str(spec['iso']), country=geo['country'], countryCode=geo['code'],
                      archiveIds=[], supplement=True, sheet=spec['format'] in ('4×5','8×10')))
brands=sorted({p['brand'] for p in films})
status_labels = {'high': '有据可查', 'medium': '推定', 'low': '待考'}
for film in films:
    record = origins[film['brand']]
    film['originStatus'] = status_labels[record.get('confidence', 'high')]
    film['originSource'] = record['source']
    if film.get('image') in review['editions']:
        film['editionNote'], film['editionSource'] = review['editions'][film['image']]

stats=dict(rawScans=len(rows),outerScans=len(outside),scopeExcluded=scope_removed,
    mergedScans=len(outside)-scope_removed-archive_count,sheetEntries=len(sheets),retailRollEntries=len(rolls),verifiedSupplements=len(supplements),entries=len(films),brands=len(brands),
    countries=len({p['countryCode'] for p in films if p['countryCode']!='UN'}),
    unknownCountryEntries=sum(p['countryCode']=='UN' for p in films),
    inferredCountryEntries=sum(p['originStatus']=='推定' for p in films),
    unknownIsoEntries=sum(p['iso'] is None for p in films),
    rangeIsoEntries=sum(p['iso'] is not None and p['iso']!=p['isoMax'] for p in films))
data=dict(films=films,origins=origins,stats=stats,snapshot='2026-12-09',
    sourceSnapshot='2026-11-09',
    unit='品牌、规范化产品名、规格、标注 ISO 和冲洗工艺相同的记录合并为一个产品规格条目。')
(ROOT/'docs/data/films.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
(ROOT/'docs/data/data-audit.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2))
with (ROOT/'docs/data/films.csv').open('w') as f:
    cols=['id','brand','name','format','isoLabel','process','country','countryCode','source','originStatus','originSource','editionNote','editionSource','jan','photoSource']
    writer=csv.DictWriter(f,fieldnames=cols,lineterminator=chr(10),extrasaction='ignore'); writer.writeheader();writer.writerows(films)
print(json.dumps(stats,ensure_ascii=False,indent=2))

with (ROOT/'docs/data/brand-origins.csv').open('w',encoding='utf-8-sig',newline='') as output:
    writer=csv.writer(output,lineterminator='\n')
    writer.writerow(['品牌','规格条数','品牌起源地','地区代码','归类依据','说明','主要来源','补充来源','档案包装','核对批次'])
    for brand in brands:
        group = [f for f in films if f['brand']==brand]
        record = origins[brand]
        archive = next((f['image'] for f in group if f['archiveIds']), None)
        link = 'https://fp-archive.com/film_packaging/lowres/'+archive if archive else group[0]['source']
        writer.writerow([brand,len(group),record['country'],record['code'],group[0]['originStatus'],
                         record['note'],record['source'],record.get('extra',''),link,
                         '逐品牌补查' if brand in review['brands'] else '原图鉴'])
