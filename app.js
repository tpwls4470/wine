/* Product photography is sourced from Seoul Wine and cropped to transparent backgrounds. */
const SITE='https://seoulwines.com';
const goods=(id)=>`${SITE}/goods/goods_view.php?goodsNo=${id}`;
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
const won=n=>n.toLocaleString('ko-KR')+'원';
function detail(p){return p.id?goods(p.id):`${SITE}/goods/goods_search.php?keyword=${encodeURIComponent(p.name)}`}
function card(p){const discount=p.old?Math.round((1-p.price/p.old)*100):null;return `<article class="product"><a class="product-photo" data-product="${p.id}" href="${detail(p)}" target="_blank" rel="noopener" aria-label="${p.name} 상품 상세 보기"><img src="assets/${p.img}" alt="${p.name}" loading="lazy" width="400" height="500"></a><a class="product-name" data-product="${p.id}" href="${detail(p)}" target="_blank" rel="noopener">${p.name}<span class="product-en">${p.en}</span></a><p class="price-line">${discount?`<span class="discount">${discount}%</span>`:''}<strong>${won(p.price)}</strong>${p.old?`<del>${won(p.old)}</del>`:''}</p>${p.tag?`<p class="tag">${p.tag}</p>`:''}</article>`}
function render(id,items){document.getElementById(id).innerHTML=items.map(card).join('')}
render('popular-grid',catalog.slice(0,5));render('premium-grid',catalog.slice(5,9));render('spirit-grid',catalog.slice(9));

