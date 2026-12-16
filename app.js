const managedContent = window.wineStorefrontContent || {};
const managedModel = window.WineAdminModel;
const defaultHomeIds = {
  popular:catalog.slice(0,5).map(p=>p.id), premium:catalog.slice(5,9).map(p=>p.id), spirits:catalog.slice(9,13).map(p=>p.id)
};
for (const [id, edit] of Object.entries(managedContent.products || {})) {
  const index = catalog.findIndex(item=>item.id===id);
  const base = catalog[index];
  if (!managedModel.validId(id) || (!base && !edit?.name)) continue;
  const record = managedModel.mergeProduct(base,edit,id);
  if (record.status === 'hidden') {
    if (index >= 0) catalog.splice(index,1);
  } else if (base) catalog[index] = record;
  else catalog.push(record);
}
function homeItems(key) {
  const ids = managedContent.home?.[key]?.productIds;
  return (Array.isArray(ids) && ids.length ? ids : defaultHomeIds[key])
    .map(id=>catalog.find(p=>p.id===id)).filter(Boolean);
}
function applyManagedLayout() {
  for (const key of ['finder','popular','premium','spirits','business']) {
    const config = managedContent.home?.[key];
    if (!config) continue;
    const section = document.getElementById(key);
    const title = section.querySelector('h1,h2');
    const subtitle = section.querySelector('.sub');
    if (config.title && title) title.textContent=config.title;
    if (config.subtitle && subtitle) subtitle.textContent=config.subtitle;
    if (config.hidden) (key==='premium' ? section.parentElement : section).style.display='none';
  }
  const store = managedContent.settings?.store;
  if (!store) return;
  const announce = document.querySelector('.announcement');
  if (store.headline && announce?.firstChild) announce.firstChild.textContent=store.headline+' ';
  if (store.phone && /^\+?[\d -]{7,20}$/.test(store.phone)) {
    document.querySelectorAll('a[href="tel:025113009"]').forEach(link=>{
      link.href='tel:'+store.phone.replace(/[ -]/g,'');
      if (link.textContent.includes('02-511-3009')) link.textContent=link.textContent.replace('02-511-3009',store.phone);
    });
  }
  const socials = {instagram:'인스타그램',kakao:'카카오톡',youtube:'유튜브'};
  for (const [key,label] of Object.entries(socials)) {
    const href=managedModel.safeUrl(store[key]);
    if (!href) continue;
    document.querySelectorAll('a[aria-label]').forEach(a=>{
      if (a.getAttribute('aria-label').includes(label)) a.href=href;
    });
  }
}
applyManagedLayout();

function wineGuide(product){
 const text=product.name+' '+product.en+' '+(product.facts?.grape||'');
 const rules=[
 [/피노\s*(?:누아르?|누아)|피노누아|pinot\s*noir/i,[1,4,3,2],[18,7,20,16],'pinot-noir'],
 [/소비뇽\s*블랑|쇼비뇽\s*블랑|sauvignon\s*blanc/i,[1,5,2,null],[23,21,1,0],'sauvignon-blanc'],
 [/카베르네\s*소비뇽|까베르네\s*(?:쇼비뇽|소비뇽)|cabernet\s*sauvignon/i,[1,4,5,4],[6,19,12,10],'cabernet-sauvignon']
 ];
 const extraRules = [
  [/네비올로|nebbiolo/i, [1,4,4,5], [7,12,19,24], 'nebbiolo', 'red'],
  [/알리아니코|aglianico/i, [1,4,4,5], [19,12,7,10], 'aglianico', 'red'],
  [/산지오베제|sangiovese/i, [1,5,3,4], [24,7,6,10], 'sangiovese', 'red'],
  [/메를로|\bmerlot\b/i, [1,3,4,3], [18,29,7,16], 'merlot', 'red'],
  [/시라|shiraz|syrah/i, [1,3,5,4], [12,25,19,10], 'syrah', 'red'],
  [/말벡|malbec/i, [1,3,5,4], [6,29,25,7], 'malbec', 'red'],
  [/브라케토|brachetto/i, [4,3,2,1], [8,9,31,17], 'brachetto', 'sparkling']
 ];
 const rule = [...rules, ...extraRules].find((r, i) => r[0].test(text) &&
   product.type === (r[4] || (i === 1 ? 'white' : 'red')));
 return rule?{scores:rule[1],foods:rule[2],source:'https://winefolly.com/grapes/'+rule[3]+'/'}:null;
}
function pageButtons(page,total,attribute){
 const numbers=Array.from({length:total},(_,i)=>i+1).filter(n=>n===1||n===total||Math.abs(n-page)<=2);
 let previous=0;
 return numbers.map(n=>{const gap=previous&&n-previous>1?'<span class="page-ellipsis" aria-hidden="true">…</span>':'';previous=n;return gap+'<button type="button" '+attribute+'="'+n+'" aria-current="'+(n===page?'page':'false')+'">'+n+'</button>'}).join('');
}

