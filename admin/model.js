(() => {
  const types = {red:'레드 와인',white:'화이트 와인',sparkling:'샴페인 · 스파클링',rose:'로제 와인',fortified:'주정강화 와인',nonalcohol:'논알콜 · 무알콜',spirit:'위스키',cognac:'꼬냑',sake:'사케',liqueur:'리큐르',olive:'올리브오일',other:'기타'};
  const typeCodes = {red:'001002',white:'001004',sparkling:'001005',rose:'001006',fortified:'001007',nonalcohol:'001008',spirit:'002',cognac:'009',sake:'004002',liqueur:'004001',olive:'007',other:'004'};
  const statuses = {active:'판매 중',soldout:'품절',hidden:'숨김'};
  const empty = () => ({products:{},banners:{},home:{},categories:{},navigation:{},pages:{},settings:{}});
  const data = value => ({...empty(), ...(value || {})});
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const safeUrl = value => {
    if (typeof value !== 'string' || /[\s"'<>\\]/.test(value)) return '';
    if (/^https:\/\/[^/]/i.test(value)) {
      try { return new URL(value).protocol === 'https:' ? value : ''; } catch { return ''; }
    }
    return /^(?:index\.html(?:[?#]|$)|#[a-z]|tel:\+?[\d-]+$|mailto:[\w.+-]+@[\w.-]+$)/i.test(value) ? value : '';
  };
  const imageUrl = (value, demo = false) => {
    if (demo && /^data:image\/webp;base64,[a-z0-9+/=]+$/i.test(value || '')) return value;
    const url = safeUrl(value);
    return url.startsWith('https://') ? url : '';
  };
  const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/i.test(id);
  const ids = value => [...new Set(String(value || '').split(/[\s,]+/).filter(validId))];
  function mergeProduct(base, edit, id, demo = false) {
    if (!edit || typeof edit !== 'object' || !validId(id)) return base;
    const fields = ['name','en','sku','type','status','lead','flavor','pair','price','old','categories','purposes','scores','gallery','country','featured'];
    const overrides = Object.fromEntries(fields.filter(key=>Object.hasOwn(edit,key)).map(key=>[key,edit[key]]));
    const product = {...base,...overrides,id,facts:{...base?.facts,...edit.facts}};
    for (const key of ['name','en','sku','lead','flavor','pair']) product[key] = typeof product[key] === 'string' ? product[key] : '';
    product.purposes = Array.isArray(product.purposes) ? product.purposes.filter(validId) : [];
    product.scores = Array.isArray(product.scores) ? product.scores.slice(0,4).map(n=>Number.isInteger(n)&&n>=0&&n<=5?n:null) : [];
    product.gallery = Array.isArray(product.gallery) ? product.gallery.map(url=>imageUrl(url,demo)).filter(Boolean) : [];
    product.type = Object.hasOwn(types, product.type) ? product.type : 'other';
    product.categories = Array.isArray(product.categories) ? product.categories.filter(code => /^\d{3,9}$/.test(code)) : [];
    if (!product.categories.some(code => code.startsWith(typeCodes[product.type]))) product.categories.push(typeCodes[product.type]);
    if (product.purposes?.includes('gift') && !product.categories.includes('005')) product.categories.push('005');
    const copiedImage = typeof edit.originalImage==='string' && /^[a-z0-9_./-]+\.(?:webp|png|jpe?g)$/i.test(edit.originalImage) && !edit.originalImage.includes('..') ? edit.originalImage : '';
    product.img = imageUrl(edit.img,demo) || copiedImage || base?.img || '';
    product.buyUrl = safeUrl(edit.buyUrl);
    product.price = Number.isSafeInteger(product.price) && product.price >= 0 ? product.price : 0;
    product.old = Number.isSafeInteger(product.old) && product.old >= 0 ? product.old : 0;
    return product;
  }
  const category = code => 'index.html?category=' + code;
  const board = name => 'index.html?page=' + name;
  const menuDefaults = [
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
  
  const menuIds = ['001','premium','002','005','business','notice'];
  const countries = ['기타 국가','뉴질랜드','독일','미국','스페인','아르헨티나','영국','이탈리아','일본','칠레','포르투갈','프랑스','한국','호주','남아프리카공화국','오스트리아','캐나다','중국'];
  function productCountry(product) {
    if (product.country) return product.country;
    const origin = product.facts?.origin || '';
    const mapped = menuDefaults[0][2].flatMap(entry=>entry[2] || []).find(([,code])=>product.categories?.includes(code));
    return countries.find(country=>origin.includes(country)) || (mapped?.[0] === '기타' ? '기타 국가' : mapped?.[0]) || '';
  }
  function productCategories(type,country,extras) {
    const code = typeCodes[type];
    const group = menuDefaults[0][2].find(entry=>entry[1] === category(code));
    const child = group?.[2]?.find(([label])=>label === country || (label === '기타' && country === '기타 국가'));
    return [...new Set([child?.[1] || code,...extras].filter(Boolean))];
  }
  function homeGroup(product) {
    if (product.purposes?.includes('premium')) return 'premium';
    if (typeCodes[product.type]?.startsWith('001')) return 'popular';
    return ['spirit','cognac','sake','liqueur','other'].includes(product.type) ? 'spirits' : '';
  }
  const api={menuDefaults,menuIds,countries,productCountry,productCategories,homeGroup,types,typeCodes,statuses,empty,data,esc,safeUrl,imageUrl,validId,ids,mergeProduct};
  if (typeof module === 'object') module.exports = api;
  else window.WineAdminModel = api;
})();