// Clone both ends. Crossing 5 -> clone(1) is animated exactly like 1 -> 2;
// transitionend resets to the identical real first frame without any animation.
const hero=document.querySelector('.hero'),track=document.querySelector('.hero-track'),dots=document.querySelector('.hero-dots');
const slides = [
  {theme:'ivory', label:'기업 선물 · 행사 · 웨딩', title:'행사 와인,|수량과 예산만 알려주세요', description:'행사의 목적과 예산에 맞춰 서울와인이 추천 리스트와 견적을 안내합니다.', action:'견적 요청하기', href:'#business', secondAction:'선물세트 보기', second:'#finder', photos:['wine-2','purpose-1','premium-1','purpose-3','spirit-1']},
  {theme:'burgundy', label:'와인 선물세트', title:'고마운 분께,|마음을 전하는 한 병', description:'받는 분의 취향과 예산에 맞는 와인 선물을 찾아보세요.', action:'선물세트 보기', href:'#finder', secondAction:'대량 주문 견적', second:'#business', photos:['purpose-2','purpose-1','cristal-rose-2004-hd']},
  {theme:'charcoal', label:'PREMIUM COLLECTION', title:'그랑 크뤼와|프레스티지 샴페인', description:'샤또 마고, 크리스탈, 돔 페리뇽까지. 특별한 날을 위한 서울와인 셀렉션.', action:'컬렉션 보기', href:'#premium', secondAction:'매장 상담 안내', second:'#contact', photos:['cristal-rose-2004-hd','premium-1','dom-perignon-v2']},
  {theme:'golden', label:'이달의 특가', title:'이번 달만 이 가격,|서울와인 이달의 특가', description:'스테디셀러부터 스파클링까지, 예산에 맞춰 골라보세요.', action:'특가 상품 보기', href:'#popular', tab:'sale', secondAction:'3만원 이하 와인', second:'#popular', secondTab:'under30', photos:['wine-1','wine-4','wine-5']},
  {theme:'forest', label:'SPIRITS', title:'싱글몰트부터|블렌디드까지', description:'글렌피딕, 맥캘란, 발렌타인. 서울와인의 스피릿 셀렉션을 만나보세요.', action:'스피릿 보기', href:'#spirits', secondAction:'매장 상담 안내', second:'#contact', photos:['spirit-1','spirit-3','spirit-4']}
];
const media=matchMedia('(prefers-reduced-motion: reduce)');let index=1,busy=false,timer=null,paused=media.matches,hovered=false,focused=false;
function slideMarkup(slide, i, clone = false) {
  const photos = slide.photos.map(name =>
    `<img src="assets/${name}.png" alt="" width="360" height="540">`
  ).join('');
  return `<div class="hero-slide ${slide.theme}" ${clone ? 'aria-hidden="true" inert' : ''} data-slide="${i}">
    <div class="hero-inner wrap">
      <div class="hero-copy">
        <p class="eyebrow">${slide.label}</p>
        <h2>${slide.title.replace('|','<br>')}</h2>
        <p class="hero-description">${slide.description}</p>
        <div class="hero-actions">
          <a class="btn" href="${slide.href}" ${slide.tab ? `data-hero-tab="${slide.tab}"` : ''}>${slide.action} →</a>
          <a class="btn outline" href="${slide.second}" ${slide.secondTab ? `data-hero-tab="${slide.secondTab}"` : ''}>${slide.secondAction}</a>
        </div>
      </div>
      <div class="hero-products" aria-hidden="true">${photos}</div>
    </div>
  </div>`;
}
track.innerHTML=slideMarkup(slides[4],4,true)+slides.map((s,i)=>slideMarkup(s,i)).join('')+slideMarkup(slides[0],0,true);
dots.innerHTML=`<svg class="gooey-visual" viewBox="0 0 170 40" aria-hidden="true" focusable="false"><defs><filter id="wine-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="3.4" result="blur"/><feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9" result="goo"/></filter></defs><g filter="url(#wine-goo)"><g class="gooey-dots">${slides.map((s,i)=>`<circle cx="${17+i*34}" cy="20" r="5.5"/>`).join('')}</g><g class="gooey-active"><circle class="gooey-stretch" cx="17" cy="20" r="8.5"/></g></g></svg>` + slides.map((s,i)=>`<button type="button" aria-label="${i+1}번 배너 보기: ${s.label}" aria-current="${i===0}" data-index="${i+1}"></button>`).join('');
function current(){return(index-1+5)%5}
function sync(){const n=current();hero.dataset.current=String(n+1);hero.querySelector('.hero-controls').dataset.theme=slides[n].theme;dots.style.setProperty('--active-dot', n);[...dots.querySelectorAll('button')].forEach((d,i)=>d.setAttribute('aria-current',String(i===n)));[...track.children].forEach((s,i)=>{if(i>0&&i<6){s.inert=i!==index;s.setAttribute('aria-hidden',String(i!==index))}})}
function start(){clearInterval(timer);if(!paused&&!hovered&&!focused&&!document.hidden)timer=setInterval(()=>move(1),5500)}
function finish(){if(index===6)index=1;if(index===0)index=5;track.style.transition='none';track.style.transform=`translate3d(${-index*100}%,0,0)`;busy=false;sync()}
function go(n,announce=false){if(busy||n===index)return;const drop=dots.querySelector('.gooey-stretch');if(!media.matches && drop?.animate)drop.animate([{transform:'scale(1,1)'},{transform:'scale(1.8,.76)',offset:.34},{transform:'scale(.82,1.12)',offset:.72},{transform:'scale(1.08,.96)',offset:.88},{transform:'scale(1,1)'}],{duration:800,easing:'cubic-bezier(.22,1.3,.36,1)'});busy=true;index=n;track.style.transition=media.matches?'none':'transform 800ms cubic-bezier(.22,.61,.36,1)';track.style.transform=`translate3d(${-index*100}%,0,0)`;sync();if(announce)document.getElementById('hero-status').textContent=`${current()+1}번째 배너`;if(media.matches)finish();start()}
function move(n){go(index+n)}
track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')finish()});
document.getElementById('hero-next').onclick=()=>go(index+1,true);document.getElementById('hero-prev').onclick=()=>go(index-1,true);
dots.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.index,true)});
hero.addEventListener('mouseenter',()=>{hovered=true;start()});hero.addEventListener('mouseleave',()=>{hovered=false;start()});hero.addEventListener('focusin',()=>{focused=true;start()});hero.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget)){focused=false;start()}});
hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(index+1,true)}if(e.key==='ArrowLeft'){e.preventDefault();go(index-1,true)}});
let touchStart=null;hero.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});hero.addEventListener('touchend',e=>{if(touchStart!==null){const dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>50)move(dx<0?1:-1);touchStart=null}},{passive:true});
document.addEventListener('visibilitychange',start);media.addEventListener('change',()=>{if(busy)finish();paused=media.matches;start()});sync();start();

