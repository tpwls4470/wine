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
    const fields = ['name','en','sku','type','status','lead','flavor','pair','price','old','categories','purposes','scores','gallery'];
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
  const api={types,typeCodes,statuses,empty,data,esc,safeUrl,imageUrl,validId,ids,mergeProduct};
  if (typeof module === 'object') module.exports = api;
  else window.WineAdminModel = api;
})();
