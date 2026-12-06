'use strict';
const originNotes={
  "ORWO": "Historical brand grouped by present-day borders.",
  "Wolfen": "Historical brand grouped by present-day borders.",
  "Foma": "Foma began in Czechoslovakia. We use present-day borders.",
  "Svema": "This Soviet brand is grouped by the location of its original factory today.",
  "Polaroid": "This is the historical brand origin. Production sites have changed.",
  "Efke": "This Yugoslav brand is grouped by present-day borders.",
  "Konica": "The location refers to brand history only.",
  "Konica Minolta": "The location refers to brand history only.",
  "Minolta": "The location refers to brand history only.",
  "Sakura": "The location refers to brand history only.",
  "Rollei": "Brand origin alone does not establish licensing or manufacturing arrangements.",
  "1Shot": "Brands Australia launched 1Shot in Melbourne. The archived 24-exposure roll was packed in China.",
  "A Girl Has Film": "JUKSY identifies A Girl Has Film as a Thai brand in its coverage of the Tetris series.",
  "Alfo": "The box carries RINGFOTO branding. The German Camera Museum lists Ringfoto / ALFO Marketing of Nuremberg as the distributor.",
  "Alien Film": "35mmc describes Alienfilm as a Chinese repackager that uses stock from several manufacturers.",
  "Ansco": "The Science Museum Group traces Ansco to the Anthony business in New York. The Ansco name followed a 1902 merger.",
  "Arista.EDU": "Freestyle introduced Arista.EDU in the US in 2002.",
  "Bergger": "Bergger’s company history traces its founding to France.",
  "Boots": "The first Boots shop opened in Nottingham, England, in 1849.",
  "Building 2": "The box names Building 2 Darkroom in Melbourne. A local interview places it in Brunswick.",
  "Bureau for the Propaganda of Soviet Film Art": "Russian archives and the box both place this Soviet institution in Moscow. We use present-day borders.",
  "Camera Film Photo Limited": "Camera Film Photo is registered and based in Hong Kong. The Kiki Pan 320 box identifies it as the brand owner.",
  "Candido": "Candido Collective is based in London. The founder credits a trip to Portugal as inspiration.",
  "CatLABS": "Boston retailer CatLABS lists X FILM as its own brand.",
  "Cinemot": "The packaging identifies Portugal. Máquinas de Outros Tempos says Lisboa 1999 was hand-rolled in Porto.",
  "Club Color": "Bertelsmann’s German book club sold Club Color NCS. The 800 box names derclub.de and identifies the EU as the manufacturing region.",
  "Cyberpunk": "A Hong Kong retailer locates the supplier in China. The box does not identify where the brand began. See the review for the 400D and 800T stocks.",
  "Efiniti": "Singapore’s GSH Group lists efiniti as its own brand. The UXi Super 200 box says made in Japan.",
  "Escura": "CARBON, part of Hong Kong’s Graphic Guides Design, launched an early Escura project with designers in Hong Kong and Thailand.",
  "Famous Brand Labs": "The US Federal Trade Commission lists Famous Brand as a trading name of Film Corporation of America in Pennsylvania.",
  "Film Corporation of America": "US Federal Trade Commission records place the company in Pennsylvania. Its British subsidiary issued both archived TriFCA editions, made in England.",
  "Film Never Die": "The business began in 2011 as an online shop serving Australian film photographers.",
  "Film Photography Project": "Michael Raso founded the Film Photography Project in the US in 2009. The team works in New Jersey.",
  "Filmfabrik Köpenick": "The German Camera Museum locates the factory in Köpenick, Berlin. We use present-day borders.",
  "Foton": "The Foton plant in Warsaw made Fotopan. Local newspaper reports document the factory’s history.",
  "Freestyle": "The 500T box names Kodak VISION3 5219. The brand’s 400D was hand-rolled in Taiwan, but the origin of 500T remains unresolved.",
  "Fukkatsu": "Photography publications trace Fukkatsu 110 to Films Reborn in Hong Kong. Early shipments also came from Hong Kong.",
  "GAF": "The Smithsonian holds catalogues from General Aniline & Film in New York. Both slide film boxes say made in the US.",
  "Great Films Processing": "The prepaid Kodachrome mailer gives no processing address. The film trademark alone cannot identify the lab’s origin.",
  "GT Photo": "The GT24 box names GT Company, founded in France in 2013.",
  "Hands On Film": "Singapore records date the business to 2022. The Midnight 1600 box also says made in Singapore.",
  "Hansa": "The box names Foto Werner Bt. of Budapest as the packer. The Hungarian origin is provisional.",
  "Hazenfilm": "Hazenfilm operates in Madrid. The Sorolla Chrome box says made in the US and packed in Spain.",
  "Herzog": "Johannes Herzog opened a photographic materials factory near Bremen in 1866. The Duxopan box names Herzog Filme and says made in Germany.",
  "Hope Film": "The film was sold and used in Taiwan. Its box uses Japanese and English. The brand’s origin remains unconfirmed.",
  "Ificolor": "Finnish trademark records connect IFI and IFICOLOR to Ifolor Oy of Finland. The archived SHR 100 was made in Japan.",
  "Impossible Project": "In 2008 the project began work to preserve the Polaroid film factory in Enschede, Netherlands. The location follows that factory.",
  "JCH": "Bellamy Hunt founded Japan Camera Hunter in Tokyo in 2011.",
  "Jessops": "The first Jessops shop opened in Leicester, England, in 1935.",
  "Kids Station Toys": "The packaging names Kids Station Toys International. A Miami address in regulatory records suggests a US origin.",
  "Kirkland Signature": "Costco launched this US store brand in 1995.",
  "Klick": "The box names Klick Photopoint. UK records locate its parent company in Glasgow and its processing plant in Wishaw.",
  "Kosmo Foto": "Stephen Dowling founded Kosmo Foto in London in 2012 and later launched film. The Mono box identifies the EU as the manufacturing region.",
  "Leica": "The brand traces its roots to the Leitz optics business in Wetzlar, Germany.",
  "Lloyds Pharmacy": "The business began in Warwickshire, England, in 1973. Both store-brand boxes list a Coventry address and EU manufacture.",
  "MarixFilm": "MARIX is a Japanese film brand. The archived box lists an Osaka address.",
  "Marvel": "The character licence traces to Marvel in New York. Both Fantastic Four and Spider-Man 2 boxes say made in China.",
  "Max Spielmann": "Max Spielmann is a British photo processing chain founded in 1951.",
  "Minox": "This entry follows the German MINOX company founded in 1945. The earlier VEF MINOX camera launched in Latvia in 1938.",
  "Mira Films": "The founders worked together in a Paris lab before starting Mira Films in 2022. The Mira 800 box says made in France.",
  "Mr. Negative": "The brand began in Footscray, Victoria, Australia.",
  "Mutascan": "Mutascan is a trading name of Elokuvakonepaja Oy in Helsinki. The 30 m roll uses Kodak VISION3 500T 5219.",
  "Mystic Color Lab": "The company began in 1969 in Mystic, Connecticut. The ISO 200 box specifies Italian film finished in the US.",
  "Nishika": "Nishika listed an address in Henderson, Nevada. The ISO 100 box identifies German film assembled in Hong Kong.",
  "Ogapan": "The OGA logo and Obergassner KG address in Munich match the German Camera Museum’s records.",
  "One Instant": "Vienna’s SUPERSENSE crowdfunded ONE INSTANT in 2018 and makes the peel-apart film by hand in Vienna.",
  "Optik Oldschool": "The company and lab are based in Düsseldorf, Germany. The Motion 200T box lists the same city.",
  "PandaCamera": "PandaCamera is a Hong Kong film shop. The DoubleX box says hand-rolled in Hong Kong.",
  "Perfect Photo Inc.": "US SEC records from 1960 place Perfect Photo in Philadelphia. It commissioned Perfect-Pan, made in Belgium.",
  "Perutz": "Otto Perutz founded a dry plate factory in Munich in 1880 and later expanded into film.",
  "Photocité": "France Loisirs registered Photocité in France. The archived ISO 400 negative film was made in Japan.",
  "Polaroid Originals": "This entry follows the 2017 distributor Impossible B.V. and its factory in Enschede, Netherlands. The team also worked in Berlin. The original Polaroid brand began in the US.",
  "Porst": "Hanns Porst opened a camera shop in Nuremberg in 1919. It grew into a chain with its own film brand.",
  "Premium": "London’s Tudor Photographic Group commissioned Premium Super XG, made under licence in China.",
  "PrinzColor": "PrinzColor was a British Dixons store brand. The archived negative film expiring in 1975 was made in Italy.",
  "Reflx Lab": "The company website and trademark application point to Shenzhen, China. Reflx Lab also repackages other manufacturers’ cinema film.",
  "Reto": "RETO Production began in Hong Kong in 2018. The Amber D400 box says made in China.",
  "Robot": "Robot came from Berning in Düsseldorf. The German manufacturing mark on the NR-Cassette box refers to the cassette.",
  "Rossmann": "The first store opened in Hanover, Germany, in 1972.",
  "SantaColor": "A Finnish team launched SantaColor with US film hand-rolled in Finland. The brand later passed to Optik Oldschool in Germany.",
  "Schlecker Fotoland": "Schlecker opened its first drugstore in Kirchheim, Germany, in 1975. AS Color follows its retailer.",
  "Scotch": "Scotch is a US 3M brand. The EXL 100 box names 3M Italia and the European Community. The factory remains unconfirmed.",
  "Seagull": "The English and Chinese IR100 inserts identify Shanghai Photographic Film Factory No. 1 in Caohejing, Shanghai.",
  "Shanghai": "Shanghai GP3 originated in Shanghai. The archived 127 box names Shanghai Jiancheng Industrial.",
  "Sharan": "Sharan is a Japanese miniature camera system associated with MegaHouse. The classification follows the camera system.",
  "Silberra": "An interview with the founders dates the launch to 2017. The team operated its film business in Russia.",
  "Space Cat Film": "Mars 250D lists Spacecatbkk and Spacecatlab. Local accounts link the series to Thailand’s Space Cat Lab, a provisional attribution.",
  "Star Foto": "The box only identifies the European Community. Similar British and Dutch business names leave the company unresolved.",
  "Stavanger Foto": "Stavanger Foto documents its shop history in Stavanger, Norway. Frontier follows the shop named on the box.",
  "Street Candy Film": "An early interview with founder Vincent Moschetti and ATM400 records suggest France.",
  "SupaSnaps": "SupaSnaps was a British processing chain. It piloted Snappit in Scotland in 1988.",
  "Tasma": "Tasma traces its origins to Film Factory No. 8, founded in Kazan in 1933, in present-day Russia.",
  "Three Film Rolls": "Both the English and Chinese names on the 5207 box point to Hangzhou, China.",
  "Triple-Print Film Labs": "The US Federal Trade Commission records Triple-Print as a trading name of Film Corporation of America in Pennsylvania.",
  "VEB Fotochemische Werke Berlin": "The German Camera Museum documents the former East German company’s names and address in Köpenick, Berlin.",
  "Walgreen": "Walgreen began in Chicago in 1901. The archived 620 roll carries its store brand.",
  "Walkens": "Walkens lists its photography shop and processing lab in Melbourne, Australia.",
  "Werlisa": "Spanish cultural archives identify Certex of Barcelona as the creator of Werlisa.",
  "Yashica": "Yashica’s history dates its founding to 1949 in Nagano, Japan.",
  "York Photo Labs": "US company filings list York as a trading name of District Photo, operating in Maryland."
};
const formatNames={
  '即影即有 · 撕拉片':'Instant · peel-apart','即影即有 · 一体式':'Instant · integral',
  '即影即有 · 卷片':'Instant · roll','圆盘胶片':'Disc film'
};
const englishFormat=value=>formatNames[value]||value;
const editionNotes={
  '该版包装标注捷克制造。':'The box says made in Czechia.',
  '该版包装标注英格兰制造。':'The box says made in England.',
  '该版包装标注比利时制造。':'The box says made in Belgium.',
  '该版包装标注中国制造。':'The box says made in China.',
  '该版包装标注欧盟制造，中国包装。':'The box identifies EU manufacture and packaging in China.',
  '该版包装标注欧洲经济共同体制造，匈牙利分装。':'The box identifies EEC manufacture and packing in Hungary.',
  '该版包装标注德国制造 · Agfa。':'This edition identifies Agfa and German manufacture.',
  '该版包装标注美国涂布。':'This edition was coated in the US according to the box.',
  '该版包装标注欧盟制造。':'The box says made in the EU.',
  '该版包装标注日本制造。':'The box says made in Japan.',
  '官方产品页注明，120 版 200T 由 65 mm VISION3 电影原片分装。':'The manufacturer identifies the 120 version of 200T as repackaged 65 mm VISION3 cinema stock.',
  '官方产品页注明，120 版 250D 由 65 mm 电影原片 5207 分装。':'The manufacturer identifies the 120 version of 250D as repackaged 65 mm 5207 cinema stock.',
  '该版包装标注欧洲共同体制造。':'The box says made in the European Community.',
  '该版包装标注加拿大制造 · Flic Film。':'The box names Flic Film and says made in Canada.',
  '该版包装标注德国制造。':'The box says made in Germany.'
};
const priceNotes={
  '含英国增值税':'Includes UK VAT',
  '页面折后价':'Discounted price',
  '待补货':'Backordered',
  'Johnny Martyr · 购入单价，可能含批量折扣':'Johnny Martyr · purchase price, possibly discounted for volume',
  'Johnny Martyr · 当时网页标价':'Johnny Martyr · price listed at the time',
  'Johnny Martyr · 当时缺货标价':'Johnny Martyr · out-of-stock price at the time',
  '捷克官网含税标价':'Official Czech price including tax',
  '美国官网 120 单卷起价，地区设置可能影响页面币种':'US store starting price for one 120 roll. Currency varies by region.',
  '英国官网 120 单卷起价，地区设置可能影响页面币种':'UK store starting price for one 120 roll. Currency varies by region.',
  '仅有 36 张装的 35mm 产品，官网起价':'Official starting price. Only 36 exposures available in 35 mm.',
  '品牌官方商城目录标价，库存以商品页为准':'Official catalogue price. Check the product page for stock.',
  '2026 限量收藏版 · 36 张':'2026 collector’s edition · 36 exposures',
  '拆售单卷，无外包装':'Single roll sold without the outer box',
  '待补货，含英国增值税':'Backordered · includes UK VAT',
  '订购调货，含英国增值税':'Special order · includes UK VAT',
  '日本门店自提，库存以门店为准':'Pickup in Japan. Check store availability.',
  '海外版，标注有效期 2027 年 1 月':'Overseas edition · expires January 2027',
  '日本店铺目录标价':'Japanese retail catalogue price',
  '需调货，未计入现货比价':'Special order · excluded from in-stock listings'
};
function englishPriceNote(s){
  if(!s)return s;
  if(priceNotes[s])return priceNotes[s];
  if(/^(淘优券|虎窝淘)收录/.test(s)){
    const platform=s.includes('天猫')?'Tmall':'Taobao',source=s.startsWith('淘优券')?'Taouq':'Hooos';
    return platform+(s.includes('优惠')?' discount':' listing')+' via '+source+'. Check price and stock at checkout.'+(s.includes('五卷装拆售')?' Price for one roll from a five-pack.':'')+(s.includes('2026')?' Listing mentions 2026. Check expiry.':'');
  }
  return s.replace(/B&H 摄影目录 · PDF 第 (\d+) 页/,'B&H photography catalogue · PDF p. $1');
}
function localizeCatalogue(data,priceData){
  for(const [brand,origin] of Object.entries(data.origins))origin.note=originNotes[brand]||'';
  for(const film of data.films){
    film.country=data.origins[film.brand]?.countryEn||'Unresolved';
    film.originStatus=({'推定':'Provisional','有据可查':'Documented','待考':'Unresolved'})[film.originStatus]||film.originStatus;
    film.format=englishFormat(film.format);
    if(film.isoLabel==='未记录')film.isoLabel='Unknown';
    if(film.process==='未记录')film.process='Unknown';
    if(film.editionNote)film.editionNote=editionNotes[film.editionNote]||film.editionNote;
    if(film.notes)film.notes=film.notes.replace('日光下标称 ISO 80，钨丝灯下为 ISO 40。','ISO 80 in daylight and ISO 40 under tungsten light. ').replace('商品页采用同系列包装示意图，实际尺寸请以规格栏为准。','The product image represents the series. Check the format for exact dimensions.').replace('在售产品规格补录，包装版本以商品页面为准。','Additional retail entry. Check the product page for the packaging edition.');
  }
  for(const row of priceData.offers){
    row.note=englishPriceNote(row.note);
    if(row.period)row.period=row.period.replace(/(\d+) 夏/,'Summer $1').replace(/(\d+) 冬/,'Winter $1');
  }
  for(const [id,name] of Object.entries(priceData.shops)){
    priceData.shops[id]=name.replace(' 官网',' official').replace('淘宝 · ','Taobao · ').replace('天猫 · ','Tmall · ').replace('Inkjet Online 日本','Inkjet Online Japan').replace('ヨドバシカメラ','Yodobashi Camera').replace('八百富写真機店','Yaotomi').replace('かわうそ商店','Kawauso Store');
  }
}
