import {backend} from './backend.js';

const {types,statuses,data,esc,imageUrl,safeUrl,mergeProduct} = window.WineAdminModel;
const app = document.querySelector('#app');
const {menuIds,menuDefaults,countries,productCountry,productCategories,homeGroup} = window.WineAdminModel;
let previewUrls = [];
const base = new Map(catalog.map(product => [product.id,product]));
const nav = {dashboard:'대시보드',products:'상품 관리',banners:'홈 배너',home:'홈 섹션',pages:'안내 페이지',navigation:'상단 메뉴',categories:'카테고리',settings:'운영 정보',history:'게시 이력'};
const bannerKeys = {gift:'연말 선물',b2b:'와인 소개',premium:'프리미엄',whisky:'스피릿',event:'기업 행사'};
const homeKeys = {finder:'어떤 와인을 찾고 계세요?',popular:'베스트 셀러 와인',premium:'프리미엄 컬렉션',spirits:'스피릿 컬렉션',business:'기업 행사 납품, 3단계로 끝납니다'};
const homeSubtitles = {premium:'그랑 크뤼 · 프레스티지 샴페인 · 올드 빈티지',spirits:'싱글몰트 · 블렌디드 · 꼬냑'};
const homeLimits = {popular:5,premium:4,spirits:4};
const homeStarts = {popular:0,premium:5,spirits:9};
const navigationKeys = {'001':'와인',premium:'프리미엄','002':'스피릿','005':'선물 · 행사',business:'기업 · 대량구매',notice:'커뮤니티'};
const categoryKeys = {"001":"와인","001002":"레드 와인","001002001":"프랑스 레드 와인","001002002":"이탈리아 레드 와인","001002003":"미국 레드 와인","001002004":"스페인 레드 와인","001002005":"칠레 레드 와인","001002006":"호주 레드 와인","001002007":"기타 국가 레드 와인","001002008":"아르헨티나 레드 와인","001004":"화이트 와인","001004001":"프랑스 화이트 와인","001004002":"이탈리아 화이트 와인","001004003":"미국 화이트 와인","001004004":"뉴질랜드 화이트 와인","001004005":"스페인 화이트 와인","001004006":"기타 국가 화이트 와인","001004007":"칠레 화이트 와인","001005":"샴페인 · 스파클링","001006":"로제 와인","001007":"주정강화 와인","001008":"논알콜 · 무알콜","001009":"미니 와인","002":"위스키","003":"샴페인","004":"기타 주류","004001":"리큐르","004002":"사케","004003":"미니어처","004004":"중국 · 한국 주류","005":"와인 선물세트","006":"특가 세일 상품","007":"올리브오일","008":"기업 · 대량구매 상담","009":"꼬냑","premium":"프리미엄 컬렉션"};
const categoryGroups = {
  wine:['와인',Object.keys(categoryKeys).filter(key=>key.startsWith('001'))],
  spirits:['스피릿 · 기타 주류',['002','003','004','004001','004002','004003','004004','009']],
  special:['컬렉션 · 기획',['premium','005','006','007','008']]
};
const pageKeys = {company:'회사 소개',store:'매장 안내',business:'기업 대량구매',notice:'공지사항',event:'행사 · 이벤트',faq:'FAQ'};
const labels = {country:'생산국',name:'한글 상품명',en:'영문 상품명',sku:'상품 코드',type:'주류 종류',status:'판매 상태',price:'판매가 (원)',old:'정상가 (원)',img:'대표 이미지 URL',buyUrl:'구매 링크',producer:'생산자',origin:'생산 지역',vintage:'빈티지',grape:'품종 · 원료',volume:'용량',alcohol:'도수',story:'상품 스토리',lead:'한 줄 소개',sweet:'당도 (0~5)',acid:'산도 (0~5)',body:'바디 (0~5)',tannin:'탄닌 (0~5)',flavor:'테이스팅 노트',pair:'어울리는 음식',categories:'추가 분류 코드',purposes:'추천 태그',gallery:'추가 이미지 URL (줄마다 하나)',title:'제목',subtitle:'소개 문구',description:'설명',cta:'버튼 문구',link:'버튼 링크',image:'이미지 URL',order:'노출 순서',productIds:'추천 상품번호 (쉼표 구분)',headline:'상단 안내 문구',phone:'매장 전화',address:'매장 주소',hours:'영업시간',instagram:'인스타그램 URL',kakao:'카카오톡 URL',youtube:'유튜브 URL'};
const state = {session:null, record:null, page:'dashboard', id:null, query:'', type:'', status:'', offset:0, busy:false};
let messageTimer;

