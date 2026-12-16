import {backend} from './backend.js';

const {types,statuses,data,esc,imageUrl,safeUrl,ids,mergeProduct} = window.WineAdminModel;
const app = document.querySelector('#app');
const preview = document.querySelector('#preview');
const base = new Map(catalog.map(product => [product.id,product]));
const nav = {dashboard:'대시보드',products:'상품 관리',banners:'홈 배너',home:'홈 섹션',pages:'안내 페이지',navigation:'상단 메뉴',categories:'카테고리',settings:'운영 정보',history:'게시 이력'};
const bannerKeys = {gift:'연말 선물',b2b:'와인 소개',premium:'프리미엄',whisky:'스피릿',event:'기업 행사'};
const homeKeys = {finder:'와인 찾기',popular:'베스트 셀러 와인',premium:'프리미엄 컬렉션',spirits:'스피릿 컬렉션',business:'기업 대량구매'};
const navigationKeys = {'001':'와인',premium:'프리미엄','002':'스피릿','005':'선물 · 행사',business:'기업 · 대량구매',notice:'커뮤니티'};
const categoryKeys = {'001':'와인','001002':'레드 와인','001004':'화이트 와인','001005':'샴페인 · 스파클링','001006':'로제 와인','001007':'주정강화 와인','001008':'논알콜 · 무알콜','002':'위스키','009':'꼬냑','005':'선물 · 행사',premium:'프리미엄 컬렉션'};
const pageKeys = {company:'회사 소개',store:'매장 안내',business:'기업 대량구매',notice:'공지사항',event:'행사 · 이벤트',faq:'FAQ'};
const labels = {name:'한글 상품명',en:'영문 상품명',sku:'상품 코드',type:'주류 종류',status:'판매 상태',price:'판매가 (원)',old:'정상가 (원)',img:'대표 이미지 URL',buyUrl:'구매 링크',producer:'생산자',origin:'생산국 · 지역',vintage:'빈티지',grape:'품종 · 원료',volume:'용량',alcohol:'도수',story:'상품 스토리',lead:'한 줄 소개',sweet:'당도 (0~5)',acid:'산도 (0~5)',body:'바디 (0~5)',tannin:'탄닌 (0~5)',flavor:'테이스팅 노트',pair:'어울리는 음식',categories:'추가 분류 코드',purposes:'추천 태그',gallery:'추가 이미지 URL (줄마다 하나)',title:'제목',subtitle:'소개 문구',description:'설명',cta:'버튼 문구',link:'버튼 링크',image:'이미지 URL',order:'노출 순서',productIds:'추천 상품번호 (쉼표 구분)',headline:'상단 안내 문구',phone:'매장 전화',address:'매장 주소',hours:'영업시간',instagram:'인스타그램 URL',kakao:'카카오톡 URL',youtube:'유튜브 URL'};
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
  const img = p.img || '';
  return `<section class="panel"><div class="top"><h2>${state.copy?'상품 복제':original||edit?'상품 수정':'새 상품'} <small class="muted">${state.id !== 'new' ? esc(state.id) : ''}</small></h2>${action('back','목록으로')}</div>
  <form data-form="product" class="form-grid">
    ${field('name',p.name,'text','required maxlength="160"')}${field('en',p.en)}${field('sku',p.sku)}
    ${select('type',p.type,types)}${select('status',p.status || 'active',statuses)}
    ${field('price',p.price,'number','min="0" step="1"')}${field('old',p.old,'number','min="0" step="1"')}
    ${field('buyUrl',p.buyUrl || p.sourceUrl)}
    ${field('img',imageUrl(img,backend.demo))}<label class="field">대표 사진 업로드<input type="file" name="upload" accept="image/png,image/jpeg,image/webp"></label>
    <div class="full" id="photo-preview">${photo(img)?`<img class="thumb" src="${esc(photo(img))}" alt="대표 사진 미리보기">`:''}</div>
    ${field('gallery',(p.gallery||[]).join('\n'),'textarea')}<label class="field full">추가 사진 업로드<input type="file" name="galleryUpload" accept="image/png,image/jpeg,image/webp" multiple></label>
    ${['producer','origin','vintage','grape','volume','alcohol'].map(name=>field(name,facts[name])).join('')}
    ${field('lead',p.lead)}${field('story',facts.story,'textarea')}
    ${['sweet','acid','body','tannin'].map((name,i)=>field(name,score[i],'number','min="0" max="5" step="1"')).join('')}
    ${field('flavor',p.flavor)}${field('pair',p.pair)}${field('categories',(p.categories||[]).join(', '))}
    ${field('purposes',(p.purposes||[]).join(', '))}<p class="muted full">추천 태그 · daily(일상), gift(선물), wedding(웨딩), party(행사), premium(프리미엄)</p>
    <div class="actions full">${submit()}${action('preview-item','미리보기')}${state.id !== 'new'?action('duplicate','복제','',state.id):''}</div>
  </form></section>`;
}

