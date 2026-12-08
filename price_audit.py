"""Audit the catalogue and compare stable retailer variant IDs with public listings."""
import argparse
import collections
import csv
from decimal import Decimal
import json
from pathlib import Path
import sys
from urllib.request import Request, urlopen
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
FILES = {
    'Glazers': ('www.glazerscamera.com', ['35mm-film', '120-film', 'sheet-film']),
    'FPP': ('filmphotographystore.com', [1, 2, 3]),
    'Reformed': ('reformedfilmlab.com', [1, 2, 3]),
    'Picture': ('www.pictureline.com', ['film']),
    'Brooklyn': ('brooklynfilmcamera.com', ['film']),
    'BC': ('store.bandccamera.com', ['film', 'sheet-film']),
    'AW': ('analoguewonderland.co.uk', ['large-format-film']),
    'SP': ('shop.stearmanpress.com', [None])
}
def sources():
    for shop,(domain,paths) in FILES.items():
        for key in paths:
            collection = '/collections/'+key if isinstance(key,str) else ''
            page = '&page='+str(key) if isinstance(key,int) else ''
            yield shop,'https://'+domain+collection+'/products.json?limit=250'+page

def validate(p,films):
    assert {'USD','CNY','JPY','GBP','CZK'} <= set(p['fx']['rates'])
    assert all(r>0 for r in p['fx']['rates'].values())
    unique=set()
    for o in p['offers']:
        f=films[o['film']]
        assert o['status'] in ('listed','history','out','official')
        assert bool(o.get('period')) == (o['status']=='history')
        assert o.get('period') or o.get('checked')
        assert o['store'] in p['shops'] and o['url'].startswith('https://')
        assert o['currency'] in p['fx']['rates']
        assert all(type(o[k]) is int and o[k]>0 for k in ['qty','cents'])
        assert (o['unit']=='sheet') == (f['format'] in ('4×5','8×10'))
        if o['unit']=='sheet':
            assert not o.get('tier') and f['sheet']
            if not o.get('rolllogId'):
                assert o['qty'] in (10,25,50,100)
        else:
            assert o['unit']=='roll'
            if not o.get('rolllogId'):
                assert f['format'] in ('135','120')
            assert f['format']!='135' or o['exposures']==36
        identity=tuple(o.get(k) for k in ('film','store','currency','period','qty','tier'))
        assert identity not in unique,identity
        unique.add(identity)
        if o.get('official'):
            assert o['status'] in ('official','out')
            hosts={'Cine':'cinestillfilm.com','Lomo':'shop.lomography.com','Ilford':'www.ilfordphoto.com','Foma':'fomaobchod.cz'}
            assert urlparse(o['url']).hostname==hosts[o['store']]
            assert f['brand'] in {'Cine':['CineStill'],'Lomo':['Lomography'],'Ilford':['ILFORD','Kentmere'],'Foma':['Foma']}[o['store']]
        else:assert o['status']!='official'
        if 'variant' in o:
            assert urlparse(o['url']).hostname==FILES[o['store']][0]
            assert o['url'].endswith('variant='+o['variant'])
        if o.get('rolllogId'):
            assert o['sourceType']=='rolllog' and o['sourceUrl'].startswith('https://')
            assert o['checkedAt'].startswith(o['checked']) and len(o['storeCountry'])==2
    print(len(unique),'records,',len(set(o['film'] for o in p['offers'])),'film IDs,',dict(collections.Counter(o['status'] for o in p['offers'])),file=sys.stderr)

def compare(p,films,read):
    variants={}
    for shop,url in sources():
        try:
            for item in read(url)['products']:
                for v in item['variants']:
                    variants[shop,str(v['id'])]=(item,v)
        except (OSError,ValueError,KeyError) as error:
            print('Check source manually',url,str(error),file=sys.stderr)
    report=[]
    for o in p['offers']:
        if 'variant' not in o:continue
        f=films[o['film']]
        row={'film':f['brand']+' '+f['name'],'format':f['format'],'qty':o['qty'],'url':o['url'],'status':o['status'],'currency':o['currency'],'cents':o['cents']}
        match=variants.get((o['store'],o['variant']))
        if not match:
            report.append(dict(row,review='missing from fetched pages'))
            continue
        item,v=match
        new=int(Decimal(v['price'])*100)
        status='listed' if v['available'] else 'out'
        if new!=o['cents'] or status!=o['status'] or '/products/'+item['handle']+'?' not in o['url']:
            report.append(dict(row,review='verify pack and listing',product=item['title'],variant=v['title'],new_cents=new,new_status=status))
    return report

def export(p,films,dest):
    with Path(dest).open('w',encoding='utf-8-sig',newline='') as out:
        w=csv.writer(out)
        w.writerow(['id','brand','film','format','exposures_per_roll','process','ISO','retailer','currency','status','checked_or_edition','unit','units_per_pack_or_minimum','tier','total_price','price_per_unit','source','note','source_type'])
        for o in p['offers']:
            f=films[o['film']]
            total=Decimal(o['cents'])/100
            source_type=o.get('sourceType') or ('official' if o.get('official') else 'retail')
            w.writerow([f['id'],f['brand'],f['name'],f['format'],o.get('exposures',''),f['process'],f['isoLabel'],p['shops'][o['store']],o['currency'],o['status'],o.get('period') or o['checked'],o['unit'],o['qty'],str(o.get('tier',False)).lower(),format(total,'.2f'),format(total/o['qty'],'.4f'),o['url'],o.get('note',''),source_type])

def read_url(url):
    with urlopen(Request(url,headers={'Accept':'application/json'}),timeout=25) as r:
        return json.load(r)

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--check-online',action='store_true',help='Print proposed changes. No edits to the snapshot.')
    args.add_argument('--csv',help='Export all records to a CSV file.')
    cfg=args.parse_args()
    films={f['id']:f for f in json.loads((ROOT/'docs/data/films.json').read_text())['films']}
    p=json.loads((ROOT/'docs/data/prices.json').read_text())
    validate(p,films)
    if cfg.csv:export(p,films,cfg.csv)
    if cfg.check_online:print(json.dumps(compare(p,films,read_url),indent=2,ensure_ascii=False))