function tell(message) {
  const el = document.querySelector('#message');
  el.textContent = message;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => { el.textContent = ''; },5200);
}
const action = (name,label,kind = '',id = '') => `<button type="button" class="btn ${kind}" data-action="${name}" data-id="${esc(id)}">${label}</button>`;
const options = (values, active) => Object.entries(values).map(([value,label]) => `<option value="${esc(value)}"${String(active ?? '') === value?' selected':''}>${esc(label)}</option>`).join('');
function field(name,value,kind='text',extra='') {
  const long = kind === 'textarea';
  const input = long ? `<textarea name="${name}" ${extra}>${esc(value)}</textarea>` :
    `<input name="${name}" type="${kind}" value="${esc(value)}" ${extra}>`;
  return `<label class="field${long?' full':''}">${labels[name] || name}${input}</label>`;
}
const select = (name,value,list) => `<label class="field">${labels[name] || name}<select name="${name}">${options(list,value)}</select></label>`;
const check = (name,label,checked) => `<label class="full"><input type="checkbox" name="${name}" ${checked?'checked':''}> ${label}</label>`;
const submit = () => '<button class="btn primary" type="submit">임시저장</button>';
const photo = src => imageUrl(src,backend.demo) || (/^[\w./-]+\.(?:png|webp|jpe?g)$/i.test(src || '') ? '../assets/' + src : '');
const thumb = src => src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '';
const homeLabels = {popular:'베스트 셀러 와인',premium:'프리미엄 컬렉션',spirits:'스피릿 컬렉션'};
const placement = {daily:'데일리 와인',gift:'선물세트',wedding:'웨딩 · 답례',party:'파티 · 행사',premium:'프리미엄 컬렉션'};
const extraCategories = {'001009':'미니 와인','003':'샴페인','004003':'미니어처','004004':'중국 · 한국 주류','005':'와인 선물세트','006':'특가 상품'};
const chips = (name,labels,active) => `<div class="choice-grid full">${Object.entries(labels).map(([id,label])=>`<label><input type="checkbox" name="${name}" value="${id}" ${active.includes(id)?'checked':''}> ${label}</label>`).join('')}</div>`;
const inlinePreview = () => '<section class="inline-preview full" data-inline-preview hidden aria-label="변경사항 미리보기"></section>';
const draft = () => data(state.record.draft.content);
const publishedText = () => {
  const date = state.record.published?.updated_at || state.record.published?.created_at;
  return date ? new Date(date).toLocaleString('ko-KR') : '아직 게시된 변경사항 없음';
};

function products(content = draft()) {
  const keys = new Set([...base.keys(),...Object.keys(content.products)]);
  return [...keys].map(id=>mergeProduct(base.get(id),content.products[id],id,backend.demo)).filter(Boolean);
}

function dashboard() {
  const all = products();
  const cards = [['전체 상품',all.length],['품절 상품',all.filter(p=>p.status==='soldout').length],['관리자 수정 상품',Object.keys(draft().products).length]];
  return `<div class="stats">${cards.map(([label,value])=>`<div class="stat">${label}<strong>${value.toLocaleString('ko-KR')}</strong></div>`).join('')}</div>
    <section class="panel"><h2>공개 상태</h2><p>최근 게시 · ${publishedText()}</p><p class="muted">변경사항은 임시저장으로 모아 두고, 책임자가 미리보기 후 게시할 수 있습니다.</p><div class="toolbar">${action('go-products','상품 관리','primary')}${action('go-banners','배너 편집')}</div></section>`;
}

function productRows() {
  const query = state.query.toLocaleLowerCase('ko');
  const list = products().filter(p =>
    (!state.type || p.type === state.type) && (!state.status || (p.status || 'active') === state.status) &&
    [p.id,p.name,p.en,p.sku].filter(Boolean).some(value=>String(value).toLocaleLowerCase('ko').includes(query)));
  const pageSize = 24;
  const page = list.slice(state.offset,state.offset + pageSize);
  return `<p class="muted">${list.length.toLocaleString('ko-KR')}개 상품</p><div class="table"><table><thead><tr><th>사진</th><th>상품</th><th>분류</th><th>판매가</th><th>상태</th><th>편집</th></tr></thead><tbody>
    ${page.map(p=>`<tr><td>${thumb(photo(p.img))}</td><td class="product-name"><strong>${esc(p.name)}</strong><br><span class="muted">${esc(p.id)}</span></td><td>${types[p.type] || '기타'}</td><td>${p.price ? Number(p.price).toLocaleString('ko-KR')+'원' : '가격 문의'}</td><td>${statuses[p.status] || statuses.active}</td><td>${action('edit','수정','',p.id)}</td></tr>`).join('') || '<tr><td colspan="6">조건에 맞는 상품이 없습니다.</td></tr>'}</tbody></table></div>
    ${list.length > pageSize ? `<div class="pager">${state.offset ? action('prev','이전') : ''}${Math.floor(state.offset/pageSize)+1} / ${Math.ceil(list.length/pageSize)}${state.offset+pageSize<list.length?action('next','다음'):''}</div>`:''}`;
}
function productList() {
  return `<section class="panel"><div class="top"><h2>전체 상품</h2>${action('new','상품 추가','primary')}</div><div class="toolbar product-filters">
    <label class="field">상품 검색<input id="search" type="search" placeholder="상품명·상품번호 검색" aria-label="상품 검색" value="${esc(state.query)}"></label>
    <label class="field">주류 분류<select id="type-filter">${options({'':'전체',...types},state.type)}</select></label>
    <label class="field">판매 상태<select id="status-filter">${options({'':'전체',...statuses},state.status)}</select></label>
    </div><div id="product-rows">${productRows()}</div></section>`;
}
function productForm() {
  const edit = draft().products[state.id];
  const original = state.copy || base.get(state.id);
  const p = mergeProduct(original,edit,state.id,backend.demo) || original || {type:'red',status:'active'};
  const facts = {...(original ? readCatalogFacts(original) : {}),...catalogResearch[original?.sourceId || original?.id],...p.facts};
  const score = p.scores || [];
  const country = productCountry({...p,facts});
  const img = p.img || '';
  return `<section class="panel"><div class="top"><h2>${state.copy?'상품 복제':original||edit?'상품 수정':'새 상품'} <small class="muted">${state.id !== 'new' ? esc(state.id) : ''}</small></h2>${action('back','목록으로')}</div>
  <form data-form="product" class="form-grid">
    <h3 class="full form-heading">상품 기본 정보</h3>
    ${field('name',p.name,'text','required maxlength="160"')}${field('en',p.en)}${field('sku',p.sku)}
    ${select('type',p.type,types)}${select('status',p.status || 'active',statuses)}
    ${select('country',country,Object.fromEntries([['','생산국 선택'],...[...new Set([...countries,country].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')).map(name=>[name,name])]))}
    ${field('price',p.price,'number','min="0" step="1"')}${field('old',p.old,'number','min="0" step="1"')}
    ${field('buyUrl',p.buyUrl || p.sourceUrl)}
    <h3 class="full form-heading">상품 이미지</h3>
    ${field('img',imageUrl(img,backend.demo))}<label class="field">대표 사진 업로드<input type="file" name="upload" accept="image/png,image/jpeg,image/webp"></label>
    <div class="full" id="photo-preview">${photo(img)?`<img class="thumb" src="${esc(photo(img))}" alt="대표 사진 미리보기">`:''}</div>
    ${field('gallery',(p.gallery||[]).join('\n'),'textarea')}<label class="field full">추가 사진 업로드<input type="file" name="galleryUpload" accept="image/png,image/jpeg,image/webp" multiple></label>
    <h3 class="full form-heading">상세 페이지 정보</h3>
    ${['producer','origin','vintage','grape','volume','alcohol'].map(name=>field(name,facts[name])).join('')}
    ${field('lead',p.lead)}${field('story',facts.story,'textarea')}
    ${['sweet','acid','body','tannin'].map((name,i)=>field(name,score[i],'number','min="0" max="5" step="1"')).join('')}
    ${field('flavor',p.flavor)}${field('pair',p.pair)}
    <h3 class="full form-heading">홈 및 컬렉션 노출</h3>
    <p class="muted full" data-destinations></p>
    ${check('featured','홈 추천 상품에 표시',p.featured ?? state.id==='new')}
    ${chips('purposes',placement,p.purposes || [])}
    <details class="full"><summary>추가 상품 분류</summary>${chips('categories',extraCategories,p.categories || [])}</details>
    <div class="actions full">${submit()}${action('preview-item','미리보기')}${state.id !== 'new'?action('duplicate','복제','',state.id)+action('archive','상품 내리기','',state.id):''}</div>
    ${inlinePreview()}
  </form></section>`;
}