function collectionForm(kind,items,fields) {
  const id = items[state.id] ? state.id : Object.keys(items)[0];
  const item = draft()[kind][id] || {};
  const menu = kind === 'navigation' ? window.WineAdminModel.menuDefaults[Object.keys(navigationKeys).indexOf(id)] : null;
  const rows = menu ? (item.entries ?? menu[2]).flatMap(([title,url,countries]) => [
    title + ' | ' + url,
    ...(countries || []).map(([country,target]) => '> ' + country + ' | ' + (/^\d+$/.test(target) ? 'index.html?category=' + target : target))
  ]).join('\n') : '';
  return `<section class="panel"><h2>${nav[kind]}</h2><div class="tabbar">${Object.entries(items).map(([key,label])=>action('select',label,key===id?'active':'',key)).join('')}</div>
    <form data-form="${kind}" data-key="${id}" class="form-grid">
    ${fields.map(name=>field(name,item[name] ?? (menu ? {title:menu[0],link:menu[1],order:Object.keys(navigationKeys).indexOf(id)}[name] : undefined),['description'].includes(name)?'textarea':name==='order'?'number':'text')).join('')}
    ${menu ? `<label class="field full">하위 메뉴<textarea name="entries" rows="11" aria-describedby="menu-format">${esc(rows)}</textarea></label><p class="muted full" id="menu-format">한 줄에 메뉴 이름 | 링크를 입력하세요. 줄 순서대로 표시됩니다. 국가별 하위 링크는 줄 앞에 &gt;를 붙이세요.</p>` : ''}
    ${kind==='banners'?'<label class="field full">배너 상품 이미지 업로드<input type="file" name="upload" accept="image/webp,image/png,image/jpeg"></label><div class="full" id="photo-preview">'+(item.image?`<img class="thumb" src="${esc(imageUrl(item.image,backend.demo))}" alt="배너 이미지">`:'')+'</div>':''}
    ${kind==='banners'||kind==='home'||kind==='navigation'?check('hidden',kind==='navigation'?'상단 메뉴에서 숨기기':'홈에서 숨기기',item.hidden):''}
    ${kind==='home'&&['popular','premium','spirits'].includes(id)?field('productIds',(item.productIds||[]).join(', ')):''}
    <div class="actions full">${submit()}${action('preview-item','미리보기')}</div>
    </form></section>`;
}
function history() {
  return `<section class="panel"><h2>게시 · 복원 기록</h2><p class="muted">복원하면 선택한 버전이 새 버전으로 공개됩니다.</p><div class="table"><table><thead><tr><th>버전</th><th>날짜</th><th>작업</th><th></th></tr></thead><tbody>
  ${state.record.revisions.map(item=>`<tr><td>${Number(item.id)}</td><td>${new Date(item.created_at).toLocaleString('ko-KR')}</td><td>${item.action==='restore'?'복원':'게시'}</td><td>${action('restore','이 버전 복원','',item.id)}</td></tr>`).join('') || '<tr><td colspan="4">게시된 변경사항이 없습니다.</td></tr>'}</tbody></table></div></section>`;
}
function pageContent() {
  switch (state.page) {
    case 'products': return state.id ? productForm() : productList();
    case 'banners': return collectionForm('banners',bannerKeys,['title','description','cta','link','image','order']);
    case 'home': return collectionForm('home',homeKeys,['title','subtitle']);
    case 'navigation': return collectionForm('navigation',navigationKeys,['title','link','order']);
    case 'categories': return collectionForm('categories',categoryKeys,['title']);
    case 'pages': return collectionForm('pages',pageKeys,['title','description','cta','link']);
    case 'settings': return collectionForm('settings',{store:'매장 정보'},['headline','phone','address','hours','instagram','kakao','youtube']);
    case 'history': return history();
    default: return dashboard();
  }
}
function render() {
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
  const p = values(form,['name','en','sku','type','status','lead','flavor','pair']);
  p.price = Number(form.get('price') || 0);
  p.old = Number(form.get('old') || 0);
  if (p.price > 0 && p.old > 0 && p.old < p.price) throw new Error('정상가는 판매가 이상이어야 합니다.');
  p.buyUrl = checkedUrl(value(form,'buyUrl'),'buyUrl');
  p.img = checkedUrl(value(form,'img'),'img',true);
  p.gallery = value(form,'gallery').split(/\s+/).filter(Boolean).map(url=>checkedUrl(url,'gallery',true));
  p.facts = values(form,['producer','origin','vintage','grape','volume','alcohol','story']);
  p.categories = ids(value(form,'categories')).filter(code=>/^\d{3,9}$/.test(code));
  p.purposes = ids(value(form,'purposes'));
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
    item.entries = [];
    for (const [index,line] of value(form,'entries').split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      const nested = line.trimStart().startsWith('>');
      const parts = line.trim().replace(/^>\s*/, '').split('|').map(part=>part.trim());
      if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error(`하위 메뉴 ${index+1}번째 줄에 이름과 링크를 입력해 주세요.`);
      const entry = [parts[0],checkedUrl(parts[1],'link')];
      if (nested) {
        const parent = item.entries.at(-1);
        if (!parent) throw new Error('국가별 링크 위에 하위 메뉴를 입력해 주세요.');
        (parent[2] ??= []).push(entry);
      } else item.entries.push(entry);
    }
  }
  if (kind === 'banners') {
    item.image = checkedUrl(value(form,'image'),'image',true);
    if (save && form.get('upload')?.size) item.image = await backend.upload(form.get('upload'));

  }
  if (['banners','home','navigation'].includes(kind)) item.hidden = form.has('hidden');
  if (['banners','navigation'].includes(kind) && value(form,'order') !== '') item.order=Number(form.get('order'));
  if (kind === 'home' && form.has('productIds')) item.productIds = ids(value(form,'productIds'));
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
  tell('임시저장했습니다.');
}
function navigate(page,id = null) {
  state.page=page; state.id=id; state.copy=null; render();
}
function showPreview(title,description,src,extra='') {
  preview.innerHTML = `<div class="top"><h2>미리보기</h2><button type="button" class="btn" id="close-preview">닫기</button></div>
    ${src?`<img class="preview-image" src="${esc(src)}" alt="">`:''}<h3>${esc(title)}</h3>${extra}<p>${esc(description)}</p>`;
  preview.querySelector('#close-preview').onclick=()=>preview.close();
  if (!preview.open) preview.showModal();
}
async function previewForm(form) {
  if (!form || !form.reportValidity()) return;
  const input = new FormData(form);
  const kind = form.dataset.form;
  const item = kind==='product' ? await readProduct(input,false) : await readOther(kind,input,false);
  const file = input.get('upload');
  const local = file?.size ? URL.createObjectURL(file) : '';
  if (local) preview.addEventListener('close',()=>URL.revokeObjectURL(local),{once:true});
  if (kind === 'product') {
    const price = item.price ? new Intl.NumberFormat('ko-KR').format(item.price)+'원' : '가격 문의';
    const original = state.copy || base.get(state.id);
    showPreview(item.name,[item.lead,item.facts.story,item.pair].filter(Boolean).join('\n\n'),local || photo(item.img || original?.img),`<p><strong>${esc(price)}</strong> · ${esc(statuses[item.status])}</p>`);
  } else showPreview(item.title || nav[kind],item.description || item.subtitle || item.headline || '',local||imageUrl(item.image,backend.demo));
}
app.addEventListener('submit',event=>{
  event.preventDefault();
  if (event.target.dataset.form) work(()=>saveForm(event.target));
});
app.addEventListener('input',event=>{
  if (event.target.id!=='search') return;
  state.query=event.target.value; state.offset=0;
  document.querySelector('#product-rows').innerHTML=productRows();
});
app.addEventListener('change',event=>{
  if (event.target.id==='type-filter' || event.target.id==='status-filter') {
    const filter = event.target.id==='type-filter' ? 'type' : 'status';
    state[filter]=event.target.value; state.offset=0;
    document.querySelector('#product-rows').innerHTML=productRows();
  }
  if (event.target.name==='upload' && event.target.files[0]) {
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
  if (task==='preview-item') work(()=>previewForm(button.closest('form')));
  if (task==='logout') work(async()=>{await backend.signOut();await refresh();});
  if (task==='publish' && confirm('저장한 초안을 게시할까요? 입력 중인 변경사항은 임시저장 후 게시할 수 있습니다.')) {
    work(async()=>{await backend.write('publish',state.record.draft.version,draft());await refresh();tell('게시했습니다.');});
  }
  if (task==='restore' && confirm('선택한 버전으로 복원하고 새로 게시할까요? 현재 초안을 교체합니다.')) {
    work(async()=>{await backend.write('restore',state.record.draft.version,null,Number(id));await refresh();tell('복원하고 게시했습니다.');});
  }
});

try { await backend.init(); await refresh(); }
catch (error) { app.innerHTML = '<main><h1>관리자 페이지를 불러오지 못했습니다</h1></main>'; tell(error.message); }