function animateCart(source) {
 const desktopCart = document.querySelector('#cart-open');
 const receiver = desktopCart?.getBoundingClientRect().width ? desktopCart : document.querySelector('.mobile-cart-shortcut');
 const target = (receiver?.querySelector('svg') || receiver)?.getBoundingClientRect();
 const origin = source.getBoundingClientRect();
 if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const flyer = document.createElement('div');
 flyer.className='cart-flyer';
 flyer.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 2h4v5l2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10l2-3z"/><path d="M10 4h4M8 13h8"/></svg>';
 // A manual popover keeps the bottle visible above the modal dialog.
 const host=document.body;
 flyer.setAttribute('popover','manual');
 host.append(flyer);
 flyer.showPopover?.();
 const hostRect={left:0,top:0};
 flyer.style.left=(origin.left+origin.width/2-hostRect.left-18)+'px';
 flyer.style.top=(origin.top+origin.height/2-hostRect.top-18)+'px';
 const dx=target.left+target.width/2-(origin.left+origin.width/2),dy=target.top+target.height/2-(origin.top+origin.height/2);
 const flight=flyer.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.45}px,${dy*.7-50}px) scale(.95)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.2)`,opacity:0}],{duration:850,easing:'cubic-bezier(.3,.1,.4,1)'});
 flight.finished.finally(()=>{flyer.remove();receiver?.animate([{transform:'scale(1)'},{transform:'scale(1.17)'},{transform:'scale(1)'}],{duration:380})});
}
/* Product photography is sourced from Seoul Wine and cropped to transparent backgrounds. */
const SITE='https://seoulwines.com';
const goods=(id)=>`${SITE}/goods/goods_view.php?goodsNo=${id}`;
const won=n=>n>0?n.toLocaleString('ko-KR')+'원':'가격 문의';
function priceMarkup({price, old}) {
  const hasDiscount = price > 0 && old > price;
  const discount = hasDiscount ? Math.round((1 - price / old) * 100) : 0;
  return (hasDiscount ? `<span class="discount">${discount || '&lt;1'}%</span><del>${won(old)}</del>` : '') +
    `<strong>${won(price)}</strong>`;
}
function detail(p){return managedModel?.safeUrl(p.buyUrl) || defaultProductLink(p)}
function defaultProductLink(p){return p.searchTerm?`${SITE}/goods/goods_search.php?keyword=${encodeURIComponent(p.searchTerm)}`:p.id && !p.id.startsWith('wine-')?goods(p.sourceId||p.id):`${SITE}/goods/goods_search.php?keyword=${encodeURIComponent(p.name)}`}
function card(p, {showTag = true} = {}){return `<article class="product">${heartButton(p)}<a class="product-photo" data-product="${p.id}" href="${escapeText(detail(p))}" target="_blank" rel="noopener" aria-label="${escapeText(p.name)} 상품 상세 보기"><img src="${/^(https?:)?\/\//.test(p.img) ? p.img : 'assets/' + p.img}" alt="${escapeText(p.name)}" loading="lazy" width="400" height="500"></a><a class="product-name" data-product="${p.id}" href="${escapeText(detail(p))}" target="_blank" rel="noopener">${escapeText(p.name)}<span class="product-en">${escapeText(p.en || '')}</span></a><p class="price-line">${priceMarkup(p)}</p>${p.status === "soldout" ? '<span class="tag">품절</span>' : ""}${showTag&&p.tag?`<p class="tag">${escapeText(p.tag)}</p>`:''}</article>`}
function render(id,items){document.getElementById(id).innerHTML=items.map(card).join('')}
render('popular-grid',homeItems('popular'));render('premium-grid',homeItems('premium'));render('spirit-grid',homeItems('spirits'));

// Clone both ends. Crossing 5 -> clone(1) is animated exactly like 1 -> 2;
// transitionend resets to the identical real first frame without any animation.
const media = matchMedia('(prefers-reduced-motion: reduce)');
const heroFrame = document.getElementById('home-hero');
if (!location.search || new URLSearchParams(location.search).has('product')) {
  heroFrame.addEventListener('load', () => {
    const banner = heroFrame.contentDocument?.querySelector('.hero');
    if (!banner) return;
    const fitBanner = () => {
      const height = Math.ceil(banner.getBoundingClientRect().height);
      if (height > 0 && heroFrame.height !== String(height)) heroFrame.height = String(height);
    };
    fitBanner();
    new ResizeObserver(fitBanner).observe(banner);
  }, {once:true});
  heroFrame.src = 'hero/index.html?v=admin-1';
  if (['gift','b2b','premium','whisky','event'].every(key=>managedContent.banners?.[key]?.hidden)) heroFrame.style.display = 'none';
}

const priceCheck=(p,v)=>v==='all'||v==='under30'&&p.price>0&&p.price<=30000||v==='30to50'&&p.price>30000&&p.price<=50000||v==='50to100'&&p.price>50000&&p.price<=100000||v==='over100'&&p.price>100000;
function showResults(items,description){
 const panel=document.getElementById('finder-results'),grid=document.getElementById('result-grid'),pager=document.getElementById('result-pages');
 panel.hidden=false;
 document.getElementById('result-count').textContent=description+' · '+items.length+'개 상품';
 let page=1;
 const total=Math.ceil(items.length/25);
 function drawResults(){
  grid.innerHTML=items.length?items.slice((page-1)*25,page*25).map(card).join(''):'<div class="empty"><p>선택한 조건에 맞는 상품이 없습니다.</p><p>조건을 넓혀 검색하거나 매장에 문의해 주세요.</p><a class="btn outline" href="tel:025113009">매장 문의 02-511-3009</a></div>';
  pager.innerHTML=total>1?pageButtons(page,total,'data-result-page'):'';
 }
 pager.onclick=event=>{const button=event.target.closest('[data-result-page]');if(!button)return;page=+button.dataset.resultPage;drawResults();panel.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'})};
 drawResults();
 panel.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'});
}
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

document.querySelector('.logo').addEventListener('click', event => {
  event.preventDefault();
  if(location.search){location.href='index.html';return}
  window.scrollTo({top:0, behavior:media.matches?'instant':'smooth'});
  history.replaceState(null, '', '#home');
});
document.getElementById('reset-filter').onclick=()=>{document.getElementById('wine-finder').reset();document.getElementById('finder-results').hidden=true};
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const wines=catalog.filter(p=>['red','white','sparkling','rose','fortified','nonalcohol'].includes(p.type));let items=b.dataset.tab==='under30'?wines.filter(p=>p.price>0&&p.price<=30000):b.dataset.tab==='sparkling'?catalog.filter(p=>p.type==='sparkling'):b.dataset.tab==='sale'?[...wines].sort((a,c)=>(1-c.price/c.old)-(1-a.price/a.old)):Array.isArray(managedContent.home?.popular?.productIds) && managedContent.home.popular.productIds.length ? homeItems('popular') : wines;render('popular-grid',items.slice(0,5));document.getElementById('popular-count').textContent=`${b.textContent} ${items.length}개 상품`});
const dialog=document.getElementById('search-dialog');document.getElementById('search-open').onclick=()=>dialog.showModal();document.querySelector('.close-dialog').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});document.getElementById('search-form').onsubmit=e=>{e.preventDefault();const q=document.getElementById('query').value.trim();if(!q)return;dialog.close();location.href='index.html?search='+encodeURIComponent(q)};
document.querySelector('.mobile-menu').onclick=e=>{const b=e.currentTarget,menu=document.getElementById('mobile-nav');menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden))};document.querySelectorAll('#mobile-nav a').forEach(a=>a.onclick=()=>{document.getElementById('mobile-nav').hidden=true;document.querySelector('.mobile-menu').setAttribute('aria-expanded','false')});document.getElementById('back-top').onclick=()=>window.scrollTo({top:0,behavior:media.matches?'instant':'smooth'});

const category = code => 'index.html?category=' + code;
const board = name => 'index.html?page=' + name;
const menuGroups = [
  ['와인', 'index.html?category=001', [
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
  ['프리미엄', 'index.html?category=premium', [
    ['프리미엄 컬렉션', 'index.html?category=premium']
  ]],
  ['스피릿', 'index.html?category=002', [
    ['위스키', category('002')], ['꼬냑', category('009')], ['기타주류', category('004')],
    ['리큐르', category('004001')], ['중국 · 한국 주류', category('004004')],
    ['사케', category('004002')], ['미니어처', category('004003')]
  ]],
  ['선물 · 행사', 'index.html?category=005', [
    ['와인 선물세트', category('005')], ['특가 세일 상품', category('006')],
    ['행사 이벤트', board('event')], ['올리브오일', category('007')]
  ]],
  ['기업 · 대량구매', 'index.html?page=business', [
    ['대량구매 상담', category('008')], ['1:1 문의', board('qa')]
  ]],
  ['커뮤니티', 'index.html?page=notice', [
    ['오시는 길', board('store')],
    ['회사소개', board('company')],
    ['공지사항', board('notice')], ['Q&A', board('goodsqa')],
    ['FAQ', board('faq')], ['행사 이벤트', board('event')], ['1:1 문의', board('qa')]
  ]]
];
const menuKeys = ['001','premium','002','005','business','notice'];
const menuEdits = managedContent.navigation || {};
const updatedMenu = menuGroups.map(([label,href,children],index)=>{
  const edit = menuEdits[menuKeys[index]] || {};
  return {group:[edit.title || label,managedModel?.safeUrl(edit.link)||href,children,menuKeys[index]],order:Number.isFinite(edit.order)?edit.order:index,hidden:edit.hidden};
}).filter(item=>!item.hidden).sort((a,b)=>a.order-b.order);
menuGroups.splice(0,menuGroups.length,...updatedMenu.map(item=>item.group));

function menuLinks(entries) {
  return entries.map(([label, url, countries]) => {
    const link = `<a href="${escapeText(url)}" ${url.startsWith('https') ? 'target="_blank" rel="noopener"' : ''}>${label}</a>`;
    if (!countries) return `<li>${link}</li>`;
    return `<li class="country-group">${link}<details><summary>국가별</summary><ul>${menuLinks([...countries].sort((a,b)=>a[0].localeCompare(b[0],'ko')).map(([country, code]) => [country, category(code)]))}</ul></details></li>`;
  }).join('');
}
document.querySelector('.main-nav').innerHTML = menuGroups.map(([name, url, entries, key], index) => `
  <div class="nav-item">
    <a class="nav-trigger ${key === 'business' ? 'accent' : ''}" href="${escapeText(url)}" aria-expanded="false" aria-controls="submenu-${index}">${escapeText(name)}</a>
    <ul id="submenu-${index}" class="submenu" inert>${menuLinks(entries)}</ul>
  </div>`).join('');
document.querySelector('#mobile-nav').innerHTML = menuGroups.map(([name, url, entries]) => `
  <details><summary>${escapeText(name)}</summary><ul><li><a href="${escapeText(url)}">${escapeText(name)} 전체 보기</a></li>${menuLinks(entries)}</ul></details>`).join('') +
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
tastingNotes['1000003929']=[null,'바닐라 · 오크 · 달콤한 과실','견과류, 다크 초콜릿'];
const types = {red:'레드 와인', white:'화이트 와인', sparkling:'샴페인 · 스파클링', spirit:'위스키', cognac:'꼬냑', sake:'사케', liqueur:'리큐르', rose:'로제 와인', fortified:'주정강화 와인', nonalcohol:'논알콜 · 무알콜', olive:'올리브오일', other:'주류'};
const detailDialog = document.querySelector('#product-detail');
const detailContent = document.querySelector('#detail-content');
const cartDialog = document.querySelector('#cart-dialog');
const cartKey = 'seoul-wine-preview-cart';
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(cartKey) || '{}');
  for (const product of catalog) {
    const quantity=(Number.isInteger(saved?.[product.id])?saved[product.id]:0)+(product.sourceId&&product.sourceId!==product.id&&Number.isInteger(saved?.[product.sourceId])?saved[product.sourceId]:0);
    if (quantity > 0) {
      cart[product.id] = Math.min(99, quantity);
    }
  }
} catch {}
function updateCart() {
  try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
}
function tastingPanel(scores) {
  const values = ['당도', '산도', '바디', '탄닌'];
  return '<h3>와인 프로필</h3><dl class="taste-values">' + values.map((label, i) => {
    const score = scores?.[i];
    const dots = Number.isFinite(score)
      ? `<span class="taste-dots" role="img" aria-label="5점 중 ${score}점">${Array.from({length:5}, (_, n) =>
          `<i class="${n < score ? 'filled' : ''}"></i>`).join('')}</span>`
      : '<span class="taste-unavailable">N/A</span>';
    return `<div><dt>${label}</dt><dd>${dots}</dd></div>`;
  }).join('') + '</dl>';
}

function storySection(title, story) {
  const paragraphs = story.split('\n').map(paragraph => `<p>${escapeText(paragraph)}</p>`).join('');
  return `<section class="wine-story"><h3>${title}</h3>${paragraphs}</section>`;
}

function wineStory(product, facts, note) {
  if (facts.story) {
    return storySection('WINE STORY', facts.story);
  }
  const statements = [];
  if (facts.origin && facts.grape) {
    statements.push(`산지는 ${facts.origin}이며, 상품 정보에 표시된 품종은 ${facts.grape}입니다.`);
  } else if (facts.origin) {
    statements.push(`${facts.origin}에서 생산한 ${types[product.type]}입니다.`);
  } else if (facts.grape) {
    statements.push(`${facts.grape} 품종으로 빚은 ${types[product.type]}입니다.`);
  }
  if (note) statements.push(`${note[1]} 풍미가 특징이며, 추천 음식은 ${note[2]}입니다.`);
  return storySection('WINE STORY', statements.join(' ') || '이 와인의 생산자와 양조 정보를 확인 중입니다.');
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
const pairingChoices = {
 '1000000203': [0,23,1,21], '1000002138': [4,5,22,20], '1000001920': [2,21,3,1],
 '1000000705': [6,19,7,25], '1000002361': [8,9,26,17], '1000002408': [12,6,18,10],
 '1000002425': [20,22,11,16], '1000002420': [19,6,7,10], '1000000932': [15,22,28,11],
 '1000000027': [10,24,13,31], '1000001782': [27,26,13,16], '1000001597': [31,14,24,13],
 '1000001940': [24,27,10,26], '1000003929': [26,31,13,27], '1000001574': [31,27,26,10]
};
const pairingFoods = [
 '구운 새우','그린 샐러드','흰살생선 구이','초밥','구운 닭고기','크림 파스타','스테이크','구운 버섯',
 '제철 과일','과일 타르트','숙성 치즈','훈제 연어','양고기 구이','견과류','다크 초콜릿','굴',
 '구운 카망베르','프로슈토와 멜론','오리 가슴살 구이','갈비찜','연어 스테이크','홍합찜','버터 랍스터','세비체',
 '이베리코 하몽','훈제 삼겹살','크렘 브륄레','버터 쇼트브레드','가라아게','불고기','구운 파인애플','초콜릿 트러플'
];
const pairingStyles = {
 red: [[/템프라니|tempranillo|리오하|rioja/i,[24,12,7,10]], [/그르나슈|가르나차|grenache|garnacha/i,[29,18,25,16]]],
 white: [[/샤르도네|샤도네이?|chardonnay/i,[22,20,5,4]], [/리슬링|슈냉|게뷔르츠|riesling|chenin|gewurz/i,[28,17,0,30]], [/피노 그리|pinot gri|알바리뇨|albariño|베르데호|verdejo/i,[21,23,0,2]]],
 sparkling: [[/모스카토|moscato|\basti\b|아스티|demi.sec|드미 섹/i,[8,26,9,17]], [/로제|rosé|rose/i,[20,17,11,0]]],
 spirit: [[/피트|아일라|라가불린|라프로익|아드벡|보모어|port charlotte|octomore|peat|islay|lagavulin|laphroaig|ardbeg|bowmore/i,[11,25,24,10]], [/셰리|쉐리|sherry|맥캘란|macallan|글렌드로낙|glendronach/i,[31,24,14,13]], [/버번|bourbon|라이 위스키|\brye\b/i,[25,29,30,27]]],
 sake: [[/긴죠|긴조|다이긴|ginjo/i,[3,2,21,23]], [/준마이|junmai/i,[28,7,19,2]]],
 liqueur: [[/진토닉|드라이 진|\bgin\b/i,[23,15,20,17]], [/럼|\brum\b/i,[30,25,26,31]], [/데킬라|테킬라|tequila|mezcal/i,[23,0,30,25]]]
};
function pairingGrid(product, guide) {
 const defaults={red:[6,18,7,24],white:[2,0,20,1],sparkling:[15,22,28,17],rose:[17,20,23,16],fortified:[10,13,31,26],spirit:[13,27,24,10],cognac:[31,26,16,24],sake:[3,28,21,7],liqueur:[26,9,27,14],nonalcohol:[8,17,28,30],olive:[16,21,1,7]};
 const label = [product.name, product.en, product.facts?.grape].join(' ');
 const style = pairingStyles[product.type]?.find(([pattern]) => pattern.test(label));
 const indexes = pairingChoices[product.id] || style?.[1] || guide?.foods || defaults[product.type] || [10,13,8,9];
 return '<div class="food-grid">' + indexes.map(i => {
   const tile = i < 16 ? `food-tile-${i}` : 'food-tile-new';
   const position = i < 16 ? '' : ` style="background-position:${(i%4)*100/3}% ${Math.floor((i-16)/4)*100/3}%"`;
   return `<figure class="food-tile"><div class="food-tile-photo ${tile}"${position} role="img" aria-label="${pairingFoods[i]} 예시 이미지"></div></figure>`;
 }).join('') + '</div>';
}
function recommendationCard(product) {
  if (product.en) return card(product, {showTag:false});
  const bilingual = product.name.match(/^([^]*[가-힣][\s,]*)\s+([A-Z][^가-힣]+)$/);
  if (!bilingual) return card(product, {showTag:false});
  return card({...product, name:bilingual[1].trim(), en:bilingual[2].trim()}, {showTag:false});
}
function openProduct(product) {
  try {
    const key = 'seoul-wine-recent-products';
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    const ids = Array.isArray(saved) ? saved.map(resolveProductId).filter(id => id !== product.id && catalog.some(item => item.id === id)) : [];
    localStorage.setItem(key, JSON.stringify([product.id, ...ids]));
  } catch { /* Browsing remains available if storage is disabled. */ }
  const note = tastingNotes[product.id];
  const facts = {
    ...readCatalogFacts(product),
    ...verifiedProductFacts[product.id],
    ...catalogResearch[product.sourceId || product.id],
    ...Object.fromEntries(Object.entries(product.facts || {}).filter(([, value]) =>
      typeof value === 'string' && value.trim() && !/^(?:n\/a|미표기|-)$/i.test(value.trim())))
  };
  const guide = wineGuide({...product, facts});
  const [defaultScores, defaultFlavor, defaultPair] = note || [guide?.scores, '', ''];
  const scores = product.scores?.some(Number.isFinite) ? product.scores : defaultScores;
  const flavor = product.flavor || defaultFlavor, pair = product.pair || defaultPair;
  const isWine = ['red','white','sparkling','rose','fortified','nonalcohol'].includes(product.type);
  const recommendations = catalog.filter(item => item.id !== product.id)
    .sort((a,b) => Number(b.type === product.type) - Number(a.type === product.type))
    .slice(0,4);
  const fact = (label, value) => `<div><dt>${label}</dt><dd>${escapeText(value || '상품 라벨 확인')}</dd></div>`;
  detailContent.innerHTML = `
    <div class="detail-overline">SEOUL WINE <span>·</span> PRODUCT SELECTION</div>
    <div class="detail-layout">
      <div class="detail-image">${heartButton(product, "detail-heart")}<img src="${/^(https?:)?\/\//.test(product.img) ? product.img : 'assets/' + product.img}" alt="${escapeText(product.name)}"></div>
      <div class="detail-info">
        <p class="eyebrow">${types[product.type]}</p>
        <h2 id="detail-title">${escapeText(product.name)}</h2>
        <p class="detail-en">${escapeText(product.en)}</p>
        <p class="price-line detail-price-block">${priceMarkup(product)}</p>
        <p class="detail-lead">${product.lead ? escapeText(product.lead) : flavor || pair ? [flavor && escapeText(flavor),pair && escapeText(pair)+"와 함께 즐기기 좋습니다."].filter(Boolean).join("<br>") : "상품의 스타일을 살펴보고, 함께 즐길 음식을 골라보세요."}</p>
        <dl class="detail-facts">
          ${facts.producer ? fact('생산자',facts.producer) : ''}${facts.vintage ? fact('빈티지',facts.vintage) : ''}${fact('지역',facts.origin)}${fact(isWine ? '품종' : '종류',facts.grape)}${fact('용량',facts.volume)}${product.type==='olive'?'':fact('알코올 도수',facts.alcohol)}
          <div class="benefit-row"><dt>구매혜택</dt><dd><span class="mileage-icon" aria-hidden="true">M</span> 적립 마일리지 ${product.id === '1000001920' ? '<strong>+230원</strong> <span class="benefit-hint">(상품: 230원)</span>' : '<a class="benefit-link" href="' + detail(product) + '" target="_blank" rel="noopener">혜택 확인</a>'}</dd></div>
        </dl>
        <p class="fact-note">알코올 도수는 빈티지에 따라 편차가 있을 수 있습니다.</p>
        <div class="detail-actions">
          <button class="btn outline" type="button" id="add-to-cart" ${product.status==='soldout'?'disabled':''}>${product.status==='soldout'?'품절':'장바구니 담기'}</button>
          ${product.status==='soldout'?'':`<a class="btn" href="${escapeText(detail(product))}" target="_blank" rel="noopener">${product.searchTerm?'공식 상품 찾기':'구매하기'} ↗</a>`}
        </div>
        <p id="cart-notice" class="sr-only" role="status"></p>
      </div>
    </div>
    ${product.gallery?.length ? `<div class="managed-gallery">${product.gallery.map(url=>managedModel.imageUrl(url)).filter(Boolean).map(url=>`<img src="${escapeText(url)}" alt="${escapeText(product.name)} 추가 사진" loading="lazy">`).join('')}</div>` : ''}
    <section class="detail-taste"><div class="taste-intro">
      ${isWine ? `${wineStory(product, facts, note)}<div class="taste-profile-card">${tastingPanel(scores)}
        <p class="taste-note">향과 지표는 참고 정보로, 개인에 따라 차이가 있을 수 있습니다.</p>
        ${guide && !note ? '<p class="profile-source">품종의 일반적인 스타일을 참고한 지표입니다.</p>' : ''}
      </div>` : storySection('PRODUCT STORY', facts.story || (note ? `${flavor} 풍미가 특징입니다. ${pair}와 함께 즐기기 좋습니다.` : '이 상품의 생산자와 제조 정보를 확인 중입니다.'))}
    </div><div class="food-feature"><div class="food-feature-copy"><p class="food-label">FOOD PAIRING</p><h3>함께하면 좋은 음식</h3></div>${pairingGrid({...product, facts}, guide)}</div></section>
    <section class="detail-recommend"><h3>함께 구매하면 좋은 상품</h3>
      <div class="product-grid detail-recommend-grid">${recommendations.map(recommendationCard).join('')}</div>
    </section>`;
  document.querySelector('#add-to-cart').onclick = () => {
    const quantity = cart[product.id] || 0;
    cart[product.id] = Math.min(99, quantity + 1);
    updateCart();
    document.querySelector('#cart-notice').textContent='장바구니에 '+cart[product.id]+'개 담았습니다.';
    if(quantity < 99) animateCart(document.querySelector('#add-to-cart'));
  };
  if (!detailDialog.open) detailDialog.showModal();
  else detailDialog.querySelector('[data-dismiss]').focus({preventScroll:true});
  detailContent.scrollTop = 0;
}
function renderCart() {
  const items = catalog.filter(product => cart[product.id]);
  document.querySelector('#cart-items').innerHTML = items.length ? items.map(product => `
    <article class="cart-row">
      <img src="${/^(https?:)?\/\//.test(product.img) ? product.img : 'assets/' + product.img}" alt="">
      <div><strong>${escapeText(product.name)}</strong><p class="price-line cart-price">${priceMarkup(product)}<span>× ${cart[product.id]}개</span></p></div>
      <a href="${escapeText(detail(product))}" target="_blank" rel="noopener">구매하기 ↗</a>
      <button type="button" data-remove="${product.id}" aria-label="${escapeText(product.name)} 삭제">삭제</button>
    </article>`).join('') + `<p class="cart-total">상품 합계 <strong>${won(items.reduce((total, p) => total + p.price * cart[p.id], 0))}</strong></p>${items.some(p=>!p.price)?'<p class="sub">가격 문의 상품의 금액은 합계에 포함되지 않습니다.</p>':''}` :
    '<p class="cart-empty">아직 담은 상품이 없어요.</p>';
}
function openCart() {
  renderCart();
  cartDialog.showModal();
}
document.querySelector('#cart-open').addEventListener('click', openCart);
document.querySelector('.mobile-cart').addEventListener('click', openCart);
document.querySelector('.mobile-cart-shortcut').addEventListener('click', openCart);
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

const requestedProduct = resolveProductId(new URLSearchParams(location.search).get('product'));
if (requestedProduct) {
  const product = catalog.find(item => item.id === requestedProduct);
  if (product) openProduct(product);
  history.replaceState(null, '', location.pathname + location.hash);
}


const categoryNames = {"001":"와인","001002":"레드 와인","001002001":"프랑스 레드 와인","001002002":"이탈리아 레드 와인","001002003":"미국 레드 와인","001002004":"스페인 레드 와인","001002005":"칠레 레드 와인","001002006":"호주 레드 와인","001002007":"기타 국가 레드 와인","001002008":"아르헨티나 레드 와인","001004":"화이트 와인","001004001":"프랑스 화이트 와인","001004002":"이탈리아 화이트 와인","001004003":"미국 화이트 와인","001004004":"뉴질랜드 화이트 와인","001004005":"스페인 화이트 와인","001004006":"기타 국가 화이트 와인","001004007":"칠레 화이트 와인","001005":"샴페인 · 스파클링","001006":"로제 와인","001007":"주정강화 와인","001008":"논알콜 · 무알콜","001009":"미니 와인","002":"위스키","003":"샴페인","004":"기타 주류","004001":"리큐르","004002":"사케","004003":"미니어처","004004":"중국 · 한국 주류","005":"와인 선물세트","006":"특가 세일 상품","007":"올리브오일","008":"기업 · 대량구매 상담","009":"꼬냑","premium":"프리미엄 컬렉션"};
for (const [key, edit] of Object.entries(managedContent.categories || {})) {
  if (Object.hasOwn(categoryNames,key) && typeof edit.title === 'string' && edit.title.trim()) categoryNames[key] = edit.title.trim();
}

const baseCategories = {
'1000000203':['001004004'],'1000002138':['001004001'],'1000001920':['001004004'],
'1000000705':['001002003'],'1000002361':['001005'],'1000002408':['001002001'],
'1000002425':['003','001005'],'1000002420':['001002001'],'1000000932':['003','001005'],
'1000000027':['002'],'1000001782':['002'],'1000001597':['002'],'1000001940':['002']
};
const viewParams = new URLSearchParams(location.search);
const viewCategory = viewParams.get('category');
const viewPage = viewParams.get('page');
const viewSearch = viewParams.get('search');
const screen = document.getElementById('site-screen');
function escapeText(value) {return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function activateScreen() {
 document.getElementById('homepage').hidden = true;
 screen.hidden=false;
 document.querySelector('.logo').href='index.html';
}
function pageHeader(kicker,title,description='') {
 return `<div class="screen-heading"><a href="index.html" class="screen-breadcrumb">홈</a><p class="eyebrow">${kicker}</p><h1>${escapeText(title)}</h1>${description?'<p class="sub">'+escapeText(description)+'</p>':''}</div>`;
}
function categoryItems(code) {
 return catalog.filter(p=>{
 const codes=p.categories || baseCategories[p.id] || [];
 if(code==='all')return true;
 if(code==='premium')return p.purposes?.includes('premium');
 if(code==='006')return p.price>0&&p.old>p.price || codes.includes('006');
 if(code==='005')return codes.includes('005');
 return codes.some(c=>c.startsWith(code));
 });
}
function catalogScreen(code) {
 activateScreen();
 const title=code==='all'?(viewSearch?'“'+viewSearch+'” 검색 결과':'전체 상품'):(categoryNames[code] || '상품 전체');
 document.title=title+' | 서울와인';
 const roots=code==='premium'?['premium']:code==='003'?['003']:code==='005'||code==='006'?['005','006']:code==='007'?['007']:code.startsWith('004')||['002','009'].includes(code)?['002','009','004','004001','004002','004003','004004']:['001','001002','001004','001005','001006','001007','001008','001009'];
 document.body.classList.toggle('premium-collection-page',code==='premium');
 const activeRoot = roots.includes(code) ? code : code.slice(0, 6);
 const countryLinks=Object.entries(categoryNames).filter(([key])=>key.length===9 && key.startsWith(code.slice(0,6))).sort((a,b)=>a[1].localeCompare(b[1],'ko'));
 screen.innerHTML=pageHeader('SEOUL WINE COLLECTION',title,'취향에 맞는 한 병을 찾아보세요.')+
 `<nav class="collection-tabs" aria-label="주류 분류">${roots.map(key=>`<a class="${key===activeRoot?'active':''}" ${key===activeRoot?'aria-current="'+(key===code?'page':'true')+'"':''} href="index.html?category=${key}">${escapeText(categoryNames[key])}</a>`).join('')}</nav>`+
 (code.startsWith('001002')||code.startsWith('001004')?`<nav class="country-tabs" aria-label="국가 분류">${countryLinks.map(([key,name])=>`<a href="index.html?category=${key}" class="${code===key?'active':''}">${name.replace(' 레드 와인','').replace(' 화이트 와인','')}</a>`).join('')}</nav>`:'')+
 '<div class="collection-toolbar"><p id="collection-count" role="status"></p><div><input id="collection-search" type="search" aria-label="상품 검색" placeholder="상품명으로 검색"><div class="sort-control"><select id="collection-sort" aria-label="상품 정렬" hidden tabindex="-1"><option value="default">기본순</option><option value="low">낮은 가격순</option><option value="high">높은 가격순</option><option value="name">이름순</option></select><button id="sort-trigger" class="sort-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="sort-options"><span>기본순</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div id="sort-options" class="sort-options" role="listbox" aria-label="상품 정렬" hidden><button type="button" role="option" aria-selected="true" data-sort="default">기본순</button><button type="button" role="option" aria-selected="false" data-sort="low">낮은 가격순</button><button type="button" role="option" aria-selected="false" data-sort="high">높은 가격순</button><button type="button" role="option" aria-selected="false" data-sort="name">이름순</button></div></div></div></div><div id="collection-grid" class="product-grid five"></div><nav id="collection-pages" class="collection-pages" aria-label="상품 페이지"></nav>';
 let page=1;
 const search=document.getElementById('collection-search'),sort=document.getElementById('collection-sort');
 search.value=viewSearch || '';

 const sortTrigger=document.getElementById('sort-trigger'),sortOptions=document.getElementById('sort-options');
 const sortButtons=[...sortOptions.querySelectorAll('[data-sort]')];
 function closeSort(){sortOptions.hidden=true;sortTrigger.setAttribute('aria-expanded','false')}
 sortTrigger.onclick=()=>{const open=sortOptions.hidden;sortOptions.hidden=!open;sortTrigger.setAttribute('aria-expanded',String(open));if(open)sortButtons.find(b=>b.dataset.sort===sort.value)?.focus()};
 sortButtons.forEach((button,i)=>{
  button.onclick=()=>{sort.value=button.dataset.sort;sortTrigger.querySelector('span').textContent=button.textContent;sortButtons.forEach(b=>b.setAttribute('aria-selected',String(b===button)));closeSort();sortTrigger.focus();sort.dispatchEvent(new Event('change',{bubbles:true}))};
  button.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sortButtons[(i+(e.key==='ArrowDown'?1:-1)+sortButtons.length)%sortButtons.length].focus()}if(e.key==='Escape'){closeSort();sortTrigger.focus()}};
 });
 document.addEventListener('click',e=>{if(!e.target.closest('.sort-control'))closeSort()});
 sortTrigger.onkeydown=e=>{if(e.key==='Escape')closeSort();if(e.key==='ArrowDown'){e.preventDefault();sortOptions.hidden=false;sortTrigger.setAttribute('aria-expanded','true');sortButtons[0]?.focus()}};

 function draw(){
 let items=categoryItems(code).filter(p=>(p.name+' '+p.en).toLowerCase().includes(search.value.trim().toLowerCase()));
 if(sort.value==='low')items.sort((a,b)=>(a.price||Infinity)-(b.price||Infinity));
 if(sort.value==='high')items.sort((a,b)=>b.price-a.price);
 if(sort.value==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
 const total=Math.ceil(items.length/25);page=Math.min(page,total||1);
 document.getElementById('collection-count').textContent=items.length.toLocaleString()+'개 상품';
 document.getElementById('collection-grid').innerHTML=items.length?items.slice((page-1)*25,page*25).map(card).join(''):'<div class="empty"><p>현재 불러온 상품이 없습니다.</p><p>원본 상품 수집 상태를 확인 중입니다.</p><a class="btn outline" href="'+SITE+'/goods/goods_list.php?cateCd='+encodeURIComponent(code)+'" target="_blank" rel="noopener">서울와인 상품 보기</a></div>';
 document.getElementById('collection-pages').innerHTML=pageButtons(page,total,'data-page');
 }
 search.addEventListener('input',()=>{page=1;draw()});sort.addEventListener('change',()=>{page=1;draw()});
 document.getElementById('collection-pages').onclick=e=>{const b=e.target.closest('[data-page]');if(b){page=+b.dataset.page;draw();screen.scrollIntoView({behavior:'smooth'})}};
 draw();
}
const pageNames={company:'서울와인 소개',store:'매장 안내',notice:'공지사항',goodsqa:'상품 Q&A',qa:'1:1 문의',faq:'자주 묻는 질문',event:'행사 · 이벤트',business:'기업 · 대량구매',agreement:'이용약관',private:'개인정보처리방침',guide:'이용안내'};
function infoScreen(key) {
 activateScreen();document.title=(pageNames[key]||'서울와인 안내')+' | 서울와인';
 let body='';
 if(key==='company')body='<div class="info-feature"><h2>일상의 한 잔부터 특별한 자리까지</h2><p>와인과 위스키, 선물용 주류를 서울와인에서 만나보세요. 취향과 용도, 예산에 맞는 상품은 매장 상담을 통해 안내받을 수 있습니다.</p><a class="btn" href="index.html?category=001">와인 둘러보기</a></div>';
 if(key==='store')body='<div class="info-columns"><section class="info-card"><h2>압구정 매장</h2><p>서울특별시 강남구 압구정로 132 (신사동)</p><a href="https://map.naver.com/p/search/'+encodeURIComponent('서울와인 압구정로 132')+'" target="_blank" rel="noopener" class="btn outline">지도에서 보기</a></section><section class="info-card"><h2>고객센터 02-511-3009</h2><p>평일 10:00–21:00<br>토요일 11:00–20:00<br>일요일 12:00–20:00</p><a class="btn" href="tel:025113009">매장 전화</a></section></div>';
 if(key==='business')body='<div class="info-feature"><h2>행사에 맞는 와인을 함께 고릅니다</h2><p>행사의 목적, 필요한 수량과 예산, 희망 일정을 알려주세요.</p><ol class="consult-steps"><li><strong>용도 · 수량 · 예산</strong><span>기업 선물, 웨딩, 행사에 필요한 조건을 정리해 주세요.</span></li><li><strong>상품 구성 · 견적</strong><span>매장 담당자와 추천 상품 및 포장을 협의합니다.</span></li><li><strong>일정 · 수령 안내</strong><span>상담을 통해 주문과 수령 방법을 확인합니다.</span></li></ol><a class="btn" href="tel:025113009">견적 전화 상담</a><a class="btn outline" href="http://pf.kakao.com/_fWxkzG" target="_blank" rel="noopener">카카오톡 상담</a></div>';
 if(key==='qa'||key==='goodsqa')body='<section class="info-card"><h2>궁금한 상품을 알려주세요</h2><p>상품명과 문의 내용을 함께 보내주시면 매장에서 안내합니다.</p><a class="btn" href="http://pf.kakao.com/_fWxkzG" target="_blank" rel="noopener">카카오톡으로 문의</a><a class="btn outline" href="mailto:iikaja@naver.com">이메일 문의</a></section>';
 if(key==='faq'||key==='guide')body='<div class="faq-list">'+[['상품은 어떻게 구매하나요?','상품 상세의 구매하기를 누르면 서울와인의 공식 상품 페이지로 연결됩니다.'],['매장 운영시간이 궁금해요.','평일 10시~21시, 토요일 11시~20시, 일요일 12시~20시입니다.'],['기업 행사와 선물도 상담할 수 있나요?','02-511-3009 또는 카카오톡으로 용도, 수량, 예산을 알려주세요.'],['찜과 장바구니는 어디에 저장되나요?','찜과 장바구니는 현재 브라우저에 저장되며 실제 주문은 공식 상품 페이지에서 진행됩니다.']].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</div>';
 if(key==='event')body='<div class="info-columns"><a class="info-card" href="index.html?category=006"><p class="eyebrow">SPECIAL PRICE</p><h2>특가 상품 모아보기</h2><p>현재 등록된 할인 상품을 확인해 보세요.</p></a><a class="info-card" href="index.html?category=005"><p class="eyebrow">GIFT SELECTION</p><h2>마음을 전하는 와인 선물</h2><p>선물용 상품을 둘러보세요.</p></a></div>';
 if(key==='notice')body='<section class="info-card"><h2>서울와인 소식</h2><p>실제 공지사항은 공식 사이트에서 확인할 수 있습니다.</p><a class="btn outline" href="'+SITE+'/board/list.php?bdId=notice" target="_blank" rel="noopener">공식 공지사항</a></section>';
 if(key==='private'||key==='agreement')body='<section class="info-card"><h2>'+pageNames[key]+'</h2><p>서울와인의 최신 '+pageNames[key]+'을 공식 사이트에서 확인하세요.</p><a class="btn outline" href="'+SITE+'/service/'+key+'.php" target="_blank" rel="noopener">공식 문서 확인</a></section>';
 const communityKeys=['company','store','notice','event','faq','goodsqa','qa'];
 const infoNav=communityKeys.includes(key)?'<nav class="collection-tabs info-tabs" aria-label="서울와인 안내">'+communityKeys.map(id=>'<a href="index.html?page='+id+'" '+(id===key?'class="active" aria-current="page"':'')+'>'+pageNames[id]+'</a>').join('')+'</nav>':'';
 const edit = managedContent.pages?.[key];
 const store = managedContent.settings?.store;
 if (key==='store' && (store?.address || store?.hours || store?.phone)) {
   const address=store.address || '서울특별시 강남구 압구정로 132 (신사동)';
   const hours=store.hours || '평일 10:00–21:00 · 토요일 11:00–20:00 · 일요일 12:00–20:00';
   const phone=/^\+?[\d -]{7,20}$/.test(store.phone || '') ? store.phone : '02-511-3009';
   body=`<section class="info-card"><h2>압구정 매장</h2><p>${escapeText(address)}</p><p>${escapeText(hours)}</p><a class="btn" href="tel:${phone.replace(/[ -]/g,'')}">${escapeText(phone)}</a></section>`;
 }
 if (edit?.description) {
   const href=managedModel.safeUrl(edit.link);
   body=`<section class="info-card"><p class="managed-copy">${escapeText(edit.description)}</p>${href && edit.cta ? `<a class="btn" href="${escapeText(href)}">${escapeText(edit.cta)}</a>` : ''}</section>`;
 }
 screen.innerHTML=pageHeader('SEOUL WINE',edit?.title||pageNames[key]||'이용안내')+infoNav+body;
}

function savedScreen(kind) {
 activateScreen();
 const isWishlist=kind==='wishlist';
 document.title=(isWishlist?'찜한 상품':'최근 본 상품')+' | 서울와인';
 function drawSaved(){
  let ids=[];
  if(isWishlist) ids=wishlist;
  else {try{const raw=JSON.parse(localStorage.getItem('seoul-wine-recent-products')||'[]');if(Array.isArray(raw))ids=raw.map(resolveProductId)}catch{}}
  const items=[...new Set(ids)].map(id=>catalog.find(p=>p.id===id)).filter(Boolean);
  screen.innerHTML=pageHeader(isWishlist?'MY WISHLIST':'RECENTLY VIEWED',isWishlist?'찜한 상품':'최근 본 상품')+
   '<nav class="collection-tabs" aria-label="내 상품 목록"><a class="'+(isWishlist?'active':'')+'" href="index.html?page=wishlist">찜한 상품</a><a class="'+(!isWishlist?'active':'')+'" href="index.html?page=recent">최근 본 상품</a></nav>'+
   '<p class="saved-count">'+items.length+'개 상품</p>'+
   (items.length?'<div id="collection-grid" class="product-grid five">'+items.map(card).join('')+'</div>':'<div class="saved-empty"><h2>'+(isWishlist?'마음에 드는 한 병을 모아보세요':'아직 살펴본 상품이 없어요')+'</h2><p>'+(isWishlist?'상품의 하트를 누르면 이곳에 저장됩니다.':'상품을 열면 이곳에서 다시 확인할 수 있습니다.')+'</p><a class="btn outline" href="index.html?category=001">와인 둘러보기</a></div>');
 }
 drawSaved();
 document.addEventListener('wishlistchange',()=>{if(isWishlist)drawSaved()});
 if(!isWishlist)detailDialog.addEventListener('close',drawSaved);
}

if(viewPage==='wishlist'||viewPage==='recent')savedScreen(viewPage);else if(viewSearch)catalogScreen('all');else if(viewCategory==='008')infoScreen('business');else if(viewCategory)catalogScreen(viewCategory);else if(viewPage)infoScreen(viewPage);
document.querySelectorAll('a[href^="#"]').forEach(a=>{if(viewCategory||viewPage||viewSearch){a.href='index.html'+a.getAttribute('href')}});
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey)return;
 const url=new URL(a.href);
 if(url.origin!==new URL(SITE).origin && url.hostname!=='www.seoulwines.com')return;
 const path=url.pathname;
 let next=null;
 if(path.includes('company2.html')||url.searchParams.get('htmid')?.includes('company2'))next='store';
 else if(url.searchParams.get('htmid')?.includes('company'))next='company';
 else if(path.endsWith('/faq.php'))next='faq';
 else if(path.endsWith('/guide.php'))next='guide';
 else if(path.endsWith('/agreement.php'))next='agreement';
 else if(path.endsWith('/private.php'))next='private';
 if(next && !a.closest('#site-screen')){e.preventDefault();location.href='index.html?page='+next}
});