function menuRow([title='',url='',depth=''] = []) {
  return `<div class="menu-row" data-menu-row>
    <label class="field">메뉴 이름<input name="entryTitle" value="${esc(title)}"></label>
    <label class="field">연결 주소<input name="entryLink" value="${esc(url)}" placeholder="index.html?category=001"></label>
    ${select('entryDepth',depth,{'':'하위 메뉴',country:'국가별 링크'})}
    <div class="actions">${action('menu-up','↑')}${action('menu-down','↓')}${action('menu-remove','삭제')}</div>
  </div>`;
}
function bannerGuide(id) {
  return `<div class="full site-map"><div class="site-map-header">Seoul Wine <span>홈페이지 상단 메뉴</span></div>
    <iframe src="../hero/index.html?slide=${encodeURIComponent(id)}" title="홈페이지 첫 화면의 기본 배너" loading="lazy" tabindex="-1"></iframe>
    <p>홈페이지 첫 화면 · ${esc(bannerKeys[id])}</p><div class="site-map-next">어떤 와인을 찾고 계세요?</div></div>`;
}
function homeMap(id) {
  return `<aside class="home-map" aria-label="홈페이지 위에서 아래 순서">
    <div class="map-brand">Seoul Wine</div><button type="button" class="map-banner" data-action="go-banners">홈 배너</button>
    ${Object.entries(homeKeys).map(([key,title],index)=>`<button type="button" data-action="select" data-id="${key}" ${id===key?'aria-current="true"':''}><small>${index+1}</small><span>${esc(title)}</span></button>`).join('')}
    <a href="../index.html#${id}" target="_blank" rel="noopener">홈페이지에서 위치 보기 ↗</a>
  </aside>`;
}
function homeSelection(id,item) {
  if (Array.isArray(item.productIds) && (item.customProducts || item.productIds.length)) return item.productIds;
  const start = homeStarts[id];
  return [...base.keys()].slice(start,start+homeLimits[id]);
}
function homeCards(ids) {
  return ids.map(id=>{
    const product = mergeProduct(base.get(id),draft().products[id],id,backend.demo);
    return product ? `<div class="home-product-card">${thumb(photo(product.img))}<strong>${esc(product.name)}</strong>${product.status==='hidden'?'<small>홈페이지에서 숨김</small>':''}</div>` : '';
  }).join('');
}
function homePicker(id,item) {
  if (!homeLimits[id]) return '';
  const ids = homeSelection(id,item);
  return `<div class="full home-picker" data-picker>
    <h3>이 구역의 추천 상품</h3>
    <p class="muted">최대 ${homeLimits[id]}개까지 고를 수 있어요. 상품 관리에서 ‘홈 추천 상품에 표시’를 켠 상품이 앞에 표시됩니다.</p>
    <label class="field">상품 검색<input type="search" data-home-search placeholder="상품명을 입력해 추가하세요"></label>
    <div data-home-results></div>
    <div data-home-selected>${homeSelected(ids)}</div>
  </div>`;
}
function homeSelected(ids) {
  const cards = ids.map(id=>`<div>${homeCards([id])}<input type="hidden" name="homeProduct" value="${esc(id)}">${action('home-remove','빼기','',id)}</div>`).join('');
  return `<div class="home-products">${cards || '<p class="muted">선택된 상품이 없습니다.</p>'}</div>`;
}
function categoryTabs(id,items) {
  return Object.values(categoryGroups).map(([label,keys])=>`<div class="category-group"><strong>${label}</strong><div class="tabbar">${keys.map(key=>action('select',esc(items[key]),key===id?'active':'',key)).join('')}</div></div>`).join('');
}
function categoryGuide(id,item) {
  const parent = id.length===9 ? categoryKeys[id.slice(0,6)] : id.length===6 ? categoryKeys[id.slice(0,3)] : '전체 상품';
  const title = item.title || categoryKeys[id];
  return `<div class="full category-guide"><small>상품 목록 페이지</small><p>홈 / ${esc(parent)}</p><strong>${esc(title)}</strong><a href="../index.html?category=${encodeURIComponent(id)}" target="_blank" rel="noopener">상품 목록 열기 ↗</a></div>`;
}
function collectionForm(kind,items,fields) {
  const editingMenu = kind === 'navigation';
  const draftItems = draft()[kind];
  const id = Object.hasOwn(items,state.id) ? state.id : Object.keys(items)[0];
  const item = draftItems[id] || {};
  const isHome = kind==='home';
  const isCategory = kind==='categories';
  const menu = editingMenu ? menuDefaults[menuIds.indexOf(id)] || ['', '', []] : null;
  const rows = menu ? (item.entries ?? menu[2]).flatMap(([title,url,countries]) => [
    [title,url], ...(countries || []).map(([country,target])=>[country,/^\d+$/.test(target)?'index.html?category='+target:target,'country'])
  ]) : [];
  return `<section class="panel"><h2>${nav[kind]}${kind==='banners'?' <small class="size-label">(1920 X 550 px)</small>':''}</h2>
    ${isHome?'<p class="muted">왼쪽에서 홈페이지 구역을 선택해 제목과 추천 상품을 편집하세요.</p>':isCategory?'<p class="muted">상품 목록의 페이지 제목과 분류 탭 이름을 수정합니다. 메뉴 이름은 상단 메뉴에서, 상품이 속할 종류와 생산국은 상품 관리에서 바꿀 수 있어요.</p>'+categoryTabs(id,items):`<div class="tabbar">${Object.entries(items).map(([key,label])=>action('select',esc(label),key===id?'active':'',key)).join('')}${editingMenu?action('menu-new','상위 메뉴 추가'):''}</div>`}
    ${isHome?`<div class="home-editor">${homeMap(id)}`:''}
    <form data-form="${kind}" data-key="${esc(id)}" class="form-grid">
    ${kind==='banners' ? bannerGuide(id)+'<input type="hidden" name="bannerKey" value="'+esc(id)+'">' : ''}
    ${isHome?`<input type="hidden" name="homeSection" value="${id}"><h3 class="full">${esc(homeKeys[id])}</h3>`:isCategory?categoryGuide(id,item):''}
    ${fields.filter(name=>!isHome || name!=='subtitle' || Object.hasOwn(homeSubtitles,id)).map(name=>field(name,item[name] ?? (menu ? {title:menu[0],link:menu[1],order:Math.max(0,Object.keys(items).indexOf(id))}[name] : isHome ? {title:homeKeys[id],subtitle:homeSubtitles[id]}[name] : isCategory ? categoryKeys[id] : undefined),name==='description'?'textarea':name==='order'?'number':'text')).join('')}
    ${menu ? `<div class="full"><h3>하위 메뉴</h3><div data-menu-rows>${rows.map(menuRow).join('')}</div>${action('menu-add','하위 메뉴 추가')}</div>` : ''}
    ${kind==='banners'?'<label class="field full">완성된 배너 이미지 업로드<input type="file" name="upload" accept="image/webp,image/png,image/jpeg"></label>':''}
    ${['banners','home','navigation'].includes(kind)?check('hidden',editingMenu?'상단 메뉴에서 숨기기':'홈에서 숨기기',item.hidden):''}
    ${kind==='banners' && item.image ? check('resetBanner','기본 배너로 복원',false) : ''}
    ${isHome?homePicker(id,item):''}
    <div class="actions full">${submit()}${action('preview-item','미리보기')}${editingMenu?action('menu-delete','메뉴 삭제','',id):''}</div>
    ${inlinePreview()}
    </form>${isHome?'</div>':''}</section>`;
}
function history() {
  const revisions = state.record.revisions;
  const current = state.record.published?.version ?? state.record.published?.id;
  const previous = revisions.find(item=>item.id < current);
  return `<section class="panel"><div class="top"><h2>게시 · 복원 기록</h2>${previous?action('restore','직전 버전으로 복원','',previous.id):''}</div>
    <p class="muted">원하는 게시본으로 돌아갈 수 있어요. 복원하면 선택한 내용이 새 버전으로 게시되고, 현재 초안은 그 내용으로 바뀝니다.</p>
    <div class="table"><table><thead><tr><th>버전</th><th>게시 일시</th><th>작업</th><th>복원</th></tr></thead><tbody>
    ${revisions.map(item=>`<tr><td><strong>버전 ${Number(item.id)}</strong> ${item.id===current?'<span class="history-current">현재 게시 중</span>':''}</td>
    <td>${new Date(item.created_at).toLocaleString('ko-KR')}</td><td>${item.action==='restore'?'이전 버전 복원':'게시'}</td><td>${item.id===current?'':action('restore','이 버전으로 복원','',item.id)}</td></tr>`).join('') || '<tr><td colspan="4">게시된 변경사항이 없습니다.</td></tr>'}
    </tbody></table></div></section>`;
}
function pageContent() {
  switch (state.page) {
    case 'products': return state.id ? productForm() : productList();
    case 'banners': return collectionForm('banners',bannerKeys,['image','link','order']);
    case 'home': return collectionForm('home',homeKeys,['title','subtitle']);
    case 'navigation': {
      const custom = Object.fromEntries(Object.entries(draft().navigation).filter(([key,item])=>key.startsWith('nav-') && !item.hidden).map(([key,item])=>[key,item.title]));
      const visible = Object.fromEntries(Object.entries(navigationKeys).map(([key,title])=>[key,(draft().navigation[key]?.hidden?'숨김 · ':'')+(draft().navigation[key]?.title || title)]));
      return collectionForm('navigation',{...visible,...custom,...(state.id?.startsWith('nav-') && !custom[state.id]?{[state.id]:'새 메뉴'}:{})},['title','link','order']);
    }
    case 'categories': return collectionForm('categories',categoryKeys,['title']);
    case 'pages': return collectionForm('pages',pageKeys,['title','description','cta','link']);
    case 'settings': return collectionForm('settings',{store:'매장 정보'},['headline','phone','address','hours','instagram','kakao','youtube']);
    case 'history': return history();
    default: return dashboard();
  }
}
function render() {
  clearPreviewUrls();
  if (!state.session?.role || !state.record) {
    app.innerHTML = `<main class="login"><section class="panel"><h1>서울와인 관리자</h1>
      ${state.session ? `<p class="notice">이 계정에 운영 권한이 없습니다.</p>${action('logout','로그아웃')}` :
        `<form data-form="login"><label class="field">이메일<input type="email" name="email" required autocomplete="username"></label><label class="field">비밀번호<input type="password" name="password" required autocomplete="current-password"></label><button class="btn primary" type="submit">로그인</button></form>`}</section></main>`;
    return;
  }
  const owner = state.session.role === 'owner';
  app.innerHTML = `<div class="layout"><aside class="sidebar"><strong class="brand">Seoul Wine</strong><small>사이트 관리</small><nav aria-label="관리자 메뉴">
    ${Object.entries(nav).filter(([key])=>owner||key!=='history').map(([key,label])=>`<button type="button" data-action="nav" data-id="${key}" ${key===state.page?'aria-current="page"':''}>${label}</button>`).join('')}</nav><a href="../index.html" target="_blank" rel="noopener">공개 사이트 보기 ↗</a></aside>
    <main><div class="top"><div><h1>${nav[state.page]}</h1><p class="mode">${esc(state.session.email)} · 초안 ${state.record.draft.version}번</p></div><div class="actions">${owner?action('publish','게시','primary'):''}${backend.demo?'':action('logout','로그아웃')}</div></div>
    ${backend.demo?'<p class="notice">체험 모드 · 이 브라우저에서만 저장됩니다. 체험 게시와 복원은 공개 사이트에 영향을 주지 않습니다.</p>':''}
    ${pageContent()}</main></div>`;
  const product = app.querySelector('[data-form="product"]');
  if (product) updateDestinations(product);
}