const priceCheck=(p,v)=>v==='all'||v==='under30'&&p.price<=30000||v==='30to50'&&p.price>30000&&p.price<=50000||v==='50to100'&&p.price>50000&&p.price<=100000||v==='over100'&&p.price>100000;
function showResults(items,description){const panel=document.getElementById('finder-results');panel.hidden=false;document.getElementById('result-count').textContent=`${description} · ${items.length}개 상품`;const grid=document.getElementById('result-grid');grid.innerHTML=items.length?items.map(card).join(''):'<div class="empty"><p>선택한 조건에 맞는 시안 상품이 없습니다.</p><p>조건을 넓혀 검색하거나 매장에 문의해 주세요.</p><a class="btn outline" href="tel:025113009">매장 문의 02-511-3009</a></div>';panel.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'})}
document.getElementById('wine-finder').onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const filters = new FormData(form);
  const purpose = filters.get('purpose');
  const price = filters.get('price') || 'all';
  const type = filters.get('type') || 'all';
  const label = form.querySelector('input[name="purpose"]:checked')?.closest('.purpose').querySelector('strong').textContent;
  const results = catalog.filter(product =>
    (!purpose || product.purposes.includes(purpose)) &&
    priceCheck(product, price) &&
    (type === 'all' || product.type === type)
  );
  showResults(results, label || '와인 찾기');
};
track.addEventListener('click', event => {
  const link = event.target.closest('[data-hero-tab]');
  if (link) document.querySelector(`[data-tab="${link.dataset.heroTab}"]`).click();
});
document.querySelector('.logo').addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({top:0, behavior:media.matches?'instant':'smooth'});
  history.replaceState(null, '', '#home');
});
document.getElementById('reset-filter').onclick=()=>{document.getElementById('wine-finder').reset();document.getElementById('finder-results').hidden=true};
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const wines=catalog.filter(p=>p.type!=='spirit'&&!p.img.startsWith('premium'));let items=b.dataset.tab==='under30'?wines.filter(p=>p.price<=30000):b.dataset.tab==='sparkling'?catalog.filter(p=>p.type==='sparkling'):b.dataset.tab==='sale'?[...wines].sort((a,c)=>(1-c.price/c.old)-(1-a.price/a.old)):wines;render('popular-grid',items);document.getElementById('popular-count').textContent=`${b.textContent} ${items.length}개 상품`});
const dialog=document.getElementById('search-dialog');document.getElementById('search-open').onclick=()=>dialog.showModal();document.querySelector('.close-dialog').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});document.getElementById('search-form').onsubmit=e=>{e.preventDefault();const q=document.getElementById('query').value.trim();if(!q)return;dialog.close();showResults(catalog.filter(p=>(p.name+' '+p.en).toLowerCase().includes(q.toLowerCase())),`“${q}” 검색`)};
document.querySelector('.mobile-menu').onclick=e=>{const b=e.currentTarget,menu=document.getElementById('mobile-nav');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden))};document.querySelectorAll('#mobile-nav a').forEach(a=>a.onclick=()=>{document.getElementById('mobile-nav').hidden=true;document.querySelector('.mobile-menu').setAttribute('aria-expanded','false')});document.getElementById('back-top').onclick=()=>window.scrollTo({top:0,behavior:media.matches?'instant':'smooth'});

