const catalog=[
{id:'1000000203',name:'타피 소비뇽 블랑 2025',en:'Tapi Sauvignon Blanc Marlborough',price:28000,old:75000,type:'white',purposes:['daily','party','wedding'],img:'wine-1.png'},
{id:'1000002138',name:'부샤르 뻬레 에 피스, 부르고뉴 샤르도네',en:'Bouchard Père & Fils, Bourgogne Chardonnay',price:42000,old:58000,type:'white',purposes:['daily','gift','wedding'],img:'wine-2.png'},
{id:'1000001920',name:'러시안 잭 쇼비뇽 블랑',en:'Russian Jack Sauvignon Blanc',price:23000,old:35000,type:'white',purposes:['daily','party','wedding'],img:'wine-3.png'},
{id:'1000000705',name:'오린 스위프트 팔레르모 2022',en:'Orin Swift Palermo',price:85000,old:200000,type:'red',purposes:['gift','party','premium'],img:'wine-4.png'},
{id:'1000002361',name:'바타시올로 모스카토 스푸만테',en:'Batasiolo, Moscato Spumante',price:31000,old:53000,type:'sparkling',purposes:['daily','party','wedding','gift'],img:'wine-5.png'},
{id:'1000002408',name:'샤또 마고 2015',en:'Château Margaux 2015',price:3300000,type:'red',purposes:['premium','gift'],img:'premium-1.png',tag:'그랑 크뤼'},
{id:'1000002425',name:'루이 로드레 크리스탈 로제 2004',en:'Louis Roederer, Cristal Rosé 2004',price:1780000,type:'sparkling',purposes:['premium','gift','wedding'],img:'cristal-rose-2004-hd.png',tag:'프레스티지 샴페인'},
{id:'1000002420',name:'샤또 오브리옹 2019',en:'Château Haut-Brion 2019',price:1210000,type:'red',purposes:['premium','gift'],img:'haut-brion-hd.png',tag:'그랑 크뤼'},
{id:'1000000932',name:'돔 페리뇽 X 무라카미 에디션',en:'Dom Pérignon X Murakami',price:490000,old:530000,type:'sparkling',purposes:['premium','wedding','gift'],img:'dom-perignon-v2.png',tag:'프레스티지 샴페인'},
{id:'1000000027',name:'글렌피딕 18년',en:'Glenfiddich 18 Years Old',price:175000,old:290000,type:'spirit',purposes:['premium','gift'],img:'spirit-1.png'},
{id:'1000001782',name:'발베니 12년 더블우드',en:'Balvenie 12 Year Old DoubleWood',price:100000,old:200000,type:'spirit',purposes:['gift','premium'],img:'balvenie-12-hd.png'},
{id:'1000001597',name:'맥캘란 12년 셰리 오크',en:'The Macallan 12 Sherry Oak',price:135000,old:160000,type:'spirit',purposes:['gift','premium'],img:'spirit-3.png'},
{id:'1000001940',name:'발렌타인 21년',en:'Ballantine’s 21 Years Old',price:185000,old:290000,type:'spirit',purposes:['gift','premium'],img:'spirit-4.png'}
];

function importedType(item){
 const codes=item.categories || [];
 if(codes.some(c=>c.startsWith('001002')))return 'red';
 if(codes.some(c=>c.startsWith('001004')))return 'white';
 if(codes.some(c=>c.startsWith('001005')||c==='003'))return 'sparkling';
 if(codes.includes('001006'))return 'rose';
 if(codes.includes('001007'))return 'fortified';
 if(codes.includes('001008'))return 'nonalcohol';
 if(codes.includes('002'))return 'spirit';
 if(codes.includes('009'))return 'cognac';
 if(codes.includes('004002'))return 'sake';
 if(codes.includes('004001'))return 'liqueur';
 if(codes.includes('007'))return 'olive';
 return 'other';
}
function importedPurposes(item){
 const result=new Set(item.purposes || []);
 const wine=['red','white','sparkling','rose','fortified','nonalcohol'].includes(item.type);
 if(item.categories?.includes('005')) result.add('gift');
 if(item.price>=100000){result.add('premium');result.add('gift')}
 if(wine && item.price>0 && item.price<=50000)result.add('daily');
 if(wine && item.price>0 && item.price<=100000){result.add('party');result.add('wedding')}
 return [...result];
}

const sourceProductIds={
 '1000000203':'1000000202','1000002138':'1000002137','1000001920':'1000001917',
 '1000000705':'1000000704','1000002361':'1000002360','1000002408':'1000002407',
 '1000002425':'1000002424','1000002420':'1000002419','1000001782':'1000001700',
 '1000001597':'1000001596','1000001940':'1000001939'
};
const displayIdsBySource=new Map(Object.entries(sourceProductIds).map(([display,source])=>[source,display]));
function resolveProductId(id){return displayIdsBySource.get(id)||id}
for(const product of catalog) product.sourceId=sourceProductIds[product.id]||product.id;
const customEdition=catalog.find(p=>p.id==='1000000932');
customEdition.sourceId=null;customEdition.searchTerm='돔 페리뇽 무라카미';
const existingBySource=new Map(catalog.filter(p=>p.sourceId).map(p=>[p.sourceId,p]));
const imported=window.importedCatalog || [];
const photosBySource=new Map();
const typesByPhoto=new Map();
for(const raw of imported){
 const type=importedType(raw);
 if(raw.imageSource && type!=='other')typesByPhoto.set(raw.imageSource.split('/').pop(),type);
 const existing=existingBySource.get(raw.id);
 if(existing && raw.imageSource)photosBySource.set(raw.imageSource.split('/').pop(),existing.img);
}
for(const raw of imported) {
 const item={...raw,type:catalogResearch[raw.id]?.type || importedType(raw)};
 const imageKey=raw.imageSource?.split('/').pop();
 if(item.type==='other' && typesByPhoto.has(imageKey))item.type=typesByPhoto.get(imageKey);
 if(photosBySource.has(imageKey))item.img=photosBySource.get(imageKey);
 item.purposes=importedPurposes(item);
 const existing=existingBySource.get(item.id);
 if(existing){
  existing.categories=item.categories;
  existing.facts={...existing.facts,...Object.fromEntries(Object.entries(item.facts || {}).filter(([, value]) => value))};
  existing.price=item.price;existing.old=item.old;
 }else catalog.push(item);
}

for(const p of catalog){if(p.id==='1000003929'){p.img='old-parr-18-official.png';p.facts={...p.facts,origin:'스코틀랜드',grape:'블렌디드 스카치 위스키',volume:'750ml',alcohol:'40%'}}}