function value(form,name) { return String(form.get(name) || '').trim(); }
const values = (form,names) => Object.fromEntries(names.map(name=>[name,value(form,name)]));
function checkedUrl(url,name,forImage = false) {
  if (!url) return '';
  const valid = forImage ? imageUrl(url,backend.demo) : safeUrl(url);
  if (!valid) throw new Error((labels[name] || name) + ' 형식을 확인해 주세요.');
  return valid;
}
async function readProduct(form,save) {
  const p = values(form,['name','en','sku','type','status','lead','flavor','pair','country']);
  p.price = Number(form.get('price') || 0);
  p.old = Number(form.get('old') || 0);
  if (p.price > 0 && p.old > 0 && p.old < p.price) throw new Error('정상가는 판매가 이상이어야 합니다.');
  p.buyUrl = checkedUrl(value(form,'buyUrl'),'buyUrl');
  p.img = checkedUrl(value(form,'img'),'img',true);
  p.gallery = value(form,'gallery').split(/\s+/).filter(Boolean).map(url=>checkedUrl(url,'gallery',true));
  p.facts = values(form,['producer','origin','vintage','grape','volume','alcohol','story']);
  const prior = state.copy || mergeProduct(base.get(state.id),draft().products[state.id],state.id,backend.demo);
  const previousExtras = (prior?.categories || []).filter(code=>!code.startsWith('001') && !['002','003','004','004001','004002','004003','004004','005','006','007','009'].includes(code));
  p.categories = productCategories(p.type,p.country,[...previousExtras,...form.getAll('categories')]);
  p.purposes = [...new Set([...(prior?.purposes || []).filter(tag=>!Object.hasOwn(placement,tag)),...form.getAll('purposes')])];
  p.featured = form.has('featured');
  p.scores = ['sweet','acid','body','tannin'].map(name=>value(form,name)==='' ? null : Number(form.get(name)));

  if (save && form.get('upload')?.size) p.img = await backend.upload(form.get('upload'));
  if (save) {
    for (const file of form.getAll('galleryUpload').filter(item=>item.size)) p.gallery.push(await backend.upload(file));
  }
  if (!p.img && state.copy?.img) {
    p.img = imageUrl(state.copy.img,backend.demo);
    if (!p.img && photo(state.copy.img)) p.originalImage = state.copy.img;
  }
  if (!p.img && state.id !== 'new' && draft().products[state.id]?.originalImage) p.originalImage = draft().products[state.id].originalImage;
  if (save && state.id === 'new' && !p.img && !p.originalImage) throw new Error('새 상품의 대표 사진을 등록해 주세요.');
  return p;
}
async function readOther(kind,form,save) {
  const item = values(form,kind==='settings' ? ['headline','phone','address','hours','instagram','kakao','youtube'] : ['title','subtitle','description','cta']);
  if (kind === 'settings') {
    for (const name of ['instagram','kakao','youtube']) item[name] = checkedUrl(item[name],name);
    if (item.phone && !/^\+?[\d -]{7,20}$/.test(item.phone)) throw new Error('전화번호를 숫자와 하이픈으로 입력해 주세요.');
  }
  if (['banners','pages','navigation'].includes(kind)) item.link = checkedUrl(value(form,'link'),'link');
  if (kind === 'navigation') {
    if (save && (!item.title || !item.link)) throw new Error('상위 메뉴의 이름과 링크를 입력해 주세요.');
    item.entries = menuEntries(form,save);
  }
  if (kind === 'banners') {
    const previous = draft().banners[form.get('bannerKey')] || {};
    Object.assign(item,{title:previous.title || '',description:previous.description || '',cta:previous.cta || ''});
    item.image = form.has('resetBanner') ? '' : checkedUrl(value(form,'image'),'image',true);
    item.fullBanner = !form.has('resetBanner') && (Boolean(previous.fullBanner) || item.image!==previous.image && Boolean(item.image) || Boolean(form.get('upload')?.size));
    if (save && form.get('upload')?.size) item.image = await backend.upload(form.get('upload'));
  }
  if (['banners','home','navigation'].includes(kind)) item.hidden = form.has('hidden');
  if (['banners','navigation'].includes(kind) && value(form,'order') !== '') item.order=Number(form.get('order'));
  if (kind === 'home' && Object.hasOwn(homeLimits,form.get('homeSection'))) {
    item.productIds = form.getAll('homeProduct');
    item.customProducts = true;
  }
  return item;
}