const category = code => SITE + '/goods/goods_list.php?cateCd=' + code;
const board = name => SITE + '/board/list.php?bdId=' + name;
const menuGroups = [
  ['와인', '#popular', [
    ['레드 와인', category('001002'), [
      ['프랑스','001002001'], ['이탈리아','001002002'], ['미국','001002003'],
      ['칠레','001002005'], ['스페인','001002004'], ['호주','001002006'],
      ['아르헨티나','001002008'], ['기타','001002007']
    ]],
    ['화이트 와인', category('001004'), [
      ['뉴질랜드','001004004'], ['프랑스','001004001'], ['미국','001004003'],
      ['칠레','001004007'], ['이탈리아','001004002'], ['스페인','001004005'], ['기타','001004006']
    ]],
    ['샴페인 / 스파클링', category('001005')], ['로제 와인', category('001006')],
    ['논알콜 / 무알콜', category('001008')], ['주정강화 와인', category('001007')],
    ['미니와인', category('001009')]
  ]],
  ['스피릿', '#spirits', [
    ['위스키', category('002')], ['꼬냑', category('009')], ['기타주류', category('004')],
    ['리큐르', category('004001')], ['중국 · 한국 주류', category('004004')],
    ['사케', category('004002')], ['미니어처', category('004003')]
  ]],
  ['선물 · 행사', '#finder', [
    ['와인 선물세트', category('005')], ['특가 세일 상품', category('006')],
    ['행사 이벤트', board('event')], ['올리브오일', category('007')]
  ]],
  ['프리미엄', '#premium', [
    ['프리미엄 컬렉션', '#premium'], ['샴페인', category('003')]
  ]],
  ['기업 · 대량구매', '#business', [
    ['대량구매 상담', category('008')], ['1:1 문의', board('qa')]
  ]],
  ['커뮤니티', '#contact', [
    ['오시는 길', SITE + '/main/html.php?htmid=service/company2.html'],
    ['회사소개', SITE + '/main/html.php?htmid=service/company.html'],
    ['공지사항', board('notice')], ['Q&A', board('goodsqa')],
    ['FAQ', SITE + '/service/faq.php'], ['행사 이벤트', board('event')], ['1:1 문의', board('qa')]
  ]]
];
function menuLinks(entries) {
  return entries.map(([label, url, countries]) => {
    const link = `<a href="${url}" ${url.startsWith('https') ? 'target="_blank" rel="noopener"' : ''}>${label}</a>`;
    if (!countries) return `<li>${link}</li>`;
    return `<li class="country-group">${link}<details><summary>국가별</summary><ul>${menuLinks(countries.map(([country, code]) => [country, category(code)]))}</ul></details></li>`;
  }).join('');
}
document.querySelector('.main-nav').innerHTML = menuGroups.map(([name, url, entries], index) => `
  <div class="nav-item">
    <a class="nav-trigger ${index === 4 ? 'accent' : ''}" href="${url}" aria-expanded="false" aria-controls="submenu-${index}">${name}</a>
    <ul id="submenu-${index}" class="submenu" inert>${menuLinks(entries)}</ul>
  </div>`).join('');
document.querySelector('#mobile-nav').innerHTML = menuGroups.map(([name, url, entries]) => `
  <details><summary>${name}</summary><ul><li><a href="${url}">${name} 전체 보기</a></li>${menuLinks(entries)}</ul></details>`).join('') +
  '<button class="mobile-cart" type="button">장바구니</button>';
document.querySelectorAll('#mobile-nav a').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#mobile-nav').hidden = true;
  document.querySelector('.mobile-menu').setAttribute('aria-expanded', 'false');
}));
const navItems = [...document.querySelectorAll('.nav-item')];
function setMenu(item, open) {
  item.querySelector('.nav-trigger').setAttribute('aria-expanded', String(open));
  const submenu = item.querySelector('.submenu');
  submenu.inert = !open;
  item.classList.toggle('menu-open', open);
}
function openMenu(item) {
  navItems.forEach(other => setMenu(other, item === other));
}
navItems.forEach(item => {
  const toggle = item.querySelector('.nav-trigger');
  item.addEventListener('mouseenter', () => openMenu(item));
  item.addEventListener('mouseleave', () => {
    if (!item.contains(document.activeElement)) setMenu(item, false);
  });
  item.addEventListener('focusout', event => {
    if (!item.contains(event.relatedTarget)) setMenu(item, false);
  });
  toggle.addEventListener('click', event => {
    if (matchMedia('(hover: none)').matches && toggle.getAttribute('aria-expanded') !== 'true') {
      event.preventDefault();
      openMenu(item);
    }
  });
  item.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenu(item, false);
      toggle.focus();
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu(item);
      item.querySelector('.submenu a').focus();
    }
  });
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-item')) navItems.forEach(item => setMenu(item, false));
});