async function refresh() {
  state.session = await backend.session();
  state.record = state.session?.role ? await backend.read(state.session.role) : null;
  render();
}
async function work(task) {
  if (state.busy) return;
  state.busy = true;
  const buttons = [...app.querySelectorAll('button')];
  buttons.forEach(button=>{button.disabled=true;});
  try { await task(); } catch (error) { tell(error?.message || '작업을 완료하지 못했습니다.'); }
  finally { state.busy=false; buttons.forEach(button=>{button.disabled=false;}); }
}
async function saveForm(form) {
  const input = new FormData(form);
  const kind = form.dataset.form;
  const previewOpen = form.querySelector('[data-inline-preview]')?.hidden === false;
  if (kind === 'login') {
    await backend.signIn(value(input,'email'),String(input.get('password')));
    await refresh();
    return;
  }
  const content = draft();
  const id = kind === 'product' ? (state.id === 'new' ? 'wine-'+crypto.randomUUID() : state.id) : form.dataset.key;
  const record = kind === 'product' ? await readProduct(input,true) : await readOther(kind,input,true);
  content[kind === 'product' ? 'products' : kind][id] = record;
  await backend.write('save',state.record.draft.version,content);
  if (kind === 'product') { state.id = id; state.copy = null; }
  await refresh();
  if (previewOpen) previewForm(app.querySelector('form[data-form]'),true);
  tell('임시저장했습니다.');
}
function navigate(page,id = null) {
  state.page=page; state.id=id; state.copy=null; render();
}
function menuEntries(input, strict = false) {
  const entries = [];
  const titles = input.getAll('entryTitle');
  const links = input.getAll('entryLink');
  const levels = input.getAll('entryDepth');
  titles.forEach((raw,index)=>{
    const title = raw.trim(), link = links[index].trim();
    if (!title && !link) return;
    if (strict && (!title || !safeUrl(link))) throw new Error(`하위 메뉴 ${index+1}의 이름과 링크를 확인해 주세요.`);
    const row = [title || '새 메뉴',safeUrl(link)];
    if (levels[index] === 'country' && entries.length) (entries.at(-1)[2] ??= []).push(row);
    else if (levels[index] === 'country' && strict) throw new Error('국가별 링크 앞에 상위 항목을 추가해 주세요.');
    else entries.push(row);
  });
  return entries;
}
function clearPreviewUrls() {
  for (const url of previewUrls) URL.revokeObjectURL(url);
  previewUrls = [];
}
function previewFile(file) {
  if (!file?.size || !/^image\/(?:png|webp|jpeg)$/.test(file.type)) return '';
  const url = URL.createObjectURL(file);
  previewUrls.push(url);
  return url;
}
function destinations(input) {
  if (input.get('status')==='hidden') return ['홈페이지에서 숨김'];
  const type = value(input,'type');
  const country = value(input,'country');
  const group = homeGroup({type,purposes:input.getAll('purposes')});
  return [types[type],country,input.has('featured') ? homeLabels[group] : '',...input.getAll('purposes').map(key=>placement[key])].filter(Boolean);
}
function updateDestinations(form) {
  form.querySelector('[data-destinations]').textContent = '노출 위치 · '+[...new Set(destinations(new FormData(form)))].join(' / ');
}
function previewForm(form, reveal = false) {
  const panel = form?.querySelector('[data-inline-preview]');
  if (!panel || panel.hidden && !reveal) return;
  const input = new FormData(form);
  const kind = form.dataset.form;
  let html;
  clearPreviewUrls();
  if (kind === 'product') {
    const original = state.copy || draft().products[state.id] || base.get(state.id);
    const source = previewFile(input.get('upload')) || imageUrl(value(input,'img'),backend.demo) || photo(original?.originalImage || original?.img || base.get(state.id)?.img);
    const gallery = [...value(input,'gallery').split(/\s+/).map(url=>imageUrl(url,backend.demo)),...input.getAll('galleryUpload').map(previewFile)].filter(Boolean);
    const name = value(input,'name') || '상품명';
    const price = Number(input.get('price'));
    const old = Number(input.get('old'));
    const money = amount => amount.toLocaleString('ko-KR')+'원';
    const prices = `${old>price && price>0?`<span>${Math.round((1-price/old)*100)}%</span> <del>${money(old)}</del> `:''}<strong>${price>0?money(price):'가격 문의'}</strong>`;
    const facts = ['producer','country','origin','vintage','grape','volume','alcohol'].map(key=>[key,value(input,key)]).filter(([,val])=>val);
    const scores = ['sweet','acid','body','tannin'].map(key=>`<span>${labels[key].split(' ')[0]} <strong>${value(input,key)===''?'N/A':'●'.repeat(Math.max(0,Math.min(5,Number(input.get(key)))))+'○'.repeat(5-Math.max(0,Math.min(5,Number(input.get(key)))))}</strong></span>`).join('');
    const photoMarkup = source ? `<img src="${esc(source)}" alt="${esc(name)}">` : '<span class="muted">상품 사진</span>';
    html = `<p class="muted">${esc([...new Set(destinations(input))].join(' / '))}</p>
      <div class="item-preview"><div><h4>목록 카드</h4><div class="preview-photo">${photoMarkup}</div><strong>${esc(name)}</strong><p>${esc(value(input,'en'))}</p><p class="preview-prices">${prices}</p></div>
      <div><h4>상품 상세</h4><h3>${esc(name)}</h3><p>${esc(value(input,'en'))}</p><p class="preview-prices">${prices} · ${esc(statuses[value(input,'status')])}</p><p>${esc(value(input,'lead'))}</p>
      <dl>${facts.map(([key,val])=>`<dt>${labels[key]}</dt><dd>${esc(val)}</dd>`).join('')}</dl>
      <div class="preview-scores">${scores}</div>
      ${['story','flavor','pair'].filter(key=>value(input,key)).map(key=>`<h4>${labels[key]}</h4><p>${esc(value(input,key))}</p>`).join('')}
      ${gallery.length?`<div class="preview-gallery">${gallery.map(url=>`<img src="${esc(url)}" alt="추가 상품 사진">`).join('')}</div>`:''}</div></div>`;
  } else if (kind === 'banners') {
    const key = form.dataset.key;
    const source = previewFile(input.get('upload')) || (!input.has('resetBanner') && imageUrl(value(input,'image'),backend.demo));
    html = source ? `<img class="banner-preview" src="${esc(source)}" alt="${esc(bannerKeys[key])}">` : bannerGuide(key);
    const link = safeUrl(value(input,'link'));
    if (link) html += `<p>배너 연결 · <a href="${esc(link.startsWith('index.html')?'../'+link:link)}" target="_blank" rel="noopener">${esc(link)}</a></p>`;
  } else if (kind === 'navigation') {
    const id = form.dataset.key;
    const all = [...menuIds,...Object.keys(draft().navigation).filter(key=>key.startsWith('nav-') && key!==id)];
    if (!all.includes(id)) all.push(id);
    const menus = all.map((key,index)=>{
      const item = draft().navigation[key] || {};
      if (key === id) return {key,title:value(input,'title') || '새 메뉴',hidden:input.has('hidden'),order:Number(value(input,'order') || index)};
      return {key,title:item.title || menuDefaults[index]?.[0],hidden:item.hidden,order:item.order ?? index};
    }).filter(item=>item.title && !item.hidden).sort((a,b)=>a.order-b.order);
    const list = menuEntries(input).map(([title,,children])=>`<li>${esc(title)}${children?.length?`<ul>${children.map(([name])=>`<li>${esc(name)}</li>`).join('')}</ul>`:''}</li>`).join('');
    html = `<div class="menu-preview"><strong>Seoul Wine</strong>${menus.map(item=>`<span class="${item.key===id?'selected':''}">${esc(item.title)}</span>`).join('')}</div>${list?`<ul class="menu-children">${list}</ul>`:''}`;
  } else if (kind === 'home') {
    const id = form.dataset.key;
    html = `<div class="category-guide"><h3>${esc(value(input,'title') || homeKeys[id])}</h3><p>${esc(value(input,'subtitle'))}</p><div class="home-products">${homeCards(input.getAll('homeProduct'))}</div></div>`;
  } else if (kind === 'categories') {
    html = categoryGuide(form.dataset.key,{title:value(input,'title')});
  } else {
    html = `<h3>${esc(value(input,'title') || nav[kind])}</h3><p>${esc(value(input,'description') || value(input,'subtitle') || value(input,'headline'))}</p>`;
  }
  panel.hidden = false;
  panel.innerHTML = `<h3>홈페이지 미리보기</h3>${input.has('hidden')?'<p class="muted">홈페이지에서 숨김</p>':''}${html}`;
  if (reveal) panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function updateLive(form) {
  if (!form) return;
  if (form.dataset.form==='product') updateDestinations(form);
  previewForm(form);
}
function updateHomeSearch(form) {
  const query = form.querySelector('[data-home-search]').value.trim().toLocaleLowerCase('ko');
  const chosen = new FormData(form).getAll('homeProduct');
  const matches = query ? products().filter(product=>product.status!=='hidden' && !chosen.includes(product.id) &&
    [product.name,product.en,product.sku].some(value=>String(value || '').toLocaleLowerCase('ko').includes(query))).slice(0,8) : [];
  form.querySelector('[data-home-results]').innerHTML = matches.length ? `<div class="home-search-results">${matches.map(product=>action('home-add',esc(product.name),'',product.id)).join('')}</div>` : query ? '<p class="muted">추가할 상품을 찾지 못했어요.</p>' : '';
}
app.addEventListener('submit',event=>{
  event.preventDefault();
  if (event.target.dataset.form) work(()=>saveForm(event.target));
});
app.addEventListener('input',event=>{
  const form = event.target.closest('form');
  if (event.target.matches('[data-home-search]')) return updateHomeSearch(form);
  updateLive(form);
  if (event.target.id!=='search') return;
  state.query=event.target.value; state.offset=0;
  document.querySelector('#product-rows').innerHTML=productRows();
});
app.addEventListener('change',event=>{
  updateLive(event.target.closest('form'));
  if (event.target.id==='type-filter' || event.target.id==='status-filter') {
    const filter = event.target.id==='type-filter' ? 'type' : 'status';
    state[filter]=event.target.value; state.offset=0;
    document.querySelector('#product-rows').innerHTML=productRows();
  }
  if (event.target.name==='upload' && event.target.files[0] && document.querySelector('#photo-preview')) {
    const url=URL.createObjectURL(event.target.files[0]);
    const image=new Image(); image.className='thumb'; image.alt='업로드할 사진';
    image.onload=image.onerror=()=>URL.revokeObjectURL(url);
    image.src=url;
    document.querySelector('#photo-preview')?.replaceChildren(image);
  }
});
app.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if (!button || state.busy) return;
  const {action:task,id}=button.dataset;
  if (task==='nav') navigate(id);
  if (task==='go-products'||task==='back') navigate('products');
  if (task==='go-banners') navigate('banners');
  if (task==='new'||task==='edit') navigate('products',task==='new'?'new':id);
  if (task==='select') {state.id=id;render();}
  if (task==='prev'||task==='next') {state.offset+=task==='next'?24:-24;document.querySelector('#product-rows').innerHTML=productRows();}
  if (task==='duplicate') {
    const source=products().find(item=>item.id===id);
    navigate('products','new'); state.copy={...source,name:source.name+' 복사본'}; render();
  }
  if (task==='home-add' || task==='home-remove') {
    const form = button.closest('form');
    const selected = new FormData(form).getAll('homeProduct');
    if (task==='home-add' && selected.length>=homeLimits[form.dataset.key]) return tell('선택한 상품을 하나 빼고 추가해 주세요.');
    const next = task==='home-add' ? [...selected,id] : selected.filter(key=>key!==id);
    form.querySelector('[data-home-selected]').innerHTML = homeSelected(next);
    updateHomeSearch(form);
    updateLive(form);
  }
  if (task==='preview-item') previewForm(button.closest('form'),true);
  if (task==='menu-new') {state.id='nav-'+crypto.randomUUID();render();}
  if (task==='menu-add') {
    const rows = button.closest('form').querySelector('[data-menu-rows]');
    rows.insertAdjacentHTML('beforeend',menuRow());
    rows.lastElementChild.querySelector('input').focus();
  }
  if (['menu-up','menu-down','menu-remove'].includes(task)) {
    const form = button.closest('form');
    const row = button.closest('[data-menu-row]');
    if (task==='menu-up' && row.previousElementSibling) row.previousElementSibling.before(row);
    if (task==='menu-down' && row.nextElementSibling) row.nextElementSibling.after(row);
    if (task==='menu-remove') row.remove();
    updateLive(form);
  }
  if (task==='menu-delete' && confirm('이 메뉴를 홈페이지에서 내릴까요? 게시 후 반영됩니다.')) {
    work(async()=>{
      const content = draft();
      if (id.startsWith('nav-')) delete content.navigation[id];
      else content.navigation[id] = {...content.navigation[id],hidden:true};
      await backend.write('save',state.record.draft.version,content);
      state.id=null;
      await refresh();
      tell('메뉴 변경을 임시저장했습니다.');
    });
  }
  if (task==='archive' && confirm('상품을 홈페이지와 모든 상품 탭에서 내릴까요? 게시 후 반영되며 판매 상태에서 복원할 수 있습니다.')) {
    work(async()=>{
      const content = draft();
      content.products[id] = {...content.products[id],status:'hidden'};
      await backend.write('save',state.record.draft.version,content);
      await refresh();
      tell('상품 내리기를 임시저장했습니다.');
    });
  }
  if (task==='logout') work(async()=>{await backend.signOut();await refresh();});
  if (task==='publish' && confirm('저장한 초안을 게시할까요? 입력 중인 변경사항은 임시저장 후 게시할 수 있습니다.')) {
    work(async()=>{await backend.write('publish',state.record.draft.version,draft());await refresh();tell('게시했습니다.');});
  }
  if (task==='restore' && confirm(`버전 ${Number(id)}으로 복원할까요? 선택한 내용이 새 버전으로 게시되고 현재 초안도 교체됩니다.`)) {
    work(async()=>{await backend.write('restore',state.record.draft.version,null,Number(id));await refresh();tell('복원하고 게시했습니다.');});
  }
});

try { await backend.init(); await refresh(); }
catch (error) { app.innerHTML = '<main><h1>관리자 페이지를 불러오지 못했습니다</h1></main>'; tell(error.message); }