const tastingNotes = {
  '1000000203': [[1,4,2,null], '시트러스 · 허브', '해산물, 샐러드'],
  '1000002138': [[1,3,3,null], '사과 · 흰 꽃', '닭고기, 크림 파스타'],
  '1000001920': [[1,4,2,null], '자몽 · 열대과일', '흰살생선, 샐러드'],
  '1000000705': [[1,3,5,4], '검은 과실 · 오크', '스테이크, 구운 버섯'],
  '1000002361': [[4,3,2,null], '복숭아 · 꽃 향', '과일, 디저트'],
  '1000002408': [[1,4,4,4], '카시스 · 꽃 향', '소고기, 양고기'],
  '1000002425': [[1,4,4,null], '붉은 과실 · 브리오슈', '연어, 숙성 치즈'],
  '1000002420': [[1,4,5,4], '검은 과실 · 스파이스', '구운 고기, 숙성 치즈'],
  '1000000932': [[1,4,4,null], '시트러스 · 구운 빵', '해산물, 닭고기'],
  '1000000027': [null, '말린 과일 · 오크', '견과류, 숙성 치즈'],
  '1000001782': [null, '꿀 · 말린 과일', '견과류, 다크 초콜릿'],
  '1000001597': [null, '말린 과일 · 스파이스', '다크 초콜릿, 견과류'],
  '1000001940': [null, '꿀 · 과일 · 오크', '견과류, 치즈']
};
const types = {red:'레드 와인', white:'화이트 와인', sparkling:'샴페인 · 스파클링', spirit:'위스키'};
const detailDialog = document.querySelector('#product-detail');
const cartDialog = document.querySelector('#cart-dialog');
const cartKey = 'seoul-wine-preview-cart';
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
  for (const product of catalog) {
    if (Number.isInteger(saved?.[product.id]) && saved[product.id] > 0) {
      cart[product.id] = Math.min(99, saved[product.id]);
    }
  }
} catch {}
function updateCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const element = document.querySelector('#cart-count');
  element.textContent = '(' + count + ')';
  element.hidden = !count;
}
function tastingPanel(product, scores) {
  if (product.type === 'spirit') return `
    <h3>위스키 테이스팅</h3>
    <p>향과 함께 즐기기 좋은 음식을 확인해 보세요.</p>
    <p>상품의 향과 풍미를 살펴보세요.</p>`;
  return '<h3>테이스팅 프로필</h3>' + ['당도','산도','바디','탄닌'].map((label, i) => {
    const score = scores[i];
    return `<div class="taste-row"><span>${label}</span>${score === null ?
      '<span class="taste-na">미표기</span>' :
      `<span class="taste-bars" role="img" aria-label="${score}/5">${Array.from({length:5}, (_, n) => `<i class="${n < score ? 'filled' : ''}"></i>`).join('')}</span>`}</div>`;
  }).join('');
}
// 상품 정보는 서울와인 및 각 상품의 유통 사양을 참고했습니다.
const verifiedProductFacts = {
 '1000000203': {volume:'750ml',alcohol:'13%',grape:'소비뇽 블랑',origin:'뉴질랜드 · 말보로'},
 '1000002138': {volume:'750ml',alcohol:'12.5%',grape:'샤르도네',origin:'프랑스 · 부르고뉴'},
 '1000001920': {volume:'750ml',alcohol:'13%',grape:'소비뇽 블랑',origin:'뉴질랜드 · 말보로'},
 '1000000705': {volume:'750ml',alcohol:'15.2%',grape:'카베르네 소비뇽 중심',origin:'미국 · 나파 밸리'},
 '1000002361': {volume:'750ml',alcohol:'6.5%',grape:'모스카토 비앙코',origin:'이탈리아 · 피에몬테'},
 '1000002408': {volume:'750ml',alcohol:'13.5%',grape:'카베르네 소비뇽 · 메를로 · 카베르네 프랑 · 프티 베르도',origin:'프랑스 · 보르도 마고'},
 '1000002425': {volume:'750ml',alcohol:'12%',grape:'피노 누아 · 샤르도네',origin:'프랑스 · 샹파뉴'},
 '1000002420': {volume:'750ml',alcohol:'14.5%',grape:'메를로 · 카베르네 소비뇽 · 카베르네 프랑',origin:'프랑스 · 보르도 페삭 레오냥'},
 '1000000932': {volume:'750ml',alcohol:'12.5%',grape:'피노 누아 · 샤르도네',origin:'프랑스 · 샹파뉴'},
 '1000000027': {volume:'700ml',alcohol:'40%',grape:'몰트 위스키',origin:'스코틀랜드 · 스페이사이드'},
 '1000001782': {volume:'700ml',alcohol:'40%',grape:'몰트 위스키',origin:'스코틀랜드 · 스페이사이드'},
 '1000001597': {volume:'700ml',alcohol:'40%',grape:'몰트 위스키',origin:'스코틀랜드 · 스페이사이드'},
 '1000001940': {volume:'700ml',alcohol:'40%',grape:'블렌디드 위스키',origin:'스코틀랜드'}
};
const productOrigins = {
 '1000000203':'뉴질랜드', '1000002138':'프랑스', '1000001920':'뉴질랜드',
 '1000000705':'미국', '1000002361':'이탈리아',
 '1000002408':'프랑스', '1000002425':'프랑스', '1000002420':'프랑스', '1000000932':'프랑스',
 '1000000027':'스코틀랜드', '1000001782':'스코틀랜드', '1000001597':'스코틀랜드', '1000001940':'스코틀랜드'
};
function openProduct(product) {
  const [scores, flavor, pair] = tastingNotes[product.id];
  const facts = verifiedProductFacts[product.id] || {};
  const recommendations = catalog.filter(item => item.id !== product.id)
    .sort((a,b) => Number(b.type === product.type) - Number(a.type === product.type))
    .slice(0,4);
  const fact = (label, value) => `<div><dt>${label}</dt><dd>${value || '공식 상품정보 확인'}</dd></div>`;
  document.querySelector('#detail-content').innerHTML = `
    <div class="detail-overline">SEOUL WINE <span>·</span> PRODUCT SELECTION</div>
    <div class="detail-layout">
      <div class="detail-image"><span class="detail-image-label">${types[product.type]}</span><img src="assets/${product.img}" alt="${product.name}"></div>
      <div class="detail-info">
        <p class="eyebrow">${types[product.type]}</p>
        <h2 id="detail-title">${product.name}</h2>
        <p class="detail-en">${product.en}</p>
        <div class="detail-price-block">${product.old ? `<del>${won(product.old)}</del><span class="detail-discount">${Math.round((1-product.price/product.old)*100)}%</span>` : ''}<p class="detail-price">${won(product.price)}</p></div>
        <p class="detail-lead">${flavor}의 풍미를 만나보세요.<br>${pair}와 함께 즐기기 좋습니다.</p>
        <dl class="detail-facts">
          ${fact('지역',facts.origin)}${fact(product.type === 'spirit' ? '종류' : '품종',facts.grape)}${fact('용량',facts.volume)}${fact('알코올 도수',facts.alcohol)}
          <div class="benefit-row"><dt>구매혜택</dt><dd><span class="mileage-icon" aria-hidden="true">M</span> 적립 마일리지 ${product.id === '1000001920' ? '<strong>+230원</strong> <span class="benefit-hint">(상품: 230원)</span>' : '<a class="benefit-link" href="' + detail(product) + '" target="_blank" rel="noopener">혜택 확인</a>'}</dd></div>
        </dl>
        <p class="fact-note">알코올 도수는 빈티지에 따라 편차가 있을 수 있습니다.</p>
        <div class="detail-actions">
          <button class="btn outline" type="button" id="add-to-cart">장바구니 담기</button>
          <a class="btn" href="${detail(product)}" target="_blank" rel="noopener">구매하기 ↗</a>
        </div>
        <p id="cart-notice" role="status"></p>
      </div>
    </div>
    <section class="detail-taste"><div class="taste-intro"><p class="eyebrow">TASTING NOTES</p><h3>${product.type === 'spirit' ? '위스키의 풍미를 살펴보세요' : '이 와인의 스타일을 살펴보세요'}</h3><p>${product.type === 'spirit' ? '위스키를 고를 때 참고할 수 있는 테이스팅 가이드입니다.' : '와인을 고를 때 참고할 수 있는 테이스팅 가이드입니다.'}</p><div class="taste-profile-card">${tastingPanel(product, scores)}<p class="taste-note">향과 지표는 주관적인 시안용 참고 정보로, 개인에 따라 차이가 있을 수 있습니다.</p></div></div><div class="food-feature"><div class="food-feature-copy"><p class="food-label">FOOD PAIRING</p><h3>함께하면 좋은 음식</h3><p class="food-description">${flavor}의 풍미를 ${pair}와 함께 즐겨보세요.</p></div><div class="food-photo food-photo-${catalog.findIndex(item=>item.id === product.id)}" role="img" aria-label="${pair} 예시 사진"></div></div></section>
    <section class="detail-recommend"><p class="eyebrow">YOU MAY ALSO LIKE</p><h3>함께 구매하면 좋은 상품</h3><p>비슷한 취향의 서울와인 상품을 함께 살펴보세요.</p><div class="recommend-grid">${recommendations.map(p=>`<a href="${detail(p)}" data-product="${p.id}" class="recommend-card"><div><img src="assets/${p.img}" alt=""></div><span>${types[p.type]} · ${productOrigins[p.id] || "원산지 공식 정보 확인"}</span><strong>${p.name}</strong><small>${tastingNotes[p.id]?.[1] || "상품정보 확인"}</small><b>${won(p.price)}</b></a>`).join('')}</div></section>`;
  document.querySelector('#add-to-cart').onclick = () => {
    const quantity = cart[product.id] || 0;
    cart[product.id] = Math.min(99, quantity + 1);
    updateCart();
    document.querySelector('#cart-notice').textContent = quantity === 99 ? '최대 수량에 도달했습니다.' : '장바구니에 담았어요.';
  };
  if (!detailDialog.open) detailDialog.showModal();
  else { detailDialog.scrollTop = 0; detailDialog.querySelector('[data-dismiss]').focus(); }
}
function renderCart() {
  const items = catalog.filter(product => cart[product.id]);
  document.querySelector('#cart-items').innerHTML = items.length ? items.map(product => `
    <article class="cart-row">
      <img src="assets/${product.img}" alt="">
      <div><strong>${product.name}</strong><p>${won(product.price)} × ${cart[product.id]}개</p></div>
      <a href="${detail(product)}" target="_blank" rel="noopener">구매하기 ↗</a>
      <button type="button" data-remove="${product.id}" aria-label="${product.name} 삭제">삭제</button>
    </article>`).join('') + `<p class="cart-total">상품 합계 <strong>${won(items.reduce((total, p) => total + p.price * cart[p.id], 0))}</strong></p>` :
    '<p class="cart-empty">아직 담은 상품이 없어요.</p>';
}
function openCart() {
  renderCart();
  cartDialog.showModal();
}
document.querySelector('#cart-open').addEventListener('click', openCart);
document.querySelector('.mobile-cart').addEventListener('click', openCart);
cartDialog.addEventListener('click', event => {
  const remove = event.target.closest('[data-remove]');
  if (!remove) return;
  delete cart[remove.dataset.remove];
  updateCart();
  renderCart();
  (cartDialog.querySelector('[data-remove]') || cartDialog.querySelector('[data-dismiss]')).focus();
});
document.addEventListener('click', event => {
  const link = event.target.closest('[data-product]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const product = catalog.find(item => item.id === link.dataset.product);
  if (!product) return;
  event.preventDefault();
  openProduct(product);
});
[detailDialog, cartDialog].forEach(dialog => {
  dialog.querySelector('[data-dismiss]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    }
  });
});
updateCart();


// Floating customer service information
const customerToggle=document.getElementById('customer-toggle'),customerPanel=document.getElementById('customer-panel');
function setCustomerPanel(open){customerPanel.hidden=!open;customerToggle.setAttribute('aria-expanded',String(open));}
customerToggle.addEventListener('click',()=>setCustomerPanel(customerPanel.hidden));
document.getElementById('customer-close').addEventListener('click',()=>{setCustomerPanel(false);customerToggle.focus()});
document.addEventListener('click',event=>{if(!event.target.closest('.phone-float'))setCustomerPanel(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!customerPanel.hidden){setCustomerPanel(false);customerToggle.focus()}});
